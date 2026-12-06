import { roundRect, drawStarShape } from '../render/canvasUtils.js';
import { BOTTLE_CAPACITY, POTION_COLORS, isBottleComplete } from './waterSortSolver.js';
import { WATERSORT_THEMES } from './waterSortLevels.js';

export class WaterSortRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.layouts = [];
    this.bottleW = 52;
    this.bottleH = 148;
  }

  resize(bottleCount = 6) {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(280, rect.width - 8);
    const h = Math.max(280, rect.height - 8);

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this._computeLayout(bottleCount, w, h);
  }

  _computeLayout(count, w, h) {
    const rows = count <= 6 ? 1 : 2;
    const row1Count = rows === 1 ? count : Math.ceil(count / 2);
    const row2Count = count - row1Count;
    const maxCols = Math.max(row1Count, row2Count);

    const maxBottleW = Math.floor((w - 28) / (maxCols * 1.32));
    const maxBottleH = Math.floor((h - (rows === 2 ? 78 : 54)) / (rows * 1.25));
    const bw = Math.max(36, Math.min(76, maxBottleW, Math.floor(maxBottleH * 0.4)));
    const bh = Math.round(bw * 2.55);

    this.bottleW = bw;
    this.bottleH = bh;
    this.layouts = [];

    const gapX = Math.max(10, Math.min(28, (w - maxCols * bw) / (maxCols + 1)));
    const totalRow1W = row1Count * bw + (row1Count - 1) * gapX;
    const startX1 = (w - totalRow1W) / 2;
    const row1Y = rows === 1 ? (h - bh) * 0.54 : (h - bh * 2 - 42) * 0.45 + 16;

    for (let i = 0; i < row1Count; i++) {
      this.layouts.push({
        x: startX1 + i * (bw + gapX),
        y: row1Y,
        w: bw,
        h: bh
      });
    }

    if (rows === 2) {
      const totalRow2W = row2Count * bw + (row2Count - 1) * gapX;
      const startX2 = (w - totalRow2W) / 2;
      const row2Y = row1Y + bh + 44;
      for (let j = 0; j < row2Count; j++) {
        this.layouts.push({
          x: startX2 + j * (bw + gapX),
          y: row2Y,
          w: bw,
          h: bh
        });
      }
    }
  }

  hitTestBottle(state, clientX, clientY) {
    if (!state) return -1;
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (let i = 0; i < this.layouts.length && i < state.bottles.length; i++) {
      const box = this.layouts[i];
      if (x >= box.x - 8 && x <= box.x + box.w + 8 && y >= box.y - 24 && y <= box.y + box.h + 12) {
        return i;
      }
    }
    return -1;
  }

  render(state, time = 0) {
    if (!state) return;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;
    if (this.layouts.length !== state.bottles.length) {
      this._computeLayout(state.bottles.length, w, h);
    }

    const ctx = this.ctx;
    const theme = WATERSORT_THEMES[state.theme] || WATERSORT_THEMES.meadow;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Pastel potion lab backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bgGrad;
    roundRect(ctx, 0, 0, w, h, 22);
    ctx.fill();

    // Wooden shelves under each bottle row
    const drawnRows = new Set();
    for (const box of this.layouts) {
      const shelfY = Math.round(box.y + box.h + 2);
      if (!drawnRows.has(shelfY)) {
        drawnRows.add(shelfY);
        ctx.fillStyle = 'rgba(180, 120, 72, 0.25)';
        roundRect(ctx, 18, shelfY, w - 36, 12, 6);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        roundRect(ctx, 22, shelfY, w - 44, 3, 2);
        ctx.fill();
      }
    }

    // 2. Hint arc indicator (if active)
    if (state.hint && this.layouts[state.hint.from] && this.layouts[state.hint.to]) {
      this._drawHintArc(ctx, this.layouts[state.hint.from], this.layouts[state.hint.to], time);
    }

    // 3. Draw stationary bottles (skipping active pour source to draw on top)
    const activeFrom = state.activePour ? state.activePour.from : -1;
    for (let i = 0; i < state.bottles.length; i++) {
      if (i === activeFrom) continue;
      const box = this.layouts[i];
      if (!box) continue;
      const selected = state.selectedIdx === i;
      const liftY = selected ? -16 : 0;
      this._drawBottle(ctx, state.bottles[i], box.x, box.y + liftY, box.w, box.h, {
        selected,
        hinted: state.hint && (state.hint.from === i || state.hint.to === i),
        index: i,
        complete: isBottleComplete(state.bottles[i]),
        time
      });
    }

    // 4. Draw pouring bottle & glowing liquid arc stream
    if (state.activePour) {
      this._drawActivePour(ctx, state, time);
    }

    // 5. Starburst particles on completed bottles
    for (const pt of state.particles || []) {
      const box = this.layouts[pt.bottleIdx];
      if (!box) continue;
      const cx = box.x + box.w / 2 + Math.cos(pt.ang) * pt.dist;
      const cy = box.y + box.h * 0.25 + Math.sin(pt.ang) * pt.dist;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
      ctx.fillStyle = pt.color;
      drawStarShape(ctx, cx, cy, 7, 3.2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  _drawBottle(ctx, bottle, x, y, w, h, opts = {}) {
    const neckW = w * 0.56;
    const neckH = h * 0.13;
    const bodyY = y + neckH;
    const bodyH = h - neckH;
    const radius = w * 0.34;
    const colHex = (key) => POTION_COLORS[key]?.hex || '#94a3b8';
    const colLight = (key) => POTION_COLORS[key]?.light || '#e2e8f0';

    ctx.save();

    // Selection or hint glow halo
    if (opts.selected || opts.hinted) {
      ctx.strokeStyle = opts.selected ? '#f59e0b' : '#38bdf8';
      ctx.lineWidth = 3.5;
      roundRect(ctx, x - 4, bodyY - 4, w + 8, bodyH + 8, radius + 4);
      ctx.stroke();
    }

    // Drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    roundRect(ctx, x + 3, bodyY + 4, w, bodyH, radius);
    ctx.fill();

    // Clip liquids cleanly inside bottle body
    ctx.save();
    roundRect(ctx, x + 3, bodyY + 3, w - 6, bodyH - 6, radius * 0.85);
    ctx.clip();

    // Bottle glass interior fill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.fillRect(x, bodyY, w, bodyH);

    // Draw liquid layers bottom-up
    const innerH = bodyH - 12;
    const layerH = innerH / BOTTLE_CAPACITY;
    for (let idx = 0; idx < bottle.length && idx < BOTTLE_CAPACITY; idx++) {
      const colorKey = bottle[idx];
      const ly = bodyY + bodyH - 6 - (idx + 1) * layerH;
      const grad = ctx.createLinearGradient(x, ly, x + w, ly);
      grad.addColorStop(0, colLight(colorKey));
      grad.addColorStop(0.25, colHex(colorKey));
      grad.addColorStop(1, colHex(colorKey));
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, ly - 0.5, w - 4, layerH + 1.5);

      // Subtle glossy top meniscus on highest layer
      if (idx === bottle.length - 1) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.beginPath();
        ctx.ellipse(x + w / 2, ly + 2, w * 0.38, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Outer glass outline (body + neck + flared lip)
    ctx.strokeStyle = opts.selected ? '#f59e0b' : 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = 2.6;
    roundRect(ctx, x + 2, bodyY + 2, w - 4, bodyH - 4, radius);
    ctx.stroke();

    // Neck cylinder
    const neckX = x + (w - neckW) / 2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    roundRect(ctx, neckX, y + 4, neckW, neckH + 2, 4);
    ctx.fill();
    ctx.stroke();

    // Rim lip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    roundRect(ctx, neckX - 4, y, neckW + 8, 8, 4);
    ctx.fill();
    ctx.stroke();

    // Left glass highlight reflection
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(2, w * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, bodyY + bodyH * 0.14);
    ctx.lineTo(x + w * 0.2, bodyY + bodyH * 0.8);
    ctx.stroke();

    // Golden cork stopper when bottle is full of one color!
    if (opts.complete) {
      ctx.fillStyle = '#d97706';
      roundRect(ctx, neckX + 2, y - 10, neckW - 4, 14, 4);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      roundRect(ctx, neckX, y - 12, neckW, 6, 3);
      ctx.fill();
    }

    // Small numbered badge underneath for voice hints ("1号瓶")
    if (opts.index !== undefined) {
      ctx.fillStyle = 'rgba(71, 85, 105, 0.72)';
      ctx.font = '800 11px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`${opts.index + 1}`, x + w / 2, y + h + 4);
    }

    ctx.restore();
  }

  _drawActivePour(ctx, state, time) {
    const p = state.activePour;
    const fromBox = this.layouts[p.from];
    const toBox = this.layouts[p.to];
    if (!fromBox || !toBox) return;

    const t = p.progress;
    // Ease arc to target top
    const moveT = t < 0.28 ? t / 0.28 : t > 0.76 ? Math.max(0, 1 - (t - 0.76) / 0.24) : 1;
    const pourDir = fromBox.x <= toBox.x ? 1 : -1;
    const targetPourX = toBox.x - pourDir * (toBox.w * 0.62);
    const targetPourY = toBox.y - 34;

    const curX = fromBox.x + (targetPourX - fromBox.x) * moveT;
    const curY = fromBox.y + (targetPourY - fromBox.y) * moveT;
    const tilt = pourDir * moveT * 0.78;

    ctx.save();
    ctx.translate(curX + fromBox.w / 2, curY + fromBox.h * 0.3);
    ctx.rotate(tilt);
    this._drawBottle(ctx, state.bottles[p.from], -fromBox.w / 2, -fromBox.h * 0.3, fromBox.w, fromBox.h, {
      selected: false,
      time
    });
    ctx.restore();

    // Liquid stream when tilted in peak window
    if (t >= 0.22 && t <= 0.8) {
      const col = POTION_COLORS[p.color]?.hex || '#f43f5e';
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(5, toBox.w * 0.14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(curX + fromBox.w / 2 + pourDir * fromBox.w * 0.36, curY + 4);
      ctx.quadraticCurveTo(
        toBox.x + toBox.w * 0.5,
        toBox.y - 14,
        toBox.x + toBox.w * 0.5,
        toBox.y + toBox.h * 0.38
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawHintArc(ctx, srcBox, dstBox, time) {
    const sx = srcBox.x + srcBox.w / 2;
    const sy = srcBox.y - 20;
    const dx = dstBox.x + dstBox.w / 2;
    const dy = dstBox.y - 20;
    const mx = (sx + dx) / 2;
    const my = Math.min(sy, dy) - 28 - Math.sin(time * 0.008) * 4;

    ctx.save();
    ctx.strokeStyle = '#0284c7';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, dx, dy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(dx, dy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
