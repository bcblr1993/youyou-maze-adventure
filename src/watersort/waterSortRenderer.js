import { roundRect, drawStarShape } from '../render/canvasUtils.js';
import { BOTTLE_CAPACITY, POTION_COLORS, isBottleComplete } from './waterSortSolver.js';
import { WATERSORT_THEMES } from './waterSortLevels.js';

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

const STUDIO_BACKDROPS = {
  meadow: {
    skyTop: '#0f2d2c',
    skyMid: '#184b44',
    skyBot: '#216053',
    bokeh: 'rgba(253, 224, 71, 0.14)',
    shelfTop: '#9a5b32',
    shelfFront: '#5e3418'
  },
  candy: {
    skyTop: '#2c1736',
    skyMid: '#4c244b',
    skyBot: '#66315e',
    bokeh: 'rgba(251, 182, 206, 0.16)',
    shelfTop: '#9d5347',
    shelfFront: '#5d2b24'
  },
  ocean: {
    skyTop: '#0c2340',
    skyMid: '#134066',
    skyBot: '#185b7a',
    bokeh: 'rgba(103, 232, 249, 0.15)',
    shelfTop: '#4b6b84',
    shelfFront: '#283d50'
  },
  royal: {
    skyTop: '#161238',
    skyMid: '#2a1f5c',
    skyBot: '#3f2c7c',
    bokeh: 'rgba(196, 181, 253, 0.16)',
    shelfTop: '#85583a',
    shelfFront: '#4b2d1b'
  }
};

