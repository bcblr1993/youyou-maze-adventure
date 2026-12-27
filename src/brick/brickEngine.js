import {
  BRICK_W,
  BRICK_H,
  PADDLE_Y,
  BALL_R,
  POWERUP_KEYS,
  POWERUP_DEFS
} from './brickConfig.js';

const BASE_PADDLE_W = 148;
const WIDE_PADDLE_W = 216;
const PADDLE_H = 22;

export class BrickEngine {
  constructor(onEvent = null) {
    this.onEvent = onEvent;
    this.state = null;
  }

  _emit(type, payload = null) {
    this.onEvent?.(type, payload);
  }

  loadLevel(level) {
    const bricks = (level.bricks || []).map((b) => ({ ...b, alive: true, hp: b.maxHp }));
    const patrolBars = (level.patrolBars || []).map((p) => ({
      x: (p.minX + p.maxX) * 0.5,
      y: p.y,
      w: p.w,
      h: p.h || 18,
      speed: p.speed || 160,
      minX: p.minX,
      maxX: p.maxX,
      dir: p.dir || 1
    }));
    const portals = (level.portals || []).map((pt) => ({ ...pt, pulse: 0 }));

    this.state = {
      level,
      bricks,
      patrolBars,
      portals,
      phase: 'playing', // playing | won | lost
      elapsed: 0,
      score: 0,
      combo: 0,
      lives: 3,
      paddle: {
        x: BRICK_W * 0.5,
        y: PADDLE_Y,
        w: BASE_PADDLE_W,
        h: PADDLE_H
      },
      balls: [],
      powerups: [],
      lasers: [],
      particles: [],
      floatingTexts: [],
      effects: {
        wideTimer: 0,
        fireTimer: 0,
        magnetTimer: 0,
        laserTimer: 0,
        laserCd: 0,
        shieldActive: false
      },
      shake: 0
    };

    this._spawnStuckBall();
  }

  _spawnStuckBall() {
    const s = this.state;
    s.balls = [{
      x: s.paddle.x,
      y: s.paddle.y - s.paddle.h * 0.5 - BALL_R - 2,
      vx: 0,
      vy: 0,
      r: BALL_R,
      stuck: true,
      stuckOffset: 0,
      trail: [],
      portalCd: 0
    }];
  }

  setPaddleX(x) {
    const s = this.state;
    if (!s || s.phase !== 'playing') return;
    const half = s.paddle.w * 0.5;
    s.paddle.x = Math.max(half + 14, Math.min(BRICK_W - half - 14, x));
    for (const b of s.balls) {
      if (b.stuck) b.x = s.paddle.x + (b.stuckOffset || 0);
    }
  }

  movePaddleBy(dx) {
    if (!this.state) return;
    this.setPaddleX(this.state.paddle.x + dx);
  }

  launchBalls() {
    const s = this.state;
    if (!s || s.phase !== 'playing') return false;
    let launched = false;
    const spd = s.level.ballSpeed || 540;
    for (const b of s.balls) {
      if (!b.stuck) continue;
      b.stuck = false;
      const offsetNorm = Math.max(-0.85, Math.min(0.85, (b.stuckOffset || 0) / (s.paddle.w * 0.5)));
      const ang = -Math.PI / 2 + offsetNorm * 0.9 + (Math.random() - 0.5) * 0.14;
      b.vx = Math.cos(ang) * spd;
      b.vy = -Math.abs(Math.sin(ang) * spd);
      launched = true;
    }
    if (launched) this._emit('paddle');
    return launched;
  }

