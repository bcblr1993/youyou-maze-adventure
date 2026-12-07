import {
  DINO_W,
  DINO_H,
  DINO_LANES,
  DINO_COLS,
  DINO_GRID,
  DINO_UNITS
} from './dinoConfig.js';
import { roundRect } from '../render/canvasUtils.js';

const ASSET_PATHS = {
  'dino-solar': './assets/dino/dino-solar.png',
  'dino-rex': './assets/dino/dino-rex.png',
  'dino-tricera': './assets/dino/dino-tricera.png',
  'dino-stego': './assets/dino/dino-stego.png',
  'dino-ptero': './assets/dino/dino-ptero.png',
  'dino-ankylo': './assets/dino/dino-ankylo.png',
  'dino-sweeper': './assets/dino/dino-sweeper.png',
  'bot-grunt': './assets/dino/bot-grunt.png',
  'bot-shield': './assets/dino/bot-shield.png',
  'bot-hound': './assets/dino/bot-hound.png',
  'bot-drone': './assets/dino/bot-drone.png',
  'bot-boss': './assets/dino/bot-boss.png',
  'bg-valley': './assets/dino/bg-valley.jpg',
  'bg-volcano': './assets/dino/bg-volcano.jpg',
  'bg-glacier': './assets/dino/bg-glacier.jpg',
  'bg-cyber': './assets/dino/bg-cyber.jpg'
};

const CACHE = new Map();

function ensureLoaded() {
  if (typeof Image === 'undefined' || CACHE.size > 0) return;
  for (const [k, src] of Object.entries(ASSET_PATHS)) {
    const img = new Image();
    img.src = src;
    CACHE.set(k, img);
  }
}

function getImg(key) {
  ensureLoaded();
  const im = CACHE.get(key);
  return im && im.complete && im.naturalWidth > 0 ? im : null;
}

function createAmbientMotes(count = 28) {
  return Array.from({ length: count }, (_, i) => ({
    x: ((i * 197 + 43) % DINO_W),
    y: ((i * 131 + 19) % DINO_H),
    r: 1.8 + (i % 4) * 1.1,
    speed: 14 + (i % 5) * 8,
    phase: i * 0.77
  }));
}

