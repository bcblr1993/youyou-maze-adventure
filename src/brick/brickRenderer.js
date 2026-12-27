import {
  BRICK_W,
  BRICK_H,
  BRICK_CHAPTERS,
  POWERUP_DEFS
} from './brickConfig.js';

function _roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export class BrickRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.view = { width: 840, height: 960, dpr: 1, scale: 1, ox: 0, oy: 0 };
    this._bgCache = new Map();
    this.resize();
  }

  resize() {
    if (!this.canvas || typeof window === 'undefined') return;
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect?.width || this.canvas.clientWidth || 840));
    const h = Math.max(360, Math.floor(rect?.height || this.canvas.clientHeight || 960));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    const scale = Math.min(w / BRICK_W, h / BRICK_H);
    const ox = (w - BRICK_W * scale) * 0.5;
    const oy = (h - BRICK_H * scale) * 0.5;
    this.view = { width: w, height: h, dpr, scale, ox, oy };
  }

  clientToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.view.ox) / this.view.scale,
      y: (clientY - rect.top - this.view.oy) / this.view.scale
    };
  }

  _getBackdrop(chapterId) {
    if (this._bgCache.has(chapterId)) return this._bgCache.get(chapterId);
    const ch = BRICK_CHAPTERS.find((c) => c.id === chapterId) || BRICK_CHAPTERS[0];
    const off = document.createElement('canvas');
    off.width = BRICK_W;
    off.height = BRICK_H;
    const c = off.getContext('2d');

    const g = c.createLinearGradient(0, 0, 0, BRICK_H);
    g.addColorStop(0, ch.bg[0]);
    g.addColorStop(1, ch.bg[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, BRICK_W, BRICK_H);

    // Subtle geometric lattice
    c.save();
    c.strokeStyle = ch.dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)';
    c.lineWidth = 1.5;
    for (let x = 0; x <= BRICK_W; x += 64) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, BRICK_H); c.stroke();
    }
    for (let y = 0; y <= BRICK_H; y += 64) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(BRICK_W, y); c.stroke();
    }
    c.restore();

    // Inner arena bevel walls
    c.strokeStyle = ch.frame;
    c.lineWidth = 14;
    ctxMoveArena(c);
    c.stroke();

    c.strokeStyle = ch.accent;
    c.lineWidth = 4;
    ctxMoveArena(c);
    c.stroke();

    this._bgCache.set(chapterId, off);
    return off;
  }

  render(state) {
    if (!this.ctx || !state) return;
    const ctx = this.ctx;
    const { width, height, dpr, scale, ox, oy } = this.view;
    const ch = BRICK_CHAPTERS.find((c) => c.id === state.level.chapter) || BRICK_CHAPTERS[0];

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Full-bleed background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, ch.bg[0]);
    bg.addColorStop(1, ch.bg[1]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const sx = state.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
    ctx.translate(ox + sx, oy + sy);
    ctx.scale(scale, scale);

    ctx.drawImage(this._getBackdrop(state.level.chapter), 0, 0);

    // Portals
    for (const pt of state.portals) {
      this._drawPortal(ctx, pt.x1, pt.y1, pt.r, pt.color, pt.pulse, state.elapsed);
      this._drawPortal(ctx, pt.x2, pt.y2, pt.r, pt.color, pt.pulse, state.elapsed);
    }

    // Bricks
    for (const b of state.bricks) {
      if (b.alive) this._drawBrick(ctx, b, state.elapsed);
    }

    // Patrol bars
    for (const bar of state.patrolBars) {
      this._drawPatrolBar(ctx, bar);
    }

    // Bottom safety shield
    if (state.effects.shieldActive) {
      ctx.save();
      const pulse = 0.7 + Math.sin(state.elapsed * 7) * 0.25;
      ctx.strokeStyle = `rgba(14, 165, 233, ${pulse})`;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(24, BRICK_H - 18);
      ctx.lineTo(BRICK_W - 24, BRICK_H - 18);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Falling power-up capsules
    for (const pu of state.powerups) {
      this._drawPowerup(ctx, pu, state.elapsed);
    }

    // Lasers
    for (const lz of state.lasers) {
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 10;
      _roundRectPath(ctx, lz.x - 4, lz.y - 16, 8, 28, 4);
      ctx.fill();
      ctx.restore();
    }

    // Paddle
    this._drawPaddle(ctx, state.paddle, state.effects, state.elapsed);

    // Balls + trails
    const isFire = state.effects.fireTimer > 0;
    for (const ball of state.balls) {
      for (let i = 0; i < ball.trail.length; i += 1) {
        const pt = ball.trail[i];
        const ratio = (i + 1) / ball.trail.length;
        ctx.save();
        ctx.globalAlpha = ratio * 0.35;
        ctx.fillStyle = isFire ? '#f97316' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ball.r * ratio * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      const g = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 2, ball.x, ball.y, ball.r);
      if (isFire) {
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.55, '#f97316');
        g.addColorStop(1, '#b91c1c');
      } else {
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, '#e0f2fe');
        g.addColorStop(1, '#0284c7');
      }
      ctx.fillStyle = g;
      ctx.strokeStyle = isFire ? '#7f1d1d' : '#0c4a6e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Tap-to-launch hint if stuck
    if (state.phase === 'playing' && state.balls.some((b) => b.stuck)) {
      ctx.save();
      ctx.globalAlpha = 0.72 + Math.sin(state.elapsed * 6) * 0.25;
      ctx.fillStyle = ch.dark ? '#fef08a' : '#0f172a';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👆 轻点屏幕发射弹球！', state.paddle.x, state.paddle.y - 54);
      ctx.restore();
    }

    // Active effects strip at bottom-left/top inside arena
    this._drawEffectBadges(ctx, state.effects, ch.dark);

    // Particles & floating texts
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const f of state.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawBrick(ctx, b, elapsed) {
    ctx.save();
    const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    g.addColorStop(0, b.light);
    g.addColorStop(0.5, b.fill);
    g.addColorStop(1, b.dark);
    ctx.fillStyle = g;
    ctx.strokeStyle = b.dark;
    ctx.lineWidth = 2;
    _roundRectPath(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, 7);
    ctx.fill();
    ctx.stroke();

    // Top bevel highlight
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    _roundRectPath(ctx, b.x + 5, b.y + 4, b.w - 10, 7, 3);
    ctx.fill();

    if (b.kind === 'tnt') {
      ctx.fillStyle = `rgba(254, 240, 138, ${0.8 + Math.sin(elapsed * 8) * 0.2})`;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TNT', b.x + b.w * 0.5, b.y + b.h * 0.54);
    } else if (b.kind === 'gold') {
      ctx.fillStyle = '#78350f';
      for (const [rx, ry] of [[8, 8], [b.w - 8, 8], [8, b.h - 8], [b.w - 8, b.h - 8]]) {
        ctx.beginPath(); ctx.arc(b.x + rx, b.y + ry, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (b.hp < b.maxHp) {
      // Cracks on damaged armored bricks
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + b.w * 0.35, b.y + 3);
      ctx.lineTo(b.x + b.w * 0.52, b.y + b.h * 0.52);
      ctx.lineTo(b.x + b.w * 0.42, b.y + b.h - 3);
      ctx.stroke();
      if (b.maxHp - b.hp >= 2) {
        ctx.beginPath();
        ctx.moveTo(b.x + b.w * 0.72, b.y + 5);
        ctx.lineTo(b.x + b.w * 0.52, b.y + b.h * 0.52);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawPatrolBar(ctx, bar) {
    const left = bar.x - bar.w * 0.5;
    const top = bar.y - bar.h * 0.5;
    ctx.save();
    const g = ctx.createLinearGradient(left, top, left, top + bar.h);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.5, '#d97706');
    g.addColorStop(1, '#78350f');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    _roundRectPath(ctx, left, top, bar.w, bar.h, 9);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawPortal(ctx, x, y, r, color, pulse, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(elapsed * 2.5);
    const sc = 1 + pulse * 0.25;
    ctx.scale(sc, sc);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r + 8);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, color);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawPaddle(ctx, p, effects, elapsed) {
    const left = p.x - p.w * 0.5;
    const top = p.y - p.h * 0.5;
    ctx.save();

    if (effects.magnetTimer > 0) {
      ctx.strokeStyle = `rgba(168, 85, 247, ${0.5 + Math.sin(elapsed * 8) * 0.3})`;
      ctx.lineWidth = 6;
      _roundRectPath(ctx, left - 4, top - 4, p.w + 8, p.h + 8, 14);
      ctx.stroke();
    }

    const g = ctx.createLinearGradient(left, top, left, top + p.h);
    g.addColorStop(0, effects.wideTimer > 0 ? '#6ee7b7' : '#e0f2fe');
    g.addColorStop(0.5, effects.wideTimer > 0 ? '#10b981' : '#38bdf8');
    g.addColorStop(1, effects.wideTimer > 0 ? '#047857' : '#0369a1');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    _roundRectPath(ctx, left, top, p.w, p.h, 11);
    ctx.fill();
    ctx.stroke();

    // End caps
    ctx.fillStyle = '#f59e0b';
    _roundRectPath(ctx, left + 2, top + 2, 16, p.h - 4, 8);
    ctx.fill();
    _roundRectPath(ctx, left + p.w - 18, top + 2, 16, p.h - 4, 8);
    ctx.fill();

    // Laser turrets
    if (effects.laserTimer > 0) {
      ctx.fillStyle = '#eab308';
      for (const tx of [p.x - p.w * 0.38, p.x + p.w * 0.38]) {
        _roundRectPath(ctx, tx - 5, top - 10, 10, 12, 3);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawPowerup(ctx, pu, elapsed) {
    const def = POWERUP_DEFS[pu.type] || { emoji: '✨', color: '#38bdf8' };
    ctx.save();
    ctx.translate(pu.x, pu.y);
    ctx.rotate(Math.sin(elapsed * 5 + pu.y * 0.05) * 0.1);
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    _roundRectPath(ctx, -24, -14, 48, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.emoji, 0, 1);
    ctx.restore();
  }

  _drawEffectBadges(ctx, ef, dark) {
    const items = [];
    if (ef.fireTimer > 0) items.push(`🔥 ${Math.ceil(ef.fireTimer)}s`);
    if (ef.wideTimer > 0) items.push(`↔️ ${Math.ceil(ef.wideTimer)}s`);
    if (ef.magnetTimer > 0) items.push(`🧲 ${Math.ceil(ef.magnetTimer)}s`);
    if (ef.laserTimer > 0) items.push(`⚡ ${Math.ceil(ef.laserTimer)}s`);
    if (ef.shieldActive) items.push('🛡️ 护盾');
    if (items.length === 0) return;

    ctx.save();
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    let x = 26;
    for (const label of items) {
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = dark ? 'rgba(15,23,42,0.78)' : 'rgba(255,255,255,0.88)';
      ctx.strokeStyle = dark ? '#38bdf8' : '#0284c7';
      ctx.lineWidth = 2;
      _roundRectPath(ctx, x, 58, w, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
      ctx.fillText(label, x + 10, 76);
      x += w + 8;
    }
    ctx.restore();
  }
}

function ctxMoveArena(c) {
  c.beginPath();
  c.moveTo(14, BRICK_H);
  c.lineTo(14, 52);
  c.lineTo(BRICK_W - 14, 52);
  c.lineTo(BRICK_W - 14, BRICK_H);
}
