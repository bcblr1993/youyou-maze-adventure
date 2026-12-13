import Matter from 'matter-js';
import {
  WORLD_W,
  WORLD_H,
  BALL_RADIUS,
  STROKE_THICKNESS,
  SKETCH_PENS,
  createDefaultSandboxLevel
} from './sketchConfig.js';

const { Engine, World, Bodies, Body, Constraint, Events, Query } = Matter;

export const FIXED_DT = 1 / 60;
const MAX_SPEED = 16;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function pointToSegmentDistSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-6) {
    const ox = px - ax;
    const oy = py - ay;
    return { distSq: ox * ox + oy * oy, closestX: ax, closestY: ay };
  }
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  const cx = ax + dx * t;
  const cy = ay + dy * t;
  const ox = px - cx;
  const oy = py - cy;
  return { distSq: ox * ox + oy * oy, closestX: cx, closestY: cy };
}

export function polylineLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    total += Math.hypot(dx, dy);
  }
  return total;
}

export function resamplePolyline(points, spacing = 18) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) return [[points[0][0], points[0][1]]];
  const out = [[points[0][0], points[0][1]]];
  let acc = 0;
  let prev = points[0];
  for (let i = 1; i < points.length; i += 1) {
    let cur = points[i];
    let dx = cur[0] - prev[0];
    let dy = cur[1] - prev[1];
    let segLen = Math.hypot(dx, dy);
    while (acc + segLen >= spacing && segLen > 1e-4) {
      const remain = spacing - acc;
      const ratio = remain / segLen;
      const nx = prev[0] + dx * ratio;
      const ny = prev[1] + dy * ratio;
      out.push([nx, ny]);
      prev = [nx, ny];
      dx = cur[0] - prev[0];
      dy = cur[1] - prev[1];
      segLen = Math.hypot(dx, dy);
      acc = 0;
    }
    acc += segLen;
    prev = cur;
  }
  const last = points[points.length - 1];
  const tail = out[out.length - 1];
  if (Math.hypot(last[0] - tail[0], last[1] - tail[1]) > 4) {
    out.push([last[0], last[1]]);
  }
  return out;
}