export class DinoRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.hoverCell = null;
    this.dragPreview = null;
    this.motes = createAmbientMotes(28);
    this._arenaCache = null;
    this._arenaCacheKey = '';
    this._atlas = null;
    this._muzzleFlareCache = new Map();
    this._iceBlockCache = new Map();
    ensureLoaded();
  }

  _makeOffscreen(w, h) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return { canvas: c, ctx: c.getContext('2d') };
  }

  _makeRadialSprite(radius, stops, scaleY = 1) {
    const pad = 2;
    const w = Math.ceil(radius * 2 + pad * 2);
    const h = Math.ceil(radius * 2 * scaleY + pad * 2);
    const off = this._makeOffscreen(w, h);
    if (!off || !off.ctx) return null;
    const { canvas, ctx } = off;
    const cx = w * 0.5;
    const cy = h * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    if (scaleY !== 1) ctx.scale(1, scaleY);
    const g = ctx.createRadialGradient(0, 0, Math.max(1, radius * 0.08), 0, 0, radius);
    for (const [offset, color] of stops) g.addColorStop(offset, color);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return canvas;
  }

  _ensureAtlas() {
    if (this._atlas || typeof document === 'undefined') return this._atlas;

    const buildShaft = (theme) => {
      const off = this._makeOffscreen(620, DINO_H);
      if (!off || !off.ctx) return null;
      const { canvas, ctx } = off;
      const g = ctx.createLinearGradient(40, 0, 400, 340);
      g.addColorStop(0, theme === 'valley' ? 'rgba(254, 240, 138, 0.14)' : 'rgba(103, 232, 249, 0.14)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(280, 0);
      ctx.lineTo(600, DINO_H);
      ctx.lineTo(220, DINO_H);
      ctx.closePath();
      ctx.fill();
      return canvas;
    };

    const buildBomb = () => {
      const off = this._makeOffscreen(44, 48);
      if (!off || !off.ctx) return null;
      const { canvas, ctx } = off;
      ctx.save();
      ctx.translate(20, 26);
      const bg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 15);
      bg.addColorStop(0, '#64748b');
      bg.addColorStop(0.55, '#1e293b');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.quadraticCurveTo(6, -20, 11, -17);
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(11, -17, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return canvas;
    };

    const buildMagmaOrb = () => {
      const off = this._makeOffscreen(40, 30);
      if (!off || !off.ctx) return null;
      const { canvas, ctx } = off;
      ctx.save();
      ctx.translate(20, 15);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 17);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.45, '#f97316');
      g.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return canvas;
    };

    const buildWarpBeam = () => {
      const off = this._makeOffscreen(20, 194);
      if (!off || !off.ctx) return null;
      const { canvas, ctx } = off;
      const beam = ctx.createLinearGradient(0, 0, 0, 194);
      beam.addColorStop(0, 'rgba(56, 189, 248, 0)');
      beam.addColorStop(1, 'rgba(125, 211, 252, 0.35)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, 20, 194);
      return canvas;
    };

    const buildBattery = (isGolden) => {
      const coreGlow = isGolden ? '#fde047' : '#4ade80';
      const coreDeep = isGolden ? '#f59e0b' : '#10b981';
      const off = this._makeOffscreen(26, 40);
      if (!off || !off.ctx) return null;
      const { canvas, ctx } = off;
      ctx.save();
      ctx.translate(13, 21);

      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, -5, -17, 10, 4, 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      roundRect(ctx, -10, -14, 20, 28, 5);
      ctx.fill();
      ctx.stroke();

      const barGrad = ctx.createLinearGradient(0, -10, 0, 10);
      barGrad.addColorStop(0, coreGlow);
      barGrad.addColorStop(1, coreDeep);
      ctx.fillStyle = barGrad;
      roundRect(ctx, -7, -10, 14, 20, 3);
      ctx.fill();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.fillRect(-7, -4, 14, 2);
      ctx.fillRect(-7, 2, 14, 2);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      roundRect(ctx, -5, -9, 3, 17, 1.5);
      ctx.fill();
      ctx.restore();
      return canvas;
    };

    const buildMote = (rgb) =>
      this._makeRadialSprite(8, [
        [0, `rgba(${rgb}, 1)`],
        [0.55, `rgba(${rgb}, 0.55)`],
        [1, `rgba(${rgb}, 0)`]
      ]);

    this._atlas = {
      shafts: {
        valley: buildShaft('valley'),
        glacier: buildShaft('glacier')
      },
      sweeperJet: this._makeRadialSprite(
        24,
        [
          [0, '#ffffff'],
          [0.45, '#38bdf8'],
          [1, 'rgba(56,189,248,0)']
        ],
        11 / 24
      ),
      magmaMuzzle: this._makeRadialSprite(24, [
        [0, '#ffffff'],
        [0.45, '#fb923c'],
        [1, 'rgba(249, 115, 22, 0)']
      ]),
      laserMuzzle: this._makeRadialSprite(18, [
        [0, '#ffffff'],
        [0.5, '#38bdf8'],
        [1, 'rgba(56,189,248,0)']
      ]),
      laserImpact: this._makeRadialSprite(28, [
        [0, '#ffffff'],
        [0.45, '#7dd3fc'],
        [1, 'rgba(56,189,248,0)']
      ]),
      bombBody: buildBomb(),
      magmaOrb: buildMagmaOrb(),
      meteorFireball: this._makeRadialSprite(40, [
        [0, '#ffffff'],
        [0.38, '#fde047'],
        [0.75, '#f97316'],
        [1, 'rgba(239,68,68,0)']
      ]),
      warpBeam: buildWarpBeam(),
      orbAura: {
        gold: this._makeRadialSprite(26, [
          [0, '#ffffff'],
          [0.45, '#fde047'],
          [1, 'rgba(250, 204, 21, 0)']
        ]),
        green: this._makeRadialSprite(26, [
          [0, '#ffffff'],
          [0.45, '#4ade80'],
          [1, 'rgba(52, 211, 153, 0)']
        ])
      },
      battery: {
        gold: buildBattery(true),
        green: buildBattery(false)
      },
      motes: {
        valley: buildMote('254, 240, 138'),
        volcano: buildMote('251, 146, 60'),
        glacier: buildMote('224, 242, 254'),
        cyber: buildMote('129, 140, 248')
      }
    };

    return this._atlas;
  }

  _getMuzzleFlareSprite(color) {
    if (this._muzzleFlareCache.has(color)) return this._muzzleFlareCache.get(color);
    const off = this._makeOffscreen(48, 48);
    if (!off || !off.ctx) return null;
    const { canvas, ctx } = off;
    ctx.save();
    ctx.translate(24, 24);
    const mf = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
    mf.addColorStop(0, '#ffffff');
    mf.addColorStop(0.45, color);
    mf.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = mf;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    this._muzzleFlareCache.set(color, canvas);
    return canvas;
  }

  _getIceBlockSprite(sz) {
    if (this._iceBlockCache.has(sz)) return this._iceBlockCache.get(sz);
    const bw = sz * 0.78;
    const bh = sz * 0.84;
    const w = Math.ceil(bw + 10);
    const h = Math.ceil(bh + 10);
    const off = this._makeOffscreen(w, h);
    if (!off || !off.ctx) return null;
    const { canvas, ctx } = off;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    const iceGrad = ctx.createLinearGradient(-bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
    iceGrad.addColorStop(0, 'rgba(186, 230, 253, 0.62)');
    iceGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.42)');
    iceGrad.addColorStop(1, 'rgba(14, 165, 233, 0.58)');
    ctx.fillStyle = iceGrad;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.6;
    roundRect(ctx, -bw * 0.5, -bh * 0.52, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.36, -bh * 0.44);
    ctx.lineTo(-bw * 0.12, -bh * 0.44);
    ctx.lineTo(-bw * 0.38, bh * 0.12);
    ctx.lineTo(-bw * 0.42, -bh * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    this._iceBlockCache.set(sz, canvas);
    return canvas;
  }

  _ensureArenaCache(state) {
    const theme = state.theme || 'valley';
    const bg = getImg(`bg-${theme}`);
    const w = this.canvas?.width || DINO_W;
    const h = this.canvas?.height || DINO_H;
    const dpr = this.dpr || 1;
    const key = `${theme}:${w}x${h}:${dpr}:${bg ? 1 : 0}`;
    if (this._arenaCache && this._arenaCacheKey === key) return this._arenaCache;

    const off = this._makeOffscreen(w, h);
    if (!off || !off.ctx) return null;
    const { canvas, ctx } = off;
    ctx.save();
    ctx.scale(dpr, dpr);

    if (bg) {
      ctx.drawImage(bg, 0, 0, DINO_W, DINO_H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, DINO_H);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(1, '#14532d');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, DINO_W, DINO_H);
    }

    // Whisper-soft alternating turf tiles (zero spreadsheet borders) baked once per theme/size
    const { x, y, cellW, cellH } = DINO_GRID;
    ctx.fillStyle = theme === 'glacier'
      ? 'rgba(255, 255, 255, 0.045)'
      : 'rgba(255, 255, 255, 0.035)';
    for (let r = 0; r < DINO_LANES; r++) {
      for (let c = 0; c < DINO_COLS; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillRect(x + c * cellW, y + r * cellH, cellW, cellH);
        }
      }
    }

    ctx.restore();
    this._arenaCache = canvas;
    this._arenaCacheKey = key;
    return canvas;
  }

  resize() {
    const parent = this.canvas?.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const maxW = Math.max(280, rect.width - 6);
    const maxH = Math.max(160, rect.height - 6);

    const aspect = DINO_W / DINO_H;
    let cssW = maxW;
    let cssH = cssW / aspect;
    if (cssH > maxH) {
      cssH = maxH;
      cssW = cssH * aspect;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(cssW)}px`;
    this.canvas.style.height = `${Math.floor(cssH)}px`;
    this.canvas.width = Math.round(DINO_W * this.dpr);
    this.canvas.height = Math.round(DINO_H * this.dpr);
    this._arenaCacheKey = '';
  }

  clientToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: -1, y: -1 };
    return {
      x: ((clientX - rect.left) * DINO_W) / rect.width,
      y: ((clientY - rect.top) * DINO_H) / rect.height
    };
  }

  render(state) {
    if (!state || !this.ctx) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (state.shakeTimer > 0) {
      const mag = state.shakeMag * (state.shakeTimer / 0.5);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this._drawArenaBackdrop(ctx, state);
    this._drawTacticalGrid(ctx, state);
    this._drawCraters(ctx, state);
    this._drawSweepers(ctx, state);
    this._drawUnits(ctx, state);
    this._drawEnemies(ctx, state);
    this._drawBeams(ctx, state);
    this._drawSmoke(ctx, state);
    this._drawProjectiles(ctx, state);
    this._drawMeteors(ctx, state);
    this._drawOrbs(ctx, state);
    this._drawEffects(ctx, state);
    this._drawArcs(ctx, state);
    this._drawAtmosphere(ctx, state);
    this._drawDragGhost(ctx, state);

    if (state.flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 247, 205, ${state.flashAlpha})`;
      ctx.fillRect(0, 0, DINO_W, DINO_H);
      ctx.restore();
    }

    if (state.bannerTimer > 0) this._drawBanner(ctx, state);
    this._drawPopups(ctx, state);

    ctx.restore();
  }

  _drawArenaBackdrop(ctx, state) {
    const cache = this._ensureArenaCache(state);
    if (cache) {
      ctx.drawImage(cache, 0, 0, DINO_W, DINO_H);
    } else {
      const thKey = `bg-${state.theme || 'valley'}`;
      const bg = getImg(thKey);
      if (bg) {
        ctx.drawImage(bg, 0, 0, DINO_W, DINO_H);
      } else {
        ctx.fillStyle = '#14532d';
        ctx.fillRect(0, 0, DINO_W, DINO_H);
      }
    }

    if (state.theme === 'valley' || state.theme === 'glacier') {
      const atlas = this._ensureAtlas();
      const shaft = atlas?.shafts?.[state.theme];
      if (shaft) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const shift = Math.sin(state.time * 0.45) * 35;
        ctx.drawImage(shaft, 80 + shift, 0);
        ctx.restore();
      }
    }
  }

  _drawTacticalGrid(ctx, state) {
    const { x, y, cellW, cellH } = DINO_GRID;
    const dp = this.dragPreview;
    const activeCell = dp?.targetCell || this.hoverCell;
    const previewUnitId = dp ? dp.unitId : (!state.shovelMode ? state.selectedUnitId : null);

    if (activeCell) {
      const { lane, col } = activeCell;
      const cx = x + col * cellW;
      const cy = y + lane * cellH;
      const occupied = !!state.grid[lane]?.[col];
      const isSameSource = dp?.kind === 'unit' && dp.fromCell?.lane === lane && dp.fromCell?.col === col;
      const valid = dp
        ? (dp.kind === 'unit' ? !occupied && !isSameSource : !occupied)
        : (state.shovelMode ? occupied : !occupied);

      if (valid && previewUnitId && !state.shovelMode) {
        if (previewUnitId === 'ptero') {
          ctx.save();
          ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.arc(cx + cellW * 0.5, cy + cellH * 0.5, 48, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (previewUnitId === 'rex' || previewUnitId === 'stego' || previewUnitId === 'ankylo') {
          ctx.save();
          const def = DINO_UNITS[previewUnitId];
          const reachX = previewUnitId === 'ankylo'
            ? Math.min(x + DINO_COLS * cellW, cx + 470)
            : x + DINO_COLS * cellW;
          ctx.fillStyle = previewUnitId === 'stego'
            ? 'rgba(34, 211, 238, 0.14)'
            : previewUnitId === 'ankylo'
              ? 'rgba(249, 115, 22, 0.16)'
              : 'rgba(56, 189, 248, 0.13)';
          ctx.fillRect(cx + cellW * 0.5, cy + 6, Math.max(0, reachX - (cx + cellW * 0.5)), cellH - 12);
          ctx.strokeStyle = def.color;
          ctx.globalAlpha = 0.45;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(cx + cellW * 0.6, cy + cellH * 0.5);
          ctx.lineTo(Math.max(cx + cellW * 0.6, reachX - 10), cy + cellH * 0.5);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.fillStyle = valid ? 'rgba(74, 222, 128, 0.28)' : 'rgba(248, 113, 113, 0.26)';
      ctx.strokeStyle = valid ? '#4ade80' : '#f87171';
      ctx.lineWidth = 2.6;
      roundRect(ctx, cx + 2, cy + 2, cellW - 4, cellH - 4, 8);
      ctx.fill();
      ctx.stroke();

      if (valid && previewUnitId && !state.shovelMode) {
        const def = DINO_UNITS[previewUnitId];
        const img = def ? getImg(def.spriteKey) : null;
        if (img) {
          ctx.globalAlpha = dp ? 0.52 : 0.45;
          ctx.drawImage(img, cx + 6, cy + 2, cellW - 12, cellH - 4);
        }
      }

      // Subtle targeting reticle during drag so finger-offset landing cell stays obvious
      if (dp) {
        const rx = cx + cellW * 0.5;
        const ry = cy + cellH * 0.5;
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = valid ? '#bbf7d0' : '#fecaca';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rx, ry, 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawCraters(ctx, state) {
    if (!state.craters || state.craters.length === 0) return;
    for (const cr of state.craters) {
      const a = Math.min(1, cr.life / 1.2) * 0.52;
      ctx.save();
      ctx.translate(cr.x, cr.y);
      ctx.fillStyle = `rgba(15, 23, 42, ${a})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, cr.r, cr.r * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(249, 115, 22, ${a * 0.65})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, cr.r * 0.72, cr.r * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawSweepers(ctx, state) {
    const img = getImg('dino-sweeper');
    for (const sw of state.sweepers) {
      if (sw.used && !sw.active) continue;
      ctx.save();
      const hover = sw.active ? Math.sin(state.time * 36) * 1.2 : Math.sin(state.time * 4.5 + sw.lane) * 1.4;
      ctx.translate(sw.x, sw.y + hover);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 22 - hover, 25, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if (sw.active) {
        const atlas = this._ensureAtlas();
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (atlas?.sweeperJet) {
          ctx.drawImage(atlas.sweeperJet, -58, -12, 56, 28);
        } else {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.6)';
          ctx.beginPath();
          ctx.ellipse(-30, 2, 24, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.strokeStyle = 'rgba(125, 211, 252, 0.92)';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.arc(20, 0, 21, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        ctx.restore();
      }

      if (sw.active) ctx.rotate(-0.08);

      if (img) {
        ctx.drawImage(img, -34, -34, 68, 68);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        roundRect(ctx, -20, -14, 40, 28, 8);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  _drawUnits(ctx, state) {
    const dp = this.dragPreview;
    for (let lane = 0; lane < DINO_LANES; lane++) {
      for (let col = 0; col < DINO_COLS; col++) {
        const u = state.grid[lane][col];
        if (!u) continue;
        const img = getImg(u.def.spriteKey);
        const beingDragged = dp?.kind === 'unit' && dp.fromCell?.lane === lane && dp.fromCell?.col === col;

        const phase = state.time * 4.8 + lane * 1.1 + col * 0.7;
        const breatheY = Math.sin(phase) * 0.048;
        const flyHover = u.id === 'ptero' ? Math.sin(state.time * 6 + col) * 5.5 - 7 : 0;
        const flyBankX = u.id === 'ptero' ? Math.sin(state.time * 3 + lane) * 4 : 0;
        const swayTilt =
          u.id === 'ptero'
            ? Math.sin(state.time * 5 + lane) * 0.08
            : u.attackAnim > 0
              ? -Math.sin(u.attackAnim * Math.PI) * 0.1
              : Math.sin(phase * 0.6) * 0.025;

        const pop = u.spawnPop > 0 ? Math.sin((u.spawnPop / 0.36) * Math.PI) * 0.25 : 0;
        const rx = -u.recoil * 12;
        const sz = u.id === 'ankylo' ? 80 : 84;
        const ux = u.visualX ?? u.x;
        const uy = u.visualY ?? u.y;
        const dropLift = Math.max(0, -(u.dropY || 0) - flyHover);
        const shadowScale = Math.max(0.62, 1 - dropLift * 0.006);

        ctx.save();
        if (beingDragged) ctx.globalAlpha = 0.28;
        ctx.translate(ux + rx + flyBankX, uy + (u.dropY || 0) + flyHover);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.beginPath();
        ctx.ellipse(
          0,
          27 - (u.dropY || 0) - flyHover,
          (u.id === 'ptero' ? 23 : 28) * shadowScale,
          8.5 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Ptero thruster downwash rings
        if (u.id === 'ptero') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(244, 63, 94, ${0.28 + Math.sin(state.time * 12) * 0.14})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 25 - flyHover, 14 + Math.sin(state.time * 12) * 3, 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.rotate(swayTilt);
        ctx.scale(1 + pop - breatheY * 0.45, 1 - pop * 0.55 + breatheY);

        // 充能晶龙 spinning energy generator core aura when charging battery
        if (u.id === 'solar') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const charge = u.actionTimer < 2.2 ? (1 - Math.max(0, u.actionTimer) / 2.2) : 0.2;
          ctx.strokeStyle = `rgba(74, 222, 128, ${0.25 + charge * 0.55})`;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(0, -4, 31, state.time * 2.5, state.time * 2.5 + Math.PI * 1.6);
          ctx.stroke();
          if (charge > 0.35) {
            ctx.fillStyle = `rgba(110, 231, 183, ${charge * 0.32})`;
            ctx.beginPath();
            ctx.arc(0, -6, 28, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (u.magmaActive) {
          const atlas = this._ensureAtlas();
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (atlas?.magmaMuzzle) {
            ctx.drawImage(atlas.magmaMuzzle, 4, -30);
          } else {
            ctx.fillStyle = 'rgba(251, 146, 60, 0.65)';
            ctx.beginPath();
            ctx.arc(30, -4, 24, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (img) {
          ctx.drawImage(img, -sz * 0.5, -sz * 0.56, sz, sz);
        } else {
          ctx.fillStyle = u.def.color;
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tricera multi-layered hexagonal holographic forward energy shield!
        if (u.def.role === 'tank') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const healthy = u.hp / u.maxHp;
          const baseCol = u.shieldFlash > 0
            ? 'rgba(255, 255, 255, 0.95)'
            : healthy > 0.4
              ? `rgba(56, 189, 248, ${0.52 + Math.sin(state.time * 6) * 0.16})`
              : `rgba(251, 146, 60, ${0.55 + Math.sin(state.time * 10) * 0.22})`;

          ctx.strokeStyle = baseCol;
          ctx.lineWidth = u.shieldFlash > 0 ? 5.5 : 3.4;
          ctx.beginPath();
          ctx.arc(10, 0, 35, -Math.PI * 0.40, Math.PI * 0.40);
          ctx.stroke();

          ctx.strokeStyle = u.shieldFlash > 0 ? '#7dd3fc' : 'rgba(125, 211, 252, 0.35)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.arc(10, 0, 40, -Math.PI * 0.35, Math.PI * 0.35);
          ctx.stroke();
          ctx.restore();
        }

        // Muzzle flare ring on laser/frost shot
        if (u.attackAnim > 0.65 && (u.def.role === 'shooter' || u.def.role === 'frost')) {
          const flare = this._getMuzzleFlareSprite(u.def.color);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (flare) {
            ctx.drawImage(flare, 10, -32);
          } else {
            ctx.fillStyle = u.def.color;
            ctx.beginPath();
            ctx.arc(34, -8, 16, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (u.hitFlash > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.beginPath();
          ctx.arc(0, 0, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (u.hp < u.maxHp) {
          const bw = 54;
          ctx.rotate(-swayTilt);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(-bw * 0.5, -43, bw, 5);
          ctx.fillStyle = u.hp / u.maxHp > 0.4 ? '#4ade80' : '#fb923c';
          ctx.fillRect(-bw * 0.5, -43, bw * Math.max(0, u.hp / u.maxHp), 5);
        }

        ctx.restore();
      }
    }
  }

  _drawEnemies(ctx, state) {
    for (const en of state.enemies) {
      const img = getImg(en.def.spriteKey);
      const sz = en.def.size || 78;
      const isDrone = en.id === 'drone';
      const isHound = en.id === 'hound';
      const isFrozen = en.freezeTimer > 0;
      const strideBob = isFrozen
        ? 0
        : isDrone
          ? Math.sin(en.walkPhase * 0.9) * 5 - 4
          : Math.abs(Math.sin(en.walkPhase)) * (isHound ? 6.5 : 4.2);
      const lungeX = !isFrozen && en.attackAnim > 0 ? -Math.sin(en.attackAnim * Math.PI) * 14 : 0;
      const tilt = isFrozen ? 0 : (isDrone ? -0.06 + Math.sin(en.walkPhase) * 0.04 : Math.sin(en.walkPhase) * 0.055);
      const squish = en.hitSquish > 0 ? Math.sin(en.hitSquish * Math.PI) * 0.14 : 0;

      ctx.save();
      ctx.translate(en.x + lungeX, en.y - strideBob);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(-lungeX * 0.4, sz * 0.36 + strideBob, sz * 0.32, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Drone hover thruster aura
      if (isDrone) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(168, 85, 247, ${0.42 + Math.sin(state.time * 14) * 0.2})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 22, 22, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Boss crimson dreadnought pulse
      if (en.id === 'boss') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(244, 63, 94, ${0.35 + Math.sin(state.time * 7) * 0.2})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(0, sz * 0.25, sz * 0.44, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.rotate(tilt);
      ctx.scale(1 - squish * 0.6, 1 + squish * 0.8);

      if (img) {
        ctx.drawImage(img, -sz * 0.5, -sz * 0.54, sz, sz);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Solid 3D Ice Block encasing frozen enemies OR ice crystals when chilled
      if (en.freezeTimer > 0) {
        const iceSprite = this._getIceBlockSprite(sz);
        ctx.save();
        ctx.rotate(-tilt);
        if (iceSprite) {
          ctx.drawImage(iceSprite, -iceSprite.width * 0.5, -iceSprite.height * 0.5);
        } else {
          const bw = sz * 0.78;
          const bh = sz * 0.84;
          ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.6;
          roundRect(ctx, -bw * 0.5, -bh * 0.52, bw, bh, 10);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      } else if (en.slowTimer > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.34, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(-tilt);
        ctx.fillStyle = 'rgba(103, 232, 249, 0.78)';
        ctx.strokeStyle = '#ecfeff';
        ctx.lineWidth = 1.4;
        for (const sx of [-18, -4, 14]) {
          const h = sx === -4 ? 22 : 16;
          ctx.beginPath();
          ctx.moveTo(sx - 6, 26);
          ctx.lineTo(sx, 26 - h);
          ctx.lineTo(sx + 6, 26);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Live animated magma fire tongues engulfing burning monsters!
      if (en.burnTimer > 0) {
        ctx.save();
        ctx.rotate(-tilt);
        ctx.globalCompositeOperation = 'lighter';
        for (let f = 0; f < 4; f++) {
          const fx = (f - 1.5) * 14 + Math.sin(state.time * 16 + f * 2) * 3;
          const fh = 22 + Math.sin(state.time * 20 + f * 1.7) * 7;
          ctx.fillStyle = f % 2 === 0 ? 'rgba(249, 115, 22, 0.78)' : 'rgba(239, 68, 68, 0.72)';
          ctx.beginPath();
          ctx.moveTo(fx - 7, 18);
          ctx.quadraticCurveTo(fx + Math.sin(state.time * 18 + f) * 5, 18 - fh * 0.5, fx, 18 - fh);
          ctx.quadraticCurveTo(fx - Math.cos(state.time * 18 + f) * 5, 18 - fh * 0.5, fx + 7, 18);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.beginPath();
          ctx.arc(fx, 13, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (en.hitFlash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (en.hp < en.maxHp || en.id === 'boss') {
        const bw = en.id === 'boss' ? 98 : 52;
        const barY = -sz * 0.52 - 6;
        ctx.rotate(-tilt);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fillRect(-bw * 0.5, barY, bw, en.id === 'boss' ? 8 : 5);
        ctx.fillStyle = en.id === 'boss' ? '#f43f5e' : '#fb923c';
        ctx.fillRect(-bw * 0.5, barY, bw * Math.max(0, en.hp / en.maxHp), en.id === 'boss' ? 8 : 5);
      }

      ctx.restore();
    }
  }

  _drawBeams(ctx, state) {
    // 霸王龙：持续高能激光射线！
    const atlas = this._ensureAtlas();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let lane = 0; lane < DINO_LANES; lane++) {
      for (let col = 0; col < DINO_COLS; col++) {
        const u = state.grid[lane][col];
        if (!u || !u.beamActive) continue;
        const sx = (u.visualX ?? u.x) + 28;
        const sy = (u.visualY ?? u.y) - 8;
        const ex = Math.max(sx + 20, u.beamEndX);
        const pulse = Math.sin(state.time * 42) * 1.6;

        // Wide cyan outer laser sheath
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
        ctx.lineWidth = 14 + pulse;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, sy);
        ctx.stroke();

        // Mid sky-blue energy beam
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 7 + pulse * 0.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, sy);
        ctx.stroke();

        // White-hot blinding core line
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, sy);
        ctx.stroke();

        // Pre-baked muzzle flare & sizzling target impact starburst
        if (atlas?.laserMuzzle) {
          ctx.drawImage(atlas.laserMuzzle, sx - 20, sy - 20);
        }
        if (atlas?.laserImpact) {
          const impactScale = (26 + pulse * 2) / 28;
          const size = 60 * impactScale;
          ctx.drawImage(atlas.laserImpact, ex - size * 0.5, sy - size * 0.5, size, size);
        }
      }
    }
    ctx.restore();
  }

  _drawSmoke(ctx, state) {
    if (!state.smoke || state.smoke.length === 0) return;
    for (const sm of state.smoke) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sm.life / sm.maxLife);
      ctx.fillStyle = sm.color;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawProjectiles(ctx, state) {
    const atlas = this._ensureAtlas();
    // 1. Parabolic thrown bombs (standard alpha so spherical iron bomb stays solid & legible!)
    for (const pr of state.projectiles) {
      if (pr.kind !== 'bomb') continue;
      const frac = Math.min(1, Math.max(0, pr.t || 0));
      const gx = pr.startX + (pr.targetX - pr.startX) * frac;
      const gy = pr.startY + (pr.targetY - pr.startY) * frac + 20;

      // Ground drop shadow showing bomb landing track
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(gx, gy, 10 + frac * 8, 4 + frac * 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.rot || 0);
      if (atlas?.bombBody) {
        ctx.drawImage(atlas.bombBody, -20, -26);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Additive-glow magma streams & cryo frost spears
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const pr of state.projectiles) {
      if (pr.kind === 'bomb') continue;
      if (pr.trail && pr.trail.length > 1) {
        for (let t = 0; t < pr.trail.length; t++) {
          const p = pr.trail[t];
          const frac = (t + 1) / (pr.trail.length + 1);
          ctx.fillStyle = pr.kind === 'magma'
            ? `rgba(249, 115, 22, ${frac * 0.68})`
            : `rgba(103, 232, 249, ${frac * 0.55})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, (pr.kind === 'magma' ? 4 : 2.5) + frac * 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(Math.atan2(pr.vy, pr.vx));

      if (pr.kind === 'magma') {
        if (atlas?.magmaOrb) {
          ctx.drawImage(atlas.magmaOrb, -20, -15);
        } else {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Cryo ice spear
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(0, 8.5);
        ctx.lineTo(-16, 0);
        ctx.lineTo(0, -8.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-8, -2.5, 20, 5);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _drawMeteors(ctx, state) {
    const atlas = this._ensureAtlas();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of state.meteors) {
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, 46, 19, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (atlas?.meteorFireball) {
        ctx.drawImage(atlas.meteorFireball, m.curX - 42, m.curY - 42);
      } else {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(m.curX, m.curY, 30, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawOrbs(ctx, state) {
    // 3D Sci-Fi Glowing Energy Batteries!
    const atlas = this._ensureAtlas();
    for (const orb of state.orbs) {
      const variant = orb.value >= 50 ? 'gold' : 'green';

      ctx.save();
      ctx.translate(orb.x, orb.y);
      const pulse = 1 + Math.sin(state.time * 9 + orb.x * 0.1) * 0.08;
      ctx.scale(pulse, pulse);

      // Orbital supply warp beam while beaming down
      if (orb.kind === 'drop' && !orb.collecting && orb.y < orb.targetY - 8 && atlas?.warpBeam) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(atlas.warpBeam, -10, -180);
        ctx.restore();
      }

      // Soft pulsing plasma aura
      if (atlas?.orbAura?.[variant]) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(atlas.orbAura[variant], -28, -28);
        ctx.restore();
      }

      ctx.rotate((orb.rot || 0) * 0.55);

      if (atlas?.battery?.[variant]) {
        ctx.drawImage(atlas.battery[variant], -13, -21);
      } else {
        ctx.fillStyle = variant === 'gold' ? '#fde047' : '#4ade80';
        roundRect(ctx, -10, -14, 20, 28, 5);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  _drawEffects(ctx, state) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sw of state.shockwaves) {
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawArcs(ctx, state) {
    if (!state.arcs || state.arcs.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const arc of state.arcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      ctx.globalAlpha = a;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const mid1X = (arc.x1 * 2 + arc.x2) / 3 + Math.sin(arc.seed + state.time * 40) * 10;
      const mid1Y = (arc.y1 * 2 + arc.y2) / 3 + Math.cos(arc.seed + state.time * 35) * 10;
      const mid2X = (arc.x1 + arc.x2 * 2) / 3 - Math.sin(arc.seed + state.time * 32) * 10;
      const mid2Y = (arc.y1 + arc.y2 * 2) / 3 + Math.cos(arc.seed + state.time * 42) * 10;
      ctx.lineTo(mid1X, mid1Y);
      ctx.lineTo(mid2X, mid2Y);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawAtmosphere(ctx, state) {
    const atlas = this._ensureAtlas();
    const theme = state.theme || 'valley';
    const isVolcano = theme === 'volcano';
    const isGlacier = theme === 'glacier';
    const isCyber = theme === 'cyber';
    const moteSprite = atlas?.motes?.[theme] || atlas?.motes?.valley;
    const alphaMult = isVolcano ? 1.35 : isGlacier ? 1.4 : isCyber ? 1.25 : 1;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const m of this.motes) {
      const mx = isVolcano || isCyber
        ? (m.x + Math.sin(state.time * 1.4 + m.phase) * 18) % DINO_W
        : (m.x + state.time * m.speed) % DINO_W;
      const my = isVolcano
        ? ((m.y - state.time * m.speed * 1.4) % DINO_H + DINO_H) % DINO_H
        : isGlacier
          ? (m.y + state.time * m.speed * 1.1) % DINO_H
          : (m.y + Math.sin(state.time * 1.2 + m.phase) * 16 + DINO_H) % DINO_H;

      const alpha = 0.16 + 0.14 * Math.sin(state.time * 2.4 + m.phase);
      if (moteSprite) {
        ctx.globalAlpha = Math.min(1, alpha * alphaMult);
        const s = m.r * 3.6;
        ctx.drawImage(moteSprite, mx - s * 0.5, my - s * 0.5, s, s);
      } else {
        ctx.globalAlpha = Math.min(1, alpha * alphaMult);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawDragGhost(ctx, state) {
    const dp = this.dragPreview;
    if (!dp) return;
    const def = DINO_UNITS[dp.unitId];
    const img = def ? getImg(def.spriteKey) : null;
    if (!def) return;

    ctx.save();
    ctx.translate(dp.worldX, dp.worldY);
    const pulse = 1 + Math.sin(state.time * 12) * 0.05;
    ctx.scale(pulse, pulse);

    ctx.fillStyle = dp.valid ? 'rgba(74, 222, 128, 0.35)' : 'rgba(248, 113, 113, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 8, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.92;
    if (img) {
      ctx.drawImage(img, -44, -48, 88, 88);
    } else {
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBanner(ctx, state) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.bannerTimer * 1.4);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    roundRect(ctx, DINO_W * 0.5 - 240, 34, 480, 54, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.bannerText, DINO_W * 0.5, 62);
    ctx.restore();
  }

  _drawPopups(ctx, state) {
    for (const pp of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pp.life * 1.35);
      ctx.font = `900 ${Math.round(18 * pp.scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.lineWidth = 4;
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }
  }
}
