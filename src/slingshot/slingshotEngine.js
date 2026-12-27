import Matter from 'matter-js';
import {
  WORLD_W,
  WORLD_H,
  GROUND_Y,
  SLING_X,
  SLING_Y,
  MAX_PULL,
  LAUNCH_SPEED_SCALE,
  SLINGSHOT_BIRDS,
  SLINGSHOT_MATERIALS,
  SLINGSHOT_PIGS
} from './slingshotConfig.js';

const { Engine, World, Bodies, Body, Events } = Matter;

export const FIXED_DT = 1 / 60;
const SETTLE_GRACE_TICKS = 38;
const GRAVITY_Y_STEP = 1.0 * 0.001 * ((1000 / 60) * (1000 / 60));
const AIR_DAMP = 0.99;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export class SlingshotEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.matterEngine = null;
    this.world = null;
    this.accum = 0;
    this.state = null;
  }

  _emit(type, payload = null) {
    try {
      this.onEvent(type, payload);
    } catch {
      // ignore listener errors
    }
  }

  loadLevel(level) {
    if (this.matterEngine) {
      Events.off(this.matterEngine, 'collisionStart');
      World.clear(this.world, false);
      Engine.clear(this.matterEngine);
    }

    this.matterEngine = Engine.create({
      positionIterations: 8,
      velocityIterations: 6
    });
    this.matterEngine.gravity.x = 0;
    this.matterEngine.gravity.y = 1.0;
    this.world = this.matterEngine.world;

    const ground = Bodies.rectangle(WORLD_W * 0.5, GROUND_Y + 40, 3200, 80, {
      isStatic: true,
      friction: 0.92,
      restitution: 0.12,
      label: 'ground'
    });
    World.add(this.world, ground);

    // Indestructible static terrain platforms (cliffs, canyon walls, bunker roofs, floating sky islands)
    const platforms = [];
    for (let i = 0; i < (level.platforms || []).length; i += 1) {
      const pl = level.platforms[i];
      const body = Bodies.rectangle(pl.x, pl.y, pl.w, pl.h, {
        isStatic: true,
        angle: pl.angle || 0,
        friction: 0.9,
        restitution: 0.14,
        label: 'terrain'
      });
      const rec = {
        id: `pl_${i}`,
        x: pl.x,
        y: pl.y,
        w: pl.w,
        h: pl.h,
        style: pl.style || 'grass',
        angle: pl.angle || 0,
        body
      };
      body.__ent = rec;
      body.__kind = 'terrain';
      platforms.push(rec);
      World.add(this.world, body);
    }

    const blocks = [];
    for (let i = 0; i < (level.blocks || []).length; i += 1) {
      const b = level.blocks[i];
      const mat = SLINGSHOT_MATERIALS[b.mat] || SLINGSHOT_MATERIALS.wood;
      const isCircle = b.shape === 'circle' || b.mat === 'boulder';
      const body = isCircle
        ? Bodies.circle(b.x, b.y, b.r || 22, {
            density: mat.density,
            friction: mat.friction,
            frictionAir: 0.008,
            restitution: mat.restitution,
            label: 'block'
          })
        : Bodies.rectangle(b.x, b.y, b.w, b.h, {
            angle: b.angle || 0,
            density: mat.density,
            friction: mat.friction,
            frictionStatic: 0.85,
            frictionAir: 0.01,
            restitution: mat.restitution,
            label: 'block'
          });
      const rec = {
        id: `b_${i}`,
        mat: b.mat,
        shape: isCircle ? 'circle' : 'rect',
        r: b.r || 22,
        w: b.w || (b.r || 22) * 2,
        h: b.h || (b.r || 22) * 2,
        hp: mat.hp,
        maxHp: mat.hp,
        score: mat.score,
        body,
        destroyed: false
      };
      body.__ent = rec;
      body.__kind = 'block';
      blocks.push(rec);
      World.add(this.world, body);
    }

    const pigs = [];
    for (let i = 0; i < (level.pigs || []).length; i += 1) {
      const p = level.pigs[i];
      const cfg = SLINGSHOT_PIGS[p.kind] || SLINGSHOT_PIGS.normal;
      const body = Bodies.circle(p.x, p.y, p.r || cfg.r, {
        density: 0.0018,
        friction: 0.6,
        frictionAir: 0.012,
        restitution: 0.25,
        label: 'pig'
      });
      const rec = {
        id: `p_${i}`,
        kind: p.kind || 'normal',
        r: p.r || cfg.r,
        hp: cfg.hp,
        maxHp: cfg.hp,
        score: cfg.score,
        body,
        popped: false,
        hurtTimer: 0,
        blinkSeed: i * 1.7 + (level.id || 1) * 0.6
      };
      body.__ent = rec;
      body.__kind = 'pig';
      pigs.push(rec);
      World.add(this.world, body);
    }

    const queue = (level.birds || ['red', 'red', 'red']).slice();
    const basePigScore = pigs.reduce((acc, p) => acc + p.score, 0);
    const starThresholds = level.starThresholds || [
      Math.round(basePigScore * 0.9),
      Math.round(basePigScore + 12000),
      Math.round(basePigScore + 22000)
    ];

    this.state = {
      level,
      phase: 'ready',
      tick: 0,
      time: 0,
      score: 0,
      stars: 0,
      starThresholds,
      bonusAwarded: false,
      queue,
      totalBirds: queue.length,
      usedBirds: 0,
      activeBirds: [],
      eggs: [],
      lastTrail: [],
      activeTrail: [],
      blocks,
      platforms,
      pigs,
      initialPigs: pigs.length,
      pullDx: 0,
      pullDy: 0,
      previewPoints: [],
      hintVisible: false,
      hintPoints: [],
      hintAbilityPoint: null,
      flightTicks: 0,
      impacted: false,
      postImpactTicks: 0,
      settleTicks: 0,
      winDelayTicks: 0,
      slingBounce: 0,
      slingBounceVel: 0,
      shakeTime: 0,
      shakeMag: 0,
      particles: [],
      poofs: [],
      shockwaves: [],
      floatingTexts: [],
      pendingExplosions: []
    };

    this._refreshHintPoints();
    this.accum = 0;
    this._bindCollisions();
    return this.state;
  }

  _refreshHintPoints() {
    const s = this.state;
    if (!s || !s.level?.hintShots?.length) {
      if (s) {
        s.hintPoints = [];
        s.hintAbilityPoint = null;
      }
      return;
    }
    const idx = Math.min(s.usedBirds, s.level.hintShots.length - 1);
    const shot = s.level.hintShots[idx];
    if (!shot) {
      s.hintPoints = [];
      s.hintAbilityPoint = null;
      return;
    }
    const pts = this.computeTrajectory(shot.pullDx, shot.pullDy, 26);
    s.hintPoints = pts;
    if (shot.abilityTick != null && pts.length > 0) {
      const markerIdx = Math.max(0, Math.min(pts.length - 1, Math.round(shot.abilityTick / 2) - 1));
      s.hintAbilityPoint = pts[markerIdx] || null;
    } else {
      s.hintAbilityPoint = null;
    }
  }

  _bindCollisions() {
    Events.on(this.matterEngine, 'collisionStart', (event) => {
      const s = this.state;
      if (!s || s.tick < SETTLE_GRACE_TICKS) return;
      for (const pair of event.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const kindA = a.__kind;
        const kindB = b.__kind;

        // Exploding Matilda egg on first contact!
        if (kindA === 'egg' && a.__ent && !a.__ent.exploded) {
          this._triggerEggExplosion(a.__ent);
          continue;
        }
        if (kindB === 'egg' && b.__ent && !b.__ent.exploded) {
          this._triggerEggExplosion(b.__ent);
          continue;
        }

        const rvx = a.velocity.x - b.velocity.x;
        const rvy = a.velocity.y - b.velocity.y;
        const speed = Math.hypot(rvx, rvy);
        if (speed < 1.35) continue;

        if ((kindA === 'bird' && !a.__ent?.impacted) || (kindB === 'bird' && !b.__ent?.impacted)) {
          const birdRec = kindA === 'bird' ? a.__ent : b.__ent;
          if (birdRec) {
            birdRec.impacted = true;
            birdRec.impactTick = s.tick;
            birdRec.dazedTimer = 1.4;
          }
          s.impacted = true;
          this._spawnFeathers(
            birdRec?.body.position.x || SLING_X,
            birdRec?.body.position.y || SLING_Y,
            birdRec?.color || '#e52521',
            7
          );
        }

        const massFactor = (a.isStatic ? 2.4 : clamp(a.mass, 0.8, 4)) + (b.isStatic ? 2.4 : clamp(b.mass, 0.8, 4));
        const rawDmg = speed * (1.55 + massFactor * 0.42);

        if (kindA === 'block' || kindA === 'pig') {
          const bonus = kindB === 'bird' ? this._birdVsMultiplier(b.__ent?.type, a.__ent) : (b.__ent?.mat === 'boulder' ? 1.8 : 1);
          this._damageEntity(kindA, a.__ent, rawDmg * bonus, speed);
        }
        if (kindB === 'block' || kindB === 'pig') {
          const bonus = kindA === 'bird' ? this._birdVsMultiplier(a.__ent?.type, b.__ent) : (a.__ent?.mat === 'boulder' ? 1.8 : 1);
          this._damageEntity(kindB, b.__ent, rawDmg * bonus, speed);
        }
      }
    });
  }

  _triggerEggExplosion(egg) {
    if (egg.exploded || !this.state) return;
    egg.exploded = true;
    const { x, y } = egg.body.position;
    World.remove(this.world, egg.body);
    this._emit('tntBoom');
    this.state.pendingExplosions.push({ x, y, radius: 136, damage: 145, force: 0.17, label: '🥚 蛋爆!' });
  }

  _birdVsMultiplier(birdType, target) {
    if (!target) return 1;
    if (birdType === 'yellow' && target.mat === 'wood') return 2.3;
    if (birdType === 'blue' && target.mat === 'ice') return 2.4;
    if (birdType === 'bomb' && target.mat === 'stone') return 2.2;
    return target.mat ? 1.15 : 1.35;
  }

  _damageEntity(kind, ent, dmg, speed = 4) {
    if (!ent || !this.state) return;
    if (kind === 'block') {
      if (ent.destroyed || dmg < 3.2) return;
      ent.hp -= dmg;
      if (ent.hp <= 0) {
        this._destroyBlock(ent);
      } else if (speed > 3.2) {
        this._emit(ent.mat === 'stone' || ent.mat === 'boulder' ? 'stoneHit' : 'woodHit');
      }
    } else if (kind === 'pig') {
      if (ent.popped || dmg < 3.0) return;
      ent.hp -= dmg;
      ent.hurtTimer = 0.5;
      if (ent.hp <= 0) {
        this._popPig(ent);
      }
    }
  }

  _destroyBlock(block) {
    if (block.destroyed) return;
    block.destroyed = true;
    const x = block.body.position.x;
    const y = block.body.position.y;
    World.remove(this.world, block.body);
    this.state.score += block.score;

    if (block.mat === 'tnt') {
      this._emit('tntBoom');
      this.state.pendingExplosions.push({ x, y, radius: 138, damage: 145, force: 0.17, label: '💥 BOOM!' });
      return;
    }

    const colorMap = {
      wood: ['#d97706', '#b45309', '#f59e0b'],
      ice: ['#bae6fd', '#38bdf8', '#e0f2fe'],
      stone: ['#94a3b8', '#64748b', '#cbd5e1'],
      boulder: ['#64748b', '#475569', '#94a3b8']
    };
    const palette = colorMap[block.mat] || colorMap.wood;
    this._spawnDebris(x, y, palette, block.mat === 'ice' ? 12 : 9, block.mat === 'boulder');
    this._emit(block.mat === 'ice' ? 'iceBreak' : 'woodBreak');
    if (block.score >= 500) {
      this._addText(x, y - 6, `+${block.score}`, '#fef3c7', 16);
    }
  }

  _popPig(pig) {
    if (pig.popped) return;
    pig.popped = true;
    const x = pig.body.position.x;
    const y = pig.body.position.y;
    World.remove(this.world, pig.body);
    this.state.score += pig.score;
    this._emit('pigPop');
    this._addText(x, y - 16, `+${pig.score}`, '#bef264', 24);
    this.state.poofs.push({ x, y, r: pig.r * 1.1, life: 0.42, maxLife: 0.42 });
    this._spawnDebris(x, y, ['#86efac', '#4ade80', '#ffffff', '#fde047'], 16, true);
    this.state.shockwaves.push({ x, y, r: 8, maxR: 56, life: 0.28, maxLife: 0.28, color: '#a3e635' });
  }

  _explodeAt(x, y, radius = 185, damage = 155, force = 0.21, label = '💥 BOOM!') {
    const s = this.state;
    if (!s) return;
    s.shakeTime = 0.36;
    s.shakeMag = 9.5;
    s.poofs.push({ x, y, r: 46, life: 0.48, maxLife: 0.48 });
    s.shockwaves.push({ x, y, r: 12, maxR: radius, life: 0.4, maxLife: 0.4, color: '#fb923c' });
    this._spawnExplosionParticles(x, y);
    if (label) this._addText(x, y - 24, label, '#fed7aa', 26);

    for (const block of s.blocks) {
      if (block.destroyed) continue;
      const dx = block.body.position.x - x;
      const dy = block.body.position.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        const falloff = 1 - dist / radius;
        const nx = dist > 1 ? dx / dist : 0;
        const ny = dist > 1 ? dy / dist : -1;
        Body.applyForce(block.body, block.body.position, {
          x: nx * force * falloff,
          y: (ny - 0.32) * force * falloff
        });
        this._damageEntity('block', block, damage * (0.45 + 0.75 * falloff), 10);
      }
    }

    for (const pig of s.pigs) {
      if (pig.popped) continue;
      const dx = pig.body.position.x - x;
      const dy = pig.body.position.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        const falloff = 1 - dist / radius;
        const nx = dist > 1 ? dx / dist : 0;
        const ny = dist > 1 ? dy / dist : -1;
        Body.applyForce(pig.body, pig.body.position, {
          x: nx * force * 0.85 * falloff,
          y: (ny - 0.3) * force * 0.85 * falloff
        });
        this._damageEntity('pig', pig, damage * (0.55 + 0.85 * falloff), 10);
      }
    }
  }

  _spawnDebris(x, y, palette, count = 8, round = false) {
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const spd = 75 + Math.random() * 195;
      this.state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: round ? 6 + Math.random() * 7 : 5 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        life: 0.48 + Math.random() * 0.38,
        maxLife: 0.86,
        color: palette[i % palette.length],
        gravity: round ? 95 : 380,
        round
      });
    }
  }

  _spawnFeathers(x, y, color, count = 7) {
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 120;
      this.state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 6 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 6,
        life: 0.5 + Math.random() * 0.32,
        maxLife: 0.82,
        color: i % 2 === 0 ? color : '#fff7ed',
        gravity: 105,
        round: true
      });
    }
  }

  _spawnExplosionParticles(x, y) {
    const colors = ['#fef08a', '#fb923c', '#ef4444', '#ffffff', '#64748b'];
    for (let i = 0; i < 28; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 340;
      this.state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 50,
        size: 7 + Math.random() * 11,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        life: 0.44 + Math.random() * 0.38,
        maxLife: 0.82,
        color: colors[i % colors.length],
        gravity: i % 3 === 0 ? 180 : -20,
        round: true
      });
    }
  }

  _spawnConfetti() {
    const colors = ['#e52521', '#fbd000', '#2eb5f0', '#4ade80', '#f472b6', '#fb923c'];
    for (let i = 0; i < 48; i += 1) {
      this.state.particles.push({
        x: 240 + Math.random() * 840,
        y: 60 + Math.random() * 140,
        vx: (Math.random() - 0.5) * 260,
        vy: -80 - Math.random() * 180,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        life: 1.7 + Math.random() * 1.1,
        maxLife: 2.8,
        color: colors[i % colors.length],
        gravity: 220,
        round: false
      });
    }
  }

  _addText(x, y, text, color = '#ffffff', size = 20) {
    this.state.floatingTexts.push({ x, y, text, color, size, life: 1.05, maxLife: 1.05 });
  }

  computeTrajectory(pullDx, pullDy, steps = 24) {
    let x = SLING_X + pullDx;
    let y = SLING_Y + pullDy;
    let vx = -pullDx * LAUNCH_SPEED_SCALE;
    let vy = -pullDy * LAUNCH_SPEED_SCALE;
    const pts = [];
    for (let i = 0; i < steps * 2; i += 1) {
      vx *= AIR_DAMP;
      vy = (vy + GRAVITY_Y_STEP) * AIR_DAMP;
      x += vx;
      y += vy;
      if (y > GROUND_Y - 6 || x > WORLD_W + 40) break;
      if (i % 2 === 1) pts.push({ x, y });
    }
    return pts;
  }

  toggleHint() {
    if (!this.state) return false;
    this.state.hintVisible = !this.state.hintVisible;
    if (this.state.hintVisible) this._refreshHintPoints();
    return this.state.hintVisible;
  }

  beginAim(wx, wy) {
    const s = this.state;
    if (!s || s.phase !== 'ready' || s.queue.length === 0) return false;
    const dist = Math.hypot(wx - SLING_X, wy - SLING_Y);
    if (dist > 115) return false;
    s.phase = 'aiming';
    this.updateAim(wx, wy);
    return true;
  }

  updateAim(wx, wy) {
    const s = this.state;
    if (!s || s.phase !== 'aiming') return false;
    let dx = wx - SLING_X;
    let dy = wy - SLING_Y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      const k = MAX_PULL / dist;
      dx *= k;
      dy *= k;
    }
    if (SLING_Y + dy > GROUND_Y - 22) dy = GROUND_Y - 22 - SLING_Y;
    s.pullDx = dx;
    s.pullDy = dy;
    s.previewPoints = dist > 16 ? this.computeTrajectory(dx, dy, 24) : [];
    if (dist > 24) this._emit('stretch', Math.min(1, dist / MAX_PULL));
    return true;
  }

  cancelAim() {
    const s = this.state;
    if (!s || s.phase !== 'aiming') return;
    s.phase = 'ready';
    s.pullDx = 0;
    s.pullDy = 0;
    s.previewPoints = [];
  }

  releaseAim() {
    const s = this.state;
    if (!s || s.phase !== 'aiming') return false;
    if (Math.hypot(s.pullDx, s.pullDy) < 18) {
      this.cancelAim();
      return false;
    }
    return this.launchWithPull(s.pullDx, s.pullDy);
  }

  launchWithPull(rawPullDx, rawPullDy) {
    const s = this.state;
    if (!s || (s.phase !== 'ready' && s.phase !== 'aiming') || s.queue.length === 0) return false;
    let dx = rawPullDx;
    let dy = rawPullDy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      const k = MAX_PULL / dist;
      dx *= k;
      dy *= k;
    }

    const type = s.queue.shift();
    const cfg = SLINGSHOT_BIRDS[type] || SLINGSHOT_BIRDS.red;
    const body = Bodies.circle(SLING_X + dx, SLING_Y + dy, cfg.radius, {
      density: 0.0042 * (cfg.mass / 2.2),
      friction: 0.45,
      frictionAir: 0.01,
      restitution: 0.38,
      label: 'bird'
    });
    Body.setVelocity(body, { x: -dx * LAUNCH_SPEED_SCALE, y: -dy * LAUNCH_SPEED_SCALE });
    const rec = {
      id: `bird_${s.usedBirds}`,
      type,
      radius: cfg.radius,
      color: cfg.color,
      ability: cfg.ability,
      abilityUsed: false,
      impacted: false,
      impactTick: 0,
      dazedTimer: 0,
      removed: false,
      body
    };
    body.__ent = rec;
    body.__kind = 'bird';
    World.add(this.world, body);

    s.usedBirds += 1;
    s.activeBirds = [rec];
    s.activeTrail = [];
    s.flightTicks = 0;
    s.impacted = false;
    s.postImpactTicks = 0;
    s.pullDx = 0;
    s.pullDy = 0;
    s.previewPoints = [];
    s.hintVisible = false;
    s.slingBounce = 1.0;
    s.slingBounceVel = 0;
    s.phase = 'flying';
    this._emit('launch', type);
    return true;
  }

  triggerAbility() {
    const s = this.state;
    if (!s || s.phase !== 'flying' || s.activeBirds.length === 0) return false;
    const main = s.activeBirds[0];
    if (!main || main.removed || main.abilityUsed || !main.ability) return false;

    main.abilityUsed = true;
    const vx = main.body.velocity.x;
    const vy = main.body.velocity.y;
    const x = main.body.position.x;
    const y = main.body.position.y;

    if (main.ability === 'dash') {
      const spd = Math.max(8, Math.hypot(vx, vy));
      const nx = vx / spd;
      const ny = vy / spd;
      const boost = Math.max(24, spd * 1.9);
      Body.setVelocity(main.body, { x: nx * boost, y: ny * boost });
      s.shockwaves.push({ x, y, r: 8, maxR: 54, life: 0.26, maxLife: 0.26, color: '#fbd000' });
      this._spawnFeathers(x, y, '#fde047', 10);
      this._emit('ability', 'dash');
      return true;
    }

    if (main.ability === 'split') {
      const spd = Math.max(10, Math.hypot(vx, vy));
      const baseAng = Math.atan2(vy, vx);
      [-0.22, 0.22].forEach((offset, idx) => {
        const ang = baseAng + offset;
        const cloneBody = Bodies.circle(x, y + (idx === 0 ? -12 : 12), 14, {
          density: 0.0034,
          friction: 0.4,
          frictionAir: 0.01,
          restitution: 0.36,
          label: 'bird'
        });
        Body.setVelocity(cloneBody, { x: Math.cos(ang) * spd * 1.08, y: Math.sin(ang) * spd * 1.08 });
        const rec = {
          id: `${main.id}_s${idx}`,
          type: 'blue',
          radius: 14,
          color: '#2eb5f0',
          ability: null,
          abilityUsed: true,
          impacted: false,
          impactTick: 0,
          dazedTimer: 0,
          removed: false,
          body: cloneBody
        };
        cloneBody.__ent = rec;
        cloneBody.__kind = 'bird';
        World.add(this.world, cloneBody);
        s.activeBirds.push(rec);
      });
      this._spawnFeathers(x, y, '#2eb5f0', 12);
      this._emit('ability', 'split');
      return true;
    }

    if (main.ability === 'eggDrop') {
      const eggBody = Bodies.circle(x, y + main.radius + 8, 13, {
        density: 0.005,
        friction: 0.2,
        frictionAir: 0.004,
        restitution: 0.1,
        label: 'egg'
      });
      Body.setVelocity(eggBody, { x: 0.6, y: 14.5 });
      const eggRec = { id: `egg_${s.tick}`, body: eggBody, exploded: false, r: 13 };
      eggBody.__ent = eggRec;
      eggBody.__kind = 'egg';
      World.add(this.world, eggBody);
      s.eggs.push(eggRec);

      // Classic upward-right Matilda recoil boost!
      Body.setVelocity(main.body, { x: Math.max(8, vx * 1.05 + 5), y: -12.5 });
      this._spawnFeathers(x, y, '#ffffff', 12);
      this._emit('ability', 'eggDrop');
      return true;
    }

    if (main.ability === 'explode') {
      main.removed = true;
      World.remove(this.world, main.body);
      this._emit('explode');
      this._explodeAt(x, y, 156, 160, 0.19, '💥 爆爆!');
      return true;
    }

    return false;
  }

  _clearActiveBirds() {
    const s = this.state;
    if (s.activeTrail.length > 0) s.lastTrail = s.activeTrail.slice(-30);
    for (const b of s.activeBirds) {
      if (!b.removed) {
        b.removed = true;
        World.remove(this.world, b.body);
      }
    }
    s.activeBirds = [];
    s.activeTrail = [];
    this._refreshHintPoints();
  }

  step(dt) {
    const clamped = clamp(dt || FIXED_DT, 0, 0.05);
    this.accum += clamped;
    while (this.accum >= FIXED_DT) {
      this._fixedTick(FIXED_DT);
      this.accum -= FIXED_DT;
    }
  }

  _fixedTick(dt) {
    const s = this.state;
    if (!s) return;

    s.tick += 1;
    s.time += dt;

    Engine.update(this.matterEngine, dt * 1000);

    if (s.pendingExplosions.length > 0) {
      const queue = s.pendingExplosions.splice(0, s.pendingExplosions.length);
      for (const ex of queue) {
        this._explodeAt(ex.x, ex.y, ex.radius, ex.damage, ex.force, ex.label);
      }
    }

    if (Math.abs(s.slingBounce) > 0.001 || Math.abs(s.slingBounceVel) > 0.001) {
      const force = -180 * s.slingBounce - 14 * s.slingBounceVel;
      s.slingBounceVel += force * dt;
      s.slingBounce += s.slingBounceVel * dt;
    }

    if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);

    // Clean out-of-bounds eggs
    for (let i = s.eggs.length - 1; i >= 0; i -= 1) {
      const eg = s.eggs[i];
      if (eg.exploded) {
        s.eggs.splice(i, 1);
      } else if (eg.body.position.y > WORLD_H + 60) {
        eg.exploded = true;
        World.remove(this.world, eg.body);
        s.eggs.splice(i, 1);
      }
    }

    let alivePigs = 0;
    for (const pig of s.pigs) {
      if (pig.popped) continue;
      if (pig.hurtTimer > 0) pig.hurtTimer = Math.max(0, pig.hurtTimer - dt);
      const px = pig.body.position.x;
      const py = pig.body.position.y;
      if (px > WORLD_W + 90 || px < -90 || py > WORLD_H + 60) {
        this._popPig(pig);
      } else {
        alivePigs += 1;
      }
    }

    for (const bird of s.activeBirds) {
      if (bird.dazedTimer > 0) bird.dazedTimer = Math.max(0, bird.dazedTimer - dt);
    }

    if (s.phase === 'flying') {
      s.flightTicks += 1;
      if (s.impacted) s.postImpactTicks += 1;

      for (const bird of s.activeBirds) {
        if (bird.removed) continue;
        if (bird.type === 'bomb' && bird.impacted && !bird.abilityUsed && s.tick - bird.impactTick >= 58) {
          this.triggerAbility();
        }
      }

      const lead = s.activeBirds.find((b) => !b.removed);
      if (lead && !lead.impacted && s.flightTicks % 3 === 0) {
        s.activeTrail.push({ x: lead.body.position.x, y: lead.body.position.y });
        if (s.activeTrail.length > 38) s.activeTrail.shift();
      }

      let anyMoving = s.eggs.length > 0;
      for (const bird of s.activeBirds) {
        if (bird.removed) continue;
        const { x, y } = bird.body.position;
        if (x > WORLD_W + 150 || x < -150 || y > WORLD_H + 120) {
          bird.removed = true;
          World.remove(this.world, bird.body);
          continue;
        }
        if (Math.hypot(bird.body.velocity.x, bird.body.velocity.y) > 0.42) anyMoving = true;
      }
      const anyLeft = s.activeBirds.some((b) => !b.removed) || s.eggs.length > 0;

      if (!anyLeft || (!anyMoving && s.flightTicks > 48) || s.postImpactTicks > 240 || s.flightTicks > 390) {
        this._clearActiveBirds();
        if (alivePigs === 0) {
          s.phase = 'settling';
          s.winDelayTicks = 0;
        } else if (s.queue.length > 0) {
          s.phase = 'ready';
        } else {
          s.phase = 'settling';
          s.settleTicks = 0;
        }
      }
    }

    if (alivePigs === 0 && (s.phase === 'flying' || s.phase === 'ready' || s.phase === 'settling')) {
      if (s.phase !== 'settling') {
        s.phase = 'settling';
        s.winDelayTicks = 0;
      }
      s.winDelayTicks += 1;
      if (s.winDelayTicks >= 66) {
        if (!s.bonusAwarded) {
          s.bonusAwarded = true;
          const remaining = s.queue.length;
          for (let i = 0; i < remaining; i += 1) {
            s.score += 10000;
            this._addText(SLING_X - 45 - i * 36, GROUND_Y - 56, '+10000', '#fde047', 18);
          }
          if (remaining > 0) this._emit('bonus');
          const [t1, t2, t3] = s.starThresholds;
          s.stars = s.score >= t3 ? 3 : s.score >= t2 ? 2 : s.score >= t1 ? 1 : 1;
          this._spawnConfetti();
        }
        s.phase = 'won';
        this._emit('victory', { score: s.score, stars: s.stars });
      }
    } else if (s.phase === 'settling' && alivePigs > 0) {
      s.settleTicks += 1;
      if (s.settleTicks >= 75) {
        s.phase = 'lost';
        this._emit('fail');
      }
    }

    // Update FX
    for (let i = s.particles.length - 1; i >= 0; i -= 1) {
      const p = s.particles[i];
      p.life -= dt;
      if (p.life <= 0) { s.particles.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }
    for (let i = s.poofs.length - 1; i >= 0; i -= 1) {
      const pf = s.poofs[i];
      pf.life -= dt;
      if (pf.life <= 0) s.poofs.splice(i, 1);
    }
    for (let i = s.shockwaves.length - 1; i >= 0; i -= 1) {
      const sw = s.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) { s.shockwaves.splice(i, 1); continue; }
      const t = 1 - sw.life / sw.maxLife;
      sw.r = sw.maxR * (0.15 + 0.85 * Math.pow(t, 0.65));
    }
    for (let i = s.floatingTexts.length - 1; i >= 0; i -= 1) {
      const ft = s.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) { s.floatingTexts.splice(i, 1); continue; }
      ft.y -= 36 * dt;
    }
  }
}