export function chaikinSmooth(points, passes = 1) {
  let pts = points.map((p) => [p[0], p[1]]);
  for (let pass = 0; pass < passes; pass += 1) {
    if (pts.length < 3) break;
    const next = [pts[0]];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      next.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
      next.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

export function simplifyPolyline(points, epsilon = 2.5) {
  if (!points || points.length <= 2) return points ? points.map((p) => [p[0], p[1]]) : [];
  let maxDistSq = 0;
  let maxIdx = 0;
  const first = points[0];
  const last = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i += 1) {
    const res = pointToSegmentDistSq(points[i][0], points[i][1], first[0], first[1], last[0], last[1]);
    if (res.distSq > maxDistSq) {
      maxDistSq = res.distSq;
      maxIdx = i;
    }
  }
  if (maxDistSq > epsilon * epsilon) {
    const left = simplifyPolyline(points.slice(0, maxIdx + 1), epsilon);
    const right = simplifyPolyline(points.slice(maxIdx), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [[first[0], first[1]], [last[0], last[1]]];
}

function closestPointOnPolyline(px, py, points) {
  let best = { distSq: Infinity, closestX: px, closestY: py - 1 };
  for (let i = 1; i < points.length; i += 1) {
    const res = pointToSegmentDistSq(px, py, points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]);
    if (res.distSq < best.distSq) best = res;
  }
  return best;
}

export class SketchEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.matterEngine = null;
    this.state = null;
    this.dtAccumulator = 0;
    this.lastRunStrokes = [];
    this.sandboxTemplate = createDefaultSandboxLevel();
    this._bodyToStroke = new Map();
    this._bodyToHero = new Map();
    this._bodyToBoulder = new Map();
    this._bodyToBumper = new Map();
    this._jellyCooldowns = new Map();
    this._portalCooldowns = new Map();
    this._nextStrokeId = 1;
  }

  _cloneLevel(levelConfig) {
    return JSON.parse(JSON.stringify(levelConfig));
  }

  loadLevel(levelConfig, { preserveGhost = false, isSandbox = false } = {}) {
    const cfg = this._cloneLevel(levelConfig);
    if (!preserveGhost) {
      this.lastRunStrokes = [];
    }

    this.matterEngine = Engine.create({
      gravity: { x: 0, y: 1, scale: 0.001 },
      positionIterations: 8,
      velocityIterations: 6
    });

    this.dtAccumulator = 0;
    this._bodyToStroke.clear();
    this._bodyToHero.clear();
    this._bodyToBoulder.clear();
    this._bodyToBumper.clear();
    this._jellyCooldowns.clear();
    this._portalCooldowns.clear();

    const platforms = (cfg.platforms || []).map((p, idx) => {
      const body = Bodies.rectangle(p.x, p.y, p.w, p.h, {
        isStatic: true,
        angle: p.angle || 0,
        friction: 0.95,
        frictionStatic: 1.2,
        restitution: 0.12,
        label: 'platform'
      });
      World.add(this.matterEngine.world, body);
      return { ...p, id: p.id || `plat_${idx}`, body };
    });

    const heroes = (cfg.heroes || []).map((h, idx) => {
      const body = Bodies.circle(h.x, h.y, BALL_RADIUS, {
        friction: 0.02,
        frictionStatic: 0.04,
        frictionAir: 0.0012,
        restitution: 0.25,
        density: 0.0018,
        label: 'hero'
      });
      if (h.vx || h.vy) {
        Body.setVelocity(body, { x: h.vx || 0, y: h.vy || 0 });
      }
      World.add(this.matterEngine.world, body);
      const heroObj = {
        id: h.id || (idx === 0 ? 'youyou' : 'baba'),
        spawnX: h.x,
        spawnY: h.y,
        x: h.x,
        y: h.y,
        vx: 0,
        vy: 0,
        angle: 0,
        expression: 'normal',
        airTime: 0,
        nudgeAnim: 0,
        _nudgeCooldownUntil: 0,
        body
      };
      this._bodyToHero.set(body.id, heroObj);
      return heroObj;
    });

    const boulders = (cfg.boulders || []).map((b, idx) => {
      const r = b.r || 28;
      const body = Bodies.circle(b.x, b.y, r, {
        density: 0.0008,
        friction: 0.2,
        frictionAir: 0.004,
        restitution: 0.2,
        label: 'boulder'
      });
      World.add(this.matterEngine.world, body);
      const obj = { id: `boulder_${idx}`, x: b.x, y: b.y, r, angle: 0, body };
      this._bodyToBoulder.set(body.id, obj);
      return obj;
    });

    const seesaws = (cfg.seesaws || []).map((s, idx) => {
      const len = s.len || 260;
      const thickness = s.thickness || 14;
      const body = Bodies.rectangle(s.x, s.y, len, thickness, {
        density: 0.001,
        friction: 0.4,
        frictionAir: 0.015,
        restitution: 0.12,
        angle: s.angle || 0,
        label: 'seesaw'
      });
      const pivot = Constraint.create({
        pointA: { x: s.x, y: s.y },
        bodyB: body,
        stiffness: 1,
        length: 0
      });
      World.add(this.matterEngine.world, [body, pivot]);
      return {
        id: s.id || `seesaw_${idx}`,
        x: s.x,
        y: s.y,
        len,
        thickness,
        angle: s.angle || 0,
        body,
        pivot
      };
    });

    const gates = (cfg.gates || []).map((g, idx) => {
      const body = Bodies.rectangle(g.x, g.y, g.w || 22, g.h || 110, {
        isStatic: true,
        friction: 0.3,
        restitution: 0.1,
        label: 'gate'
      });
      World.add(this.matterEngine.world, body);
      return {
        id: g.id || `gate_${idx}`,
        x: g.x,
        y: g.y,
        w: g.w || 22,
        h: g.h || 110,
        isOpen: false,
        openAnim: 0,
        body
      };
    });

    const bumpers = (cfg.bumpers || []).map((bm, idx) => {
      const r = bm.r || 24;
      const body = Bodies.circle(bm.x, bm.y, r, {
        isStatic: true,
        restitution: 0.9,
        friction: 0.02,
        label: 'bumper'
      });
      World.add(this.matterEngine.world, body);
      const obj = {
        id: bm.id || `bumper_${idx}`,
        x: bm.x,
        y: bm.y,
        r,
        impulse: bm.impulse || 11.2,
        pulse: 0,
        body
      };
      this._bodyToBumper.set(body.id, obj);
      return obj;
    });

    const stars = (cfg.stars || []).map((st, idx) => ({
      id: `star_${idx}`,
      x: st.x,
      y: st.y,
      collected: false,
      popAnim: 0
    }));

    const switches = (cfg.switches || []).map((sw, idx) => ({
      id: sw.id || `sw_${idx}`,
      x: sw.x,
      y: sw.y,
      w: sw.w || 56,
      h: sw.h || 16,
      targetGateId: sw.targetGateId,
      pressed: false
    }));

    const fans = (cfg.fans || []).map((f, idx) => ({
      id: `fan_${idx}`,
      x: f.x,
      y: f.y,
      w: f.w || 200,
      h: f.h || 140,
      dirX: f.dirX ?? 1,
      dirY: f.dirY ?? 0,
      power: f.power ?? 0.0022,
      bladePhase: 0
    }));

    const portals = (cfg.portals || []).map((pt, idx) => ({
      id: pt.id || `portal_${idx}`,
      x: pt.x,
      y: pt.y,
      r: pt.r || 26,
      targetX: pt.targetX,
      targetY: pt.targetY,
      color: pt.color || '#2563EB',
      spin: 0
    }));

    const hazards = (cfg.hazards || []).map((hz, idx) => ({
      id: `hazard_${idx}`,
      kind: hz.kind || 'spike',
      x: hz.x,
      y: hz.y,
      w: hz.w || 80,
      h: hz.h || 20
    }));

    this.state = {
      level: cfg,
      isSandbox,
      phase: 'plan', // 'plan' | 'run' | 'won' | 'lost'
      lostReason: '',
      time: 0,
      simTime: 0,
      pens: cfg.pens || ['wood', 'jelly', 'balloon'],
      maxInk: cfg.maxInk || 1600,
      parInk: cfg.parInk || 400,
      inkUsed: 0,
      winMode: cfg.winMode || 'goal',
      goal: cfg.goal ? { ...cfg.goal, r: cfg.goal.r || 34 } : null,
      heroes,
      platforms,
      boulders,
      seesaws,
      switches,
      gates,
      fans,
      portals,
      hazards,
      bumpers,
      stars,
      starsCollected: 0,
      strokes: [],
      activeStroke: null,
      ghostStrokes: preserveGhost ? this.lastRunStrokes.map((s) => ({ ...s, points: s.points.map((p) => [...p]) })) : [],
      hintVisible: false,
      hintAnimTime: 0,
      particles: [],
      floatingTexts: [],
      nudgesLeft: 2,
      maxNudges: 2,
      stallTime: 0,
      isStalled: false,
      inkMaster: false
    };

    this._bindCollisions();
    return this.state;
  }

  _bindCollisions() {
    Events.on(this.matterEngine, 'collisionStart', (event) => {
      if (!this.state || this.state.phase !== 'run') return;
      for (const pair of event.pairs) {
        const pA = pair.bodyA.parent || pair.bodyA;
        const pB = pair.bodyB.parent || pair.bodyB;
        this._handleCollisionPair(pA, pB, true);
        this._handleCollisionPair(pB, pA, true);
      }
    });
    Events.on(this.matterEngine, 'collisionActive', (event) => {
      if (!this.state || this.state.phase !== 'run') return;
      for (const pair of event.pairs) {
        const pA = pair.bodyA.parent || pair.bodyA;
        const pB = pair.bodyB.parent || pair.bodyB;
        this._handleCollisionPair(pA, pB, false);
        this._handleCollisionPair(pB, pA, false);
      }
    });
  }

  _handleCollisionPair(bodyA, bodyB, isStart = true) {
    const hero = this._bodyToHero.get(bodyA.id);
    const boulder = this._bodyToBoulder.get(bodyA.id);
    const ball = hero || boulder;
    if (!ball) {
      if (isStart) {
        const strokeA = this._bodyToStroke.get(bodyA.id);
        if (strokeA && strokeA.pen === 'wood') {
          const speed = Math.hypot(bodyA.velocity.x, bodyA.velocity.y);
          if (speed > 2.2) {
            this.onEvent('woodHit', clamp(speed / 10, 0.25, 1));
          }
        }
      }
      return;
    }

    const strokeB = this._bodyToStroke.get(bodyB.id);
    if (isStart && strokeB && strokeB.pen === 'jelly') {
      const key = `${bodyA.id}_${strokeB.id}`;
      const lastAt = this._jellyCooldowns.get(key) ?? -1;
      if (this.state.simTime - lastAt < 0.08) return;
      this._jellyCooldowns.set(key, this.state.simTime);

      const closest = closestPointOnPolyline(bodyA.position.x, bodyA.position.y, strokeB.points);
      let nx = bodyA.position.x - closest.closestX;
      let ny = bodyA.position.y - closest.closestY;
      const dist = Math.hypot(nx, ny);
      if (dist > 1e-4) {
        nx /= dist;
        ny /= dist;
      } else {
        nx = 0;
        ny = -1;
      }
      // Prefer bouncing upward if ball hit near top/side horizontally
      const vx = bodyA.velocity.x;
      const vy = bodyA.velocity.y;
      const vn = vx * nx + vy * ny;
      const incoming = Math.max(0, -vn);
      const targetSpeed = clamp(Math.max(incoming * 1.15, 10.2), 10.2, 14.2);
      const tx = vx - vn * nx;
      const ty = vy - vn * ny;
      let newVx = nx * targetSpeed + tx * 0.72;
      let newVy = ny * targetSpeed + ty * 0.72;
      const mag = Math.hypot(newVx, newVy);
      if (mag > MAX_SPEED) {
        newVx = (newVx / mag) * MAX_SPEED;
        newVy = (newVy / mag) * MAX_SPEED;
      }
      Body.setVelocity(bodyA, { x: newVx, y: newVy });
      strokeB.wobble = 1.0;
      this._emitParticles(closest.closestX, closest.closestY, SKETCH_PENS.jelly.color, 10);
      this.onEvent('bounceJelly');
      return;
    }

    const bumperB = this._bodyToBumper.get(bodyB.id);
    if (isStart && bumperB) {
      let nx = bodyA.position.x - bumperB.x;
      let ny = bodyA.position.y - bumperB.y;
      const dist = Math.hypot(nx, ny) || 1;
      nx /= dist;
      ny /= dist;
      const speed = bumperB.impulse || 11.2;
      Body.setVelocity(bodyA, {
        x: clamp(nx * speed, -MAX_SPEED, MAX_SPEED),
        y: clamp(ny * speed, -MAX_SPEED, MAX_SPEED)
      });
      bumperB.pulse = 1.0;
      this._emitParticles(bumperB.x + nx * bumperB.r, bumperB.y + ny * bumperB.r, '#EF4444', 12);
      this.onEvent('bumper');
      return;
    }

    if (strokeB && strokeB.pen === 'wood') {
      if (isStart) {
        const speed = Math.hypot(bodyA.velocity.x - bodyB.velocity.x, bodyA.velocity.y - bodyB.velocity.y);
        if (speed > 2.4) {
          this.onEvent('woodHit', clamp(speed / 10, 0.2, 1));
        }
      }
      if (hero && strokeB.points.length >= 2) {
        // Smoothly climb onto the thin lip of a wood bridge when approaching either endpoint laterally
        const pStart = strokeB.points[0];
        const pSecond = strokeB.points[1];
        const pPrev = strokeB.points[strokeB.points.length - 2];
        const pEnd = strokeB.points[strokeB.points.length - 1];
        const shiftX = strokeB.body.position.x - strokeB.originPos.x;
        const shiftY = strokeB.body.position.y - strokeB.originPos.y;
        const sx = pStart[0] + shiftX;
        const sy = pStart[1] + shiftY;
        const ex = pEnd[0] + shiftX;
        const ey = pEnd[1] + shiftY;
        const inCooldown = hero._woodClimbUntil && this.state.simTime < hero._woodClimbUntil;
        const isOpenBridge = Math.hypot(pEnd[0] - pStart[0], pEnd[1] - pStart[1]) > 35;
        if (!inCooldown && isOpenBridge && Math.abs(bodyA.velocity.x) < 0.85 && Math.abs(bodyA.velocity.y) < 1.8) {
          const nearStart = Math.hypot(bodyA.position.x - sx, bodyA.position.y - sy) < BALL_RADIUS + 16 && bodyA.position.y < sy + 2;
          const nearEnd = Math.hypot(bodyA.position.x - ex, bodyA.position.y - ey) < BALL_RADIUS + 16 && bodyA.position.y < ey + 2;
          if (nearStart && (bodyA.position.x - sx) * (pSecond[0] - pStart[0]) < 0 && bodyA.velocity.x * (pSecond[0] - pStart[0]) >= 0) {
            const dir = Math.sign(pSecond[0] - pStart[0]) || 1;
            hero._pendingWoodClimb = { dir, minVx: Math.max(Math.abs(bodyA.velocity.x) * 1.15, 1.55) };
          } else if (nearEnd && (bodyA.position.x - ex) * (pPrev[0] - pEnd[0]) < 0 && bodyA.velocity.x * (pPrev[0] - pEnd[0]) >= 0) {
            const dir = Math.sign(pPrev[0] - pEnd[0]) || 1;
            hero._pendingWoodClimb = { dir, minVx: Math.max(Math.abs(bodyA.velocity.x) * 1.15, 1.55) };
          }
        }
      }
    }
  }

  _isNearAnyHero(x, y) {
    if (!this.state) return false;
    const minDist = BALL_RADIUS + STROKE_THICKNESS * 0.65;
    for (const h of this.state.heroes) {
      const hx = h.body ? h.body.position.x : h.x;
      const hy = h.body ? h.body.position.y : h.y;
      if (Math.hypot(x - hx, y - hy) < minDist) {
        return true;
      }
    }
    return false;
  }

  beginStroke(pen, x, y) {
    if (!this.state) return false;
    if (this.state.phase === 'won' || this.state.phase === 'lost') return false;
    if (!this.state.pens.includes(pen)) return false;
    if (this.state.inkUsed >= this.state.maxInk - 14) return false;

    const cx = clamp(x, 8, WORLD_W - 8);
    const cy = clamp(y, 8, WORLD_H - 8);
    if (this._isNearAnyHero(cx, cy)) return false;

    this.state.activeStroke = {
      pen,
      rawPoints: [[cx, cy]],
      length: 0
    };
    return true;
  }

  extendStroke(x, y) {
    const active = this.state?.activeStroke;
    if (!active) return false;
    const cx = clamp(x, 8, WORLD_W - 8);
    const cy = clamp(y, 8, WORLD_H - 8);
    const prev = active.rawPoints[active.rawPoints.length - 1];
    const segLen = Math.hypot(cx - prev[0], cy - prev[1]);
    if (segLen < 6) return false;
    if (this._isNearAnyHero(cx, cy)) return false;

    const remainInk = Math.max(0, this.state.maxInk - this.state.inkUsed - active.length);
    if (remainInk <= 4) return false;

    let nx = cx;
    let ny = cy;
    let added = segLen;
    if (segLen > remainInk) {
      const ratio = remainInk / segLen;
      nx = prev[0] + (cx - prev[0]) * ratio;
      ny = prev[1] + (cy - prev[1]) * ratio;
      added = remainInk;
    }

    active.rawPoints.push([nx, ny]);
    active.length += added;
    this.onEvent('drawTick', active.pen);
    return true;
  }

  finishStroke() {
    const active = this.state?.activeStroke;
    if (!active) return null;
    this.state.activeStroke = null;
    if (active.rawPoints.length < 2 || active.length < 14) return null;
    return this.addCompleteStroke(active.pen, active.rawPoints);
  }

  cancelActiveStroke() {
    if (this.state) {
      this.state.activeStroke = null;
    }
  }

  addCompleteStroke(pen, rawPoints, { bypassInk = false } = {}) {
    if (!this.state || !rawPoints || rawPoints.length < 2) return null;
    if (!bypassInk && !this.state.pens.includes(pen)) return null;

    const smoothed = rawPoints.length >= 3 ? chaikinSmooth(rawPoints, 1) : rawPoints;
    const resampled = resamplePolyline(smoothed, 28);
    const points = simplifyPolyline(resampled, 2.5);
    const len = polylineLength(points);
    if (len < 14) return null;

    if (!bypassInk && this.state.inkUsed + len > this.state.maxInk + 40) {
      return null;
    }

    const body = this._createStrokeBody(pen, points);
    if (!body) return null;

    let finalPoints = points;
    if (pen === 'wood' || pen === 'balloon') {
      const shift = this._depenetrateBody(body);
      if (shift.x !== 0 || shift.y !== 0) {
        finalPoints = points.map((p) => [p[0] + shift.x, p[1] + shift.y]);
      }
    }
    if (pen === 'balloon') {
      Body.setInertia(body, Infinity);
    }

    World.add(this.matterEngine.world, body);

    const strokeObj = {
      id: `stroke_${this._nextStrokeId++}`,
      pen,
      points: finalPoints,
      rawPoints: rawPoints.map((p) => [p[0], p[1]]),
      length: len,
      wobble: 0,
      originPos: { x: body.position.x, y: body.position.y },
      originAngle: body.angle,
      body
    };

    this._bodyToStroke.set(body.id, strokeObj);
    this.state.strokes.push(strokeObj);
    this.state.inkUsed += Math.round(len);
    if (this.state.phase === 'run') {
      this.state.stallTime = 0;
      if (this.state.isStalled) {
        this.state.isStalled = false;
        this.onEvent('unstalled');
      }
    }
    this.onEvent('strokeSolidify', pen);
    return strokeObj;
  }

  nudgeHeroAt(x, y) {
    if (!this.state || this.state.phase !== 'run' || this.state.nudgesLeft <= 0) return false;
    const maxDist = BALL_RADIUS + 26;
    let bestHero = null;
    let bestDist = Infinity;
    for (const h of this.state.heroes) {
      if (!h.body) continue;
      const dist = Math.hypot(x - h.body.position.x, y - h.body.position.y);
      if (dist <= maxDist && dist < bestDist) {
        bestDist = dist;
        bestHero = h;
      }
    }
    if (!bestHero) return false;
    const speed = Math.hypot(bestHero.body.velocity.x, bestHero.body.velocity.y);
    if (speed >= 1.35 || this.state.simTime < (bestHero._nudgeCooldownUntil || 0)) return false;

    let dir = 1;
    if (this.state.winMode === 'reunite' && this.state.heroes.length >= 2) {
      const other = this.state.heroes.find((candidate) => candidate !== bestHero);
      if (other) {
        dir = Math.sign(other.x - bestHero.x) || 1;
      }
    } else if (this.state.goal) {
      dir = Math.sign(this.state.goal.x - bestHero.x) || 1;
    }

    Body.setVelocity(bestHero.body, {
      x: dir * 3.2,
      y: Math.min(bestHero.body.velocity.y, -1.9)
    });
    this.state.nudgesLeft -= 1;
    bestHero._nudgeCooldownUntil = this.state.simTime + 0.55;
    bestHero.nudgeAnim = 1.0;
    bestHero.expression = 'excited';
    bestHero.vx = bestHero.body.velocity.x;
    bestHero.vy = bestHero.body.velocity.y;
    this.state.stallTime = 0;
    if (this.state.isStalled) {
      this.state.isStalled = false;
      this.onEvent('unstalled');
    }
    this.state.floatingTexts.push({
      x: bestHero.x,
      y: bestHero.y - 28,
      text: '嘿咻!',
      life: 0.72,
      maxLife: 0.72
    });
    this._emitParticles(bestHero.x - dir * 14, bestHero.y + 8, '#D95F28', 8);
    this.onEvent('nudge', { heroId: bestHero.id, nudgesLeft: this.state.nudgesLeft });
    return true;
  }

  _depenetrateBody(body) {
    if (!this.state) return { x: 0, y: 0 };
    const staticBodies = [];
    for (const p of this.state.platforms) if (p.body) staticBodies.push(p.body);
    for (const g of this.state.gates) if (g.body && !g.isOpen) staticBodies.push(g.body);
    if (staticBodies.length === 0) return { x: 0, y: 0 };

    let totalX = 0;
    let totalY = 0;
    for (let iter = 0; iter < 3; iter += 1) {
      const collisions = Query.collides(body, staticBodies);
      if (!collisions || collisions.length === 0) break;
      let moveX = 0;
      let moveY = 0;
      for (const col of collisions) {
        if (!col.collided || !col.penetration) continue;
        if (col.depth > 26) continue;
        const staticBody = col.bodyA.isStatic ? col.bodyA : col.bodyB;
        let sx = col.parentA ? body.position.x : body.position.x;
        let sy = body.position.y;
        if (col.supports && col.supports.length > 0) {
          let sumX = 0;
          let sumY = 0;
          let count = 0;
          for (const sp of col.supports) {
            if (!sp) continue;
            sumX += sp.x;
            sumY += sp.y;
            count += 1;
          }
          if (count > 0) {
            sx = sumX / count;
            sy = sumY / count;
          }
        }
        const pBounds = staticBody.bounds;
        const bw = pBounds.max.x - pBounds.min.x;
        const bh = pBounds.max.y - pBounds.min.y;
        let px = col.penetration.x;
        let py = col.penetration.y;
        if (bw > bh * 1.25 && Math.abs(staticBody.angle) < 0.7) {
          const surfY = staticBody.position.y + Math.tan(staticBody.angle) * (sx - staticBody.position.x);
          if (sy <= surfY + 12) {
            px = 0;
            py = -Math.abs(py);
          } else {
            py = Math.abs(py);
          }
        } else {
          const dx = sx - staticBody.position.x;
          const dy = sy - staticBody.position.y;
          if (px * dx + py * dy < 0) {
            px = -px;
            py = -py;
          }
        }
        if (Math.abs(px) > Math.abs(moveX)) moveX = px;
        if (Math.abs(py) > Math.abs(moveY)) moveY = py;
      }
      if (Math.abs(moveX) < 0.05 && Math.abs(moveY) < 0.05) break;
      const dxStep = moveX * 1.05;
      const dyStep = moveY * 1.05;
      Body.translate(body, { x: dxStep, y: dyStep });
      totalX += dxStep;
      totalY += dyStep;
    }
    return { x: totalX, y: totalY };
  }

  _createStrokeBody(pen, points) {
    const isStatic = pen === 'jelly';
    const density = pen === 'balloon' ? 0.0022 : pen === 'wood' ? 0.0022 : 0.002;
    const friction = pen === 'jelly' ? 0.05 : pen === 'balloon' ? 0.05 : 0.95;
    const frictionStatic = pen === 'jelly' ? 0.05 : pen === 'balloon' ? 0.08 : 1.2;
    const restitution = pen === 'jelly' ? 0.95 : pen === 'balloon' ? 0.15 : 0.08;
    const frictionAir = pen === 'balloon' ? 0.048 : 0.01;

    const partOpts = {
      isStatic,
      density,
      friction,
      frictionStatic,
      restitution,
      frictionAir,
      slop: 0.02,
      label: `stroke_${pen}`
    };

    const parts = [];
    for (let i = 1; i < points.length; i += 1) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const segLen = Math.hypot(dx, dy);
      if (segLen < 1) continue;
      const cx = (p0[0] + p1[0]) * 0.5;
      const cy = (p0[1] + p1[1]) * 0.5;
      const angle = Math.atan2(dy, dx);
      parts.push(
        Bodies.rectangle(cx, cy, segLen + 2, STROKE_THICKNESS, {
          ...partOpts,
          angle
        })
      );
      if (i === 1) {
        parts.push(Bodies.circle(p0[0], p0[1], STROKE_THICKNESS * 0.45, partOpts));
      }
      if (i === points.length - 1 || points.length > 2) {
        parts.push(Bodies.circle(p1[0], p1[1], STROKE_THICKNESS * 0.45, partOpts));
      }
    }

    if (parts.length === 0) return null;

    return Body.create({
      parts,
      isStatic,
      friction,
      frictionStatic,
      restitution,
      frictionAir,
      slop: 0.02,
      label: `stroke_${pen}`
    });
  }

  undoLastStroke() {
    if (!this.state || this.state.strokes.length === 0) return false;
    if (this.state.phase === 'won' || this.state.phase === 'lost') return false;
    const removed = this.state.strokes.pop();
    this._removeStroke(removed);
    this.onEvent('erase');
    return true;
  }

  eraseStrokeAt(x, y) {
    if (!this.state) return false;
    if (this.state.phase === 'won' || this.state.phase === 'lost') return false;

    const hitRadiusSq = (STROKE_THICKNESS + 18) * (STROKE_THICKNESS + 18);
    for (let idx = this.state.strokes.length - 1; idx >= 0; idx -= 1) {
      const s = this.state.strokes[idx];
      let hit = false;

      if (s.body && this.state.phase === 'run') {
        const hits = Query.point(s.body.parts.slice(1), { x, y });
        if (hits.length > 0) hit = true;
      }
      if (!hit) {
        // Transform local pointer into stroke's original frame when dynamic
        let lx = x;
        let ly = y;
        if (s.body && s.originPos) {
          const dx = x - s.body.position.x;
          const dy = y - s.body.position.y;
          const da = -(s.body.angle - s.originAngle);
          const cos = Math.cos(da);
          const sin = Math.sin(da);
          lx = s.originPos.x + dx * cos - dy * sin;
          ly = s.originPos.y + dx * sin + dy * cos;
        }
        const closest = closestPointOnPolyline(lx, ly, s.points);
        if (closest.distSq <= hitRadiusSq) hit = true;
      }

      if (hit) {
        this.state.strokes.splice(idx, 1);
        this._removeStroke(s);
        this._emitParticles(x, y, SKETCH_PENS[s.pen]?.color || '#666', 10);
        if (this.state.phase === 'run') {
          this.state.stallTime = 0;
          if (this.state.isStalled) {
            this.state.isStalled = false;
            this.onEvent('unstalled');
          }
        }
        this.onEvent('erase');
        return true;
      }
    }
    return false;
  }

  _removeStroke(stroke) {
    if (!stroke) return;
    if (stroke.body) {
      this._bodyToStroke.delete(stroke.body.id);
      World.remove(this.matterEngine.world, stroke.body);
    }
    this.state.inkUsed = Math.max(0, this.state.inkUsed - Math.round(stroke.length));
  }

  clearAllStrokes() {
    if (!this.state || this.state.strokes.length === 0) return false;
    if (this.state.phase === 'won' || this.state.phase === 'lost') return false;
    while (this.state.strokes.length > 0) {
      const s = this.state.strokes.pop();
      this._removeStroke(s);
    }
    this.state.inkUsed = 0;
    this.onEvent('erase');
    return true;
  }

  toggleHint() {
    if (!this.state) return false;
    this.state.hintVisible = !this.state.hintVisible;
    this.state.hintAnimTime = 0;
    return this.state.hintVisible;
  }

  startRun() {
    if (!this.state || this.state.phase !== 'plan') return false;
    this.state.activeStroke = null;
    this.lastRunStrokes = this.state.strokes.map((s) => ({
      pen: s.pen,
      points: s.points.map((p) => [p[0], p[1]])
    }));
    this.state.phase = 'run';
    this.onEvent('go');
    return true;
  }

  retryLevel() {
    if (!this.state) return null;
    const levelCfg = this.state.isSandbox ? this.sandboxTemplate : this.state.level;
    const isSandbox = this.state.isSandbox;
    const hadStrokes = this.state.strokes.length > 0;
    if (hadStrokes && this.state.phase === 'plan') {
      this.lastRunStrokes = this.state.strokes.map((s) => ({
        pen: s.pen,
        points: s.points.map((p) => [p[0], p[1]])
      }));
    }
    return this.loadLevel(levelCfg, {
      preserveGhost: this.lastRunStrokes.length > 0,
      isSandbox
    });
  }

  loadSandbox() {
    return this.loadLevel(this.sandboxTemplate, { preserveGhost: false, isSandbox: true });
  }

  addSandboxItem(toolId, x, y) {
    const cx = clamp(x, 60, WORLD_W - 60);
    const cy = clamp(y, 60, WORLD_H - 40);
    const tpl = this.sandboxTemplate;
    if (toolId === 'platform') {
      tpl.platforms.push({ x: cx, y: cy, w: 180, h: 24, angle: 0 });
    } else if (toolId === 'star') {
      if (tpl.stars.length >= 6) tpl.stars.shift();
      tpl.stars.push({ x: cx, y: cy });
    } else if (toolId === 'seesaw') {
      tpl.seesaws.push({ x: cx, y: cy, len: 240, thickness: 14, angle: 0 });
    } else if (toolId === 'fan') {
      tpl.fans.push({ x: cx, y: cy, w: 200, h: 130, dirX: 1, dirY: -0.25, power: 0.0022 });
    } else if (toolId === 'bumper') {
      tpl.bumpers.push({ x: cx, y: cy, r: 24, impulse: 11.2 });
    } else if (toolId === 'spike') {
      tpl.hazards.push({ kind: 'spike', x: cx, y: cy, w: 110, h: 20 });
    } else if (toolId === 'eraseItem') {
      return this.removeSandboxItemAt(cx, cy);
    } else {
      return false;
    }
    this.loadSandbox();
    return true;
  }

  removeSandboxItemAt(x, y) {
    const tpl = this.sandboxTemplate;
    const lists = [
      { arr: tpl.stars, r: 28 },
      { arr: tpl.bumpers, r: 34 },
      { arr: tpl.seesaws, r: 90 },
      { arr: tpl.fans, r: 80 },
      { arr: tpl.hazards, r: 60 },
      { arr: tpl.platforms, r: 85, minKeep: 1 }
    ];
    for (const item of lists) {
      const minKeep = item.minKeep || 0;
      for (let i = item.arr.length - 1; i >= minKeep; i -= 1) {
        const obj = item.arr[i];
        if (Math.hypot(x - obj.x, y - obj.y) <= item.r) {
          item.arr.splice(i, 1);
          this.loadSandbox();
          return true;
        }
      }
    }
    return false;
  }

  resetSandbox() {
    this.sandboxTemplate = createDefaultSandboxLevel();
    return this.loadSandbox();
  }

  step(dt) {
    if (!this.state) return;
    const clampedDt = Math.min(Math.max(0, dt || 0), 0.05);
    this.state.time += clampedDt;
    if (this.state.hintVisible) {
      this.state.hintAnimTime += clampedDt;
    }

    this._updateVisuals(clampedDt);

    if (this.state.phase !== 'run') return;

    this.dtAccumulator += clampedDt;
    while (this.dtAccumulator >= FIXED_DT) {
      this.dtAccumulator -= FIXED_DT;
      if (this.state.phase !== 'run') break;
      this._stepPhysicsTick();
    }
  }

  _stepPhysicsTick() {
    this.state.simTime += FIXED_DT;
    this._applyForces();
    Engine.update(this.matterEngine, FIXED_DT * 1000);
    for (const h of this.state.heroes) {
      if (h._pendingWoodClimb && h.body) {
        Body.setVelocity(h.body, {
          x: h._pendingWoodClimb.dir * h._pendingWoodClimb.minVx,
          y: Math.min(h.body.velocity.y, -2.5)
        });
        h._woodClimbUntil = this.state.simTime + 0.25;
        h._pendingWoodClimb = null;
      }
    }
    this._postStepClamp();
    this._syncDynamicPositions();
    this._checkGameplayMechanisms();
  }

  _applyForces() {
    const gy = this.matterEngine.gravity.y * this.matterEngine.gravity.scale;

    // Balloon stroke upward buoyancy
    for (const s of this.state.strokes) {
      if (s.pen === 'balloon' && s.body) {
        Body.applyForce(s.body, s.body.position, {
          x: 0,
          y: -3.1 * gy * s.body.mass
        });
      }
    }

    // Fan directional forces on all dynamic bodies
    if (this.state.fans.length > 0) {
      const dynamicBodies = [];
      for (const h of this.state.heroes) if (h.body) dynamicBodies.push(h.body);
      for (const b of this.state.boulders) if (b.body) dynamicBodies.push(b.body);
      for (const s of this.state.strokes) {
        if (s.body && !s.body.isStatic) dynamicBodies.push(s.body);
      }

      for (const fan of this.state.fans) {
        const minX = fan.x - fan.w * 0.5;
        const maxX = fan.x + fan.w * 0.5;
        const minY = fan.y - fan.h * 0.5;
        const maxY = fan.y + fan.h * 0.5;
        for (const body of dynamicBodies) {
          const bx = body.position.x;
          const by = body.position.y;
          if (bx >= minX && bx <= maxX && by >= minY && by <= maxY) {
            Body.applyForce(body, body.position, {
              x: fan.dirX * fan.power * body.mass,
              y: fan.dirY * fan.power * body.mass
            });
          }
        }
      }
    }
  }

  _postStepClamp() {
    const clampBody = (b, isBalloon = false) => {
      if (!b || b.isStatic) return;
      let vx = b.velocity.x;
      let vy = b.velocity.y;
      if (isBalloon) {
        vx *= 0.45;
        if (vy < -4.8) vy = -4.8;
        Body.setAngularVelocity(b, 0);
      }
      const speed = Math.hypot(vx, vy);
      if (speed > MAX_SPEED) {
        const scale = MAX_SPEED / speed;
        vx *= scale;
        vy *= scale;
      }
      if (vx !== b.velocity.x || vy !== b.velocity.y) {
        Body.setVelocity(b, { x: vx, y: vy });
      }
    };

    for (const h of this.state.heroes) clampBody(h.body, false);
    for (const b of this.state.boulders) clampBody(b.body, false);
    for (const s of this.state.strokes) clampBody(s.body, s.pen === 'balloon');
  }

  _syncDynamicPositions() {
    for (const h of this.state.heroes) {
      if (!h.body) continue;
      h.x = h.body.position.x;
      h.y = h.body.position.y;
      h.vx = h.body.velocity.x;
      h.vy = h.body.velocity.y;
      h.angle = h.body.angle;
      const speed = Math.hypot(h.vx, h.vy);
      if ((Math.abs(h.vy) > 4.5 && speed > 5) || (h.nudgeAnim || 0) > 0.25) {
        h.expression = 'excited';
      } else if (this.state.isStalled && speed < 0.45) {
        h.expression = 'puzzled';
      } else {
        h.expression = 'normal';
      }
    }
    for (const b of this.state.boulders) {
      if (!b.body) continue;
      b.x = b.body.position.x;
      b.y = b.body.position.y;
      b.angle = b.body.angle;
    }
  }

  _checkGameplayMechanisms() {
    // 1. Stars collection
    for (const star of this.state.stars) {
      if (star.collected) continue;
      for (const h of this.state.heroes) {
        if (Math.hypot(h.x - star.x, h.y - star.y) <= BALL_RADIUS + 20) {
          star.collected = true;
          star.popAnim = 1;
          this.state.starsCollected += 1;
          this._emitParticles(star.x, star.y, '#F59E0B', 14);
          this.onEvent('star', this.state.starsCollected);
          break;
        }
      }
    }

    // 2. Switches & Gates
    if (this.state.switches.length > 0) {
      const activators = [];
      for (const h of this.state.heroes) {
        if (h.body) activators.push(h.body);
      }
      for (const b of this.state.boulders) {
        if (b.body) activators.push(b.body);
      }
      for (const s of this.state.strokes) {
        if (s.body && !s.body.isStatic) activators.push(s.body);
      }

      for (const sw of this.state.switches) {
        if (sw.pressed) continue;
        const pad = {
          minX: sw.x - sw.w * 0.5 - 6,
          maxX: sw.x + sw.w * 0.5 + 6,
          minY: sw.y - sw.h - 10,
          maxY: sw.y + sw.h + 10
        };
        const triggered = activators.some((body) => {
          const b = body.bounds;
          return (
            b.max.x >= pad.minX &&
            b.min.x <= pad.maxX &&
            b.max.y >= pad.minY &&
            b.min.y <= pad.maxY
          );
        });
        if (triggered) {
          sw.pressed = true;
          const gate = this.state.gates.find((g) => g.id === sw.targetGateId);
          if (gate && !gate.isOpen) {
            gate.isOpen = true;
            if (gate.body) {
              World.remove(this.matterEngine.world, gate.body);
              gate.body = null;
            }
            this._emitParticles(gate.x, gate.y, '#10B981', 16);
          }
          this.onEvent('switch');
        }
      }
    }

    // 3. Portals
    if (this.state.portals.length > 0) {
      const travelers = [];
      for (const h of this.state.heroes) if (h.body) travelers.push(h.body);
      for (const b of this.state.boulders) if (b.body) travelers.push(b.body);

      for (const body of travelers) {
        const lastTp = this._portalCooldowns.get(body.id) ?? -10;
        if (this.state.simTime - lastTp < 0.55) continue;
        for (const pt of this.state.portals) {
          if (Math.hypot(body.position.x - pt.x, body.position.y - pt.y) <= pt.r + 8) {
            const vx = body.velocity.x;
            const vy = body.velocity.y;
            Body.setPosition(body, { x: pt.targetX, y: pt.targetY });
            Body.setVelocity(body, { x: vx, y: vy });
            this._portalCooldowns.set(body.id, this.state.simTime);
            this._emitParticles(pt.x, pt.y, pt.color, 12);
            this._emitParticles(pt.targetX, pt.targetY, pt.color, 14);
            this.onEvent('portal');
            break;
          }
        }
      }
    }

    // 4. Hazards & Out of bounds
    for (const h of this.state.heroes) {
      for (const hz of this.state.hazards) {
        const closestX = clamp(h.x, hz.x - hz.w * 0.5, hz.x + hz.w * 0.5);
        const closestY = clamp(h.y, hz.y - hz.h * 0.5, hz.y + hz.h * 0.5);
        const dist = Math.hypot(h.x - closestX, h.y - closestY);
        if (dist <= BALL_RADIUS - 3) {
          this._triggerLost(hz.kind === 'lava' ? '掉进烫烫熔岩啦！' : '哎呀，扎到小尖刺啦！');
          return;
        }
      }
      if (h.y > WORLD_H + 80 || h.x < -90 || h.x > WORLD_W + 90 || h.y < -180) {
        this._triggerLost('球球飞出画本外太空啦！');
        return;
      }
    }

    // 4b. Stall detection while running
    if (this.state.phase === 'run' && this.state.heroes.length > 0) {
      const allSlow = this.state.heroes.every((h) => Math.hypot(h.vx, h.vy) < 0.35);
      const anyMoving = this.state.heroes.some((h) => Math.hypot(h.vx, h.vy) > 0.7);
      if (allSlow) {
        this.state.stallTime += FIXED_DT;
        if (!this.state.isStalled && this.state.stallTime >= 2.2) {
          this.state.isStalled = true;
          for (const h of this.state.heroes) {
            h.expression = 'puzzled';
          }
          this.onEvent('stalled', { nudgesLeft: this.state.nudgesLeft });
        }
      } else if (anyMoving) {
        this.state.stallTime = 0;
        if (this.state.isStalled) {
          this.state.isStalled = false;
          this.onEvent('unstalled');
        }
      }
    }

    // 5. Win conditions
    if (this.state.winMode === 'reunite' && this.state.heroes.length >= 2) {
      const h0 = this.state.heroes[0];
      const h1 = this.state.heroes[1];
      if (Math.hypot(h0.x - h1.x, h0.y - h1.y) <= BALL_RADIUS * 2.3) {
        this._triggerWon((h0.x + h1.x) * 0.5, (h0.y + h1.y) * 0.5);
      }
    } else if (this.state.goal) {
      const g = this.state.goal;
      for (const h of this.state.heroes) {
        if (Math.hypot(h.x - g.x, h.y - g.y) <= g.r + BALL_RADIUS * 0.7) {
          this._triggerWon(g.x, g.y);
          break;
        }
      }
    }
  }

  _triggerWon(fx, fy) {
    if (!this.state || this.state.phase !== 'run') return;
    this.state.phase = 'won';
    for (const h of this.state.heroes) {
      h.expression = 'happy';
    }
    this.state.inkMaster = this.state.inkUsed <= this.state.parInk;
    this._emitParticles(fx, fy, '#D95F28', 20);
    this._emitParticles(fx, fy, '#F59E0B', 16);
    const starsEarned = Math.max(1, Math.min(3, this.state.starsCollected));
    this.onEvent('victory', {
      stars: starsEarned,
      inkUsed: this.state.inkUsed,
      parInk: this.state.parInk,
      inkMaster: this.state.inkMaster
    });
  }

  _triggerLost(reason) {
    if (!this.state || this.state.phase !== 'run') return;
    this.state.phase = 'lost';
    this.state.lostReason = reason;
    for (const h of this.state.heroes) {
      h.expression = 'oops';
    }
    this.onEvent('oops', reason);
  }

  _emitParticles(x, y, color, count = 10) {
    if (!this.state) return;
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 60 + Math.random() * 140;
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        r: 3 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75
      });
    }
  }

  _updateVisuals(dt) {
    for (const s of this.state.strokes) {
      if (s.wobble > 0) {
        s.wobble = Math.max(0, s.wobble - dt * 3.2);
      }
    }
    for (const bm of this.state.bumpers) {
      if (bm.pulse > 0) {
        bm.pulse = Math.max(0, bm.pulse - dt * 4);
      }
    }
    for (const g of this.state.gates) {
      if (g.isOpen && g.openAnim < 1) {
        g.openAnim = Math.min(1, g.openAnim + dt * 4);
      }
    }
    for (const fan of this.state.fans) {
      fan.bladePhase = (fan.bladePhase + dt * 10) % (Math.PI * 2);
    }
    for (const pt of this.state.portals) {
      pt.spin = (pt.spin + dt * 3.2) % (Math.PI * 2);
    }
    for (let i = this.state.particles.length - 1; i >= 0; i -= 1) {
      const p = this.state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.state.particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
      }
    }
    for (const h of this.state.heroes) {
      if ((h.nudgeAnim || 0) > 0) {
        h.nudgeAnim = Math.max(0, h.nudgeAnim - dt * 3.5);
      }
    }
    for (let i = this.state.floatingTexts.length - 1; i >= 0; i -= 1) {
      const ft = this.state.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.state.floatingTexts.splice(i, 1);
      } else {
        ft.y -= 34 * dt;
      }
    }
  }
}