  _spawnParticles(x, y, color, count = 8, speed = 160) {
    const s = this.state;
    if (!s) return;
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.7);
      s.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        r: 3 + Math.random() * 4, color, life: 0.4 + Math.random() * 0.25, maxLife: 0.65
      });
    }
  }

  _floatText(x, y, text, color = '#f59e0b') {
    this.state?.floatingTexts.push({ x, y, text, color, life: 0.85 });
  }

  _maybeDropPowerup(x, y) {
    const s = this.state;
    if (Math.random() > (s.level.dropRate ?? 0.24)) return;
    const key = POWERUP_KEYS[Math.floor(Math.random() * POWERUP_KEYS.length)];
    s.powerups.push({
      x,
      y,
      vy: 195,
      r: 20,
      type: key
    });
  }

  _applyPowerup(type) {
    const s = this.state;
    const def = POWERUP_DEFS[type];
    this._floatText(s.paddle.x, s.paddle.y - 36, `${def?.emoji || '✨'} ${def?.label || type}`, def?.color || '#facc15');
    this._emit('powerup', type);

    if (type === 'wide') {
      s.effects.wideTimer = 14;
      s.paddle.w = WIDE_PADDLE_W;
    } else if (type === 'fire') {
      s.effects.fireTimer = 10;
    } else if (type === 'magnet') {
      s.effects.magnetTimer = 14;
    } else if (type === 'laser') {
      s.effects.laserTimer = 12;
      s.effects.laserCd = 0.2;
    } else if (type === 'shield') {
      s.effects.shieldActive = true;
    } else if (type === 'life') {
      s.lives = Math.min(5, s.lives + 1);
    } else if (type === 'multi') {
      const additions = [];
      for (const b of s.balls) {
        if (s.balls.length + additions.length >= 9) break;
        const spd = Math.hypot(b.vx, b.vy) || s.level.ballSpeed || 540;
        const ang = b.stuck ? -Math.PI / 2 : Math.atan2(b.vy, b.vx);
        for (const dAng of [-0.34, 0.34]) {
          additions.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(ang + dAng) * spd,
            vy: Math.sin(ang + dAng) * spd,
            r: BALL_R,
            stuck: false,
            stuckOffset: 0,
            trail: [],
            portalCd: 0.1
          });
        }
      }
      s.balls.push(...additions);
    }
  }

  _hitBrick(brick, dmg = 1, fromExplosion = false) {
    const s = this.state;
    if (!brick.alive) return;
    if (brick.kind === 'gold' && !fromExplosion) {
      this._emit('gold');
      return;
    }

    brick.hp -= dmg;
    if (brick.hp <= 0) {
      brick.alive = false;
      s.combo += 1;
      const gain = brick.score + Math.min(200, (s.combo - 1) * 18);
      s.score += gain;
      const cx = brick.x + brick.w * 0.5;
      const cy = brick.y + brick.h * 0.5;
      this._spawnParticles(cx, cy, brick.fill, 8, 175);

      if (brick.kind === 'tnt' && !fromExplosion) {
        this._explodeTNT(brick);
      } else {
        this._emit('break', s.combo);
        this._maybeDropPowerup(cx, cy);
      }
    } else {
      this._emit('hit', brick.maxHp - brick.hp);
    }
  }

  _explodeTNT(origin) {
    const s = this.state;
    s.shake = 0.25;
    const cx = origin.x + origin.w * 0.5;
    const cy = origin.y + origin.h * 0.5;
    this._spawnParticles(cx, cy, '#f97316', 18, 250);
    this._floatText(cx, cy, '💥 BOOM!', '#ef4444');
    this._emit('tnt');

    for (const b of s.bricks) {
      if (!b.alive || b === origin) continue;
      if (Math.abs(b.row - origin.row) <= 1 && Math.abs(b.col - origin.col) <= 1) {
        if (b.kind === 'tnt') {
          b.alive = false;
          s.score += b.score;
          this._explodeTNT(b);
        } else {
          this._hitBrick(b, 99, true);
        }
      }
    }
  }

  step(dt) {
    const s = this.state;
    if (!s) return;
    const clamped = Math.min(0.05, Math.max(0, dt));
    s.elapsed += clamped;
    s.shake = Math.max(0, s.shake - clamped);

    // Visual fx
    for (const p of s.particles) {
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vy += 320 * clamped;
      p.life -= clamped;
    }
    s.particles = s.particles.filter((p) => p.life > 0);
    for (const f of s.floatingTexts) { f.y -= 42 * clamped; f.life -= clamped; }
    s.floatingTexts = s.floatingTexts.filter((f) => f.life > 0);

    if (s.phase !== 'playing') return;

    // Effect timers
    if (s.effects.wideTimer > 0) {
      s.effects.wideTimer -= clamped;
      if (s.effects.wideTimer <= 0) s.paddle.w = BASE_PADDLE_W;
    }
    if (s.effects.fireTimer > 0) s.effects.fireTimer -= clamped;
    if (s.effects.magnetTimer > 0) s.effects.magnetTimer -= clamped;
    if (s.effects.laserTimer > 0) {
      s.effects.laserTimer -= clamped;
      s.effects.laserCd -= clamped;
      if (s.effects.laserCd <= 0) {
        s.effects.laserCd = 0.34;
        const off = s.paddle.w * 0.38;
        s.lasers.push(
          { x: s.paddle.x - off, y: s.paddle.y - 16, vy: -760 },
          { x: s.paddle.x + off, y: s.paddle.y - 16, vy: -760 }
        );
        this._emit('laser');
      }
    }

    // Patrol bars
    for (const bar of s.patrolBars) {
      bar.x += bar.dir * bar.speed * clamped;
      const half = bar.w * 0.5;
      if (bar.x - half <= bar.minX) { bar.x = bar.minX + half; bar.dir = 1; }
      if (bar.x + half >= bar.maxX) { bar.x = bar.maxX - half; bar.dir = -1; }
    }
    for (const pt of s.portals) pt.pulse = Math.max(0, pt.pulse - clamped * 2.5);

    // Falling power-ups
    for (const pu of s.powerups) {
      pu.y += pu.vy * clamped;
      if (
        pu.y + pu.r >= s.paddle.y - s.paddle.h * 0.5
        && pu.y - pu.r <= s.paddle.y + s.paddle.h * 0.5
        && Math.abs(pu.x - s.paddle.x) <= s.paddle.w * 0.5 + pu.r
      ) {
        pu.collected = true;
        this._applyPowerup(pu.type);
      }
    }
    s.powerups = s.powerups.filter((pu) => !pu.collected && pu.y < BRICK_H + 40);

    // Lasers
    for (const lz of s.lasers) {
      lz.y += lz.vy * clamped;
      for (const b of s.bricks) {
        if (!b.alive) continue;
        if (lz.x >= b.x && lz.x <= b.x + b.w && lz.y >= b.y && lz.y <= b.y + b.h) {
          lz.hit = true;
          this._hitBrick(b, 1, false);
          break;
        }
      }
    }
    s.lasers = s.lasers.filter((lz) => !lz.hit && lz.y > 0);

    // 3x sub-step ball motion & collisions
    const sub = 3;
    const subDt = clamped / sub;
    for (let i = 0; i < sub; i += 1) {
      this._stepBalls(subDt);
    }

    // Check win condition (zero breakable bricks left)
    const remaining = s.bricks.filter((b) => b.alive && b.kind !== 'gold').length;
    if (remaining === 0) {
      s.phase = 'won';
      s.score += s.lives * 500;
      const stars = s.lives >= 3 ? 3 : s.lives === 2 ? 2 : 1;
      this._emit('victory', { stars, score: s.score, lives: s.lives });
      return;
    }

    // Remove lost balls & check life loss
    s.balls = s.balls.filter((b) => !b.lost);
    if (s.balls.length === 0) {
      s.lives -= 1;
      s.combo = 0;
      if (s.lives <= 0) {
        s.phase = 'lost';
        this._emit('fail');
      } else {
        this._emit('loseLife');
        this._spawnStuckBall();
      }
    }
  }

  _stepBalls(dt) {
    const s = this.state;
    const spdTarget = s.level.ballSpeed || 540;

    for (const b of s.balls) {
      if (b.lost || b.stuck) continue;
      b.portalCd = Math.max(0, b.portalCd - dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Trail (sampled only at final-ish interval via small cap)
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 10) b.trail.shift();

      // Walls
      if (b.x - b.r <= 14) { b.x = 14 + b.r; b.vx = Math.abs(b.vx); this._emit('wall'); }
      if (b.x + b.r >= BRICK_W - 14) { b.x = BRICK_W - 14 - b.r; b.vx = -Math.abs(b.vx); this._emit('wall'); }
      if (b.y - b.r <= 52) { b.y = 52 + b.r; b.vy = Math.abs(b.vy); this._emit('wall'); }

      // Bottom shield or lose ball
      if (b.y + b.r >= BRICK_H - 16) {
        if (s.effects.shieldActive) {
          s.effects.shieldActive = false;
          b.y = BRICK_H - 16 - b.r;
          b.vy = -Math.abs(b.vy);
          this._spawnParticles(b.x, BRICK_H - 18, '#0ea5e9', 12, 180);
          this._emit('shield');
        } else if (b.y - b.r > BRICK_H + 18) {
          b.lost = true;
          continue;
        }
      }

      // Portals
      if (b.portalCd <= 0) {
        for (const pt of s.portals) {
          const d1 = Math.hypot(b.x - pt.x1, b.y - pt.y1);
          const d2 = Math.hypot(b.x - pt.x2, b.y - pt.y2);
          if (d1 <= pt.r + b.r * 0.5) {
            b.x = pt.x2;
            b.y = pt.y2;
            b.portalCd = 0.45;
            pt.pulse = 1;
            this._emit('portal');
            break;
          }
          if (d2 <= pt.r + b.r * 0.5) {
            b.x = pt.x1;
            b.y = pt.y1;
            b.portalCd = 0.45;
            pt.pulse = 1;
            this._emit('portal');
            break;
          }
        }
      }

      // Paddle collision
      const px = s.paddle.x;
      const py = s.paddle.y;
      const pw = s.paddle.w;
      const ph = s.paddle.h;
      if (
        b.vy > 0
        && b.y + b.r >= py - ph * 0.5
        && b.y - b.r <= py + ph * 0.5
        && Math.abs(b.x - px) <= pw * 0.5 + b.r * 0.6
      ) {
        s.combo = 0;
        const offset = (b.x - px) / (pw * 0.5);
        const clampedOff = Math.max(-0.92, Math.min(0.92, offset));
        if (s.effects.magnetTimer > 0) {
          b.stuck = true;
          b.stuckOffset = clampedOff * (pw * 0.42);
          b.y = py - ph * 0.5 - b.r - 2;
          b.vx = 0;
          b.vy = 0;
        } else {
          const angle = -Math.PI / 2 + clampedOff * 1.12;
          const spd = Math.max(spdTarget, Math.hypot(b.vx, b.vy));
          b.vx = Math.cos(angle) * spd;
          b.vy = -Math.abs(Math.sin(angle) * spd);
          b.y = py - ph * 0.5 - b.r - 1;
        }
        this._emit('paddle');
      }

      // Patrol bars
      for (const bar of s.patrolBars) {
        const left = bar.x - bar.w * 0.5;
        const right = bar.x + bar.w * 0.5;
        const top = bar.y - bar.h * 0.5;
        const bottom = bar.y + bar.h * 0.5;
        const cx = Math.max(left, Math.min(b.x, right));
        const cy = Math.max(top, Math.min(b.y, bottom));
        const dx = b.x - cx;
        const dy = b.y - cy;
        if (dx * dx + dy * dy <= b.r * b.r) {
          if (Math.abs(dx) > Math.abs(dy)) {
            b.vx = dx > 0 ? Math.abs(b.vx) : -Math.abs(b.vx);
          } else {
            b.vy = dy > 0 ? Math.abs(b.vy) : -Math.abs(b.vy);
            b.y = dy > 0 ? bottom + b.r : top - b.r;
          }
          this._emit('gold');
        }
      }

      // Brick collisions
      const isFire = s.effects.fireTimer > 0;
      for (const br of s.bricks) {
        if (!br.alive) continue;
        const cx = Math.max(br.x, Math.min(b.x, br.x + br.w));
        const cy = Math.max(br.y, Math.min(b.y, br.y + br.h));
        const dx = b.x - cx;
        const dy = b.y - cy;
        if (dx * dx + dy * dy <= b.r * b.r) {
          if (isFire && br.kind !== 'gold') {
            this._hitBrick(br, 99, false);
            continue;
          }
          // Determine bounce axis cleanly
          const overlapL = Math.abs((b.x + b.r) - br.x);
          const overlapR = Math.abs((br.x + br.w) - (b.x - b.r));
          const overlapT = Math.abs((b.y + b.r) - br.y);
          const overlapB = Math.abs((br.y + br.h) - (b.y - b.r));
          const minO = Math.min(overlapL, overlapR, overlapT, overlapB);
          if (minO === overlapL || minO === overlapR) b.vx = -b.vx;
          else b.vy = -b.vy;
          this._hitBrick(br, 1, false);
          break;
        }
      }

      // Anti-horizontal-stall safeguard
      if (Math.abs(b.vy) < 95) {
        b.vy = b.vy < 0 ? -120 : 120;
      }
    }
  }
}
