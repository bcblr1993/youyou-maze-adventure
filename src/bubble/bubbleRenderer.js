import {
  BUBBLE_W,
  BUBBLE_H,
  BUBBLE_R,
  GRID_LEFT,
  GRID_TOP,
  GRID_RIGHT,
  DANGER_Y,
  SHOOTER_X,
  SHOOTER_Y,
  BUBBLE_COLORS,
  BUBBLE_CHAPTERS
} from './bubbleConfig.js';
import { hexToXY } from './bubbleEngine.js';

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

function drawSymbol(ctx, sym, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  const s = r * 0.36;
  if (sym === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 1.4, s * 0.1, -s * 1.2, -s * 1.1, 0, -s * 0.3);
    ctx.bezierCurveTo(s * 1.2, -s * 1.1, s * 1.4, s * 0.1, 0, s * 0.9);
    ctx.fill();
  } else if (sym === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.05);
    ctx.lineTo(s * 0.85, 0);
    ctx.lineTo(0, s * 1.05);
    ctx.lineTo(-s * 0.85, 0);
    ctx.closePath();
    ctx.fill();
  } else if (sym === 'leaf') {
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.95, s * 0.52, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (sym === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const rad = i % 2 === 0 ? s * 1.05 : s * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  } else if (sym === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.88, 0.35 * Math.PI, 1.65 * Math.PI);
    ctx.quadraticCurveTo(-s * 0.15, 0, Math.cos(0.35 * Math.PI) * s * 0.88, Math.sin(0.35 * Math.PI) * s * 0.88);
    ctx.closePath();
    ctx.fill();
  } else if (sym === 'flower') {
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export const SWAP_ORB = { x: 240, y: 868, r: 28 };

export class BubbleRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.view = { width: 720, height: 960, dpr: 1, scale: 1, ox: 0, oy: 0 };
    this._bgCache = new Map();
    this.resize();
  }

  resize() {
    if (!this.canvas || typeof window === 'undefined') return;
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect?.width || this.canvas.clientWidth || 720));
    const h = Math.max(360, Math.floor(rect?.height || this.canvas.clientHeight || 960));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    const scale = Math.min(w / BUBBLE_W, h / BUBBLE_H);
    const ox = (w - BUBBLE_W * scale) * 0.5;
    const oy = (h - BUBBLE_H * scale) * 0.5;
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
    const ch = BUBBLE_CHAPTERS.find((c) => c.id === chapterId) || BUBBLE_CHAPTERS[0];
    const off = document.createElement('canvas');
    off.width = BUBBLE_W;
    off.height = BUBBLE_H;
    const c = off.getContext('2d');

    const g = c.createLinearGradient(0, 0, 0, BUBBLE_H);
    g.addColorStop(0, ch.bg[0]);
    g.addColorStop(1, ch.bg[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, BUBBLE_W, BUBBLE_H);

    // Subtle soft bokeh circles in background
    for (let i = 0; i < 20; i += 1) {
      const bx = ((i * 173 + 57) % BUBBLE_W);
      const by = ((i * 229 + 91) % BUBBLE_H);
      const br = 24 + (i % 4) * 18;
      c.fillStyle = ch.dark ? 'rgba(167, 139, 250, 0.08)' : 'rgba(255, 255, 255, 0.25)';
      c.beginPath();
      c.arc(bx, by, br, 0, Math.PI * 2);
      c.fill();
    }

    // Playfield crystal chamber
    c.fillStyle = ch.dark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.56)';
    _roundRectPath(c, GRID_LEFT - 14, GRID_TOP - 14, (GRID_RIGHT - GRID_LEFT) + 28, DANGER_Y - GRID_TOP + 258, 24);
    c.fill();

    // Ceiling & left/right bouncing crystal walls
    c.strokeStyle = ch.frame;
    c.lineWidth = 14;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(GRID_LEFT - 7, DANGER_Y + 236);
    c.lineTo(GRID_LEFT - 7, GRID_TOP - 7);
    c.lineTo(GRID_RIGHT + 7, GRID_TOP - 7);
    c.lineTo(GRID_RIGHT + 7, DANGER_Y + 236);
    c.stroke();

    c.strokeStyle = ch.wall;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(GRID_LEFT - 7, DANGER_Y + 236);
    c.lineTo(GRID_LEFT - 7, GRID_TOP - 7);
    c.lineTo(GRID_RIGHT + 7, GRID_TOP - 7);
    c.lineTo(GRID_RIGHT + 7, DANGER_Y + 236);
    c.stroke();

    // Shooter deck floor bar (flush inside crystal chamber including swap label)
    const deckG = c.createLinearGradient(0, DANGER_Y + 56, 0, DANGER_Y + 236);
    deckG.addColorStop(0, ch.dark ? 'rgba(30, 27, 75, 0.65)' : 'rgba(255, 255, 255, 0.45)');
    deckG.addColorStop(1, ch.dark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)');
    c.fillStyle = deckG;
    _roundRectPath(c, GRID_LEFT, DANGER_Y + 56, GRID_RIGHT - GRID_LEFT, 180, 18);
    c.fill();

    this._bgCache.set(chapterId, off);
    return off;
  }

  render(state, engine) {
    if (!this.ctx || !state) return;
    const ctx = this.ctx;
    const { width, height, dpr, scale, ox, oy } = this.view;
    const ch = BUBBLE_CHAPTERS.find((c) => c.id === state.level.chapter) || BUBBLE_CHAPTERS[0];

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Outer seamless backdrop
    const bgFill = ctx.createLinearGradient(0, 0, 0, height);
    bgFill.addColorStop(0, ch.bg[0]);
    bgFill.addColorStop(1, ch.bg[1]);
    ctx.fillStyle = bgFill;
    ctx.fillRect(0, 0, width, height);

    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    ctx.drawImage(this._getBackdrop(state.level.chapter), 0, 0);

    // Danger line
    const nearDanger = [...state.grid.values()].some((c) => hexToXY(c.row, c.col).y + BUBBLE_R >= DANGER_Y - 95);
    ctx.save();
    ctx.strokeStyle = nearDanger
      ? `rgba(239, 68, 68, ${0.55 + Math.sin(state.elapsed * 8) * 0.35})`
      : (ch.dark ? 'rgba(248, 250, 252, 0.25)' : 'rgba(100, 116, 139, 0.35)');
    ctx.lineWidth = nearDanger ? 4 : 2.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(GRID_LEFT, DANGER_Y);
    ctx.lineTo(GRID_RIGHT, DANGER_Y);
    ctx.stroke();
    ctx.restore();

    // Multi-bounce aim guide dots
    if (state.phase === 'playing' && !state.projectile) {
      const pts = engine.computeAimPath(2);
      const dotColor = state.current?.color ? BUBBLE_COLORS[state.current.color]?.fill : '#f59e0b';
      for (let i = 2; i < pts.length; i += 2) {
        ctx.save();
        ctx.globalAlpha = state.aiming ? 0.85 : 0.45;
        ctx.fillStyle = dotColor || '#f59e0b';
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, i === pts.length - 1 ? 8 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (state.hintActive) {
        const hx = SHOOTER_X + Math.cos(state.hintAngle) * 280;
        const hy = SHOOTER_Y + Math.sin(state.hintAngle) * 280;
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 5;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.moveTo(SHOOTER_X, SHOOTER_Y);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Grid bubbles
    for (const cell of state.grid.values()) {
      const pos = hexToXY(cell.row, cell.col);
      this._drawBubble(ctx, pos.x, pos.y, BUBBLE_R, cell.kind, cell.color, cell.ice, state.elapsed);
    }

    // Active projectile
    if (state.projectile) {
      this._drawBubble(
        ctx,
        state.projectile.x,
        state.projectile.y,
        BUBBLE_R,
        state.projectile.kind,
        state.projectile.color,
        false,
        state.elapsed
      );
    }

    // Falling avalanche bubbles
    for (const fb of state.falling) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, fb.life));
      this._drawBubble(ctx, fb.x, fb.y, BUBBLE_R, fb.kind, fb.color, fb.ice, state.elapsed);
      ctx.restore();
    }

    // Shooter turret + current & next bubbles
    this._drawShooter(ctx, state, ch);

    // Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score texts
    for (const f of state.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
      ctx.font = 'bold 26px system-ui, sans-serif';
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

  _drawShooter(ctx, state, ch) {
    // Rotating barrel
    ctx.save();
    ctx.translate(SHOOTER_X, SHOOTER_Y);
    ctx.rotate(state.aimAngle + Math.PI / 2);
    ctx.fillStyle = ch.dark ? '#475569' : '#334155';
    _roundRectPath(ctx, -18, -68, 36, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    _roundRectPath(ctx, -22, -72, 44, 14, 7);
    ctx.fill();
    ctx.restore();

    // Base pedestal
    const baseG = ctx.createRadialGradient(SHOOTER_X - 10, SHOOTER_Y - 12, 8, SHOOTER_X, SHOOTER_Y, 54);
    baseG.addColorStop(0, '#fef08a');
    baseG.addColorStop(0.55, '#f59e0b');
    baseG.addColorStop(1, '#92400e');
    ctx.fillStyle = baseG;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(SHOOTER_X, SHOOTER_Y, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Loaded bubble
    if (state.current && !state.projectile) {
      this._drawBubble(ctx, SHOOTER_X, SHOOTER_Y, BUBBLE_R, state.current.kind, state.current.color, false, state.elapsed);
    }

    // Next bubble swap pedestal (tappable!)
    ctx.save();
    ctx.fillStyle = ch.dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.08)';
    ctx.strokeStyle = ch.wall;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(SWAP_ORB.x, SWAP_ORB.y, SWAP_ORB.r + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (state.next) {
      this._drawBubble(ctx, SWAP_ORB.x, SWAP_ORB.y, BUBBLE_R - 4, state.next.kind, state.next.color, false, state.elapsed);
    }
    ctx.fillStyle = ch.dark ? '#f8fafc' : '#334155';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔄 交换', SWAP_ORB.x, SWAP_ORB.y + 52);
    ctx.restore();

    // Remaining shots counter badge on right side
    ctx.save();
    ctx.fillStyle = ch.dark ? 'rgba(15,23,42,0.7)' : 'rgba(255,255,255,0.88)';
    ctx.strokeStyle = ch.wall;
    ctx.lineWidth = 3;
    _roundRectPath(ctx, 434, 834, 136, 66, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ch.dark ? '#cbd5e1' : '#64748b';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('剩余泡泡', 502, 855);
    ctx.fillStyle = state.shotsLeft <= 5 ? '#ef4444' : (ch.dark ? '#fde047' : '#0f172a');
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(`${state.shotsLeft}`, 502, 885);
    ctx.restore();
  }

  _drawBubble(ctx, x, y, r, kind, colorKey, ice, elapsed) {
    ctx.save();
    ctx.translate(x, y);

    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.arc(0, 3, r - 1, 0, Math.PI * 2);
    ctx.fill();

    if (kind === 'stone') {
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
      g.addColorStop(0, '#94a3b8');
      g.addColorStop(0.7, '#475569');
      g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.lineTo(2, 2);
      ctx.lineTo(9, -3);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (kind === 'rainbow') {
      const hue = (elapsed * 120) % 360;
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 3, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, `hsl(${hue}, 95%, 65%)`);
      g.addColorStop(0.75, `hsl(${(hue + 110) % 360}, 95%, 55%)`);
      g.addColorStop(1, `hsl(${(hue + 220) % 360}, 90%, 45%)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawSymbol(ctx, 'star', r * 1.15);
      ctx.restore();
      return;
    }

    if (kind === 'bomb') {
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 3, 0, 0, r);
      g.addColorStop(0, '#64748b');
      g.addColorStop(0.5, '#1e293b');
      g.addColorStop(1, '#020617');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.65 + Math.sin(elapsed * 8) * 0.35})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💥', 0, 1);
      ctx.restore();
      return;
    }

    // Normal glossy bubble
    const pal = BUBBLE_COLORS[colorKey] || BUBBLE_COLORS.red;
    const g = ctx.createRadialGradient(-r * 0.32, -r * 0.32, 3, 0, 0, r);
    g.addColorStop(0, pal.light);
    g.addColorStop(0.55, pal.fill);
    g.addColorStop(1, pal.dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
    ctx.fill();

    // Inner kid-friendly icon symbol
    drawSymbol(ctx, pal.symbol, r);

    // Specular shine
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.24, r * 0.13, -0.55, 0, Math.PI * 2);
    ctx.fill();

    // Frosted ice armor ring
    if (ice) {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.2);
      ctx.lineTo(0, r * 0.08);
      ctx.lineTo(r * 0.42, -r * 0.3);
      ctx.stroke();
    }

    ctx.restore();
  }
}
