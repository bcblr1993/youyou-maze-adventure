import { roundRect, drawStarShape, drawMiniDrop } from '../render/canvasUtils.js';
import { BOTTLE_CAPACITY, POTION_COLORS, isBottleComplete } from './waterSortSolver.js';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeOutBounce(t) {
  if (t < 1 / 2.75) return 7.5625 * t * t;
  if (t < 2 / 2.75) {
    const x = t - 1.5 / 2.75;
    return 7.5625 * x * x + 0.75;
  }
  if (t < 2.5 / 2.75) {
    const x = t - 2.25 / 2.75;
    return 7.5625 * x * x + 0.9375;
  }
  const x = t - 2.625 / 2.75;
  return 7.5625 * x * x + 0.984375;
}

function drawFourPointSparkle(ctx, cx, cy, r) {
  const inner = r * 0.28;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + inner * 0.4, cy - inner * 0.4, cx + r, cy);
  ctx.quadraticCurveTo(cx + inner * 0.4, cy + inner * 0.4, cx, cy + r);
  ctx.quadraticCurveTo(cx - inner * 0.4, cy + inner * 0.4, cx - r, cy);
  ctx.quadraticCurveTo(cx - inner * 0.4, cy - inner * 0.4, cx, cy - r);
  ctx.closePath();
}

const STUDIO_BACKDROPS = {
  meadow: {
    skyTop: '#0d2638',
    skyMid: '#184b49',
    skyBot: '#256c58',
    rayColor: 'rgba(167, 243, 208, 0.08)',
    bokeh: 'rgba(254, 240, 138, 0.16)',
    accentGlow: 'rgba(52, 211, 153, 0.16)',
    shelfTop: '#c6834b',
    shelfMid: '#9a5b30',
    shelfFront: '#5a3117',
    shelfEdge: '#3e1e0d',
    inkColor: 'rgba(24, 24, 58, 0.84)'
  },
  candy: {
    skyTop: '#2c1542',
    skyMid: '#512358',
    skyBot: '#73326b',
    rayColor: 'rgba(251, 207, 232, 0.09)',
    bokeh: 'rgba(253, 186, 216, 0.18)',
    accentGlow: 'rgba(244, 114, 182, 0.18)',
    shelfTop: '#c47566',
    shelfMid: '#964e44',
    shelfFront: '#5b2824',
    shelfEdge: '#3b1514',
    inkColor: 'rgba(42, 16, 52, 0.84)'
  },
  ocean: {
    skyTop: '#091f3d',
    skyMid: '#11416b',
    skyBot: '#186387',
    rayColor: 'rgba(165, 243, 252, 0.09)',
    bokeh: 'rgba(125, 211, 252, 0.18)',
    accentGlow: 'rgba(56, 189, 248, 0.18)',
    shelfTop: '#769cb8',
    shelfMid: '#4c718f',
    shelfFront: '#284158',
    shelfEdge: '#172738',
    inkColor: 'rgba(15, 23, 58, 0.86)'
  },
  royal: {
    skyTop: '#16113a',
    skyMid: '#2d2063',
    skyBot: '#462e87',
    rayColor: 'rgba(221, 214, 254, 0.09)',
    bokeh: 'rgba(253, 224, 71, 0.15)',
    accentGlow: 'rgba(167, 139, 250, 0.2)',
    shelfTop: '#b77f54',
    shelfMid: '#885636',
    shelfFront: '#4e2d1b',
    shelfEdge: '#321a0d',
    inkColor: 'rgba(24, 18, 60, 0.86)'
  }
};