export class WaterSortRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.layouts = [];
    this.bottleW = 54;
    this.bottleH = 152;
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
    const maxBottleH = Math.floor((h - (rows === 2 ? 96 : 68)) / (rows * 1.24));
    const bw = Math.max(36, Math.min(76, maxBottleW, Math.floor(maxBottleH * 0.38)));
    const bh = Math.round(bw * 2.62);

    this.bottleW = bw;
    this.bottleH = bh;
    this.layouts = [];

    const gapX = Math.max(10, Math.min(28, (w - maxCols * bw) / (maxCols + 1)));
    const totalRow1W = row1Count * bw + (row1Count - 1) * gapX;
    const startX1 = (w - totalRow1W) / 2;
    const row1Y = rows === 1 ? (h - bh) * 0.56 : Math.max(48, (h - bh * 2 - 58) * 0.5 + 16);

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

    // 1. Enchanted twilight alchemy studio backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, studio.skyTop);
    bgGrad.addColorStop(0.58, studio.skyMid);
    bgGrad.addColorStop(1, studio.skyBot);
    ctx.fillStyle = bgGrad;
    roundRect(ctx, 0, 0, w, h, 24);
    ctx.fill();

    // Soft top vignette glow
    const domeGlow = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.35, Math.max(w, h) * 0.72);
    domeGlow.addColorStop(0, 'rgba(255, 255, 255, 0.09)');
    domeGlow.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
    ctx.fillStyle = domeGlow;
    ctx.fillRect(0, 0, w, h);

    // Ambient floating firefly / magic bokeh orbs
    for (let i = 0; i < 12; i++) {
      const bx = ((Math.sin(time * 0.00035 + i * 2.3) + 1) * 0.5) * w;
      const by = ((h - ((time * 0.016 + i * 74) % (h + 30))) + h) % h;
      const br = 3 + (i % 3) * 3.5;
      ctx.fillStyle = studio.bokeh;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D Carved Wooden Shelves under each row
    const drawnRows = new Set();
    for (const box of this.layouts) {
      const shelfY = Math.round(box.y + box.h + 1);
      if (!drawnRows.has(shelfY)) {
        drawnRows.add(shelfY);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        roundRect(ctx, 18, shelfY + 6, w - 36, 12, 6);
        ctx.fill();
        ctx.fillStyle = studio.shelfFront;
        roundRect(ctx, 16, shelfY + 3, w - 32, 11, 5);
        ctx.fill();
        ctx.fillStyle = studio.shelfTop;
        roundRect(ctx, 16, shelfY, w - 32, 6, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        roundRect(ctx, 22, shelfY + 1, w - 44, 2, 1);
        ctx.fill();
      }
    }

    // 2. Hint arc indicator
    if (state.hint && this.layouts[state.hint.from] && this.layouts[state.hint.to]) {
      this._drawHintArc(ctx, this.layouts[state.hint.from], this.layouts[state.hint.to], time);
    }

    const pouringFromMap = new Map();
    const pouringToMap = new Map();
    for (const p of state.activePours || []) {
      pouringFromMap.set(p.from, p);
      pouringToMap.set(p.to, p);
    }

    // 3. Stationary & receiving tubes
    for (let i = 0; i < state.bottles.length; i++) {
      if (pouringFromMap.has(i)) continue;
      const box = this.layouts[i];
      if (!box) continue;
      const anim = state.bottleAnim?.[i] || {};
      const selected = state.selectedIdx === i;
      const shakeX = anim.shake > 0 ? Math.sin(anim.shake * Math.PI * 5) * 6 * anim.shake : 0;

      // Grounded shadow on wooden shelf
      const liftRatio = Math.min(1, Math.abs(anim.lift || 0) / 20);
      ctx.fillStyle = `rgba(0, 0, 0, ${0.32 - liftRatio * 0.14})`;
      ctx.beginPath();
      ctx.ellipse(
        box.x + box.w / 2 + shakeX,
        box.y + box.h + 2,
        box.w * (0.44 - liftRatio * 0.08),
        5,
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
      ctx.save();
      const pivotX = box.x + box.w / 2 + shakeX;
      const pivotY = box.y + box.h + (anim.lift || 0);
      ctx.translate(pivotX, pivotY);
      ctx.scale(anim.scaleX || 1, anim.scaleY || 1);
      ctx.translate(-box.w / 2, -box.h);

      this._drawBottle(ctx, drawLayers, 0, 0, box.w, box.h, {
        selected,
        hinted: state.hint && (state.hint.from === i || state.hint.to === i),
        index: i,
        complete: isComp,
        corkProgress: dstPending ? 0 : anim.corkProgress ?? (isComp ? 1 : 0),
        glow: anim.glow || 0,
        waveAmp: anim.waveAmp || 0,
        wavePhase: anim.wavePhase || 0,
        fillHeight: fillOverride,
        time
      });
      ctx.restore();
    }

    // 4. High-arc pouring source tubes + luminous liquid stream on top!
    for (const pour of state.activePours || []) {
      this._drawActivePour(ctx, state, pour, time);
    }

    // 5. Starburst & splash droplets
    for (const pt of state.particles || []) {
      const box = this.layouts[pt.bottleIdx];
      if (!box) continue;
      const cx = box.x + box.w / 2 + Math.cos(pt.ang) * pt.dist;
      const cy = box.y + box.h * (pt.isDrop ? 0.28 : 0.2) + Math.sin(pt.ang) * pt.dist;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
      ctx.fillStyle = pt.color;
      if (pt.isDrop) {
        ctx.beginPath();
        ctx.arc(cx, cy, pt.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawStarShape(ctx, cx, cy, pt.size, pt.size * 0.44);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Celebration confetti
    for (const c of state.confetti || []) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
      ctx.translate(c.nx * w, c.ny * h);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
      ctx.restore();
    }

    ctx.restore();
  }

  _traceTubeBody(ctx, x, y, w, h, inset = 0) {
    const ix = x + inset;
    const iw = w - inset * 2;
    const topY = y + inset + h * 0.08;
    const r = iw * 0.48;
    ctx.beginPath();
    ctx.moveTo(ix, topY);
    ctx.lineTo(ix + iw, topY);
    ctx.lineTo(ix + iw, y + h - inset - r);
    ctx.arc(ix + iw / 2, y + h - inset - r, r, 0, Math.PI);
    ctx.closePath();
  }

  _drawMotif(ctx, motif, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    if (motif === 'star' || motif === 'sun') {
      drawStarShape(ctx, cx, cy, r, r * 0.45, motif === 'sun' ? 6 : 5);
      ctx.fill();
    } else if (motif === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.78, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.78, cy);
      ctx.closePath();
      ctx.fill();
    } else if (motif === 'heart') {
      ctx.beginPath();
      ctx.arc(cx - r * 0.35, cy - r * 0.15, r * 0.42, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.35, cy - r * 0.15, r * 0.42, 0, Math.PI * 2);
      ctx.moveTo(cx - r * 0.72, cy);
      ctx.lineTo(cx, cy + r * 0.8);
      ctx.lineTo(cx + r * 0.72, cy);
      ctx.fill();
    } else if (motif === 'moon') {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.75, 0.4, Math.PI * 1.65);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBottle(ctx, bottle, x, y, w, h, opts = {}) {
    const time = opts.time || 0;
    const rimY = y + h * 0.08;
    const fillHeight = opts.fillHeight !== undefined ? opts.fillHeight : bottle.length;
    const tiltAngle = opts.tiltAngle || 0;
    const waveAmp = opts.waveAmp || 0;
    const wavePhase = opts.wavePhase || 0;
    const colHex = (key) => POTION_COLORS[key]?.hex || '#94a3b8';
    const colLight = (key) => POTION_COLORS[key]?.light || '#e2e8f0';

    ctx.save();

    // Completion golden aura
    if (opts.complete || opts.glow > 0) {
      const gAlpha = opts.complete ? 0.32 + (opts.glow || 0) * 0.24 : (opts.glow || 0) * 0.3;
      const g = ctx.createRadialGradient(x + w / 2, y + h * 0.55, w * 0.1, x + w / 2, y + h * 0.55, w * 0.95);
      g.addColorStop(0, `rgba(253, 224, 71, ${gAlpha})`);
      g.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.55, w * 0.95, 0, Math.PI * 2);
      ctx.fill();
    }

    // Selection or hint bright ring
    if (opts.selected || opts.hinted) {
      ctx.save();
      ctx.strokeStyle = opts.selected ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 4;
      this._traceTubeBody(ctx, x, y, w, h, -2);
      ctx.stroke();
      ctx.restore();
    }

    // Back 3D elliptical mouth rim
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, rimY, w * 0.54, 6, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Glass Interior Clip
    ctx.save();
    this._traceTubeBody(ctx, x, y, w, h, 3);
    ctx.clip();

    // Translucent frosted interior tint
    const glassBg = ctx.createLinearGradient(x, y, x + w, y);
    glassBg.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    glassBg.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
    glassBg.addColorStop(1, 'rgba(255, 255, 255, 0.2)');
    ctx.fillStyle = glassBg;
    ctx.fillRect(x, y, w, h);

    const innerBottom = y + h - 5;
    const innerHeight = h * 0.77;
    const layerH = innerHeight / BOTTLE_CAPACITY;
    const currentTopY = innerBottom - fillHeight * layerH;

    // Gravity-level surface clip during tilt
    ctx.save();
    if (Math.abs(tiltAngle) > 0.01 && fillHeight > 0.01) {
      const pivotX = x + w / 2;
      const pivotY = currentTopY;
      ctx.translate(pivotX, pivotY);
      ctx.rotate(-tiltAngle);
      ctx.beginPath();
      ctx.rect(-w * 2, 0, w * 4, h * 2.5);
      ctx.clip();
      ctx.translate(-pivotX, -pivotY);
    }

    const totalVisible = Math.min(BOTTLE_CAPACITY, Math.ceil(fillHeight));
    for (let idx = 0; idx < totalVisible; idx++) {
      const colorKey = bottle[Math.min(idx, bottle.length - 1)];
      if (!colorKey) continue;
      const lyBottom = innerBottom - idx * layerH;
      const frac = idx + 1 <= fillHeight ? 1 : Math.max(0, fillHeight - idx);
      const lyTop = lyBottom - frac * layerH;

      // Cylindrical 3D horizontal shading across tube width
      const grad = ctx.createLinearGradient(x, lyTop, x + w, lyTop);
      grad.addColorStop(0, colHex(colorKey));
      grad.addColorStop(0.28, colLight(colorKey));
      grad.addColorStop(0.65, colHex(colorKey));
      grad.addColorStop(1, colHex(colorKey));
      ctx.fillStyle = grad;

      if (idx === totalVisible - 1 && waveAmp > 0.02 && Math.abs(tiltAngle) < 0.08) {
        ctx.beginPath();
        ctx.moveTo(x - 10, lyBottom + 2);
        ctx.lineTo(x + w + 10, lyBottom + 2);
        ctx.lineTo(x + w + 10, lyTop);
        const amp = waveAmp * 4;
        for (let sx = x + w; sx >= x; sx -= 4) {
          const wy = lyTop + Math.sin((sx - x) * 0.14 + wavePhase) * amp;
          ctx.lineTo(sx, wy);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(x - w * 0.6, lyTop - 0.8, w * 2.2, lyBottom - lyTop + 2);
      }

      if (frac > 0.45 && Math.abs(tiltAngle) < 0.25) {
        const motifName = POTION_COLORS[colorKey]?.motif || 'drop';
        this._drawMotif(ctx, motifName, x + w * 0.5, (lyTop + lyBottom) * 0.5, Math.min(w * 0.15, layerH * 0.27));
      }

      const bSeed = ((idx * 37 + (opts.index || 0) * 19) % 10) / 10;
      const bY = lyBottom - ((time * 0.024 + bSeed * layerH) % Math.max(8, lyBottom - lyTop));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.arc(x + w * (0.28 + bSeed * 0.44), bY, Math.max(1.5, w * 0.032), 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing 3D elliptical top liquid meniscus disk!
    if (fillHeight > 0.06) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, currentTopY + 1, w * 0.44, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    // Thick Volumetric Crystal Glass Outline & Double Specular Highlights
    ctx.strokeStyle = opts.selected ? '#fde047' : 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.6;
    this._traceTubeBody(ctx, x, y, w, h, 0);
    ctx.stroke();

    // Flared crystal 3D mouth lip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 2.2;
    roundRect(ctx, x - 3, rimY - 4, w + 6, 8, 4);
    ctx.fill();
    ctx.stroke();

    // Curved specular sheen streaks on glass wall
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = Math.max(2, w * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.16, rimY + 12);
    ctx.lineTo(x + w * 0.16, y + h - w * 0.45);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
    ctx.lineWidth = Math.max(1.2, w * 0.032);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.85, rimY + 14);
    ctx.lineTo(x + w * 0.85, y + h - w * 0.48);
    ctx.stroke();

    // Bouncy 3D Ornate Golden Cork when complete
    const corkP = opts.corkProgress ?? (opts.complete ? 1 : 0);
    if (corkP > 0) {
      const b = easeOutBounce(corkP);
      const corkY = rimY - 12 - (1 - b) * 32;
      ctx.save();
      ctx.globalAlpha = Math.min(1, corkP * 2);
      ctx.fillStyle = '#d97706';
      roundRect(ctx, x + w * 0.22, corkY, w * 0.56, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      roundRect(ctx, x + w * 0.16, corkY - 4, w * 0.68, 7, 3.5);
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    // Crisp luminous pill badge index underneath
    if (opts.index !== undefined && Math.abs(tiltAngle) < 0.01) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.font = '800 11px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`${opts.index + 1}`, x + w / 2, y + h + 5);
    }

    ctx.restore();
  }

  _drawActivePour(ctx, state, pour, time) {
    const fromBox = this.layouts[pour.from];
    const toBox = this.layouts[pour.to];
    if (!fromBox || !toBox) return;

    const t = pour.progress;
    let glide = 0;
    if (t < 0.24) glide = easeOutCubic(t / 0.24);
    else if (t <= 0.76) glide = 1;
    else glide = 1 - easeInOutSine((t - 0.76) / 0.24);

    const pourDir = fromBox.x <= toBox.x ? 1 : -1;
    const pivotRelX = fromBox.w * 0.5;
    const pivotRelY = fromBox.h * 0.34;
    const startLift = state.bottleAnim?.[pour.from]?.lift || 0;

    // High-arc clear lift above neighbor tubes!
    const targetPivotX = toBox.x + toBox.w * 0.5 - pourDir * (fromBox.w * 0.78);
    const targetPivotY = toBox.y - fromBox.h * 0.34;
    const startPivotX = fromBox.x + pivotRelX;
    const startPivotY = fromBox.y + startLift + pivotRelY;

    const curPivotX = startPivotX + (targetPivotX - startPivotX) * glide;
    const curPivotY = startPivotY + (targetPivotY - startPivotY) * glide;
    const tiltAngle = pourDir * glide * 1.1;

    const pourFrac = t <= 0.24 ? 0 : t >= 0.76 ? 1 : easeInOutSine((t - 0.24) / 0.52);
    const visualSrcFill = Math.max(0, pour.srcStartLen - pour.count * pourFrac);

    const mouthDx = Math.sin(tiltAngle) * pivotRelY;
    const mouthDy = -Math.cos(tiltAngle) * pivotRelY;
    const spoutX = curPivotX + mouthDx;
    const spoutY = curPivotY + mouthDy + 5;

    if (t >= 0.22 && t <= 0.78) {
      const colHex = POTION_COLORS[pour.color]?.hex || '#f43f5e';
      const colLight = POTION_COLORS[pour.color]?.light || '#fda4af';

      const dstFill = pour.dstStartLen + pour.count * pourFrac;
      const dstBottom = toBox.y + toBox.h - 5;
      const dstInnerH = toBox.h * 0.77;
      const dstSurfaceY = dstBottom - (dstFill / BOTTLE_CAPACITY) * dstInnerH;
      const dstCenterX = toBox.x + toBox.w * 0.5;

      let widthFactor = 1;
      if (t < 0.28) widthFactor = (t - 0.22) / 0.06;
      else if (t > 0.72) widthFactor = (0.78 - t) / 0.06;
      const streamW = Math.max(2.5, Math.min(9.5, toBox.w * 0.145) * widthFactor);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = colHex;
      ctx.lineWidth = streamW;
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY);
      ctx.quadraticCurveTo(dstCenterX, spoutY + 14, dstCenterX, Math.max(toBox.y + 8, dstSurfaceY));
      ctx.stroke();

      ctx.strokeStyle = colLight;
      ctx.lineWidth = streamW * 0.4;
      ctx.beginPath();
      ctx.moveTo(spoutX - 1, spoutY);
      ctx.quadraticCurveTo(dstCenterX - 1, spoutY + 14, dstCenterX - 1, Math.max(toBox.y + 8, dstSurfaceY));
      ctx.stroke();

      ctx.fillStyle = colLight;
      ctx.beginPath();
      ctx.ellipse(dstCenterX, Math.max(toBox.y + 12, dstSurfaceY), streamW * 1.2, 3.4, 0, 0, Math.PI * 2);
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
      time
    });
    ctx.restore();
  }

  _drawHintArc(ctx, srcBox, dstBox, time) {
    const sx = srcBox.x + srcBox.w / 2;
    const sy = srcBox.y - 14;
    const dx = dstBox.x + dstBox.w / 2;
    const dy = dstBox.y - 14;
    const mx = (sx + dx) / 2;
    const my = Math.min(sy, dy) - 34 - Math.sin(time * 0.008) * 4;

    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, dx, dy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(dx, dy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
