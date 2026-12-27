import {
  ROPE_W,
  ROPE_H,
  CANDY_R,
  MONSTER_R,
  STAR_R,
  BUBBLE_R,
  ROPE_CHAPTERS
} from './ropeConfig.js';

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

function drawStarShape(ctx, cx, cy, outerR, innerR, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = -Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export class RopeRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.view = { width: 900, height: 620, dpr: 1, scale: 1, ox: 0, oy: 0 };
    this._bgCache = new Map();
    this.resize();
  }

  resize() {
    if (!this.canvas || typeof window === 'undefined') return;
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect?.width || this.canvas.clientWidth || 900));
    const h = Math.max(240, Math.floor(rect?.height || this.canvas.clientHeight || 620));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    const scale = Math.min(w / ROPE_W, h / ROPE_H);
    const ox = (w - ROPE_W * scale) * 0.5;
    const oy = (h - ROPE_H * scale) * 0.5;
    this.view = { width: w, height: h, dpr, scale, ox, oy };
  }

  clientToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - this.view.ox) / this.view.scale,
      y: (sy - this.view.oy) / this.view.scale
    };
  }

  _getBackdrop(chapterId) {
    if (this._bgCache.has(chapterId)) return this._bgCache.get(chapterId);
    const ch = ROPE_CHAPTERS.find((c) => c.id === chapterId) || ROPE_CHAPTERS[0];
    const off = document.createElement('canvas');
    off.width = ROPE_W;
    off.height = ROPE_H;
    const c = off.getContext('2d');

    // Warm toy-box base gradient
    const g = c.createLinearGradient(0, 0, 0, ROPE_H);
    g.addColorStop(0, ch.bg[0]);
    g.addColorStop(1, ch.bg[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, ROPE_W, ROPE_H);

    // Subtle wallpaper diagonal stripes
    c.save();
    c.globalAlpha = ch.dark ? 0.22 : 0.2;
    c.fillStyle = ch.stripe;
    for (let x = -ROPE_H; x < ROPE_W + ROPE_H; x += 48) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 22, 0);
      c.lineTo(x + 22 - ROPE_H * 0.35, ROPE_H);
      c.lineTo(x - ROPE_H * 0.35, ROPE_H);
      c.closePath();
      c.fill();
    }
    c.restore();

    // Radial soft overhead spotlight
    const spot = c.createRadialGradient(ROPE_W * 0.5, ROPE_H * 0.25, 40, ROPE_W * 0.5, ROPE_H * 0.45, 520);
    spot.addColorStop(0, ch.dark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255, 255, 255, 0.48)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = spot;
    c.fillRect(0, 0, ROPE_W, ROPE_H);

    // Starfield dots for cosmic chapter
    if (ch.dark) {
      for (let i = 0; i < 60; i += 1) {
        const sx = ((i * 197 + 43) % (ROPE_W - 60)) + 30;
        const sy = ((i * 131 + 29) % (ROPE_H - 60)) + 30;
        c.fillStyle = i % 5 === 0 ? '#fde68a' : 'rgba(255,255,255,0.55)';
        c.beginPath();
        c.arc(sx, sy, (i % 3) * 0.8 + 1, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Wooden/crafted inner box floor & ceiling trim
    c.fillStyle = ch.dark ? 'rgba(15, 23, 42, 0.65)' : 'rgba(120, 72, 28, 0.12)';
    c.fillRect(18, ROPE_H - 42, ROPE_W - 36, 24);
    c.strokeStyle = ch.frame;
    c.lineWidth = 14;
    _roundRectPath(c, 7, 7, ROPE_W - 14, ROPE_H - 14, 24);
    c.stroke();

    // Inner stitched dash line
    c.save();
    c.strokeStyle = ch.dark ? 'rgba(245,158,11,0.45)' : 'rgba(255,255,255,0.65)';
    c.lineWidth = 2.5;
    c.setLineDash([10, 8]);
    _roundRectPath(c, 22, 22, ROPE_W - 44, ROPE_H - 44, 16);
    c.stroke();
    c.restore();

    // Brass corner rivets
    const corners = [[28, 28], [ROPE_W - 28, 28], [28, ROPE_H - 28], [ROPE_W - 28, ROPE_H - 28]];
    for (const [rx, ry] of corners) {
      c.fillStyle = ch.dark ? '#fbbf24' : '#f59e0b';
      c.beginPath();
      c.arc(rx, ry, 7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.65)';
      c.beginPath();
      c.arc(rx - 2, ry - 2, 2.2, 0, Math.PI * 2);
      c.fill();
    }

    this._bgCache.set(chapterId, off);
    return off;
  }

  render(state) {
    if (!this.ctx || !state) return;
    const ctx = this.ctx;
    const { width, height, dpr, scale, ox, oy } = this.view;
    const ch = ROPE_CHAPTERS.find((c) => c.id === state.level.chapter) || ROPE_CHAPTERS[0];

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Outer ambient fill matching chapter frame so there are zero ugly bars
    const bgFill = ctx.createLinearGradient(0, 0, 0, height);
    bgFill.addColorStop(0, ch.bg[0]);
    bgFill.addColorStop(1, ch.bg[1]);
    ctx.fillStyle = bgFill;
    ctx.fillRect(0, 0, width, height);

    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    // 1. Cached toy-box backdrop
    ctx.drawImage(this._getBackdrop(state.level.chapter), 0, 0);

    // 2. Gravity direction watermark
    if (state.gravSwitch) {
      ctx.save();
      ctx.globalAlpha = state.gravityDir === -1 ? 0.25 : 0.1;
      ctx.fillStyle = '#a855f7';
      ctx.font = 'bold 46px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.gravityDir === -1 ? '↑ 反重力 ↑' : '↓ 正常重力 ↓', ROPE_W * 0.5, ROPE_H - 68);
      ctx.restore();
    }

    // 3. Auto-hook grab zones
    for (const h of state.autoHooks) {
      if (h.released) continue;
      ctx.save();
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.grabRadius, 0, Math.PI * 2);
      ctx.fillStyle = h.grabbed ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.04)';
      ctx.fill();
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = h.grabbed ? 'rgba(16, 185, 129, 0.65)' : 'rgba(16, 185, 129, 0.38)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      // Anchor plate
      ctx.fillStyle = h.grabbed ? '#10b981' : '#34d399';
      ctx.strokeStyle = '#065f46';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Spikes
    for (const sp of state.spikes) {
      this._drawSpike(ctx, sp.x, sp.y, sp.r, state.elapsed);
    }

    // 5. Magic Hats
    for (const h of state.hats) {
      this._drawHat(ctx, h.x1, h.y1, h.angle1, h.r, h.color, h.pulse1, state.elapsed);
      this._drawHat(ctx, h.x2, h.y2, h.angle2, h.r, h.color, h.pulse2, state.elapsed);
    }

    // 6. Air Cushions & wind waves
    for (const c of state.cushions) {
      this._drawCushion(ctx, c, state.elapsed);
    }
    for (const w of state.windWaves) {
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.angle);
      const p = 1 - w.life / 0.45;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - p) * 0.85})`;
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i += 1) {
        const dist = p * 220 + i * 28;
        ctx.beginPath();
        ctx.moveTo(dist, -24 + i * 2);
        ctx.quadraticCurveTo(dist + 16, 0, dist, 24 - i * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Gravity Switch
    if (state.gravSwitch) {
      this._drawGravSwitch(ctx, state.gravSwitch, state.gravityDir, state.elapsed);
    }

    // 8. Unused Bubbles
    for (const b of state.bubbles) {
      if (!b.used) this._drawBubble(ctx, b.x, b.y, b.r, state.elapsed, false);
    }

    // 9. Monster pedestal + cute hungry monster
    this._drawMonster(ctx, state.monster, state.phase, state.elapsed, ch.dark);

    // 10. Ropes
    for (const r of state.ropes) {
      if (r.cut) continue;
      this._drawRope(ctx, r, state.candy);
    }

    // 11. Stars
    for (const st of state.stars) {
      if (st.collected && st.popAnim >= 1) continue;
      this._drawStar(ctx, st, state.elapsed);
    }

    // 12. Candy (and enclosing bubble if captured)
    if (state.candy.visible) {
      this._drawCandy(ctx, state.candy);
      if (state.candy.inBubble) {
        this._drawBubble(ctx, state.candy.x, state.candy.y, BUBBLE_R + 4, state.elapsed, true);
      }
    }

    // 13. Slash trail
    for (const t of state.slashTrail) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(t.life / 0.22) * 0.95})`;
      ctx.lineWidth = 6 * (t.life / 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(t.x1, t.y1);
      ctx.lineTo(t.x2, t.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 14. Hint marker (top layer so it's never hidden)
    if (state.hintActive && state.phase === 'playing') {
      this._drawHintOverlay(ctx, state);
    }

    // 15. Particles & floating text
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

  _drawRope(ctx, rope, candy) {
    const dx = candy.x - rope.ax;
    const dy = candy.y - rope.ay;
    const dist = Math.hypot(dx, dy);
    const slack = Math.max(0, rope.length - dist);
    const mx = (rope.ax + candy.x) * 0.5;
    const my = (rope.ay + candy.y) * 0.5 + Math.min(28, slack * 0.45);

    ctx.save();
    // Soft shadow
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rope.ax, rope.ay + 3);
    ctx.quadraticCurveTo(mx, my + 3, candy.x, candy.y + 3);
    ctx.stroke();

    // Base hemp cord
    ctx.strokeStyle = rope.fromHook ? '#059669' : '#c08448';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(rope.ax, rope.ay);
    ctx.quadraticCurveTo(mx, my, candy.x, candy.y);
    ctx.stroke();

    // Braided twist highlight
    ctx.strokeStyle = rope.fromHook ? '#a7f3d0' : '#f5d0a9';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.moveTo(rope.ax, rope.ay);
    ctx.quadraticCurveTo(mx, my, candy.x, candy.y);
    ctx.stroke();
    ctx.restore();

    // Metallic anchor pin
    ctx.fillStyle = rope.fromHook ? '#10b981' : '#78350f';
    ctx.beginPath();
    ctx.arc(rope.ax, rope.ay, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(rope.ax, rope.ay, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawCandy(ctx, candy) {
    ctx.save();
    ctx.translate(candy.x, candy.y);
    ctx.rotate(candy.angle);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.arc(0, 4, CANDY_R, 0, Math.PI * 2);
    ctx.fill();

    // Clip to glossy circle
    ctx.beginPath();
    ctx.arc(0, 0, CANDY_R, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();

    // Cream candy base
    ctx.fillStyle = '#fff7ed';
    ctx.fillRect(-CANDY_R, -CANDY_R, CANDY_R * 2, CANDY_R * 2);

    // Red spiral stripes
    ctx.fillStyle = '#ef4444';
    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(CANDY_R * 0.6, -CANDY_R * 0.4, CANDY_R * 1.1, CANDY_R * 0.25);
      ctx.lineTo(CANDY_R * 1.1, -CANDY_R * 0.35);
      ctx.quadraticCurveTo(CANDY_R * 0.45, -CANDY_R * 0.85, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Outline + glossy shine
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, CANDY_R, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.ellipse(-6, -7, 6.5, 3.8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawMonster(ctx, m, phase, elapsed, dark) {
    const bounce = phase === 'won' ? Math.abs(Math.sin(m.chompAnim)) * 8 : Math.sin(elapsed * 2.5) * 2.5;
    const x = m.x;
    const y = m.y - bounce;

    // Pedestal pad
    ctx.save();
    ctx.fillStyle = dark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(120, 72, 28, 0.18)';
    ctx.beginPath();
    ctx.ellipse(m.x, m.y + MONSTER_R - 4, MONSTER_R * 1.15, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y);

    // Body wobble
    const sx = phase === 'won' ? 1 + Math.sin(m.chompAnim * 1.5) * 0.08 : 1;
    const sy = 1 / sx;
    ctx.scale(sx, sy);

    // Cute little horns / stem
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -MONSTER_R + 4);
    ctx.quadraticCurveTo(4, -MONSTER_R - 14, 10, -MONSTER_R - 12);
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(10, -MONSTER_R - 12, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Round body gradient
    const g = ctx.createRadialGradient(-10, -12, 6, 0, 4, MONSTER_R + 6);
    g.addColorStop(0, '#86efac');
    g.addColorStop(0.55, '#22c55e');
    g.addColorStop(1, '#15803d');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3.5;
    _roundRectPath(ctx, -MONSTER_R, -MONSTER_R + 4, MONSTER_R * 2, MONSTER_R * 1.88, 34);
    ctx.fill();
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-22, 6, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(22, 6, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    const openH = phase === 'won' ? 14 + Math.abs(Math.sin(m.chompAnim)) * 8 : phase === 'lost' ? 4 : 6 + m.mouthOpen * 22;
    ctx.fillStyle = '#450a0a';
    if (phase === 'lost') {
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 22, 12, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 14, 18 + m.mouthOpen * 4, openH * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tongue
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(0, 14 + openH * 0.28, 11, Math.max(3, openH * 0.26), 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute top teeth
      ctx.fillStyle = '#ffffff';
      for (const tx of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.moveTo(tx - 3.5, 14 - openH * 0.52);
        ctx.lineTo(tx + 3.5, 14 - openH * 0.52);
        ctx.lineTo(tx, 14 - openH * 0.52 + 6);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Eyes tracking candy
    const ang = Math.atan2(m.lookY - m.y, m.lookX - m.x);
    const px = Math.cos(ang) * 3.8;
    const py = Math.sin(ang) * 3.8;
    for (const ex of [-14, 14]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ex, -10, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + px, -10 + py, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + px - 1.8, -11.8 + py, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawStar(ctx, st, elapsed) {
    const bob = Math.sin(elapsed * 3.2 + st.idx * 1.4) * 4;
    const scale = st.collected ? 1 + st.popAnim * 0.8 : 1;
    const alpha = st.collected ? Math.max(0, 1 - st.popAnim) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(st.x, st.y + bob);
    ctx.scale(scale, scale);

    // Glow
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, STAR_R + 10);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, STAR_R + 10, 0, Math.PI * 2);
    ctx.fill();

    // Star body
    drawStarShape(ctx, 0, 0, STAR_R, STAR_R * 0.48, 5);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2.8;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    drawStarShape(ctx, -2, -2, STAR_R * 0.42, STAR_R * 0.2, 5);
    ctx.fill();
    ctx.restore();
  }

  _drawBubble(ctx, x, y, r, elapsed, active) {
    const wobble = Math.sin(elapsed * 4) * 1.8;
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r + wobble);
    g.addColorStop(0, 'rgba(255,255,255,0.45)');
    g.addColorStop(0.65, 'rgba(125,211,252,0.22)');
    g.addColorStop(1, active ? 'rgba(56,189,248,0.68)' : 'rgba(147,197,253,0.52)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r + wobble, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Specular arc
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawCushion(ctx, c, elapsed) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle);
    const squeeze = 1 - c.puffAnim * 0.32;
    ctx.scale(squeeze, 1 + c.puffAnim * 0.18);

    // Direction cone hint
    ctx.save();
    ctx.globalAlpha = 0.28 + Math.sin(elapsed * 4) * 0.1;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(22, -10);
    ctx.lineTo(54, -22);
    ctx.lineTo(54, 22);
    ctx.lineTo(22, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Nozzle
    ctx.fillStyle = '#0369a1';
    _roundRectPath(ctx, 16, -9, 14, 18, 5);
    ctx.fill();

    // Accordion bulb
    const g = ctx.createRadialGradient(-4, -8, 4, 0, 0, 28);
    g.addColorStop(0, '#7dd3fc');
    g.addColorStop(1, '#0284c7');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-4, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Puff chevron
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(0, 0);
    ctx.lineTo(-10, 8);
    ctx.stroke();

    ctx.restore();
  }

  _drawHat(ctx, x, y, angle, r, color, pulse, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    const sc = 1 + pulse * 0.22;
    ctx.scale(sc, sc);

    // Outer magic glow
    const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r + 14);
    glow.addColorStop(0, `${color}99`);
    glow.addColorStop(1, `${color}00`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
    ctx.fill();

    // Top hat body
    ctx.fillStyle = '#1e1b4b';
    _roundRectPath(ctx, -r * 0.72, -10, r * 1.44, 34, 8);
    ctx.fill();

    // Colored ribbon band
    ctx.fillStyle = color;
    ctx.fillRect(-r * 0.72, 2, r * 1.44, 10);

    // Glowing elliptical opening
    ctx.fillStyle = color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -10, r * 0.95, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner swirl
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -10, r * (0.45 + Math.sin(elapsed * 5) * 0.12), 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  _drawSpike(ctx, x, y, r, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(elapsed * 0.6);
    const spikes = 10;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i += 1) {
      const rad = i % 2 === 0 ? r + 4 : r * 0.62;
      const a = (i * Math.PI) / spikes;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawGravSwitch(ctx, sw, dir, elapsed) {
    const sc = 1 + sw.pulse * 0.25 + Math.sin(elapsed * 3) * 0.04;
    ctx.save();
    ctx.translate(sw.x, sw.y);
    ctx.scale(sc, sc);
    ctx.fillStyle = dir === -1 ? '#a855f7' : '#6366f1';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, sw.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dir === -1 ? '↑' : '↓', 0, 1);
    ctx.restore();
  }

  _drawHintOverlay(ctx, state) {
    const act = state.level.hintActions?.[0];
    if (!act) return;
    let tx = null;
    let ty = null;
    let label = '✂️ 划断这里';
    // Choose the first incomplete relevant hint
    for (const item of state.level.hintActions) {
      if (item.type === 'cut') {
        const rope = state.ropes.find((r) => r.id === item.id && !r.cut);
        if (rope) {
          tx = (rope.ax + state.candy.x) * 0.5;
          ty = (rope.ay + state.candy.y) * 0.5;
          label = '✂️ 划断';
          break;
        }
      } else if (item.type === 'puff') {
        const c = state.cushions.find((k) => k.id === item.id);
        if (c && state.elapsed <= item.t + 0.35) {
          tx = c.x;
          ty = c.y - 36;
          label = '💨 轻点吹风';
          break;
        }
      } else if (item.type === 'pop' && state.candy.inBubble) {
        tx = state.candy.x;
        ty = state.candy.y - 46;
        label = '🫧 戳破泡泡';
        break;
      } else if (item.type === 'gravity' && state.gravSwitch && state.elapsed <= item.t + 0.35) {
        tx = state.gravSwitch.x;
        ty = state.gravSwitch.y - 44;
        label = '🔄 翻转重力';
        break;
      }
    }
    if (tx == null || ty == null) return;

    const pulse = 1 + Math.sin(state.elapsed * 7) * 0.14;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2.5;
    _roundRectPath(ctx, -48, -16, 96, 32, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }
}
