import { THUNDER_W, THUNDER_H, FIGHTERS, WINGMEN } from './thunderConfig.js';
import { roundRect } from '../render/canvasUtils.js';

const ASSET_FILES = {
  'fighter-alien': './assets/thunder/fighter-alien.png',
  'fighter-phantom': './assets/thunder/fighter-phantom.png',
  'fighter-dawn': './assets/thunder/fighter-dawn.png',
  'fighter-phoenix': './assets/thunder/fighter-phoenix.png',
  'enemy-scout': './assets/thunder/enemy-scout.png',
  'enemy-interceptor': './assets/thunder/enemy-interceptor.png',
  'enemy-gunship': './assets/thunder/enemy-gunship.png',
  'enemy-carrier': './assets/thunder/enemy-carrier.png',
  'boss-pegasus': './assets/thunder/boss-pegasus.png',
  'boss-darkdisc': './assets/thunder/boss-darkdisc.png',
  'boss-destroyer': './assets/thunder/boss-destroyer.png',
  'bg-orbit': './assets/thunder/bg-orbit.jpg',
  'bg-nebula': './assets/thunder/bg-nebula.jpg',
  'bg-volcano': './assets/thunder/bg-volcano.jpg'
};

const SPRITE_CACHE = new Map();
const ATLAS_CACHE = new Map();
const STAGE_BG_KEYS = ['bg-orbit', 'bg-nebula', 'bg-volcano'];

function ensureSpritesLoaded() {
  if (typeof Image === 'undefined' || SPRITE_CACHE.size > 0) return;
  for (const [key, src] of Object.entries(ASSET_FILES)) {
    const img = new Image();
    img.src = src;
    SPRITE_CACHE.set(key, img);
  }
}

