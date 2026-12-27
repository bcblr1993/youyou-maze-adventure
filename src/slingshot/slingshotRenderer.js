import {
  WORLD_W,
  WORLD_H,
  GROUND_Y,
  SLING_X,
  SLING_Y,
  MAX_PULL,
  SLINGSHOT_BIRDS
} from './slingshotConfig.js';

const THEMES = {
  meadow: {
    skyTop: '#38bdf8',
    skyMid: '#bae6fd',
    skyBot: '#fef9c3',
    sun: '#fef08a',
    sunGlow: 'rgba(254, 240, 138, 0.35)',
    farHill: '#7dd3fc',
    midHill: '#4ade80',
    nearHill: '#22c55e',
    groundTop: '#16a34a',
    groundBody: '#854d0e',
    groundDark: '#713f12',
    mote: null
  },
  beach: {
    skyTop: '#0284c7',
    skyMid: '#7dd3fc',
    skyBot: '#fde68a',
    sun: '#fef08a',
    sunGlow: 'rgba(253, 224, 71, 0.42)',
    farHill: '#0ea5e9',
    midHill: '#38bdf8',
    nearHill: '#facc15',
    groundTop: '#fde047',
    groundBody: '#d97706',
    groundDark: '#b45309',
    mote: null
  },
  sakura: {
    skyTop: '#f472b6',
    skyMid: '#fbcfe8',
    skyBot: '#fff1f2',
    sun: '#fffbeb',
    sunGlow: 'rgba(255, 251, 235, 0.5)',
    farHill: '#f9a8d4',
    midHill: '#86efac',
    nearHill: '#4ade80',
    groundTop: '#22c55e',
    groundBody: '#92400e',
    groundDark: '#78350f',
    mote: 'petal'
  },
  snow: {
    skyTop: '#1d4ed8',
    skyMid: '#93c5fd',
    skyBot: '#f0f9ff',
    sun: '#ffffff',
    sunGlow: 'rgba(255, 255, 255, 0.4)',
    farHill: '#bfdbfe',
    midHill: '#e0f2fe',
    nearHill: '#f8fafc',
    groundTop: '#ffffff',
    groundBody: '#64748b',
    groundDark: '#475569',
    mote: 'snow'
  },
  sunset: {
    skyTop: '#be123c',
    skyMid: '#f97316',
    skyBot: '#fde047',
    sun: '#fef9c3',
    sunGlow: 'rgba(254, 249, 195, 0.5)',
    farHill: '#9f1239',
    midHill: '#c2410c',
    nearHill: '#4d7c0f',
    groundTop: '#65a30d',
    groundBody: '#78350f',
    groundDark: '#451a03',
    mote: 'sparkle'
  }
};