export class WaterSortRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.layouts = [];
    this.bottleW = 54;
    this.bottleH = 140;
  }

  resize(bottleCount = 6) {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(280, rect.width - 6);
    const h = Math.max(260, rect.height - 6);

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

    const maxBottleW = Math.floor((w - 28) / (maxCols * 1.34));
    const maxBottleH = Math.floor((h - (rows === 2 ? 104 : 74)) / (rows * 1.24));
    const bw = Math.max(36, Math.min(78, maxBottleW, Math.floor(maxBottleH * 0.40)));
    const bh = Math.round(bw * 2.52);

    this.bottleW = bw;
    this.bottleH = bh;
    this.layouts = [];

    const gapX = Math.max(10, Math.min(28, (w - maxCols * bw) / (maxCols + 1)));
    const totalRow1W = row1Count * bw + (row1Count - 1) * gapX;
    const startX1 = (w - totalRow1W) / 2;
    const row1Y = rows === 1 ? Math.max(54, (h - bh) * 0.56) : Math.max(54, (h - bh * 2 - 60) * 0.5 + 16);

    for (let i = 0; i < row1Count; i++) {
      this.layouts.push({ x: startX1 + i * (bw + gapX), y: row1Y, w: bw, h: bh });
    }

    if (rows === 2) {
      const totalRow2W = row2Count * bw + (row2Count - 1) * gapX;
      const startX2 = (w - totalRow2W) / 2;
      const row2Y = row1Y + bh + 54;
      for (let j = 0; j < row2Count; j++) {
        this.layouts.push({ x: startX2 + j * (bw + gapX), y: row2Y, w: bw, h: bh });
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
      if (x >= box.x - 10 && x <= box.x + box.w + 10 && y >= box.y - 30 && y <= box.y + box.h + 14) {
        return i;
      }
    }
    return -1;
  }

  _getBottleMetrics(x, y, w, h) {
    const cx = x + w * 0.5;
    const lipY = y + h * 0.06;
    const neckHalfW = w * 0.27;
    const lipHalfW = w * 0.345;
    const neckBotY = y + h * 0.165;
    const shoulderY = y + h * 0.255;
    const innerBottom = y + h - Math.max(7, h * 0.056);
    const liquidTopMax = shoulderY + h * 0.008;
    const innerHeight = innerBottom - liquidTopMax;
    return {
      cx,
      lipY,
      neckHalfW,
      lipHalfW,
      neckBotY,
      shoulderY,
      innerBottom,
      liquidTopMax,
      innerHeight
    };
  }

  _tracePotionBottle(ctx, x, y, w, h, inset = 0) {
    const m = this._getBottleMetrics(x, y, w, h);
    const cx = m.cx;
    const topY = m.lipY + inset * 0.65;
    const nHW = Math.max(4, m.neckHalfW - inset * 0.72);
    const bHW = Math.max(6, w * 0.5 - inset);
    const neckBotY = m.neckBotY;
    const shoulderY = m.shoulderY + inset * 0.2;
    const botY = y + h - inset;
    const footR = Math.min(bHW * 0.78, w * 0.36);
    const curveStartY = botY - footR * 0.92;

    ctx.beginPath();
    ctx.moveTo(cx - nHW, topY);
    ctx.lineTo(cx + nHW, topY);
    ctx.lineTo(cx + nHW, neckBotY);
    ctx.bezierCurveTo(
      cx + nHW,
      neckBotY + (shoulderY - neckBotY) * 0.45,
      cx + bHW,
      neckBotY + (shoulderY - neckBotY) * 0.55,
      cx + bHW,
      shoulderY
    );
    ctx.lineTo(cx + bHW, curveStartY);
    ctx.quadraticCurveTo(cx + bHW, botY, cx + bHW - footR, botY);
    ctx.quadraticCurveTo(cx, botY + 1.8, cx - bHW + footR, botY);
    ctx.quadraticCurveTo(cx - bHW, botY, cx - bHW, curveStartY);
    ctx.lineTo(cx - bHW, shoulderY);
    ctx.bezierCurveTo(
      cx - bHW,
      neckBotY + (shoulderY - neckBotY) * 0.55,
      cx - nHW,
      neckBotY + (shoulderY - neckBotY) * 0.45,
      cx - nHW,
      neckBotY
    );
    ctx.closePath();
  }

  _drawBackdrop(ctx, w, h, studio, theme, time) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, studio.skyTop);
    bgGrad.addColorStop(0.56, studio.skyMid);
    bgGrad.addColorStop(1, studio.skyBot);
    ctx.fillStyle = bgGrad;
    roundRect(ctx, 0, 0, w, h, 24);
    ctx.fill();

    // Soft arched anime alchemy window glow behind center stage
    const archGlow = ctx.createRadialGradient(w * 0.5, h * 0.32, 12, w * 0.5, h * 0.38, Math.max(w, h) * 0.65);
    archGlow.addColorStop(0, studio.accentGlow);
    archGlow.addColorStop(0.55, 'rgba(255, 255, 255, 0.05)');
    archGlow.addColorStop(1, 'rgba(0, 0, 0, 0.24)');
    ctx.fillStyle = archGlow;
    ctx.fillRect(0, 0, w, h);

    // Subtle arched window silhouette in background
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 2;
    const winW = Math.min(w * 0.54, 290);
    const winX = (w - winW) / 2;
    ctx.beginPath();
    ctx.moveTo(winX, h * 0.72);
    ctx.lineTo(winX, h * 0.28);
    ctx.arc(w * 0.5, h * 0.28, winW * 0.5, Math.PI, 0);
    ctx.lineTo(winX + winW, h * 0.72);
    ctx.stroke();
    ctx.restore();

    // Animated diagonal anime sunbeams
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const drift = Math.sin(time * 0.0004 + s * 1.9) * 18;
      const sx = w * (0.16 + s * 0.28) + drift;
      const beamW = 46 + s * 14;
      ctx.fillStyle = studio.rayColor;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + beamW, 0);
      ctx.lineTo(sx + beamW + h * 0.34, h);
      ctx.lineTo(sx + h * 0.34, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Ambient floating magic bokeh orbs & twinkling 4-point anime star motes
    for (let i = 0; i < 14; i++) {
      const bx = ((Math.sin(time * 0.00032 + i * 2.17) + 1) * 0.5) * w;
      const by = ((h - ((time * 0.015 + i * 68) % (h + 32))) + h) % h;
      if (i % 3 === 0) {
        const pulse = 0.45 + 0.55 * Math.sin(time * 0.003 + i * 1.4);
        ctx.save();
        ctx.globalAlpha = 0.22 + pulse * 0.32;
        ctx.fillStyle = theme === 'candy' ? '#fde68a' : '#fef9c3';
        drawFourPointSparkle(ctx, bx, by, 3.5 + (i % 2) * 2.5);
        ctx.fill();
        ctx.restore();
      } else {
        const br = 3 + (i % 3) * 3.2;
        ctx.fillStyle = studio.bokeh;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawShelves(ctx, w, studio, state, pouringFromMap) {
    const drawnRows = new Set();
    for (const box of this.layouts) {
      const shelfY = Math.round(box.y + box.h + 1);
      if (drawnRows.has(shelfY)) continue;
      drawnRows.add(shelfY);

      // Soft cast shadow under shelf
      ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
      roundRect(ctx, 18, shelfY + 9, w - 36, 12, 6);
      ctx.fill();

      // Bottom beveled dark edge
      ctx.fillStyle = studio.shelfEdge;
      roundRect(ctx, 15, shelfY + 7, w - 30, 10, 5);
      ctx.fill();

      // Main front plank
      const frontGrad = ctx.createLinearGradient(0, shelfY + 4, 0, shelfY + 15);
      frontGrad.addColorStop(0, studio.shelfMid);
      frontGrad.addColorStop(1, studio.shelfFront);
      ctx.fillStyle = frontGrad;
      roundRect(ctx, 15, shelfY + 3, w - 30, 12, 5);
      ctx.fill();

      // Subtle wood grain lines
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, shelfY + 9);
      ctx.lineTo(w * 0.42, shelfY + 9);
      ctx.moveTo(w * 0.56, shelfY + 11);
      ctx.lineTo(w - 44, shelfY + 11);
      ctx.stroke();
      ctx.restore();

      // Sunlit wooden shelf top surface
      const topGrad = ctx.createLinearGradient(0, shelfY - 1, 0, shelfY + 6);
      topGrad.addColorStop(0, studio.shelfTop);
      topGrad.addColorStop(1, studio.shelfMid);
      ctx.fillStyle = topGrad;
      roundRect(ctx, 14, shelfY - 1, w - 28, 7, 4);
      ctx.fill();

      // Crisp specular lip along shelf front edge
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      roundRect(ctx, 22, shelfY, w - 44, 2, 1);
      ctx.fill();

      // Brass corner brackets
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, 16, shelfY + 1, 7, 13, 2.5);
      ctx.fill();
      roundRect(ctx, w - 23, shelfY + 1, 7, 13, 2.5);
      ctx.fill();
    }

    // Colored caustic refraction pools on shelf beneath filled bottles
    for (let i = 0; i < state.bottles.length; i++) {
      if (pouringFromMap.has(i)) continue;
      const box = this.layouts[i];
      const bottle = state.bottles[i];
      if (!box || !bottle || bottle.length === 0) continue;
      const bottomColor = POTION_COLORS[bottle[0]];
      if (!bottomColor) continue;
      const anim = state.bottleAnim?.[i] || {};
      const liftRatio = Math.min(1, Math.abs(anim.lift || 0) / 20);
      const shakeX = anim.shake > 0 ? Math.sin(anim.shake * Math.PI * 5) * 6 * anim.shake : 0;
      const cx = box.x + box.w * 0.5 + shakeX;
      const cy = box.y + box.h + 2;
      const rx = box.w * (0.44 - liftRatio * 0.1);
      ctx.save();
      ctx.globalAlpha = 0.26 - liftRatio * 0.14;
      const caustic = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      caustic.addColorStop(0, bottomColor.light);
      caustic.addColorStop(0.55, bottomColor.hex);
      caustic.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = caustic;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  render(state, time = 0) {
    if (!state) return;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;
    if (this.layouts.length !== state.bottles.length) {
      this._computeLayout(state.bottles.length, w, h);
    }

    const ctx = this.ctx;
    const studio = STUDIO_BACKDROPS[state.theme] || STUDIO_BACKDROPS.meadow;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const pouringFromMap = new Map();
    const pouringToMap = new Map();
    for (const p of state.activePours || []) {
      pouringFromMap.set(p.from, p);
      pouringToMap.set(p.to, p);
    }

    this._drawBackdrop(ctx, w, h, studio, state.theme, time);
    this._drawShelves(ctx, w, studio, state, pouringFromMap);

    // Hint arc indicator
    if (state.hint && this.layouts[state.hint.from] && this.layouts[state.hint.to]) {
      this._drawHintArc(ctx, this.layouts[state.hint.from], this.layouts[state.hint.to], time);
    }

    // Stationary & receiving bottles
    for (let i = 0; i < state.bottles.length; i++) {
      if (pouringFromMap.has(i)) continue;
      const box = this.layouts[i];
      if (!box) continue;
      const anim = state.bottleAnim?.[i] || {};
      const selected = state.selectedIdx === i;
      const shakeX = anim.shake > 0 ? Math.sin(anim.shake * Math.PI * 5) * 6 * anim.shake : 0;

      // Grounded contact shadow on wooden shelf
      const liftRatio = Math.min(1, Math.abs(anim.lift || 0) / 20);
      ctx.fillStyle = `rgba(10, 6, 20, ${0.34 - liftRatio * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(
        box.x + box.w * 0.5 + shakeX,
        box.y + box.h + 2,
        box.w * (0.42 - liftRatio * 0.1),
        4.5,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      let drawLayers = state.bottles[i];
      let fillOverride = drawLayers.length;
      const rxPour = pouringToMap.get(i);
      const dstPending = rxPour && !rxPour.finalized;
      if (dstPending) {
        const pourFrac = easeInOutSine(Math.max(0, Math.min(1, (rxPour.progress - 0.24) / 0.52)));
        drawLayers = [...rxPour.dstBefore];
        for (let k = 0; k < rxPour.count; k++) drawLayers.push(rxPour.color);
        fillOverride = rxPour.dstStartLen + rxPour.count * pourFrac;
      }

      const isComp = !dstPending && isBottleComplete(state.bottles[i]);
      const hoverBob = selected ? Math.sin(time * 0.0065) * 2.2 : 0;

      ctx.save();
      const pivotX = box.x + box.w * 0.5 + shakeX;
      const pivotY = box.y + box.h + (anim.lift || 0) + hoverBob;
      ctx.translate(pivotX, pivotY);
      ctx.scale(anim.scaleX || 1, anim.scaleY || 1);
      ctx.translate(-box.w * 0.5, -box.h);

      this._drawBottle(ctx, drawLayers, 0, 0, box.w, box.h, {
        selected,
        hinted: state.hint && (state.hint.from === i || state.hint.to === i),
        index: i,
        complete: isComp,
        corkProgress: dstPending ? 0 : anim.corkProgress ?? (isComp ? 1 : 0),
        glow: anim.glow || 0,
        waveAmp: anim.waveAmp || 0,
        wavePhase: anim.wavePhase || 0,
        charmSwing: anim.charmSwing || 0,
        fillHeight: fillOverride,
        inkColor: studio.inkColor,
        time
      });
      ctx.restore();
    }

    // Active pouring bottles + anime liquid stream
    for (const pour of state.activePours || []) {
      this._drawActivePour(ctx, state, pour, time, w, studio.inkColor);
    }

    // Starbursts, expanding magic rings, and surface-accurate gravity splash droplets
    for (const pt of state.particles || []) {
      const box = this.layouts[pt.bottleIdx];
      if (!box) continue;
      ctx.save();
      if (pt.kind === 'ring') {
        const m = this._getBottleMetrics(box.x, box.y, box.w, box.h);
        const alpha = Math.max(0, Math.min(1, pt.life / (pt.maxLife || 0.55)));
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3 * alpha + 0.8;
        ctx.beginPath();
        ctx.arc(m.cx, box.y + box.h * 0.45, pt.dist, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.kind === 'drop' || pt.isDrop) {
        const m = this._getBottleMetrics(box.x, box.y, box.w, box.h);
        const surfY =
          pt.surfaceFrac !== undefined
            ? m.innerBottom - pt.surfaceFrac * m.innerHeight
            : box.y + box.h * 0.28;
        const dx = pt.ox !== undefined ? m.cx + pt.ox : box.x + box.w * 0.5 + Math.cos(pt.ang) * pt.dist;
        const dy = pt.oy !== undefined ? surfY + pt.oy : box.y + box.h * 0.28 + Math.sin(pt.ang) * pt.dist;
        const maxLife = pt.maxLife || 0.5;
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / (maxLife * 0.7)));
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(dx, dy, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dx - pt.size * 0.28, dy - pt.size * 0.28, pt.size * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const cx = box.x + box.w * 0.5 + Math.cos(pt.ang) * pt.dist;
        const cy = box.y + box.h * 0.22 + Math.sin(pt.ang) * pt.dist;
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
        ctx.fillStyle = pt.color;
        if (pt.kind === 'sparkle') {
          drawFourPointSparkle(ctx, cx, cy, pt.size * 1.15);
        } else {
          drawStarShape(ctx, cx, cy, pt.size, pt.size * 0.44);
        }
        ctx.fill();
      }
      ctx.restore();
    }

    // Celebration confetti
    for (const c of state.confetti || []) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
      ctx.translate(c.nx * w, c.ny * h);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size * 0.5, -c.size * 0.35, c.size, c.size * 0.7);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawMotif(ctx, motif, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = Math.max(1, r * 0.14);
    if (motif === 'star') {
      drawStarShape(ctx, cx, cy, r, r * 0.45, 5);
      ctx.fill();
    } else if (motif === 'sun') {
      drawStarShape(ctx, cx, cy, r * 1.04, r * 0.52, 8);
      ctx.fill();
    } else if (motif === 'spark') {
      drawFourPointSparkle(ctx, cx, cy, r * 1.1);
      ctx.fill();
    } else if (motif === 'drop') {
      drawMiniDrop(ctx, cx, cy, r * 0.88);
      ctx.fill();
    } else if (motif === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.76, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.76, cy);
      ctx.closePath();
      ctx.fill();
    } else if (motif === 'heart') {
      ctx.beginPath();
      ctx.arc(cx - r * 0.35, cy - r * 0.16, r * 0.42, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.35, cy - r * 0.16, r * 0.42, 0, Math.PI * 2);
      ctx.moveTo(cx - r * 0.73, cy - 0.02 * r);
      ctx.lineTo(cx, cy + r * 0.82);
      ctx.lineTo(cx + r * 0.73, cy - 0.02 * r);
      ctx.fill();
    } else if (motif === 'clover') {
      const off = r * 0.36;
      const lr = r * 0.38;
      ctx.beginPath();
      ctx.arc(cx - off, cy - off * 0.6, lr, 0, Math.PI * 2);
      ctx.arc(cx + off, cy - off * 0.6, lr, 0, Math.PI * 2);
      ctx.arc(cx - off, cy + off * 0.5, lr, 0, Math.PI * 2);
      ctx.arc(cx + off, cy + off * 0.5, lr, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === 'flower') {
      const pr = r * 0.36;
      const dist = r * 0.52;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * dist;
        const py = cy + Math.sin(a) * dist;
        ctx.moveTo(px + pr, py);
        ctx.arc(px, py, pr, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === 'moon') {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.82, -Math.PI * 0.68, Math.PI * 0.68);
      ctx.quadraticCurveTo(cx - r * 0.05, cy, cx + Math.cos(-Math.PI * 0.68) * r * 0.82, cy + Math.sin(-Math.PI * 0.68) * r * 0.82);
      ctx.closePath();
      ctx.fill();
    } else if (motif === 'berry') {
      ctx.beginPath();
      ctx.arc(cx - r * 0.3, cy + r * 0.16, r * 0.38, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.3, cy + r * 0.16, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.42, r * 0.34, r * 0.17, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawLiquidLayer(ctx, x, w, lyTop, lyBottom, frac, colorKey, idx, totalVisible, {
    tiltAngle,
    waveAmp,
    wavePhase,
    nextSameColor,
    index,
    time
  }) {
    const col = POTION_COLORS[colorKey] || {};
    const cDeep = col.deep || col.hex || '#64748b';
    const cHex = col.hex || '#94a3b8';
    const cLight = col.light || '#e2e8f0';
    const cFoam = col.foam || '#ffffff';

    // Anime cel-shaded cylindrical liquid fill (bright left highlight + rich midtone + shaded right edge)
    const grad = ctx.createLinearGradient(x, lyTop, x + w, lyTop);
    grad.addColorStop(0, cHex);
    grad.addColorStop(0.18, cLight);
    grad.addColorStop(0.45, cHex);
    grad.addColorStop(0.84, cHex);
    grad.addColorStop(1, cDeep);

    const bleedBot = nextSameColor ? 1.5 : 0.6;
    const isTopLayer = idx === totalVisible - 1;

    if (isTopLayer && waveAmp > 0.02 && Math.abs(tiltAngle) < 0.08) {
      const amp = waveAmp * 4.4;
      // Back wave crest (deeper tint for anime depth)
      ctx.fillStyle = cDeep;
      ctx.beginPath();
      ctx.moveTo(x - 10, lyBottom + bleedBot);
      ctx.lineTo(x + w + 10, lyBottom + bleedBot);
      ctx.lineTo(x + w + 10, lyTop);
      for (let sx = x + w; sx >= x; sx -= 4) {
        const wy = lyTop - 1.2 + Math.sin((sx - x) * 0.13 - wavePhase * 0.85 + 1.4) * amp * 0.7;
        ctx.lineTo(sx, wy);
      }
      ctx.closePath();
      ctx.fill();

      // Front cel-shaded wave body
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x - 10, lyBottom + bleedBot);
      ctx.lineTo(x + w + 10, lyBottom + bleedBot);
      ctx.lineTo(x + w + 10, lyTop);
      for (let sx = x + w; sx >= x; sx -= 4) {
        const wy = lyTop + Math.sin((sx - x) * 0.14 + wavePhase) * amp;
        ctx.lineTo(sx, wy);
      }
      ctx.closePath();
      ctx.fill();

      // Glossy wave meniscus highlight line
      ctx.save();
      ctx.strokeStyle = cFoam;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let sx = x; sx <= x + w; sx += 4) {
        const wy = lyTop + Math.sin((sx - x) * 0.14 + wavePhase) * amp;
        if (sx === x) ctx.moveTo(sx, wy);
        else ctx.lineTo(sx, wy);
      }
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = grad;
      ctx.fillRect(x - w * 0.6, lyTop - 0.6, w * 2.2, lyBottom - lyTop + bleedBot + 0.6);
    }

    // Crisp translucent separator line between distinct potion colors
    if (idx > 0 && !nextSameColor) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.fillRect(x - w * 0.5, lyBottom - 0.8, w * 2, 1.3);
    }

    // Layer motif icon
    if (frac > 0.45 && Math.abs(tiltAngle) < 0.28) {
      const motifName = col.motif || 'drop';
      const layerH = (lyBottom - lyTop) / Math.max(0.01, frac);
      this._drawMotif(ctx, motifName, x + w * 0.5, (lyTop + lyBottom) * 0.5, Math.min(w * 0.15, layerH * 0.27));
    }

    // Effervescent rising anime micro-bubbles
    const span = Math.max(8, lyBottom - lyTop);
    for (let b = 0; b < 2; b++) {
      const bSeed = (((idx + 1) * 37 + (index || 0) * 19 + b * 23) % 10) / 10;
      const bProgress = ((time * (0.022 + b * 0.008) + bSeed * span) % span) / span;
      const bY = lyBottom - bProgress * span;
      const bX = x + w * (0.28 + bSeed * 0.44) + Math.sin(time * 0.004 + bSeed * 6) * 2.2;
      const bR = Math.max(1.4, w * (b === 0 ? 0.032 : 0.022));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.arc(bX, bY, bR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(bX - bR * 0.3, bY - bR * 0.3, bR * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawBottle(ctx, bottle, x, y, w, h, opts = {}) {
    const time = opts.time || 0;
    const m = this._getBottleMetrics(x, y, w, h);
    const fillHeight = opts.fillHeight !== undefined ? opts.fillHeight : bottle.length;
    const tiltAngle = opts.tiltAngle || 0;
    const waveAmp = opts.waveAmp || 0;
    const wavePhase = opts.wavePhase || 0;
    const inkColor = opts.inkColor || 'rgba(24, 24, 58, 0.84)';
    const layerH = m.innerHeight / BOTTLE_CAPACITY;
    const currentTopY = m.innerBottom - fillHeight * layerH;

    ctx.save();

    // 1. Magic Aura & Selection / Hint Glow
    if (opts.complete || opts.glow > 0) {
      const gAlpha = opts.complete ? 0.34 + (opts.glow || 0) * 0.25 : (opts.glow || 0) * 0.32;
      const g = ctx.createRadialGradient(m.cx, y + h * 0.56, w * 0.1, m.cx, y + h * 0.56, w * 0.98);
      g.addColorStop(0, `rgba(254, 240, 138, ${gAlpha})`);
      g.addColorStop(0.55, `rgba(251, 191, 36, ${gAlpha * 0.45})`);
      g.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.cx, y + h * 0.56, w * 0.98, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling anime shoulder sparkles on completed bottles
      if (opts.complete) {
        const sp1 = 0.55 + 0.45 * Math.sin(time * 0.005 + (opts.index || 0));
        const sp2 = 0.55 + 0.45 * Math.cos(time * 0.0045 + (opts.index || 0) * 1.7);
        ctx.save();
        ctx.fillStyle = '#fef9c3';
        ctx.globalAlpha = 0.65 * sp1;
        drawFourPointSparkle(ctx, x + w * 0.1, m.shoulderY, w * 0.11 * sp1);
        ctx.fill();
        ctx.globalAlpha = 0.6 * sp2;
        drawFourPointSparkle(ctx, x + w * 0.92, y + h * 0.62, w * 0.095 * sp2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (opts.selected || opts.hinted) {
      const pulse = 0.72 + 0.28 * Math.sin(time * 0.008);
      const auraColor = opts.selected ? `rgba(254, 240, 138, ${0.28 * pulse})` : `rgba(56, 189, 248, ${0.28 * pulse})`;
      const aura = ctx.createRadialGradient(m.cx, y + h * 0.55, w * 0.15, m.cx, y + h * 0.55, w * 0.88);
      aura.addColorStop(0, auraColor);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(m.cx, y + h * 0.55, w * 0.88, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = opts.selected ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 4.2;
      ctx.globalAlpha = 0.85 * pulse;
      this._tracePotionBottle(ctx, x, y, w, h, -2.5);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Back 3D mouth rim cavity
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(m.cx, m.lipY + 0.5, m.lipHalfW * 0.82, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Interior Crystal Glass Cavity
    ctx.save();
    const wallInset = Math.max(2.4, w * 0.055);
    this._tracePotionBottle(ctx, x, y, w, h, wallInset);
    ctx.clip();

    // Translucent cel-shaded crystal cavity tint
    const glassBg = ctx.createLinearGradient(x, y, x + w, y);
    glassBg.addColorStop(0, 'rgba(224, 242, 254, 0.28)');
    glassBg.addColorStop(0.28, 'rgba(255, 255, 255, 0.16)');
    glassBg.addColorStop(0.65, 'rgba(255, 255, 255, 0.06)');
    glassBg.addColorStop(1, 'rgba(186, 230, 253, 0.22)');
    ctx.fillStyle = glassBg;
    ctx.fillRect(x, y, w, h);

    // Gravity-level liquid clip when tilted
    ctx.save();
    if (Math.abs(tiltAngle) > 0.01 && fillHeight > 0.01) {
      ctx.translate(m.cx, currentTopY);
      ctx.rotate(-tiltAngle);
      ctx.beginPath();
      ctx.rect(-w * 2.5, 0, w * 5, h * 3);
      ctx.clip();
      ctx.translate(-m.cx, -currentTopY);
    }

    const totalVisible = Math.min(BOTTLE_CAPACITY, Math.ceil(fillHeight));
    for (let idx = 0; idx < totalVisible; idx++) {
      const colorKey = bottle[Math.min(idx, bottle.length - 1)];
      if (!colorKey) continue;
      const lyBottom = m.innerBottom - idx * layerH;
      const frac = idx + 1 <= fillHeight ? 1 : Math.max(0, fillHeight - idx);
      const lyTop = lyBottom - frac * layerH;
      const prevColorKey = idx > 0 ? bottle[Math.min(idx - 1, bottle.length - 1)] : null;
      this._drawLiquidLayer(ctx, x, w, lyTop, lyBottom, frac, colorKey, idx, totalVisible, {
        tiltAngle,
        waveAmp,
        wavePhase,
        nextSameColor: prevColorKey === colorKey,
        index: opts.index,
        time
      });
    }

    // Glowing elliptical top liquid meniscus disk (upright or low-wave)
    if (fillHeight > 0.06) {
      const topColorKey = bottle[Math.min(totalVisible - 1, bottle.length - 1)];
      const foamCol = POTION_COLORS[topColorKey]?.foam || 'rgba(255, 255, 255, 0.72)';
      if (Math.abs(tiltAngle) > 0.05) {
        // Gravity-aligned meniscus ribbon when tilting
        ctx.save();
        ctx.translate(m.cx, currentTopY);
        ctx.rotate(-tiltAngle);
        ctx.fillStyle = foamCol;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(-w * 1.4, -1.5, w * 2.8, 3.6);
        ctx.restore();
      } else if (waveAmp <= 0.02) {
        const surfRx = fillHeight > BOTTLE_CAPACITY - 0.15 ? m.neckHalfW * 0.92 : w * 0.41;
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = foamCol;
        ctx.beginPath();
        ctx.ellipse(m.cx, currentTopY + 1, surfRx, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore(); // end liquid gravity clip

    // 4. Thick Crystal Base Foot Lens (below innerBottom)
    const botCol = bottle.length > 0 && fillHeight > 0.05 ? POTION_COLORS[bottle[0]] : null;
    ctx.save();
    ctx.fillStyle = botCol ? botCol.light : 'rgba(224, 242, 254, 0.48)';
    ctx.globalAlpha = botCol ? 0.42 : 0.35;
    ctx.fillRect(x, m.innerBottom, w, y + h - m.innerBottom + 2);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(m.cx, m.innerBottom + 1.5, w * 0.34, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle alchemy measurement ticks on right inner wall
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (let tIdx = 1; tIdx < BOTTLE_CAPACITY; tIdx++) {
      const ty = m.innerBottom - tIdx * layerH;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.76, ty);
      ctx.lineTo(x + w * 0.86, ty);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore(); // end glass interior clip

    // 5. Anime Glass Specular Highlights along shoulder & body
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(2, w * 0.068);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.16, m.shoulderY + 4);
    ctx.lineTo(x + w * 0.16, y + h - w * 0.44);
    ctx.stroke();

    // Crisp pill-dot highlight on left shoulder curve
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.21, m.shoulderY - h * 0.032, w * 0.04, h * 0.018, -0.55, 0, Math.PI * 2);
    ctx.fill();

    // Cool secondary rim bounce highlight on right wall
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.48)';
    ctx.lineWidth = Math.max(1.2, w * 0.032);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.85, m.shoulderY + 6);
    ctx.lineTo(x + w * 0.85, y + h - w * 0.46);
    ctx.stroke();
    ctx.restore();

    // 6. Double-contour anime crystal glass outline
    ctx.save();
    ctx.strokeStyle = opts.selected ? '#92400e' : inkColor;
    ctx.lineWidth = 2.4;
    this._tracePotionBottle(ctx, x, y, w, h, 0);
    ctx.stroke();

    ctx.strokeStyle = opts.selected ? '#fef08a' : 'rgba(255, 255, 255, 0.86)';
    ctx.lineWidth = 1.4;
    this._tracePotionBottle(ctx, x, y, w, h, 1.4);
    ctx.stroke();
    ctx.restore();

    // 7. Sculpted Flared 3D Glass Lip
    ctx.save();
    const lipH = Math.max(6.5, h * 0.052);
    const lipW = m.lipHalfW * 2;
    const lipGrad = ctx.createLinearGradient(m.cx - m.lipHalfW, 0, m.cx + m.lipHalfW, 0);
    lipGrad.addColorStop(0, '#bae6fd');
    lipGrad.addColorStop(0.32, '#ffffff');
    lipGrad.addColorStop(0.75, '#e0f2fe');
    lipGrad.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = lipGrad;
    ctx.strokeStyle = opts.selected ? '#92400e' : inkColor;
    ctx.lineWidth = 1.9;
    roundRect(ctx, m.cx - m.lipHalfW, m.lipY - lipH * 0.5, lipW, lipH, lipH * 0.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    roundRect(ctx, m.cx - m.lipHalfW * 0.72, m.lipY - lipH * 0.34, lipW * 0.46, lipH * 0.28, 2);
    ctx.fill();
    ctx.restore();

    // 8. Ornate Golden Neck Collar & Swinging Charm
    ctx.save();
    const collarW = m.neckHalfW * 2.18;
    const collarH = Math.max(5.5, h * 0.042);
    const collarY = m.neckBotY - collarH * 0.55;
    const collarGrad = ctx.createLinearGradient(m.cx - collarW * 0.5, 0, m.cx + collarW * 0.5, 0);
    collarGrad.addColorStop(0, '#b45309');
    collarGrad.addColorStop(0.28, '#fef08a');
    collarGrad.addColorStop(0.6, '#f59e0b');
    collarGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = collarGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    roundRect(ctx, m.cx - collarW * 0.5, collarY, collarW, collarH, collarH * 0.45);
    ctx.fill();
    ctx.stroke();

    // Suspended swinging charm on the neck ring
    const charmAnchorX = m.cx;
    const charmAnchorY = collarY + collarH * 0.85;
    const charmLen = Math.max(6, h * 0.048);
    const swingAngle = (opts.charmSwing || 0) - tiltAngle * 0.35;
    ctx.save();
    ctx.translate(charmAnchorX, charmAnchorY);
    ctx.rotate(swingAngle);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, charmLen);
    ctx.stroke();

    const charmR = Math.max(3.6, w * 0.088);
    ctx.fillStyle = opts.complete ? '#fde047' : '#f59e0b';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    drawStarShape(ctx, 0, charmLen + charmR * 0.45, charmR, charmR * 0.48, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // 9. Jewel-Crowned Cork Stopper when complete
    const corkP = opts.corkProgress ?? (opts.complete ? 1 : 0);
    if (corkP > 0) {
      const b = easeOutBounce(corkP);
      const corkPlugW = m.neckHalfW * 1.48;
      const corkPlugH = Math.max(11, h * 0.09);
      const corkTopY = m.lipY - corkPlugH * 0.72 - (1 - b) * 34;
      const gemColor = bottle.length > 0 ? POTION_COLORS[bottle[0]] : null;

      ctx.save();
      ctx.globalAlpha = Math.min(1, corkP * 2);

      // Tapered warm cork plug with cel shadow
      const corkGrad = ctx.createLinearGradient(m.cx - corkPlugW * 0.5, 0, m.cx + corkPlugW * 0.5, 0);
      corkGrad.addColorStop(0, '#d97706');
      corkGrad.addColorStop(0.35, '#fbbf24');
      corkGrad.addColorStop(1, '#92400e');
      ctx.fillStyle = corkGrad;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(m.cx - corkPlugW * 0.56, corkTopY);
      ctx.lineTo(m.cx + corkPlugW * 0.56, corkTopY);
      ctx.lineTo(m.cx + corkPlugW * 0.44, corkTopY + corkPlugH);
      ctx.lineTo(m.cx - corkPlugW * 0.44, corkTopY + corkPlugH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold ferrule rim
      ctx.fillStyle = '#fde047';
      roundRect(ctx, m.cx - corkPlugW * 0.65, corkTopY - 4, corkPlugW * 1.3, 6.5, 3);
      ctx.fill();
      ctx.stroke();

      // Faceted cut-crystal jewel crown tinted with potion hue
      const gemCy = corkTopY - 9;
      const gemR = Math.max(5.5, w * 0.13);
      ctx.fillStyle = gemColor?.hex || '#f43f5e';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(m.cx, gemCy - gemR);
      ctx.lineTo(m.cx + gemR * 0.9, gemCy);
      ctx.lineTo(m.cx, gemCy + gemR * 0.82);
      ctx.lineTo(m.cx - gemR * 0.9, gemCy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = gemColor?.foam || '#ffffff';
      ctx.globalAlpha *= 0.85;
      ctx.beginPath();
      ctx.moveTo(m.cx, gemCy - gemR * 0.72);
      ctx.lineTo(m.cx - gemR * 0.48, gemCy);
      ctx.lineTo(m.cx, gemCy + gemR * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 10. Shelf Medallion Number Pill underneath
    if (opts.index !== undefined && Math.abs(tiltAngle) < 0.01) {
      ctx.save();
      const pillW = Math.max(20, Math.min(28, w * 0.46));
      const pillH = 15;
      const pillY = y + h + 3;
      ctx.fillStyle = opts.selected ? '#f59e0b' : 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = opts.selected ? '#fef08a' : 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 1.2;
      roundRect(ctx, m.cx - pillW * 0.5, pillY, pillW, pillH, pillH * 0.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = opts.selected ? '#451a03' : 'rgba(255, 255, 255, 0.92)';
      ctx.font = '800 10.5px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${opts.index + 1}`, m.cx, pillY + pillH * 0.54);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawActivePour(ctx, state, pour, time, canvasW, inkColor) {
    const fromBox = this.layouts[pour.from];
    const toBox = this.layouts[pour.to];
    if (!fromBox || !toBox) return;

    const t = pour.progress;
    let glide = 0;
    let hopOffsetY = 0;
    if (t < 0.24) {
      const p = t / 0.24;
      glide = easeOutCubic(p);
      hopOffsetY = -Math.sin(p * Math.PI) * 18;
    } else if (t <= 0.76) {
      glide = 1;
    } else {
      const p = (t - 0.76) / 0.24;
      glide = 1 - easeInOutSine(p);
      hopOffsetY = -Math.sin(p * Math.PI) * 12;
    }

    // Edge-safe pour direction so the pouring bottle never clips off left/right bounds
    let pourDir = fromBox.x <= toBox.x ? 1 : -1;
    if (toBox.x < fromBox.w * 0.85) pourDir = -1;
    else if (canvasW - (toBox.x + toBox.w) < fromBox.w * 0.85) pourDir = 1;

    const pivotRelX = fromBox.w * 0.5;
    const pivotRelY = fromBox.h * 0.24;
    const startLift = state.bottleAnim?.[pour.from]?.lift || 0;
    const pourFrac = t <= 0.24 ? 0 : t >= 0.76 ? 1 : easeInOutSine((t - 0.24) / 0.52);

    // Progressive tilt deepens smoothly as the liquid drains
    const baseTilt = 1.04 + pourFrac * 0.24;
    const tiltAngle = pourDir * glide * baseTilt;

    const lipLocalX = pourDir * fromBox.w * 0.30;
    const lipLocalY = fromBox.h * 0.06 - pivotRelY;
    const targetSin = Math.sin(pourDir * baseTilt);
    const targetCos = Math.cos(pourDir * baseTilt);
    const targetLipRelX = lipLocalX * targetCos - lipLocalY * targetSin;

    const toMetrics = this._getBottleMetrics(toBox.x, toBox.y, toBox.w, toBox.h);
    const dstCenterX = toMetrics.cx;

    // Align pouring lip neatly above receiving bottle's narrow mouth, clamped inside canvas top
    const rawTargetPivotX = dstCenterX - targetLipRelX - pourDir * 3;
    const targetPivotX = Math.max(fromBox.w * 0.45, Math.min(canvasW - fromBox.w * 0.45, rawTargetPivotX));
    const targetPivotY = Math.max(fromBox.w * 0.78 + 8, toBox.y - fromBox.h * 0.19);

    const startPivotX = fromBox.x + pivotRelX;
    const startPivotY = fromBox.y + startLift + pivotRelY;

    const curPivotX = startPivotX + (targetPivotX - startPivotX) * glide;
    const curPivotY = startPivotY + (targetPivotY - startPivotY) * glide + hopOffsetY;

    const visualSrcFill = Math.max(0, pour.srcStartLen - pour.count * pourFrac);

    // Exact world-space spout tip from rotated lip corner
    const cosA = Math.cos(tiltAngle);
    const sinA = Math.sin(tiltAngle);
    const spoutX = curPivotX + (lipLocalX * cosA - lipLocalY * sinA);
    const spoutY = curPivotY + (lipLocalX * sinA + lipLocalY * cosA) + 2;

    if (t >= 0.22 && t <= 0.78) {
      const col = POTION_COLORS[pour.color] || {};
      const colHex = col.hex || '#fb4f79';
      const colLight = col.light || '#ffb3c7';
      const colDeep = col.deep || '#c81e53';
      const colFoam = col.foam || '#ffffff';

      const dstFill = pour.dstStartLen + pour.count * pourFrac;
      const dstSurfaceY = Math.max(
        toMetrics.lipY + 6,
        toMetrics.innerBottom - (dstFill / BOTTLE_CAPACITY) * toMetrics.innerHeight
      );

      let widthFactor = 1;
      if (t < 0.28) widthFactor = (t - 0.22) / 0.06;
      else if (t > 0.72) widthFactor = (0.78 - t) / 0.06;
      const streamW = Math.max(2.6, Math.min(9.5, toBox.w * 0.145) * widthFactor);
      const ctrlX = (spoutX + dstCenterX) * 0.5 + pourDir * 4;
      const ctrlY = Math.min(dstSurfaceY - 6, spoutY + 18);

      ctx.save();
      ctx.lineCap = 'round';

      // 1. Soft luminous outer stream glow
      ctx.strokeStyle = colLight;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = streamW + 5;
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, dstCenterX, dstSurfaceY);
      ctx.stroke();

      // 2. Crisp cel-shaded deep contour
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = colDeep;
      ctx.lineWidth = streamW + 2.2;
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, dstCenterX, dstSurfaceY);
      ctx.stroke();

      // 3. Vibrant main potion stream
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colHex;
      ctx.lineWidth = streamW;
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, dstCenterX, dstSurfaceY);
      ctx.stroke();

      // 4. High-speed animated anime foam streaks along stream
      ctx.strokeStyle = colFoam;
      ctx.lineWidth = Math.max(1.4, streamW * 0.36);
      ctx.setLineDash([8, 7]);
      ctx.lineDashOffset = -(time * 0.24);
      ctx.beginPath();
      ctx.moveTo(spoutX - 0.8, spoutY);
      ctx.quadraticCurveTo(ctrlX - 0.8, ctrlY, dstCenterX - 0.8, dstSurfaceY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Impact foam crown + expanding surface ripple ring inside receiving bottle
      const ripplePulse = (time * 0.008) % 1;
      ctx.strokeStyle = colFoam;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.75 * (1 - ripplePulse * 0.6);
      ctx.beginPath();
      ctx.ellipse(dstCenterX, dstSurfaceY, streamW * (1.0 + ripplePulse * 1.15), 2.8 + ripplePulse * 1.4, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.92;
      ctx.fillStyle = colFoam;
      ctx.beginPath();
      ctx.ellipse(dstCenterX, dstSurfaceY, streamW * 1.15, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(curPivotX, curPivotY);
    ctx.rotate(tiltAngle);
    this._drawBottle(ctx, pour.srcBefore, -pivotRelX, -pivotRelY, fromBox.w, fromBox.h, {
      tiltAngle,
      fillHeight: visualSrcFill,
      waveAmp: 0,
      charmSwing: state.bottleAnim?.[pour.from]?.charmSwing || 0,
      inkColor,
      time
    });
    ctx.restore();
  }

  _drawHintArc(ctx, srcBox, dstBox, time) {
    const sx = srcBox.x + srcBox.w * 0.5;
    const sy = srcBox.y - 12;
    const dx = dstBox.x + dstBox.w * 0.5;
    const dy = dstBox.y - 12;
    const mx = (sx + dx) * 0.5;
    const my = Math.min(sy, dy) - 34 - Math.sin(time * 0.008) * 4;

    ctx.save();
    // Outer soft sky glow
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, dx, dy);
    ctx.stroke();

    // Animated dashed guide path
    ctx.strokeStyle = '#7dd3fc';
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -(time * 0.04);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, dx, dy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pulsing anime target star at destination mouth
    const pulse = 1 + Math.sin(time * 0.01) * 0.16;
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.4;
    drawStarShape(ctx, dx, dy, 8 * pulse, 3.8 * pulse, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
