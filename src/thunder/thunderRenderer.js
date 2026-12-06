import { THUNDER_W, THUNDER_H, FIGHTERS, WINGMEN } from './thunderConfig.js';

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

const STAGE_BG_KEYS = ['bg-orbit', 'bg-nebula', 'bg-volcano'];

function drawThrusterPlume(ctx, x, y, len, width, coreCol, outerCol) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createRadialGradient(x, y + len * 0.25, 1, x, y + len * 0.35, len);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, coreCol);
  grad.addColorStop(0.7, outerCol);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - width, y);
  ctx.quadraticCurveTo(x, y + len * 1.25, x + width, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawOverdriveLightWings(ctx, x, y, time, color) {
  ctx.save();
  ctx.translate(x, y + 4);
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 0.85 + Math.sin(time * 24) * 0.15;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    for (let feather = 0; feather < 3; feather++) {
      const span = (92 - feather * 18) * pulse;
      const drop = 14 + feather * 14;
      const g = ctx.createLinearGradient(10, -8, span, drop);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      g.addColorStop(0.35, color);
      g.addColorStop(0.75, 'rgba(244, 63, 94, 0.42)');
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
}

function drawFighterVisual(ctx, x, y, fighter, isOD, time, size = 86, bank = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank);

  if (isOD) {
    drawOverdriveLightWings(ctx, 0, 0, time, '#fde047');
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, size * 0.85);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
    aura.addColorStop(0.55, 'rgba(244, 63, 94, 0.18)');
    aura.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.85, 0, Math.PI * 2);
    ctx.fill();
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
    // Soft shadow behind aircraft for airborne elevation feel
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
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
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#172554');
  bg.addColorStop(0.6, '#0b132b');
  bg.addColorStop(1, '#040711');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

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

  // Orbiting wingman pods
  for (const dir of [-1, 1]) {
    const wx = w * 0.5 + dir * 68;
    const wy = hoverY + 12 + Math.cos(time * 4 + dir) * 3;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(wx, wy, 1, wx, wy, 14);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, wingman.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(wx, wy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawFighterVisual(ctx, w * 0.5, hoverY, fighter, false, time, 112, Math.sin(time * 1.7) * 0.05);
}

export class ThunderRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.bgScroll = 0;
    ensureSpritesLoaded();
    this.stars = Array.from({ length: 68 }, (_, i) => ({
      x: (i * 73) % THUNDER_W,
      y: (i * 137) % THUNDER_H,
      size: i % 4 === 0 ? 2.2 : i % 2 === 0 ? 1.5 : 1.0,
      speed: i % 4 === 0 ? 2.1 : i % 2 === 0 ? 1.25 : 0.7,
      alpha: 0.35 + (i % 5) * 0.12
    }));
    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: ((i * 119) % THUNDER_W),
      y: ((i * 165) % (THUNDER_H + 220)) - 110,
      rx: 95 + (i % 3) * 45,
      ry: 48 + (i % 2) * 24,
      speed: 0.72 + (i % 3) * 0.22,
      alpha: 0.05 + (i % 3) * 0.025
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

  render(state, dt = 0.016) {
    if (!state || !this.ctx) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (state.shakeTimer > 0) {
      const mag = state.shakeMag * (state.shakeTimer / 0.5);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this._drawBackdrop(ctx, state, dt);
    this._drawPickups(ctx, state);
    this._drawPlayerBullets(ctx, state);
    this._drawEnemies(ctx, state);
    if (state.boss) this._drawBoss(ctx, state, state.boss);
    this._drawPlayer(ctx, state);
    this._drawEnemyBullets(ctx, state);
    this._drawShockwavesAndParticles(ctx, state);
    if (state.bombAnim) this._drawBombStrike(ctx, state.bombAnim);
    if (state.phase === 'warning') this._drawWarningBanner(ctx, state);
    this._drawPopups(ctx, state);

    // Overdrive intense edge energy pulse
    if (state.player.overdriveTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.28 + Math.sin(state.time * 18) * 0.14;
      const edgeGrad = ctx.createLinearGradient(0, 0, THUNDER_W, 0);
      edgeGrad.addColorStop(0, `rgba(253, 224, 71, ${pulse})`);
      edgeGrad.addColorStop(0.12, 'rgba(253, 224, 71, 0)');
      edgeGrad.addColorStop(0.88, 'rgba(244, 63, 94, 0)');
      edgeGrad.addColorStop(1, `rgba(244, 63, 94, ${pulse})`);
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, THUNDER_W, THUNDER_H);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawBackdrop(ctx, state, dt) {
    const bgKey = STAGE_BG_KEYS[(state.stage - 1) % STAGE_BG_KEYS.length];
    const bgImg = getReadySprite(bgKey);
    const scrollDelta = state.scrollSpeed * 0.44 * dt;

    if (bgImg) {
      const tileH = Math.max(THUNDER_H, Math.round((bgImg.naturalHeight / bgImg.naturalWidth) * THUNDER_W));
      this.bgScroll = (this.bgScroll + scrollDelta) % (tileH * 2);
      const yBase = this.bgScroll;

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
      const grad = ctx.createLinearGradient(0, 0, 0, THUNDER_H);
      grad.addColorStop(0, '#040714');
      grad.addColorStop(1, '#131d3b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, THUNDER_W, THUNDER_H);
    }

    // Parallax drifting atmospheric haze wisps
    for (const cl of this.clouds) {
      cl.y += state.scrollSpeed * cl.speed * dt;
      if (cl.y - cl.ry > THUNDER_H) cl.y = -cl.ry;
      const g = ctx.createRadialGradient(cl.x, cl.y, 4, cl.x, cl.y, cl.rx);
      g.addColorStop(0, `rgba(148, 163, 184, ${cl.alpha})`);
      g.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cl.x, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // High-speed cosmic dust / Overdrive warp streaks
    const isFast = state.player.overdriveTimer > 0 || state.phase === 'warp';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const st of this.stars) {
      st.y = (st.y + state.scrollSpeed * st.speed * dt) % THUNDER_H;
      ctx.fillStyle = isFast ? `rgba(125, 211, 252, ${st.alpha * 1.2})` : `rgba(224, 242, 254, ${st.alpha})`;
      if (isFast) {
        ctx.fillRect(st.x, st.y - st.speed * 22, st.size, st.speed * 28);
      } else {
        ctx.fillRect(st.x, st.y, st.size, st.size);
      }
    }
    ctx.restore();
  }

  _drawPlayer(ctx, state) {
    const p = state.player;
    const isOD = p.overdriveTimer > 0;
    const blink = p.invulnTimer > 0 && Math.floor(state.time * 24) % 2 === 0;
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
    const coreGlow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 10);
    coreGlow.addColorStop(0, '#ffffff');
    coreGlow.addColorStop(0.45, isOD ? '#fde047' : '#38bdf8');
    coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.hitboxR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Hexagonal translucent energy shield dome
    if (p.shield) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sr = 42 + Math.sin(state.time * 8) * 1.5;
      const sg = ctx.createRadialGradient(p.x, p.y, sr * 0.45, p.x, p.y, sr);
      sg.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
      sg.addColorStop(0.85, 'rgba(56, 189, 248, 0.34)');
      sg.addColorStop(1, 'rgba(125, 211, 252, 0.85)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }

  _drawPlayerBullets(ctx, state) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const b of state.playerBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const ang = Math.atan2(b.vy, b.vx) + Math.PI * 0.5;
      ctx.rotate(ang);

      if (b.kind === 'crescent' || b.kind === 'guard') {
        // Razor-sharp curved plasma crescent blade with feathered gradient wake (zero hard box!)
        const rad = b.r * 1.65;
        const grad = ctx.createRadialGradient(0, 3, rad * 0.35, 0, -3, rad * 1.35);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(0.42, b.color);
        grad.addColorStop(0.78, b.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 4, rad * 1.25, Math.PI * 1.14, Math.PI * 1.86);
        ctx.quadraticCurveTo(0, -rad * 0.48, -rad * 1.12, -rad * 0.12);
        ctx.closePath();
        ctx.fill();

        // Sleek tapered afterglow fins behind wingtips
        const finGrad = ctx.createLinearGradient(0, -2, 0, 18);
        finGrad.addColorStop(0, b.color);
        finGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = finGrad;
        ctx.globalAlpha *= 0.55;
        ctx.beginPath();
        ctx.ellipse(0, 4, rad * 0.72, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.kind === 'beam' || b.kind === 'rail') {
        const bw = b.r * 2.1;
        const grad = ctx.createLinearGradient(-bw, 0, bw, 0);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.3, b.color);
        grad.addColorStop(0.5, '#ffffff');
        grad.addColorStop(0.7, b.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(-bw, -24, bw * 2, 48);
      } else if (b.kind === 'homing') {
        // Crackling lightning orb + jagged mini arc!
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, b.r * 1.9);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, b.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e9d5ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo((Math.random() - 0.5) * 14, 10);
        ctx.lineTo((Math.random() - 0.5) * 12, 22);
        ctx.stroke();
      } else if (b.kind === 'missile') {
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, b.r * 1.6);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, '#fb923c');
        g.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -2, b.r * 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-2.5, -10, 5, 20);
      } else {
        // Flame / Vulcan lance
        const g = ctx.createLinearGradient(0, -16, 0, 16);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, b.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(-b.r * 0.7, -16, b.r * 1.4, 32);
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
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(img, -cfg.sz * 0.5, -cfg.sz * 0.5, cfg.sz, cfg.sz);
        ctx.restore();

        if (en.hitFlash > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const hg = ctx.createRadialGradient(0, 0, 2, 0, 0, cfg.sz * 0.45);
          hg.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
          hg.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(0, 0, cfg.sz * 0.45, 0, Math.PI * 2);
          ctx.fill();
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
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(-bw * 0.5, -cfg.sz * 0.48 - 7, bw, 4);
        ctx.fillStyle = en.kind === 'carrier' ? '#fde047' : '#4ade80';
        ctx.fillRect(-bw * 0.5, -cfg.sz * 0.48 - 7, bw * Math.max(0, en.hp / en.maxHp), 4);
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
        const lg = ctx.createLinearGradient(boss.laserX - 28, 0, boss.laserX + 28, 0);
        lg.addColorStop(0, 'rgba(244, 63, 94, 0)');
        lg.addColorStop(0.28, 'rgba(244, 63, 94, 0.88)');
        lg.addColorStop(0.5, '#ffffff');
        lg.addColorStop(0.72, 'rgba(244, 63, 94, 0.88)');
        lg.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(boss.laserX - 28, boss.y + 24, 56, THUNDER_H - boss.y);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(boss.x, boss.y);
    const bossImg = getReadySprite(boss.spriteKey || 'boss-pegasus');
    const drawW = 290;
    const drawH = 194;

    if (bossImg) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 16;
      ctx.drawImage(bossImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      ctx.restore();

      // Pulsing additive energy core overlay
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(0, 2, 2, 0, 2, 34 + Math.sin(state.time * 12) * 5);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
      cg.addColorStop(0.45, boss.core);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 2, 38, 0, Math.PI * 2);
      ctx.fill();

      if (boss.hitFlash > 0) {
        const fg = ctx.createRadialGradient(0, 0, 8, 0, 0, 110);
        fg.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, 110, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      ctx.fillStyle = boss.hitFlash > 0 ? '#ffffff' : boss.primary;
      ctx.fillRect(-90, -45, 180, 90);
    }

    ctx.restore();
  }

  _drawEnemyBullets(ctx, state) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of state.enemyBullets) {
      const grad = ctx.createRadialGradient(b.x, b.y, 0.5, b.x, b.y, b.r * 1.7);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.42, '#ffffff');
      grad.addColorStop(0.68, b.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawPickups(ctx, state) {
    for (const pk of state.pickups) {
      ctx.save();
      ctx.translate(pk.x, pk.y);
      const pulse = 1 + Math.sin(pk.age * 11) * 0.08;
      ctx.scale(pulse, pulse);

      if (pk.kind === 'power') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 24);
        aura.addColorStop(0, '#ffffff');
        aura.addColorStop(0.45, '#f59e0b');
        aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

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
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      const pg = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, pt.r * 2);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.5, pt.color);
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBombStrike(ctx, anim) {
    const t = 1 - anim.timer / anim.max;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, 1 - t);
    const beamW = 94 * (1 - t * 0.45);
    for (const bx of [THUNDER_W * 0.25, THUNDER_W * 0.75]) {
      const grad = ctx.createLinearGradient(bx - beamW * 0.5, 0, bx + beamW * 0.5, 0);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.25, 'rgba(56, 189, 248, 0.8)');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(0.75, 'rgba(192, 132, 252, 0.8)');
      grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(bx - beamW * 0.5, 0, beamW, THUNDER_H);
    }
    ctx.restore();
  }

  _drawWarningBanner(ctx, state) {
    const flash = 0.55 + Math.sin(state.time * 18) * 0.35;
    ctx.save();
    ctx.fillStyle = `rgba(220, 38, 38, ${flash * 0.42})`;
    ctx.fillRect(0, 295, THUNDER_W, 132);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 295);
    ctx.lineTo(THUNDER_W, 295);
    ctx.moveTo(0, 427);
    ctx.lineTo(THUNDER_W, 427);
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