export class SlingshotRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.dpr = 1;
    this.viewW = WORLD_W;
    this.viewH = WORLD_H;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    this._bgCache = null;
    this._bgKey = '';
  }

  _roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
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

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || WORLD_W));
    const h = Math.max(220, Math.round(rect.height || WORLD_H));
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.dpr = dpr;
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    this.scale = Math.min(w / WORLD_W, h / WORLD_H);
    this.offsetX = (w - WORLD_W * this.scale) * 0.5;
    // Slightly anchor world toward bottom so tall portrait screens show generous sky above
    this.offsetY = (h - WORLD_H * this.scale) * 0.68;
  }

  clientToWorld(clientX, clientY) {
    if (!this.canvas) return { x: 0, y: 0 };
    const rect = this.canvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    return {
      x: (lx - this.offsetX) / (this.scale || 1),
      y: (ly - this.offsetY) / (this.scale || 1)
    };
  }

  _ensureBackdrop(chapterId) {
    const key = chapterId || 'meadow';
    if (this._bgCache && this._bgKey === key) return this._bgCache;
    if (typeof document === 'undefined') return null;

    const c = document.createElement('canvas');
    c.width = WORLD_W;
    c.height = WORLD_H;
    const g = c.getContext('2d');
    const t = THEMES[key] || THEMES.meadow;

    // Sky gradient
    const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, t.skyTop);
    sky.addColorStop(0.62, t.skyMid);
    sky.addColorStop(1, t.skyBot);
    g.fillStyle = sky;
    g.fillRect(0, 0, WORLD_W, GROUND_Y);

    // Sun & soft atmospheric glow (kept cleanly inside backdrop bounds so zero clip seam)
    const sunX = key === 'sunset' ? 920 : 960;
    const sunY = key === 'sunset' ? 320 : 165;
    const glowR = 148;
    const glow = g.createRadialGradient(sunX, sunY, 18, sunX, sunY, glowR);
    glow.addColorStop(0, t.sunGlow);
    glow.addColorStop(0.65, t.sunGlow.replace(/[\d.]+\)$/, '0.12)'));
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(sunX, sunY, glowR, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = t.sun;
    g.beginPath();
    g.arc(sunX, sunY, key === 'sunset' ? 56 : 42, 0, Math.PI * 2);
    g.fill();

    // Distant hills
    g.fillStyle = t.farHill;
    g.beginPath();
    g.moveTo(0, GROUND_Y);
    g.quadraticCurveTo(180, 315, 390, 395);
    g.quadraticCurveTo(640, 290, 880, 385);
    g.quadraticCurveTo(1060, 305, WORLD_W, 380);
    g.lineTo(WORLD_W, GROUND_Y);
    g.closePath();
    g.fill();

    // Mid hills
    g.fillStyle = t.midHill;
    g.beginPath();
    g.moveTo(0, GROUND_Y);
    g.quadraticCurveTo(220, 385, 480, 440);
    g.quadraticCurveTo(790, 360, WORLD_W, 430);
    g.lineTo(WORLD_W, GROUND_Y);
    g.closePath();
    g.fill();

    // Theme-specific distant landmarks
    if (key === 'beach') {
      // Shimmering ocean band
      g.fillStyle = '#0284c7';
      g.fillRect(0, 430, WORLD_W, 46);
      g.fillStyle = 'rgba(255,255,255,0.4)';
      for (let i = 0; i < 12; i += 1) {
        g.fillRect(40 + i * 95, 444 + (i % 2) * 12, 46, 4);
      }
    } else if (key === 'sakura') {
      // Distant sakura puffs
      const trees = [110, 460, 1080];
      for (const tx of trees) {
        g.fillStyle = '#78350f';
        g.fillRect(tx - 6, 435, 12, 95);
        g.fillStyle = '#f9a8d4';
        g.beginPath();
        g.arc(tx, 425, 38, 0, Math.PI * 2);
        g.arc(tx - 24, 438, 26, 0, Math.PI * 2);
        g.arc(tx + 24, 438, 26, 0, Math.PI * 2);
        g.fill();
      }
    } else if (key === 'snow') {
      // Snowy pine silhouettes
      for (const tx of [95, 400, 1095]) {
        g.fillStyle = '#475569';
        g.beginPath();
        g.moveTo(tx, 375);
        g.lineTo(tx - 28, 465);
        g.lineTo(tx + 28, 465);
        g.closePath();
        g.fill();
        g.fillStyle = '#f8fafc';
        g.beginPath();
        g.moveTo(tx, 375);
        g.lineTo(tx - 14, 418);
        g.lineTo(tx + 14, 418);
        g.closePath();
        g.fill();
      }
    } else if (key === 'sunset') {
      // Distant fairy-tale castle silhouette
      g.fillStyle = '#881337';
      g.fillRect(510, 360, 72, 110);
      g.fillRect(496, 330, 26, 140);
      g.fillRect(570, 330, 26, 140);
      g.beginPath();
      g.moveTo(509, 295); g.lineTo(492, 330); g.lineTo(526, 330); g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(583, 295); g.lineTo(566, 330); g.lineTo(600, 330); g.closePath(); g.fill();
    }

    // Near lush rolling hill
    g.fillStyle = t.nearHill;
    g.beginPath();
    g.moveTo(0, GROUND_Y);
    g.quadraticCurveTo(300, 468, 620, 495);
    g.quadraticCurveTo(960, 462, WORLD_W, 490);
    g.lineTo(WORLD_W, GROUND_Y);
    g.closePath();
    g.fill();

    // Ground dirt layer
    const dirt = g.createLinearGradient(0, GROUND_Y, 0, WORLD_H);
    dirt.addColorStop(0, t.groundBody);
    dirt.addColorStop(1, t.groundDark);
    g.fillStyle = dirt;
    g.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);

    // Subtle pebbles in earth
    g.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 24; i += 1) {
      g.beginPath();
      g.ellipse((i * 53 + 22) % WORLD_W, GROUND_Y + 28 + (i % 3) * 14, 14, 6, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Thick grassy / sandy / snowy turf lip
    g.fillStyle = t.groundTop;
    g.fillRect(0, GROUND_Y - 3, WORLD_W, 18);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fillRect(0, GROUND_Y - 3, WORLD_W, 4);

    this._bgCache = c;
    this._bgKey = key;
    return c;
  }

  render(state) {
    const ctx = this.ctx;
    if (!ctx || !state) return;

    const ch = state.level?.chapter || 'meadow';
    const theme = THEMES[ch] || THEMES.meadow;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Seamless edge-to-edge sky (top) and earth (bottom) fill so zero letterbox bars appear
    const groundScreenY = this.offsetY + GROUND_Y * this.scale;
    ctx.fillStyle = theme.skyTop;
    ctx.fillRect(0, 0, this.viewW, Math.max(0, groundScreenY + 4));

    ctx.fillStyle = theme.groundDark;
    ctx.fillRect(0, Math.max(0, groundScreenY), this.viewW, Math.max(0, this.viewH - groundScreenY));

    // Camera micro-shake on heavy impacts/explosions
    let sx = 0;
    let sy = 0;
    if (state.shakeTime > 0) {
      sx = (Math.random() - 0.5) * 2 * state.shakeMag;
      sy = (Math.random() - 0.5) * 2 * state.shakeMag;
    }

    ctx.translate(this.offsetX + sx, this.offsetY + sy);
    ctx.scale(this.scale, this.scale);

    // Cached scenic backdrop
    const bg = this._ensureBackdrop(ch);
    if (bg) ctx.drawImage(bg, 0, 0);

    // Animated fluffy clouds
    this._drawClouds(ctx, state.time, ch === 'sunset' ? 'rgba(254, 215, 170, 0.78)' : 'rgba(255, 255, 255, 0.85)');

    // Atmospheric motes (sakura petals / snow / sparkles)
    if (theme.mote) this._drawMotes(ctx, state.time, theme.mote);

    // Previous shot trail (faint white dotted memory arc)
    if (state.lastTrail.length > 0) {
      for (let i = 0; i < state.lastTrail.length; i += 1) {
        const pt = state.lastTrail[i];
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hint trajectory arc (high-contrast glowing golden dots)
    if (state.hintVisible && state.hintPoints.length > 0) {
      const pulse = 0.78 + Math.sin(state.time * 6) * 0.2;
      for (let i = 0; i < state.hintPoints.length; i += 1) {
        const pt = state.hintPoints[i];
        const r = Math.max(3.6, 6.8 - i * 0.12);
        ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
        ctx.strokeStyle = `rgba(120, 53, 15, ${pulse * 0.65})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Active bird flight trail
    for (let i = 0; i < state.activeTrail.length; i += 1) {
      const pt = state.activeTrail[i];
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.2 + (i % 2) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aim trajectory dots
    if (state.phase === 'aiming' && state.previewPoints.length > 0) {
      // Subtle max-pull ring
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(SLING_X, SLING_Y, MAX_PULL, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < state.previewPoints.length; i += 1) {
        const pt = state.previewPoints[i];
        const alpha = Math.max(0.18, 0.96 - i * 0.04);
        const r = Math.max(3, 7.2 - i * 0.2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.strokeStyle = `rgba(15, 23, 42, ${alpha * 0.35})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Blocks
    for (const block of state.blocks) {
      if (!block.destroyed) this._drawBlock(ctx, block);
    }

    // Piggies
    for (const pig of state.pigs) {
      if (!pig.popped) this._drawPig(ctx, pig, state.time);
    }

    // Waiting queue birds behind slingshot
    for (let i = 0; i < state.queue.length; i += 1) {
      if (i === 0 && (state.phase === 'ready' || state.phase === 'aiming')) continue;
      const type = state.queue[i];
      const cfg = SLINGSHOT_BIRDS[type] || SLINGSHOT_BIRDS.red;
      const hop = Math.max(0, Math.sin(state.time * 4.2 + i * 1.4)) * 7;
      const bx = SLING_X - 64 - (i - 1) * 44;
      const by = GROUND_Y - cfg.radius - hop;
      this._drawBird(ctx, bx, by, type, cfg.radius, 0, state.time + i);
    }

    // Draw slingshot forks + bands so seated bird's face stays unobstructed
    const isAiming = state.phase === 'aiming';
    const pouchX = isAiming
      ? SLING_X + state.pullDx
      : SLING_X + state.slingBounce * 24;
    const pouchY = isAiming
      ? SLING_Y + state.pullDy
      : SLING_Y - Math.abs(state.slingBounce) * 4;

    this._drawSlingFork(ctx, 'back');
    this._drawElastic(ctx, SLING_X + 18, SLING_Y - 12, pouchX, pouchY, true);
    if (!isAiming) {
      this._drawPouch(ctx, pouchX, pouchY);
      this._drawElastic(ctx, SLING_X - 20, SLING_Y - 8, pouchX, pouchY, false);
      this._drawSlingFork(ctx, 'front');
    }

    // Seated bird in pouch (always crisp & unobstructed when ready)
    if ((state.phase === 'ready' || isAiming) && state.queue.length > 0) {
      const nextType = state.queue[0];
      const cfg = SLINGSHOT_BIRDS[nextType] || SLINGSHOT_BIRDS.red;
      const ang = isAiming ? Math.atan2(-state.pullDy, -state.pullDx) : 0;
      this._drawBird(ctx, pouchX, pouchY - 2, nextType, cfg.radius, ang * 0.25, state.time);
    }

    // Active flying birds
    for (const bird of state.activeBirds) {
      if (bird.removed) continue;
      const ang = Math.atan2(bird.body.velocity.y, bird.body.velocity.x);
      this._drawBird(ctx, bird.body.position.x, bird.body.position.y, bird.type, bird.radius, ang * 0.35, state.time);
    }

    if (isAiming) {
      this._drawPouch(ctx, pouchX, pouchY);
      this._drawElastic(ctx, SLING_X - 20, SLING_Y - 8, pouchX, pouchY, false);
      this._drawSlingFork(ctx, 'front');
    }

    // Shockwaves
    for (const sw of state.shockwaves) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = 6 * a + 2;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Particles
    for (const p of state.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      }
      ctx.restore();
    }

    // Floating score texts
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of state.floatingTexts) {
      const a = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px "PingFang SC", system-ui, sans-serif`;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawClouds(ctx, t, color) {
    ctx.fillStyle = color;
    const clouds = [
      { bx: 180, y: 92, s: 1.0, spd: 12 },
      { bx: 540, y: 126, s: 0.85, spd: 9 },
      { bx: 880, y: 78, s: 1.1, spd: 14 },
      { bx: 1120, y: 150, s: 0.7, spd: 8 }
    ];
    for (const c of clouds) {
      const x = ((c.bx + t * c.spd) % (WORLD_W + 220)) - 110;
      ctx.save();
      ctx.translate(x, c.y);
      ctx.scale(c.s, c.s);
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(28, -10, 30, 0, Math.PI * 2);
      ctx.arc(58, 0, 24, 0, Math.PI * 2);
      ctx.arc(28, 10, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawMotes(ctx, t, kind) {
    for (let i = 0; i < 16; i += 1) {
      const x = ((i * 97 + t * (kind === 'snow' ? 18 : 28)) % WORLD_W);
      const y = ((i * 71 + t * (kind === 'sparkle' ? -14 : 26 + (i % 3) * 8)) % (GROUND_Y - 10) + GROUND_Y) % (GROUND_Y - 10);
      if (kind === 'petal') {
        ctx.fillStyle = 'rgba(251, 207, 232, 0.85)';
        ctx.beginPath();
        ctx.ellipse(x, y, 5, 3, t * 2 + i, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath();
        ctx.arc(x, y, 2.5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const alpha = 0.4 + 0.5 * Math.sin(t * 4 + i);
        ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawSlingFork(ctx, layer) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (layer === 'back') {
      // Base stump shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(SLING_X, GROUND_Y + 2, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk + back prong
      ctx.strokeStyle = '#5c3317';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(SLING_X, GROUND_Y + 2);
      ctx.lineTo(SLING_X, SLING_Y + 26);
      ctx.quadraticCurveTo(SLING_X + 18, SLING_Y + 12, SLING_X + 17, SLING_Y - 14);
      ctx.stroke();

      ctx.strokeStyle = '#8b5125';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(SLING_X, GROUND_Y + 2);
      ctx.lineTo(SLING_X, SLING_Y + 26);
      ctx.quadraticCurveTo(SLING_X + 18, SLING_Y + 12, SLING_X + 17, SLING_Y - 14);
      ctx.stroke();
    } else {
      // Front prong
      ctx.strokeStyle = '#5c3317';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(SLING_X - 2, SLING_Y + 28);
      ctx.quadraticCurveTo(SLING_X - 22, SLING_Y + 14, SLING_X - 18, SLING_Y - 10);
      ctx.stroke();

      ctx.strokeStyle = '#9c5a2b';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(SLING_X - 2, SLING_Y + 28);
      ctx.quadraticCurveTo(SLING_X - 22, SLING_Y + 14, SLING_X - 18, SLING_Y - 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawElastic(ctx, ax, ay, bx, by, isBack) {
    ctx.save();
    ctx.strokeStyle = isBack ? '#3b1d0c' : '#582f15';
    ctx.lineWidth = isBack ? 8 : 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.restore();
  }

  _drawPouch(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = '#451a03';
    this._roundRectPath(ctx, x - 9, y - 6, 18, 12, 5);
    ctx.fill();
    ctx.restore();
  }

  _drawBlock(ctx, b) {
    const dmgRatio = 1 - b.hp / b.maxHp;
    ctx.save();
    ctx.translate(b.body.position.x, b.body.position.y);
    ctx.rotate(b.body.angle);

    const x = -b.w * 0.5;
    const y = -b.h * 0.5;

    if (b.mat === 'tnt') {
      ctx.fillStyle = '#dc2626';
      this._roundRectPath(ctx, x, y, b.w, b.h, 5);
      ctx.fill();
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Cream stripe
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(x + 2, -9, b.w - 4, 18);
      ctx.fillStyle = '#991b1b';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TNT', 0, 0);
    } else if (b.mat === 'ice') {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
      this._roundRectPath(ctx, x, y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(x + 4, y + 4, Math.max(4, b.w * 0.35), Math.max(4, b.h * 0.16));
    } else if (b.mat === 'stone') {
      ctx.fillStyle = '#64748b';
      this._roundRectPath(ctx, x, y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x + 3, y + 3, b.w - 6, Math.max(4, b.h * 0.18));
    } else {
      ctx.fillStyle = '#d97706';
      this._roundRectPath(ctx, x, y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 5, 0);
      ctx.lineTo(x + b.w - 5, 0);
      ctx.stroke();
    }

    // Cracks when damaged
    if (dmgRatio > 0.35) {
      ctx.strokeStyle = b.mat === 'ice' ? '#0c4a6e' : '#1e293b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-b.w * 0.18, -b.h * 0.28);
      ctx.lineTo(2, 0);
      ctx.lineTo(b.w * 0.16, b.h * 0.22);
      if (dmgRatio > 0.65) {
        ctx.moveTo(2, 0);
        ctx.lineTo(-b.w * 0.22, b.h * 0.25);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawBird(ctx, x, y, type, r, rot = 0, t = 0) {
    const cfg = SLINGSHOT_BIRDS[type] || SLINGSHOT_BIRDS.red;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Cute tail feathers
    ctx.fillStyle = cfg.dark;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.lineTo(-r * 1.4, -r * 0.35);
    ctx.lineTo(-r * 1.25, 0);
    ctx.lineTo(-r * 1.4, r * 0.35);
    ctx.closePath();
    ctx.fill();

    // Crest / fuse
    if (type === 'bomb') {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.quadraticCurveTo(4, -r * 1.35, 10, -r * 1.25);
      ctx.stroke();
      ctx.fillStyle = Math.sin(t * 20) > 0 ? '#fde047' : '#fb923c';
      ctx.beginPath();
      ctx.arc(10, -r * 1.25, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = cfg.color;
      ctx.beginPath();
      ctx.ellipse(-2, -r * 0.98, 5, 9, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Body
    ctx.fillStyle = cfg.color;
    ctx.strokeStyle = cfg.dark;
    ctx.lineWidth = 2.5;
    if (type === 'yellow') {
      // Cute rounded triangle silhouette for Yellow dash bird
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.15);
      ctx.quadraticCurveTo(r * 1.2, r * 0.4, r * 0.95, r * 0.92);
      ctx.lineTo(-r * 0.95, r * 0.92);
      ctx.quadraticCurveTo(-r * 1.2, r * 0.4, 0, -r * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Belly highlight
    ctx.fillStyle = cfg.belly;
    ctx.beginPath();
    ctx.ellipse(2, r * 0.42, r * 0.62, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    const eyeY = -r * 0.16;
    [-r * 0.05, r * 0.34].forEach((ex) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, eyeY, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + 1.5, eyeY, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cute determined eyebrows
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.26, eyeY - r * 0.26);
    ctx.lineTo(r * 0.14, eyeY - r * 0.12);
    ctx.moveTo(r * 0.56, eyeY - r * 0.26);
    ctx.lineTo(r * 0.16, eyeY - r * 0.12);
    ctx.stroke();

    // Beak
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(r * 0.58, 0);
    ctx.lineTo(r * 1.18, r * 0.12);
    ctx.lineTo(r * 0.58, r * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();
  }

  _drawPig(ctx, pig, t = 0) {
    const r = pig.r;
    const isHurt = pig.hp < pig.maxHp * 0.65 || pig.hurtTimer > 0;
    const blink = Math.sin(t * 2.2 + pig.blinkSeed) > 0.96;

    ctx.save();
    ctx.translate(pig.body.position.x, pig.body.position.y);
    ctx.rotate(pig.body.angle);

    // Ears
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    [-r * 0.62, r * 0.62].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -r * 0.72, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Round body
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.35)';
    ctx.beginPath();
    ctx.arc(-r * 0.52, r * 0.18, r * 0.18, 0, Math.PI * 2);
    ctx.arc(r * 0.52, r * 0.18, r * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Snout
    ctx.fillStyle = '#86efac';
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.14, r * 0.42, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.ellipse(-r * 0.14, r * 0.14, r * 0.08, r * 0.12, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.14, r * 0.14, r * 0.08, r * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    const eyeY = -r * 0.25;
    [-r * 0.36, r * 0.36].forEach((ex) => {
      if (blink) {
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(ex - 4, eyeY);
        ctx.lineTo(ex + 4, eyeY);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, eyeY, isHurt ? r * 0.24 : r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ex, eyeY, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Helmet or King Crown
    if (pig.kind === 'helmet') {
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -r * 0.48, r * 0.78, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pig.kind === 'king') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.56, -r * 0.72);
      ctx.lineTo(-r * 0.48, -r * 1.32);
      ctx.lineTo(-r * 0.16, -r * 0.96);
      ctx.lineTo(0, -r * 1.42);
      ctx.lineTo(r * 0.16, -r * 0.96);
      ctx.lineTo(r * 0.48, -r * 1.32);
      ctx.lineTo(r * 0.56, -r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}
