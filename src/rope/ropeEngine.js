import Matter from 'matter-js';
import {
  ROPE_W,
  ROPE_H,
  CANDY_R,
  MONSTER_R,
  STAR_R,
  BUBBLE_R,
  HAT_R,
  CUSHION_R,
  SPIKE_R
} from './ropeConfig.js';

const FIXED_DT = 1 / 60;

function segIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
  const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
  if (Math.abs(denom) < 1e-6) return false;
  const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
  const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;
  return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
}

function pointToSegDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export class RopeEngine {
  constructor(onEvent = null) {
    this.onEvent = onEvent;
    this.state = null;
    this.physics = null;
    this.candyBody = null;
    this._acc = 0;
  }

  _emit(type, payload = null) {
    this.onEvent?.(type, payload);
  }

  loadLevel(level) {
    this.physics = Matter.Engine.create({
      gravity: { x: 0, y: 1.0, scale: 0.001 }
    });
    this._acc = 0;

    this.candyBody = Matter.Bodies.circle(level.candy.x, level.candy.y, CANDY_R, {
      density: 0.0016,
      frictionAir: 0.004,
      restitution: 0.35
    });
    Matter.Composite.add(this.physics.world, this.candyBody);

    const ropes = (level.ropes || []).map((r) => {
      const length = r.length || Math.max(40, Math.hypot(level.candy.x - r.x, level.candy.y - r.y));
      const constraint = Matter.Constraint.create({
        pointA: { x: r.x, y: r.y },
        bodyB: this.candyBody,
        length,
        stiffness: 0.94,
        damping: 0.025
      });
      Matter.Composite.add(this.physics.world, constraint);
      return {
        id: r.id,
        ax: r.x,
        ay: r.y,
        length,
        cut: false,
        cutTime: 0,
        fromHook: false,
        constraint
      };
    });

    const autoHooks = (level.autoHooks || []).map((h) => ({
      id: h.id,
      x: h.x,
      y: h.y,
      grabRadius: h.grabRadius || 120,
      grabbed: false,
      released: false
    }));

    const stars = (level.stars || []).map((s, idx) => ({
      idx,
      x: s.x,
      y: s.y,
      collected: false,
      popAnim: 0
    }));

    const bubbles = (level.bubbles || []).map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      r: b.r || BUBBLE_R,
      used: false
    }));

    const cushions = (level.cushions || []).map((c) => ({
      id: c.id,
      x: c.x,
      y: c.y,
      angle: c.angle || 0,
      power: c.power || 0.04,
      r: c.r || CUSHION_R,
      puffAnim: 0
    }));

    const hats = (level.hats || []).map((h) => ({
      id: h.id,
      color: h.color || '#9333ea',
      x1: h.x1,
      y1: h.y1,
      angle1: h.angle1 ?? -Math.PI / 2,
      x2: h.x2,
      y2: h.y2,
      angle2: h.angle2 ?? Math.PI / 2,
      r: h.r || HAT_R,
      pulse1: 0,
      pulse2: 0
    }));

    const spikes = (level.spikes || []).map((s) => ({
      x: s.x,
      y: s.y,
      r: s.r || SPIKE_R
    }));

    this.state = {
      level,
      phase: 'playing', // playing | won | lost
      elapsed: 0,
      candy: {
        x: level.candy.x,
        y: level.candy.y,
        vx: 0,
        vy: 0,
        angle: 0,
        visible: true,
        inBubble: false,
        hatCooldown: 0
      },
      monster: {
        x: level.monster.x,
        y: level.monster.y,
        mouthOpen: 0,
        chompAnim: 0,
        sadAnim: 0,
        lookX: level.candy.x,
        lookY: level.candy.y
      },
      ropes,
      autoHooks,
      stars,
      starsCollected: 0,
      bubbles,
      cushions,
      hats,
      spikes,
      gravSwitch: level.gravSwitch ? { ...level.gravSwitch, r: level.gravSwitch.r || 28, pulse: 0 } : null,
      gravityDir: 1, // 1 down, -1 up
      hintActive: false,
      slashTrail: [],
      particles: [],
      windWaves: [],
      floatingTexts: []
    };
  }

  toggleHint() {
    if (!this.state) return;
    this.state.hintActive = !this.state.hintActive;
  }

  getNextHintAction() {
    const s = this.state;
    if (!s || !s.level.hintActions?.length) return null;
    for (const act of s.level.hintActions) {
      if (act.type === 'cut') {
        const rope = s.ropes.find((r) => r.id === act.id && !r.cut);
        if (rope) return { ...act, rope };
        const hook = s.autoHooks.find((h) => h.id === act.id && !h.released);
        if (hook) return { ...act, hook };
      } else if (act.type === 'puff') {
        const cushion = s.cushions.find((c) => c.id === act.id);
        if (cushion && s.elapsed <= act.t + 0.35) return { ...act, cushion };
      } else if (act.type === 'pop') {
        if (s.candy.inBubble) return { ...act };
      } else if (act.type === 'gravity') {
        if (s.gravSwitch && s.elapsed <= act.t + 0.35) return { ...act, gravSwitch: s.gravSwitch };
      }
    }
    return null;
  }

  cutRopeById(id) {
    const s = this.state;
    if (!s || s.phase !== 'playing') return false;
    const rope = s.ropes.find((r) => r.id === id && !r.cut);
    if (!rope) return false;
    this._performCut(rope);
    return true;
  }

  _performCut(rope) {
    rope.cut = true;
    rope.cutTime = this.state.elapsed;
    if (rope.constraint) {
      Matter.Composite.remove(this.physics.world, rope.constraint);
      rope.constraint = null;
    }
    if (rope.fromHook) {
      const hook = this.state.autoHooks.find((h) => h.id === rope.id);
      if (hook) hook.released = true;
    }
    const mx = (rope.ax + this.state.candy.x) * 0.5;
    const my = (rope.ay + this.state.candy.y) * 0.5;
    this._spawnParticles(mx, my, '#f59e0b', 7, 110);
    this._emit('cut', rope.id);
  }

  slashSegment(x1, y1, x2, y2) {
    const s = this.state;
    if (!s || s.phase !== 'playing') return 0;
    s.slashTrail.push({ x1, y1, x2, y2, life: 0.22 });
    if (s.slashTrail.length > 18) s.slashTrail.shift();

    let count = 0;
    for (const rope of s.ropes) {
      if (rope.cut) continue;
      const hit = segIntersect(x1, y1, x2, y2, rope.ax, rope.ay, s.candy.x, s.candy.y)
        || pointToSegDist(x2, y2, rope.ax, rope.ay, s.candy.x, s.candy.y) < 16;
      if (hit) {
        this._performCut(rope);
        count += 1;
      }
    }
    return count;
  }

  tapAt(x, y) {
    const s = this.state;
    if (!s || s.phase !== 'playing') return null;

    // 1. Bubble pop if candy is bubbled
    if (s.candy.inBubble && Math.hypot(x - s.candy.x, y - s.candy.y) <= BUBBLE_R + 28) {
      this.popBubble();
      return 'pop';
    }

    // 2. Gravity switch
    if (s.gravSwitch && Math.hypot(x - s.gravSwitch.x, y - s.gravSwitch.y) <= s.gravSwitch.r + 18) {
      this.toggleGravity();
      return 'gravity';
    }

    // 3. Air cushion puff
    for (const c of s.cushions) {
      if (Math.hypot(x - c.x, y - c.y) <= c.r + 22) {
        this.triggerCushion(c.id);
        return 'puff';
      }
    }

    // 4. Tap directly on a rope to cut (kid-friendly alternative to swiping)
    for (const rope of s.ropes) {
      if (!rope.cut && pointToSegDist(x, y, rope.ax, rope.ay, s.candy.x, s.candy.y) < 22) {
        this._performCut(rope);
        return 'cut';
      }
    }
    return null;
  }

  popBubble() {
    const s = this.state;
    if (!s || s.phase !== 'playing' || !s.candy.inBubble) return false;
    s.candy.inBubble = false;
    this._spawnParticles(s.candy.x, s.candy.y, '#7dd3fc', 14, 150);
    this._emit('bubblePop');
    return true;
  }

  triggerCushion(id) {
    const s = this.state;
    if (!s || s.phase !== 'playing') return false;
    const c = s.cushions.find((item) => item.id === id);
    if (!c) return false;
    c.puffAnim = 1;
    const dirX = Math.cos(c.angle);
    const dirY = Math.sin(c.angle);
    s.windWaves.push({
      x: c.x + dirX * 26,
      y: c.y + dirY * 26,
      angle: c.angle,
      life: 0.45
    });

    const dx = s.candy.x - c.x;
    const dy = s.candy.y - c.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 420) {
      const dot = dist < 1 ? 1 : (dx * dirX + dy * dirY) / dist;
      if (dot > 0.25) {
        const falloff = Math.max(0.45, 1 - dist / 620);
        const forceMag = c.power * falloff * this.candyBody.mass * 1.15;
        // Apply impulse-style velocity kick for crisp predictable control
        Matter.Body.setVelocity(this.candyBody, {
          x: this.candyBody.velocity.x + dirX * (forceMag * 105),
          y: this.candyBody.velocity.y + dirY * (forceMag * 105)
        });
      }
    }
    this._emit('puff', id);
    return true;
  }

  toggleGravity() {
    const s = this.state;
    if (!s || s.phase !== 'playing' || !s.gravSwitch) return false;
    s.gravityDir = s.gravityDir === 1 ? -1 : 1;
    this.physics.gravity.y = s.gravityDir;
    s.gravSwitch.pulse = 1;
    this._spawnParticles(s.gravSwitch.x, s.gravSwitch.y, '#a855f7', 12, 130);
    this._spawnParticles(s.candy.x, s.candy.y, '#c084fc', 8, 90);
    this._emit('gravity', s.gravityDir);
    return true;
  }

  _spawnParticles(x, y, color, count = 10, speed = 120) {
    if (!this.state) return;
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 3 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75
      });
    }
  }

  _floatText(x, y, text, color = '#f59e0b') {
    this.state?.floatingTexts.push({ x, y, text, color, life: 0.95 });
  }

  step(dt) {
    if (!this.state) return;
    const clamped = Math.min(0.05, Math.max(0, dt));
    this._acc += clamped;
    while (this._acc >= FIXED_DT) {
      this._stepFixed(FIXED_DT);
      this._acc -= FIXED_DT;
    }
  }

  _stepFixed(dt) {
    const s = this.state;
    s.elapsed += dt;

    // Fade visuals
    for (const t of s.slashTrail) t.life -= dt;
    s.slashTrail = s.slashTrail.filter((t) => t.life > 0);
    for (const w of s.windWaves) w.life -= dt;
    s.windWaves = s.windWaves.filter((w) => w.life > 0);
    for (const p of s.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt * s.gravityDir;
      p.life -= dt;
    }
    s.particles = s.particles.filter((p) => p.life > 0);
    for (const f of s.floatingTexts) {
      f.y -= 42 * dt;
      f.life -= dt;
    }
    s.floatingTexts = s.floatingTexts.filter((f) => f.life > 0);
    for (const c of s.cushions) c.puffAnim = Math.max(0, c.puffAnim - dt * 3.5);
    for (const h of s.hats) {
      h.pulse1 = Math.max(0, h.pulse1 - dt * 3);
      h.pulse2 = Math.max(0, h.pulse2 - dt * 3);
    }
    if (s.gravSwitch) s.gravSwitch.pulse = Math.max(0, s.gravSwitch.pulse - dt * 3);
    for (const st of s.stars) {
      if (st.collected && st.popAnim < 1) st.popAnim = Math.min(1, st.popAnim + dt * 4);
    }

    if (s.phase === 'won') {
      s.monster.chompAnim += dt * 10;
      return;
    }
    if (s.phase === 'lost') {
      s.monster.sadAnim = Math.min(1, s.monster.sadAnim + dt * 3);
      return;
    }

    // Bubble buoyancy counters gravity smoothly upward
    if (s.candy.inBubble) {
      const targetVy = -2.25;
      const diff = targetVy - this.candyBody.velocity.y;
      Matter.Body.setVelocity(this.candyBody, {
        x: this.candyBody.velocity.x * 0.985,
        y: this.candyBody.velocity.y + diff * 0.14
      });
      // Cancel gravity during bubble lift
      this.physics.gravity.y = 0;
    } else {
      this.physics.gravity.y = s.gravityDir;
    }

    Matter.Engine.update(this.physics, dt * 1000);

    // Sync candy state
    s.candy.x = this.candyBody.position.x;
    s.candy.y = this.candyBody.position.y;
    s.candy.vx = this.candyBody.velocity.x;
    s.candy.vy = this.candyBody.velocity.y;
    s.candy.angle = this.candyBody.angle;
    s.candy.hatCooldown = Math.max(0, s.candy.hatCooldown - dt);

    // Monster look & mouth openness
    s.monster.lookX = s.candy.x;
    s.monster.lookY = s.candy.y;
    const distM = Math.hypot(s.candy.x - s.monster.x, s.candy.y - s.monster.y);
    const targetMouth = distM < 175 ? Math.max(0.15, 1 - distM / 175) : 0;
    s.monster.mouthOpen += (targetMouth - s.monster.mouthOpen) * 0.2;

    // Auto-hooks grab candy once within grabRadius
    for (const hook of s.autoHooks) {
      if (hook.grabbed || hook.released) continue;
      if (Math.hypot(s.candy.x - hook.x, s.candy.y - hook.y) <= hook.grabRadius) {
        hook.grabbed = true;
        const len = Math.max(52, Math.hypot(s.candy.x - hook.x, s.candy.y - hook.y));
        const constraint = Matter.Constraint.create({
          pointA: { x: hook.x, y: hook.y },
          bodyB: this.candyBody,
          length: len,
          stiffness: 0.94,
          damping: 0.03
        });
        Matter.Composite.add(this.physics.world, constraint);
        s.ropes.push({
          id: hook.id,
          ax: hook.x,
          ay: hook.y,
          length: len,
          cut: false,
          cutTime: 0,
          fromHook: true,
          constraint
        });
        this._spawnParticles(hook.x, hook.y, '#10b981', 8, 90);
        this._emit('hook', hook.id);
      }
    }

    // Bubble capture
    if (!s.candy.inBubble) {
      for (const b of s.bubbles) {
        if (!b.used && Math.hypot(s.candy.x - b.x, s.candy.y - b.y) <= b.r + CANDY_R - 4) {
          b.used = true;
          s.candy.inBubble = true;
          this._spawnParticles(b.x, b.y, '#38bdf8', 10, 95);
          this._emit('bubbleCatch', b.id);
          break;
        }
      }
    }

    // Magic hat teleport
    if (s.candy.hatCooldown <= 0) {
      for (const h of s.hats) {
        const d1 = Math.hypot(s.candy.x - h.x1, s.candy.y - h.y1);
        const d2 = Math.hypot(s.candy.x - h.x2, s.candy.y - h.y2);
        if (d1 <= h.r + 12) {
          this._teleportThroughHat(h, 2);
          break;
        }
        if (d2 <= h.r + 12) {
          this._teleportThroughHat(h, 1);
          break;
        }
      }
    }

    // Collect stars
    for (const st of s.stars) {
      if (!st.collected && Math.hypot(s.candy.x - st.x, s.candy.y - st.y) <= STAR_R + CANDY_R + 6) {
        st.collected = true;
        s.starsCollected += 1;
        this._spawnParticles(st.x, st.y, '#facc15', 14, 150);
        this._floatText(st.x, st.y - 12, '⭐ +1', '#f59e0b');
        this._emit('star', s.starsCollected);
      }
    }

    // Spikes
    for (const sp of s.spikes) {
      if (Math.hypot(s.candy.x - sp.x, s.candy.y - sp.y) <= sp.r + CANDY_R - 5) {
        if (s.candy.inBubble) {
          this.popBubble();
          // Nudge away gently
          const ang = Math.atan2(s.candy.y - sp.y, s.candy.x - sp.x);
          Matter.Body.setVelocity(this.candyBody, {
            x: Math.cos(ang) * 3.5,
            y: Math.sin(ang) * 3.5
          });
        } else {
          this._fail(s.candy.x, s.candy.y, '#ef4444');
          return;
        }
      }
    }

    // Monster chomp -> WIN!
    if (distM <= MONSTER_R + CANDY_R - 2) {
      s.phase = 'won';
      s.candy.visible = false;
      s.candy.inBubble = false;
      this._spawnParticles(s.monster.x, s.monster.y, '#22c55e', 18, 175);
      this._spawnParticles(s.monster.x, s.monster.y - 12, '#facc15', 12, 160);
      this._floatText(s.monster.x, s.monster.y - 46, '啊呜！真好吃！', '#16a34a');
      this._emit('chomp');
      this._emit('victory', { stars: Math.max(1, s.starsCollected), collected: s.starsCollected });
      return;
    }

    // Out of bounds -> FAIL
    if (s.candy.y > ROPE_H + 75 || s.candy.y < -150 || s.candy.x < -85 || s.candy.x > ROPE_W + 85) {
      this._fail(Math.max(40, Math.min(ROPE_W - 40, s.candy.x)), Math.max(40, Math.min(ROPE_H - 40, s.candy.y)), '#f43f5e');
    }
  }

  _teleportThroughHat(hat, exitNum) {
    const s = this.state;
    const ex = exitNum === 2 ? hat.x2 : hat.x1;
    const ey = exitNum === 2 ? hat.y2 : hat.y1;
    const eAngle = exitNum === 2 ? hat.angle2 : hat.angle1;

    // Detach any old ropes attached to candy before teleporting
    for (const rope of s.ropes) {
      if (!rope.cut) {
        rope.cut = true;
        if (rope.constraint) {
          Matter.Composite.remove(this.physics.world, rope.constraint);
          rope.constraint = null;
        }
      }
    }

    const speed = Math.max(2.6, Math.min(8.2, Math.hypot(this.candyBody.velocity.x, this.candyBody.velocity.y) * 0.72));
    const exitOffset = hat.r + CANDY_R + 6;
    Matter.Body.setPosition(this.candyBody, {
      x: ex + Math.cos(eAngle) * exitOffset,
      y: ey + Math.sin(eAngle) * exitOffset
    });
    Matter.Body.setVelocity(this.candyBody, {
      x: Math.cos(eAngle) * speed,
      y: Math.sin(eAngle) * speed
    });
    if (s.candy.inBubble && Math.sin(eAngle) > 0.35) {
      s.candy.inBubble = false;
    }
    s.candy.x = this.candyBody.position.x;
    s.candy.y = this.candyBody.position.y;
    s.candy.hatCooldown = 0.24;
    hat.pulse1 = 1;
    hat.pulse2 = 1;
    this._spawnParticles(hat.x1, hat.y1, hat.color, 10, 120);
    this._spawnParticles(hat.x2, hat.y2, hat.color, 10, 120);
    this._emit('hat', hat.id);
  }

  _fail(x, y, color) {
    this.state.phase = 'lost';
    this.state.candy.visible = false;
    this._spawnParticles(x, y, color, 16, 150);
    this._emit('fail');
  }
}