function getReadySprite(key) {
  ensureSpritesLoaded();
  const img = SPRITE_CACHE.get(key);
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

function createOffscreen(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function getCachedAtlas(key, width, height, builder) {
  const cached = ATLAS_CACHE.get(key);
  if (cached) return cached;
  const surface = createOffscreen(width, height);
  if (!surface) return null;
  builder(surface.ctx, width, height);
  ATLAS_CACHE.set(key, surface.canvas);
  return surface.canvas;
}

function getShadowSprite() {
  return getCachedAtlas('drop-shadow', 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
    g.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function getHitFlashSprite() {
  return getCachedAtlas('hit-flash', 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 2, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.42)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function getNebulaPuffSprite() {
  return getCachedAtlas('nebula-puff', 256, 144, (ctx, w, h) => {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(1, h / w);
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, w * 0.48);
    g.addColorStop(0, 'rgba(148, 163, 184, 1)');
    g.addColorStop(0.5, 'rgba(148, 163, 184, 0.42)');
    g.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function getFallbackBackdropSprite() {
  return getCachedAtlas('fallback-bg', THUNDER_W, THUNDER_H, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#040714');
    grad.addColorStop(1, '#131d3b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

function getOverdriveEdgeSprite() {
  return getCachedAtlas('od-edge', THUNDER_W, 16, (ctx, w, h) => {
    const edgeGrad = ctx.createLinearGradient(0, 0, w, 0);
    edgeGrad.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
    edgeGrad.addColorStop(0.14, 'rgba(253, 224, 71, 0)');
    edgeGrad.addColorStop(0.86, 'rgba(244, 63, 94, 0)');
    edgeGrad.addColorStop(1, 'rgba(244, 63, 94, 0.85)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, w, h);
  });
}

function getOverdriveAuraSprite() {
  return getCachedAtlas('od-aura', 160, 160, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
    g.addColorStop(0.55, 'rgba(244, 63, 94, 0.2)');
    g.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function getOverdriveWingsSprite(color = '#fde047') {
  return getCachedAtlas(`od-wings:${color}`, 240, 112, (ctx, w, h) => {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      for (let feather = 0; feather < 3; feather++) {
        const span = 98 - feather * 18;
        const drop = 14 + feather * 14;
        const g = ctx.createLinearGradient(10, -8, span, drop);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
        g.addColorStop(0.35, color);
        g.addColorStop(0.75, 'rgba(244, 63, 94, 0.44)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(12, -10 + feather * 4);
        ctx.quadraticCurveTo(span * 0.55, -24 + feather * 11, span, drop);
        ctx.quadraticCurveTo(span * 0.48, 8 + feather * 9, 10, 14 + feather * 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  });
}

function getShieldSprite() {
  return getCachedAtlas('shield-dome', 144, 144, (ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const sr = w * 0.44;
    const sg = ctx.createRadialGradient(cx, cy, sr * 0.42, cx, cy, sr);
    sg.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
    sg.addColorStop(0.82, 'rgba(56, 189, 248, 0.32)');
    sg.addColorStop(1, 'rgba(125, 211, 252, 0.85)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cx, cy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Subtle hexagonal inner energy lattice
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const hx = cx + Math.cos(a) * sr * 0.84;
      const hy = cy + Math.sin(a) * sr * 0.84;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
  });
}

function getGlowOrbSprite(color) {
  return getCachedAtlas(`glow-orb:${color}`, 64, 64, (ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, cx - 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.32, color);
    g.addColorStop(0.7, color);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function getEnemyBulletSprite(color) {
  return getCachedAtlas(`ebullet:${color}`, 64, 64, (ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = cx - 2;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.38, '#ffffff');
    grad.addColorStop(0.64, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function getThrusterSprite(coreCol, outerCol) {
  return getCachedAtlas(`thruster:${coreCol}:${outerCol}`, 48, 96, (ctx, w, h) => {
    const cx = w * 0.5;
    const grad = ctx.createRadialGradient(cx, h * 0.24, 1, cx, h * 0.36, h * 0.62);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, coreCol);
    grad.addColorStop(0.7, outerCol);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.36, 4);
    ctx.quadraticCurveTo(cx, h * 0.96, cx + w * 0.36, 4);
    ctx.closePath();
    ctx.fill();
  });
}

function getBeamStripSprite(key, leftCol, midCol, rightCol) {
  return getCachedAtlas(`strip:${key}`, 96, 16, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.26, leftCol);
    g.addColorStop(0.5, midCol);
    g.addColorStop(0.74, rightCol);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function getPlayerBulletSprite(kind, color) {
  const normKind = kind === 'guard' ? 'crescent' : kind === 'rail' ? 'beam' : kind;
  return getCachedAtlas(`pbullet:${normKind}:${color}`, 96, 96, (ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;

    if (normKind === 'crescent') {
      // Sleek razor-sharp plasma crescent arc with swept wingtip wake
      const rad = 28;
      const halo = ctx.createRadialGradient(cx, cy - 2, rad * 0.25, cx, cy, rad * 1.45);
      halo.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      halo.addColorStop(0.42, color);
      halo.addColorStop(0.85, color);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy + 6, rad * 1.24, Math.PI * 1.15, Math.PI * 1.85);
      ctx.quadraticCurveTo(cx, cy - rad * 0.36, cx - rad * 1.1, cy - rad * 0.08);
      ctx.closePath();
      ctx.fill();

      // Razor bright leading edge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 6, rad * 1.16, Math.PI * 1.22, Math.PI * 1.78);
      ctx.stroke();

      // Tapered wingtip afterglow wisps
      const tipGrad = ctx.createLinearGradient(0, cy - 4, 0, cy + 28);
      tipGrad.addColorStop(0, color);
      tipGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = tipGrad;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + dir * rad * 0.96, cy - 3);
        ctx.lineTo(cx + dir * rad * 0.62, cy + 22);
        ctx.lineTo(cx + dir * rad * 0.72, cy + 4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (normKind === 'beam') {
      const grad = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.28, color);
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(0.72, color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - 18, 8, 36, h - 16);

      // Tapered top tip flare
      const cap = ctx.createRadialGradient(cx, 12, 1, cx, 12, 14);
      cap.addColorStop(0, '#ffffff');
      cap.addColorStop(0.5, color);
      cap.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cap;
      ctx.fillRect(cx - 14, 0, 28, 24);
    } else if (normKind === 'homing') {
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    } else if (normKind === 'missile') {
      const g = ctx.createRadialGradient(cx, cy + 4, 2, cx, cy + 4, 24);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, '#fb923c');
      g.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 3.5, cy - 16, 7, 28);
    } else {
      // Flame / Vulcan lance
      const g = ctx.createLinearGradient(0, 10, 0, h - 10);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, 10);
      ctx.lineTo(cx + 10, cy + 8);
      ctx.lineTo(cx + 5, h - 10);
      ctx.lineTo(cx - 5, h - 10);
      ctx.lineTo(cx - 10, cy + 8);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function getPreviewBackdrop(w, h) {
  return getCachedAtlas(`preview-bg:${w}x${h}`, w, h, (ctx) => {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, '#172554');
    bg.addColorStop(0.6, '#0b132b');
    bg.addColorStop(1, '#040711');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  });
}

function drawThrusterPlume(ctx, x, y, len, width, coreCol, outerCol) {
  const sprite = getThrusterSprite(coreCol, outerCol);
  if (!sprite) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const drawW = width * 2.8;
  const drawH = len * 1.38;
  ctx.drawImage(sprite, x - drawW * 0.5, y - 3, drawW, drawH);
  ctx.restore();
}

function drawFighterVisual(ctx, x, y, fighter, isOD, time, size = 86, bank = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank);

  if (isOD) {
    const wings = getOverdriveWingsSprite('#fde047');
    const aura = getOverdriveAuraSprite();
    const pulse = 0.88 + Math.sin(time * 24) * 0.12;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (wings) {
      const ww = 240 * pulse;
      const wh = 112 * pulse;
      ctx.drawImage(wings, -ww * 0.5, -wh * 0.52 + 4, ww, wh);
    }
    if (aura) {
      const asz = size * 1.7;
      ctx.drawImage(aura, -asz * 0.5, -asz * 0.5, asz, asz);
    }
    ctx.restore();
  }

  // Twin afterburners beneath fuselage
  const flameLen = (isOD ? 34 : 22) + Math.sin(time * 52) * 5;
  const flameCore = isOD ? '#fde047' : fighter.color;
  const flameOuter = isOD ? 'rgba(244, 63, 94, 0.65)' : 'rgba(56, 189, 248, 0.55)';
  drawThrusterPlume(ctx, -9, size * 0.28, flameLen, 6.5, flameCore, flameOuter);
  drawThrusterPlume(ctx, 9, size * 0.28, flameLen, 6.5, flameCore, flameOuter);

  const img = getReadySprite(`fighter-${fighter.id}`);
  if (img) {
    const shadow = getShadowSprite();
    if (shadow) {
      const ssz = size * 0.96;
      ctx.drawImage(shadow, 4 - ssz * 0.5, 12 - ssz * 0.5, ssz, ssz);
    }
    ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
  } else {
    ctx.fillStyle = fighter.color;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.4);
    ctx.lineTo(size * 0.35, size * 0.3);
    ctx.lineTo(-size * 0.35, size * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function drawFighterPreview(canvas, fighterId = 'alien', wingmanId = 'guardian', time = 0) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Number(canvas.dataset.logicalW) || Number(canvas.getAttribute('width')) || 240;
  const h = Number(canvas.dataset.logicalH) || Number(canvas.getAttribute('height')) || 160;
  if (!canvas.dataset.logicalW) {
    canvas.dataset.logicalW = String(w);
    canvas.dataset.logicalH = String(h);
  }
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const bg = getPreviewBackdrop(w, h);
  if (bg) ctx.drawImage(bg, 0, 0, w, h);

  // Perspective sci-fi hangar holographic ring platform
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.58, 76, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.22)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.58, 52 + Math.sin(time * 3) * 3, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const fighter = FIGHTERS[fighterId] || FIGHTERS.alien;
  const wingman = WINGMEN[wingmanId] || WINGMEN.guardian;
  const hoverY = h * 0.5 + Math.sin(time * 3.0) * 4;

  // Orbiting wingman pods stamped from pre-baked glow orb atlas
  const podOrb = getGlowOrbSprite(wingman.color);
  if (podOrb) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const dir of [-1, 1]) {
      const wx = w * 0.5 + dir * 68;
      const wy = hoverY + 12 + Math.cos(time * 4 + dir) * 3;
      ctx.drawImage(podOrb, wx - 14, wy - 14, 28, 28);
    }
    ctx.restore();
  }

  drawFighterVisual(ctx, w * 0.5, hoverY, fighter, false, time, 112, Math.sin(time * 1.7) * 0.05);
  ctx.restore();
}

export class ThunderRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    ensureSpritesLoaded();
    this.stars = Array.from({ length: 76 }, (_, i) => ({
      x: (i * 73) % THUNDER_W,
      baseY: (i * 137) % THUNDER_H,
      size: i % 4 === 0 ? 2.2 : i % 2 === 0 ? 1.5 : 1.0,
      speed: i % 4 === 0 ? 2.15 : i % 2 === 0 ? 1.25 : 0.7,
      alpha: 0.35 + (i % 5) * 0.12
    }));
    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: (i * 119) % THUNDER_W,
      baseY: ((i * 165) % (THUNDER_H + 220)) - 110,
      rx: 105 + (i % 3) * 45,
      ry: 58 + (i % 2) * 24,
      speed: 0.72 + (i % 3) * 0.22,
      alpha: 0.06 + (i % 3) * 0.025
    }));
  }

  resize() {
    const parent = this.canvas?.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const maxW = Math.max(240, rect.width - 4);
    const maxH = Math.max(320, rect.height - 4);

    const aspect = THUNDER_W / THUNDER_H;
    let cssW = maxW;
    let cssH = cssW / aspect;
    if (cssH > maxH) {
      cssH = maxH;
      cssW = cssH * aspect;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(cssW)}px`;
    this.canvas.style.height = `${Math.floor(cssH)}px`;
    this.canvas.width = Math.round(THUNDER_W * this.dpr);
    this.canvas.height = Math.round(THUNDER_H * this.dpr);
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

    this._drawBackdrop(ctx, state);
    this._drawPickups(ctx, state);
    this._drawPlayerBullets(ctx, state);
    this._drawEnemies(ctx, state);
    if (state.boss) this._drawBoss(ctx, state, state.boss);
    this._drawPlayer(ctx, state);
    this._drawEnemyBullets(ctx, state);
    this._drawShockwavesAndParticles(ctx, state);
    if (state.bombAnim) this._drawBombStrike(ctx, state.bombAnim);
    if (state.chromaticFlash) this._drawChromaticFlash(ctx, state.chromaticFlash);
    if (state.phase === 'warning') this._drawWarningBanner(ctx, state);
    this._drawPopups(ctx, state);

    // Overdrive intense edge energy pulse (pre-baked strip)
    if (state.player.overdriveTimer > 0) {
      const edgeStrip = getOverdriveEdgeSprite();
      if (edgeStrip) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.34 + Math.sin(state.time * 18) * 0.16;
        ctx.drawImage(edgeStrip, 0, 0, THUNDER_W, THUNDER_H);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  _drawBackdrop(ctx, state) {
    const bgKey = STAGE_BG_KEYS[(state.stage - 1) % STAGE_BG_KEYS.length];
    const bgImg = getReadySprite(bgKey);

    if (bgImg) {
      const tileH = Math.max(THUNDER_H, Math.round((bgImg.naturalHeight / bgImg.naturalWidth) * THUNDER_W));
      const yBase = (state.bgScroll || 0) % (tileH * 2);

      // Mirror-tile vertical seamless scroll (top meets top, bottom meets bottom -> zero seam!)
      for (let rep = -1; rep <= 1; rep++) {
        const yPos = yBase + rep * tileH;
        const flip = Math.abs(rep) % 2 === 1;
        if (yPos > THUNDER_H || yPos + tileH < 0) continue;
        ctx.save();
        if (flip) {
          ctx.translate(0, yPos + tileH);
          ctx.scale(1, -1);
          ctx.drawImage(bgImg, 0, 0, THUNDER_W, tileH);
        } else {
          ctx.drawImage(bgImg, 0, yPos, THUNDER_W, tileH);
        }
        ctx.restore();
      }
      // Subtle atmospheric contrast scrim so bright neon bullets always pop cleanly
      ctx.fillStyle = 'rgba(4, 9, 22, 0.34)';
      ctx.fillRect(0, 0, THUNDER_W, THUNDER_H);
    } else {
      const fallback = getFallbackBackdropSprite();
      if (fallback) ctx.drawImage(fallback, 0, 0, THUNDER_W, THUNDER_H);
    }

    // Parallax drifting atmospheric haze wisps (pre-baked soft puff, no per-frame gradient)
    const puff = getNebulaPuffSprite();
    if (puff) {
      const cloudScroll = state.cloudScroll || 0;
      ctx.save();
      for (const cl of this.clouds) {
        const span = THUNDER_H + cl.ry * 2;
        const cy = (((cl.baseY + cl.ry + cloudScroll * cl.speed) % span) + span) % span - cl.ry;
        ctx.globalAlpha = cl.alpha;
        ctx.drawImage(puff, cl.x - cl.rx, cy - cl.ry, cl.rx * 2, cl.ry * 2);
      }
      ctx.restore();
    }

    // High-speed cosmic dust / Hyperspace Overdrive warp streaks
    const isFast = state.player.overdriveTimer > 0 || state.phase === 'warp';
    const starScroll = state.starScroll || 0;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.stars.length; i++) {
      const st = this.stars[i];
      const sy = (st.baseY + starScroll * st.speed) % THUNDER_H;
      if (isFast) {
        const streakLen = st.speed * (state.phase === 'warp' ? 42 : 30);
        ctx.fillStyle = i % 3 === 0 ? `rgba(253, 224, 71, ${st.alpha * 1.15})` : `rgba(125, 211, 252, ${st.alpha * 1.25})`;
        ctx.fillRect(st.x, sy - streakLen, st.size * 1.1, streakLen);
      } else {
        ctx.fillStyle = `rgba(224, 242, 254, ${st.alpha})`;
        ctx.fillRect(st.x, sy, st.size, st.size);
      }
    }
    ctx.restore();
  }

  _drawPlayer(ctx, state) {
    const p = state.player;
    const isOD = p.overdriveTimer > 0;
    const blink = p.invulnTimer > 0 && Math.floor(state.time * 24) % 2 === 0;

    // Wingtip aerodynamic motion trails (rendered beneath aircraft)
    if (p.trailPoints && p.trailPoints.length > 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 1; i < p.trailPoints.length; i++) {
        const prev = p.trailPoints[i - 1];
        const curr = p.trailPoints[i];
        const ratio = Math.max(0, curr.life / curr.maxLife);
        ctx.globalAlpha = ratio * (curr.isOD ? 0.65 : 0.42) * (blink ? 0.5 : 1);
        ctx.strokeStyle = curr.isOD ? '#fde047' : state.stats.fighter.glow || '#7dd3fc';
        ctx.lineWidth = 1.2 + ratio * (curr.isOD ? 3.2 : 2.0);
        ctx.beginPath();
        ctx.moveTo(prev.lx, prev.ly);
        ctx.lineTo(curr.lx, curr.ly);
        ctx.moveTo(prev.rx, prev.ry);
        ctx.lineTo(curr.rx, curr.ry);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (blink) ctx.globalAlpha = 0.5;

    // Mechanical Twin Wingman Pods
    const wing = state.stats.wingman;
    for (const dir of [-1, 1]) {
      const wx = p.x + dir * 46;
      const wy = p.y + 10 + Math.sin(state.time * 9 + dir) * 3;
      drawThrusterPlume(ctx, wx, wy + 7, 13, 3.2, isOD ? '#fde047' : wing.color, 'rgba(56,189,248,0.4)');
      ctx.save();
      ctx.translate(wx, wy);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = isOD ? '#fde047' : wing.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(8, 5);
      ctx.lineTo(3, 9);
      ctx.lineTo(-3, 9);
      ctx.lineTo(-8, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawFighterVisual(ctx, p.x, p.y, state.stats.fighter, isOD, state.time, 88, p.bankAngle);

    // Subtle graze perimeter cue & crystal-clear center bullet-hell hitbox core
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.grazeR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    const coreOrb = getGlowOrbSprite(isOD ? '#fde047' : '#38bdf8');
    if (coreOrb) {
      ctx.drawImage(coreOrb, p.x - 11, p.y - 11, 22, 22);
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.hitboxR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Hexagonal translucent energy shield dome (pre-baked sprite)
    if (p.shield) {
      const shieldSprite = getShieldSprite();
      if (shieldSprite) {
        const sr = 44 + Math.sin(state.time * 8) * 1.5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(shieldSprite, p.x - sr, p.y - sr, sr * 2, sr * 2);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
  }

  _drawPlayerBullets(ctx, state) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const b of state.playerBullets) {
      const sprite = getPlayerBulletSprite(b.kind, b.color);
      if (!sprite) continue;

      ctx.save();
      ctx.translate(b.x, b.y);
      const ang = Math.atan2(b.vy, b.vx) + Math.PI * 0.5;
      if (ang !== 0) ctx.rotate(ang);

      if (b.kind === 'crescent' || b.kind === 'guard') {
        const drawSz = b.r * 4.4;
        ctx.drawImage(sprite, -drawSz * 0.5, -drawSz * 0.5, drawSz, drawSz);
      } else if (b.kind === 'beam' || b.kind === 'rail') {
        const bw = b.r * 5.2;
        ctx.drawImage(sprite, -bw * 0.5, -26, bw, 52);
      } else if (b.kind === 'homing') {
        const sz = b.r * 4.4;
        ctx.drawImage(sprite, -sz * 0.5, -sz * 0.5, sz, sz);
        // Quick crackling energy tail
        ctx.strokeStyle = '#e9d5ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo((Math.random() - 0.5) * 14, 10);
        ctx.lineTo((Math.random() - 0.5) * 12, 22);
        ctx.stroke();
      } else if (b.kind === 'missile') {
        const sz = b.r * 4.2;
        ctx.drawImage(sprite, -sz * 0.5, -sz * 0.5, sz, sz);
      } else {
        const bw = b.r * 3.2;
        ctx.drawImage(sprite, -bw * 0.5, -20, bw, 40);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  _drawEnemies(ctx, state) {
    const spriteByKind = {
      scout: { key: 'enemy-scout', sz: 54 },
      interceptor: { key: 'enemy-interceptor', sz: 66 },
      spinner: { key: 'enemy-gunship', sz: 74 },
      gunship: { key: 'enemy-gunship', sz: 86 },
      carrier: { key: 'enemy-carrier', sz: 84 }
    };
    const shadow = getShadowSprite();
    const hitFlashSprite = getHitFlashSprite();

    for (const en of state.enemies) {
      const cfg = spriteByKind[en.kind] || spriteByKind.scout;
      const img = getReadySprite(cfg.key);

      ctx.save();
      ctx.translate(en.x, en.y);

      if (en.kind === 'carrier') {
        // Golden blinking escort ring so player never misses P carrier!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(253, 224, 71, ${0.45 + Math.sin(en.age * 14) * 0.35})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (en.kind === 'spinner') {
        ctx.save();
        ctx.rotate(en.age * 3.2);
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.restore();
      }

      if (img) {
        if (shadow) {
          const ssz = cfg.sz * 0.92;
          ctx.drawImage(shadow, -ssz * 0.5, 8 - ssz * 0.5, ssz, ssz);
        }
        ctx.drawImage(img, -cfg.sz * 0.5, -cfg.sz * 0.5, cfg.sz, cfg.sz);

        if (en.hitFlash > 0 && hitFlashSprite) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.85;
          const fsz = cfg.sz * 0.9;
          ctx.drawImage(hitFlashSprite, -fsz * 0.5, -fsz * 0.5, fsz, fsz);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = en.hitFlash > 0 ? '#ffffff' : '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, en.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (en.hp < en.maxHp) {
        const bw = cfg.sz * 0.65;
        const bx = -bw * 0.5;
        const by = -cfg.sz * 0.48 - 8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        roundRect(ctx, bx, by, bw, 5, 2.5);
        ctx.fill();

        const fillW = Math.max(0, (en.hp / en.maxHp) * bw);
        if (fillW > 0.5) {
          ctx.fillStyle = en.kind === 'carrier' ? '#fde047' : '#4ade80';
          roundRect(ctx, bx, by, fillW, 5, 2.5);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  _drawBoss(ctx, state, boss) {
    // Telegraphed hyper-laser warning & blazing plasma beam
    if (boss.laserTimer > 5.0 && boss.laserTimer <= 7.0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (!boss.laserFiring) {
        const blink = 0.4 + Math.sin(state.time * 32) * 0.35;
        ctx.strokeStyle = `rgba(244, 63, 94, ${blink})`;
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(boss.laserX, boss.y + 30);
        ctx.lineTo(boss.laserX, THUNDER_H);
        ctx.stroke();
      } else {
        const beamStrip = getBeamStripSprite('boss-laser', 'rgba(244, 63, 94, 0.88)', '#ffffff', 'rgba(244, 63, 94, 0.88)');
        if (beamStrip) {
          ctx.drawImage(beamStrip, boss.laserX - 30, boss.y + 24, 60, THUNDER_H - boss.y);
        }
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(boss.x, boss.y);
    const bossImg = getReadySprite(boss.spriteKey || 'boss-pegasus');
    const drawW = 290;
    const drawH = 194;

    if (bossImg) {
      const shadow = getShadowSprite();
      if (shadow) {
        ctx.drawImage(shadow, -drawW * 0.46, 16 - drawH * 0.44, drawW * 0.92, drawH * 0.92);
      }
      ctx.drawImage(bossImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

      // Pulsing additive energy core overlay from atlas
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const coreOrb = getGlowOrbSprite(boss.core);
      if (coreOrb) {
        const cr = 36 + Math.sin(state.time * 12) * 5;
        ctx.globalAlpha = 0.82;
        ctx.drawImage(coreOrb, -cr, 2 - cr, cr * 2, cr * 2);
      }

      if (boss.hitFlash > 0) {
        const flashSprite = getHitFlashSprite();
        if (flashSprite) {
          ctx.globalAlpha = 0.55;
          ctx.drawImage(flashSprite, -110, -110, 220, 220);
        }
      }
      ctx.restore();
    } else {
      ctx.fillStyle = boss.hitFlash > 0 ? '#ffffff' : boss.primary;
      roundRect(ctx, -90, -45, 180, 90, 14);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawEnemyBullets(ctx, state) {
    if (state.enemyBullets.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of state.enemyBullets) {
      const sprite = getEnemyBulletSprite(b.color || '#fb7185');
      if (!sprite) continue;
      const drawR = b.r * 1.75;
      ctx.drawImage(sprite, b.x - drawR, b.y - drawR, drawR * 2, drawR * 2);
    }
    ctx.restore();
  }

  _drawPickups(ctx, state) {
    const powerOrb = getGlowOrbSprite('#f59e0b');
    for (const pk of state.pickups) {
      // Crystal magnet arc trail when gems fly toward the ship
      if (pk.magnetized && pk.trail && pk.trail.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        const trailCol = pk.kind === 'gem_l' ? '#38bdf8' : pk.kind === 'power' ? '#fb923c' : '#fde047';
        ctx.strokeStyle = trailCol;
        for (let i = 1; i < pk.trail.length; i++) {
          const prev = pk.trail[i - 1];
          const curr = pk.trail[i];
          const t = i / pk.trail.length;
          ctx.globalAlpha = t * 0.65;
          ctx.lineWidth = 1.5 + t * 3.0;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        const last = pk.trail[pk.trail.length - 1];
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(pk.x, pk.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(pk.x, pk.y);
      const pulse = 1 + Math.sin(pk.age * 11) * 0.08;
      ctx.scale(pulse, pulse);

      if (pk.kind === 'power') {
        if (powerOrb) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(powerOrb, -24, -24, 48, 48);
          ctx.restore();
        }

        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', 0, 1);
      } else if (pk.kind === 'shield' || pk.kind === 'heal' || pk.kind === 'bomb' || pk.kind === 'chest') {
        const badge = pk.kind === 'shield' ? 'S' : pk.kind === 'heal' ? '+' : pk.kind === 'bomb' ? 'B' : '箱';
        const col = pk.kind === 'shield' ? '#0284c7' : pk.kind === 'heal' ? '#10b981' : pk.kind === 'bomb' ? '#db2777' : '#ca8a04';
        ctx.fillStyle = col;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, 0, 1);
      } else {
        // Faceted glowing energy crystal
        const sz = pk.kind === 'gem_l' ? 10 : pk.kind === 'gem_m' ? 7.5 : 5.5;
        ctx.fillStyle = pk.kind === 'gem_l' ? '#38bdf8' : '#fde047';
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.85, 0);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.85, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -sz * 0.25, sz * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawShockwavesAndParticles(ctx, state) {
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
      const sprite = getGlowOrbSprite(pt.color || '#fde047');
      if (!sprite) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      const drawR = pt.r * 2.1;
      ctx.drawImage(sprite, pt.x - drawR, pt.y - drawR, drawR * 2, drawR * 2);
    }
    ctx.restore();
  }

  _drawBombStrike(ctx, anim) {
    const t = 1 - anim.timer / anim.max;
    const strip = getBeamStripSprite('bomb-strike', 'rgba(56, 189, 248, 0.84)', '#ffffff', 'rgba(192, 132, 252, 0.84)');
    if (!strip) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, 1 - t);
    const beamW = 98 * (1 - t * 0.45);
    for (const bx of [THUNDER_W * 0.25, THUNDER_W * 0.75]) {
      ctx.drawImage(strip, bx - beamW * 0.5, 0, beamW, THUNDER_H);
    }
    ctx.restore();
  }

  _drawChromaticFlash(ctx, cf) {
    const p = 1 - cf.timer / cf.max;
    const alpha = Math.max(0, 1 - p);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Chromatic split expanding rings (cyan + rose)
    const r = 36 + p * 340;
    ctx.globalAlpha = alpha * 0.78;
    ctx.lineWidth = 6 * (1 - p * 0.65);

    ctx.strokeStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(cf.x - 6 * alpha, cf.y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(cf.x + 6 * alpha, cf.y, r * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    const flashSprite = getHitFlashSprite();
    if (flashSprite && p < 0.45) {
      ctx.globalAlpha = (1 - p / 0.45) * 0.45;
      ctx.drawImage(flashSprite, cf.x - 180, cf.y - 180, 360, 360);
    }
    ctx.restore();
  }

  _drawWarningBanner(ctx, state) {
    const flash = 0.55 + Math.sin(state.time * 18) * 0.35;
    ctx.save();
    ctx.fillStyle = `rgba(220, 38, 38, ${flash * 0.42})`;
    roundRect(ctx, 12, 295, THUNDER_W - 24, 132, 16);
    ctx.fill();
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    roundRect(ctx, 12, 295, THUNDER_W - 24, 132, 16);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠️ WARNING ⚠️', THUNDER_W * 0.5, 344);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(state.warningBoss?.name || 'BOSS 接近中!', THUNDER_W * 0.5, 382);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(state.warningBoss?.subtitle || '', THUNDER_W * 0.5, 408);
    ctx.restore();
  }

  _drawPopups(ctx, state) {
    for (const pp of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pp.life * 1.4);
      ctx.font = `900 ${Math.round(16 * pp.scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.lineWidth = 4;
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }
  }
}
