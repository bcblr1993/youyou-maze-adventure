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
    sky: ['#3b9ad9', '#6ac3f0', '#b7e7fc', '#eef8c9'],
    sun: '#fff6a1', sunGlow: 'rgba(255, 246, 161, 0.42)',
    far: '#68b7de', mid: '#48b848', midRim: '#78db58',
    near: '#2f9e34', nearRim: '#58cf44',
    turf: '#3cb528', turfHi: '#7ee64a', turfShade: '#207316',
    soilTop: '#a46434', soilMid: '#7d4622', soilBot: '#552d14',
    pebble: 'rgba(255, 232, 200, 0.14)',
    cloud: ['#ffffff', '#eef6ff', '#c5e2f5'],
    mote: 'pollen', fence: '#8f5932', stars: false
  },
  beach: {
    sky: ['#0c7bc7', '#42b3ed', '#a8e1fa', '#ffe8a8'],
    sun: '#fff29c', sunGlow: 'rgba(255, 238, 130, 0.48)',
    far: '#0e87c9', mid: '#14a2e0', midRim: '#7cd9fc',
    near: '#f5cc58', nearRim: '#ffe88a',
    turf: '#facc15', turfHi: '#fef08a', turfShade: '#ca8a04',
    soilTop: '#d99a3e', soilMid: '#b57724', soilBot: '#875114',
    pebble: 'rgba(255, 250, 220, 0.2)',
    cloud: ['#ffffff', '#fffaf0', '#d6ecfa'],
    mote: 'pollen', fence: '#b47c44', stars: false
  },
  sakura: {
    sky: ['#dc66a4', '#f4a3c8', '#fdd7e8', '#fff5f8'],
    sun: '#fff5eb', sunGlow: 'rgba(255, 236, 240, 0.5)',
    far: '#de8ab8', mid: '#5cc46d', midRim: '#90e38c',
    near: '#3ea84f', nearRim: '#72d46e',
    turf: '#46bd4b', turfHi: '#8eed82', turfShade: '#26782b',
    soilTop: '#a66844', soilMid: '#7d492e', soilBot: '#542f1c',
    pebble: 'rgba(255, 228, 235, 0.16)',
    cloud: ['#ffffff', '#fff2f7', '#f3c5db'],
    mote: 'petal', fence: '#9c5a44', stars: false
  },
  snow: {
    sky: ['#255fb8', '#5e9ae0', '#b4d8f8', '#f0f8ff'],
    sun: '#ffffff', sunGlow: 'rgba(235, 247, 255, 0.45)',
    far: '#98c1e8', mid: '#cbe4f8', midRim: '#ffffff',
    near: '#deeffc', nearRim: '#ffffff',
    turf: '#f8fcff', turfHi: '#ffffff', turfShade: '#9cc2de',
    soilTop: '#6b7e96', soilMid: '#4f6075', soilBot: '#344152',
    pebble: 'rgba(225, 242, 255, 0.14)',
    cloud: ['#ffffff', '#edf5fc', '#c3dcf0'],
    mote: 'snow', fence: '#64748b', stars: false
  },
  canyon: {
    sky: ['#c9572a', '#e88b48', '#f7c57c', '#fff0be'],
    sun: '#fff3a8', sunGlow: 'rgba(255, 224, 130, 0.5)',
    far: '#b8502e', mid: '#c96838', midRim: '#e89658',
    near: '#9f4e2b', nearRim: '#cf7b46',
    turf: '#d98a36', turfHi: '#f4b860', turfShade: '#945218',
    soilTop: '#9c4b28', soilMid: '#75341b', soilBot: '#4d2010',
    pebble: 'rgba(255, 214, 165, 0.15)',
    cloud: ['#fff7e6', '#fde2be', '#e8b389'],
    mote: 'dust', fence: '#7c3f20', stars: false
  },
  sunset: {
    sky: ['#8b1e4b', '#d9483b', '#f78e31', '#ffe073'],
    sun: '#fff8b8', sunGlow: 'rgba(255, 232, 138, 0.52)',
    far: '#7d2040', mid: '#a83e2a', midRim: '#e07a38',
    near: '#496e1c', nearRim: '#7fb02c',
    turf: '#6ba81e', turfHi: '#a4db3b', turfShade: '#3e660e',
    soilTop: '#874c24', soilMid: '#613316', soilBot: '#3e1f0c',
    pebble: 'rgba(255, 210, 150, 0.13)',
    cloud: ['#fff0cc', '#fccb90', '#e38d68'],
    mote: 'sparkle', fence: '#5c3114', stars: false
  },
  forest: {
    sky: ['#143642', '#265c5e', '#4c907f', '#b2d8b4'],
    sun: '#f4f7c8', sunGlow: 'rgba(218, 245, 198, 0.36)',
    far: '#1d4d4c', mid: '#266146', midRim: '#4a9464',
    near: '#1f5232', nearRim: '#3f8a4b',
    turf: '#2d8c3e', turfHi: '#62cc62', turfShade: '#195424',
    soilTop: '#6e492e', soilMid: '#4f321e', soilBot: '#331f12',
    pebble: 'rgba(200, 230, 195, 0.11)',
    cloud: ['#eef8ed', '#cde6d0', '#96bfa8'],
    mote: 'sparkle', fence: '#4a2e1a', stars: false
  },
  night: {
    sky: ['#0b132b', '#1b264f', '#2f3d73', '#525b94'],
    sun: '#fff9d6', sunGlow: 'rgba(224, 236, 255, 0.34)',
    far: '#192347', mid: '#223154', midRim: '#3f5a87',
    near: '#1e3a3f', nearRim: '#366b64',
    turf: '#2b6b59', turfHi: '#4da888', turfShade: '#184035',
    soilTop: '#4a3d4d', soilMid: '#332936', soilBot: '#1f1821',
    pebble: 'rgba(210, 225, 255, 0.11)',
    cloud: ['#cfd9f2', '#9fb0d6', '#697ca8'],
    mote: 'sparkle', fence: '#3b2e3d', stars: true
  },
  volcano: {
    sky: ['#2b0a14', '#6b141a', '#b8321e', '#ff8c38'],
    sun: '#ffe082', sunGlow: 'rgba(255, 138, 48, 0.45)',
    far: '#3b0e14', mid: '#4a181c', midRim: '#d9481e',
    near: '#2e1619', nearRim: '#ff6b2b',
    turf: '#61271c', turfHi: '#ff7b3b', turfShade: '#36130e',
    soilTop: '#3d2224', soilMid: '#261416', soilBot: '#170a0b',
    pebble: 'rgba(255, 120, 60, 0.18)',
    cloud: ['#7a4540', '#542c2a', '#361a1a'],
    mote: 'ember', fence: '#4a201c', stars: false
  },
  sky: {
    sky: ['#0ea5e9', '#38bdf8', '#bae6fd', '#f0f9ff'],
    sun: '#fef9c3', sunGlow: 'rgba(254, 249, 195, 0.56)',
    far: '#93c5fd', mid: '#e0f2fe', midRim: '#ffffff',
    near: '#bae6fd', nearRim: '#ffffff',
    turf: '#22c55e', turfHi: '#86efac', turfShade: '#15803d',
    soilTop: '#cbd5e1', soilMid: '#94a3b8', soilBot: '#64748b',
    pebble: 'rgba(255, 255, 255, 0.25)',
    cloud: ['#ffffff', '#f8fafc', '#cbd5e1'],
    mote: 'sparkle', fence: '#64748b', stars: false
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
    this.offsetY = (h - WORLD_H * this.scale) * 0.72;
  }

  clientToWorld(clientX, clientY) {
    if (!this.canvas) return { x: 0, y: 0 };
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.offsetX) / (this.scale || 1),
      y: (clientY - rect.top - this.offsetY) / (this.scale || 1)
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

    // 4-stop lush sky gradient
    const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, t.sky[0]);
    sky.addColorStop(0.38, t.sky[1]);
    sky.addColorStop(0.75, t.sky[2]);
    sky.addColorStop(1, t.sky[3]);
    g.fillStyle = sky;
    g.fillRect(0, 0, WORLD_W, GROUND_Y);

    // Night twinkling stars
    if (t.stars) {
      for (let i = 0; i < 65; i += 1) {
        const sx = (i * 197 + 41) % WORLD_W;
        const sy = (i * 89 + 19) % 310;
        const sr = (i % 3 === 0) ? 2.1 : 1.3;
        g.fillStyle = `rgba(255, 250, 220, ${0.45 + (i % 5) * 0.12})`;
        g.beginPath();
        g.arc(sx, sy, sr, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Sun / crescent moon kept safely inside canvas so ZERO clip edge
    const sunX = key === 'sunset' ? 990 : 1060;
    const sunY = key === 'sunset' ? 310 : 162;
    const glowR = 148;
    const glow = g.createRadialGradient(sunX, sunY, 16, sunX, sunY, glowR);
    glow.addColorStop(0, t.sunGlow);
    glow.addColorStop(0.65, t.sunGlow.replace(/[\d.]+\)$/, '0.12)'));
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(sunX, sunY, glowR, 0, Math.PI * 2);
    g.fill();

    const sunR = key === 'sunset' ? 54 : key === 'night' ? 36 : 42;
    g.fillStyle = t.sun;
    if (key === 'night') {
      // Crisp pure crescent moon (zero mismatched cutout circle!)
      g.beginPath();
      g.arc(sunX, sunY, sunR, 0.25 * Math.PI, 1.55 * Math.PI, false);
      g.quadraticCurveTo(sunX - sunR * 0.2, sunY + sunR * 0.15, sunX + sunR * Math.cos(0.25 * Math.PI), sunY + sunR * Math.sin(0.25 * Math.PI));
      g.closePath();
      g.fill();
    } else {
      g.beginPath();
      g.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      g.fill();
    }

    // Distant mountains / mesas
    g.fillStyle = t.far;
    if (key === 'canyon') {
      g.beginPath();
      g.moveTo(0, GROUND_Y);
      g.lineTo(0, 390); g.lineTo(180, 390); g.lineTo(220, 440);
      g.lineTo(390, 440); g.lineTo(440, 345); g.lineTo(660, 345); g.lineTo(710, 420);
      g.lineTo(940, 420); g.lineTo(990, 360); g.lineTo(1180, 360); g.lineTo(1240, 420);
      g.lineTo(WORLD_W, 420); g.lineTo(WORLD_W, GROUND_Y);
      g.closePath();
      g.fill();
    } else {
      g.beginPath();
      g.moveTo(0, GROUND_Y);
      g.quadraticCurveTo(180, 315, 390, 395);
      g.quadraticCurveTo(660, 290, 920, 385);
      g.quadraticCurveTo(1140, 305, WORLD_W, 382);
      g.lineTo(WORLD_W, GROUND_Y);
      g.closePath();
      g.fill();
    }

    // Distant tiny birds silhouette
    g.strokeStyle = key === 'night' ? 'rgba(203,213,225,0.28)' : 'rgba(15,23,42,0.18)';
    g.lineWidth = 2;
    [[540, 140], [568, 128], [596, 144]].forEach(([bx, by]) => {
      g.beginPath();
      g.arc(bx - 5, by, 5, Math.PI * 1.15, Math.PI * 1.85);
      g.arc(bx + 5, by, 5, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    });

    // Mid rolling hills with classic lighter ridge highlight
    g.fillStyle = t.mid;
    g.beginPath();
    g.moveTo(0, GROUND_Y);
    g.quadraticCurveTo(240, 392, 520, 452);
    g.quadraticCurveTo(860, 368, WORLD_W, 444);
    g.lineTo(WORLD_W, GROUND_Y);
    g.closePath();
    g.fill();
    g.strokeStyle = t.midRim;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, 450);
    g.quadraticCurveTo(240, 392, 520, 452);
    g.quadraticCurveTo(860, 368, WORLD_W, 444);
    g.stroke();

    // Theme landmarks
    if (key === 'volcano') {
      // Dramatic twin volcanic peaks with glowing magma craters
      g.fillStyle = '#2a0f14';
      g.beginPath(); g.moveTo(410, GROUND_Y); g.lineTo(545, 255); g.lineTo(615, 255); g.lineTo(750, GROUND_Y); g.closePath(); g.fill();
      g.fillStyle = '#ff6b2b';
      g.beginPath(); g.moveTo(545, 255); g.lineTo(580, 275); g.lineTo(615, 255); g.closePath(); g.fill();
      g.strokeStyle = '#ff7b3b'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(568, 266); g.quadraticCurveTo(590, 340, 560, 420); g.stroke();
    } else if (key === 'sky') {
      // Sunlit floating cloud spires in the distance
      for (const [fx, fy, fw] of [[420, 285, 86], [760, 220, 110], [1080, 310, 74]]) {
        g.fillStyle = 'rgba(255, 255, 255, 0.7)';
        g.beginPath(); g.ellipse(fx, fy, fw * 0.5, 18, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(186, 230, 253, 0.85)';
        g.beginPath(); g.moveTo(fx - fw * 0.35, fy + 8); g.lineTo(fx, fy + 48); g.lineTo(fx + fw * 0.35, fy + 8); g.closePath(); g.fill();
      }
    } else if (key === 'beach') {
      g.fillStyle = '#0284c7';
      g.fillRect(0, 446, WORLD_W, 42);
      g.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 14; i += 1) g.fillRect(30 + i * 95, 458 + (i % 2) * 12, 48, 4);
      // Palm silhouettes
      for (const px of [95, 460, 1215]) {
        g.strokeStyle = '#78350f'; g.lineWidth = 10;
        g.beginPath(); g.moveTo(px, 492); g.quadraticCurveTo(px - 10, 440, px + 8, 405); g.stroke();
        g.fillStyle = '#15803d';
        [-0.9, -0.35, 0.25, 0.8].forEach((ang) => {
          g.save(); g.translate(px + 8, 405); g.rotate(ang);
          g.beginPath(); g.ellipse(22, 0, 26, 7, 0.2, 0, Math.PI * 2); g.fill(); g.restore();
        });
      }
    } else if (key === 'sakura') {
      for (const tx of [90, 445, 1190]) {
        g.fillStyle = '#6d3f2e'; g.fillRect(tx - 7, 438, 14, 100);
        g.fillStyle = '#f9a8d4';
        g.beginPath(); g.arc(tx, 422, 40, 0, Math.PI * 2); g.arc(tx - 26, 436, 26, 0, Math.PI * 2); g.arc(tx + 26, 436, 26, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fbcfe8';
        g.beginPath(); g.arc(tx - 8, 412, 18, 0, Math.PI * 2); g.fill();
      }
    } else if (key === 'snow' || key === 'forest') {
      const treeColor = key === 'snow' ? '#3f5f7a' : '#143824';
      for (const tx of [85, 390, 560, 1185, 1255]) {
        g.fillStyle = treeColor;
        g.beginPath(); g.moveTo(tx, 378); g.lineTo(tx - 28, 476); g.lineTo(tx + 28, 476); g.closePath(); g.fill();
        if (key === 'snow') {
          g.fillStyle = '#f8fafc';
          g.beginPath(); g.moveTo(tx, 378); g.lineTo(tx - 13, 418); g.lineTo(tx + 13, 418); g.closePath(); g.fill();
        }
      }
    } else if (key === 'sunset' || key === 'night') {
      // Distant fairy-tale castle silhouette
      g.fillStyle = key === 'night' ? '#131936' : '#7c1a38';
      g.fillRect(510, 368, 76, 120);
      g.fillRect(492, 336, 28, 152);
      g.fillRect(576, 336, 28, 152);
      g.beginPath(); g.moveTo(506, 294); g.lineTo(486, 336); g.lineTo(526, 336); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(590, 294); g.lineTo(570, 336); g.lineTo(610, 336); g.closePath(); g.fill();
      g.fillStyle = key === 'night' ? '#fde047' : 'rgba(255, 240, 160, 0.7)';
      g.fillRect(540, 398, 14, 22);
      g.fillRect(500, 362, 10, 14);
      g.fillRect(584, 362, 10, 14);
    } else {
      // Iconic meadow round bushes + rustic trees
      for (const bx of [82, 412, 540, 1185]) {
        g.fillStyle = '#2d8f30';
        g.beginPath(); g.arc(bx, 488, 28, 0, Math.PI * 2); g.arc(bx + 26, 496, 20, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#52c242';
        g.beginPath(); g.arc(bx - 6, 480, 14, 0, Math.PI * 2); g.fill();
      }
    }

    // Near lush rolling hill + ridge highlight
    g.fillStyle = t.near;
    g.beginPath();
    g.moveTo(0, GROUND_Y);
    g.quadraticCurveTo(320, 474, 680, 504);
    g.quadraticCurveTo(1020, 470, WORLD_W, 502);
    g.lineTo(WORLD_W, GROUND_Y);
    g.closePath();
    g.fill();

    // Subtle rustic wooden fence on left side behind slingshot
    g.fillStyle = t.fence;
    g.fillRect(36, GROUND_Y - 34, 112, 6);
    g.fillRect(36, GROUND_Y - 18, 112, 6);
    [44, 78, 112, 142].forEach((fx) => {
      g.fillRect(fx, GROUND_Y - 42, 8, 42);
    });

    // Iconic 3-layer subsoil earth
    const dirt = g.createLinearGradient(0, GROUND_Y, 0, WORLD_H);
    dirt.addColorStop(0, t.soilTop);
    dirt.addColorStop(0.5, t.soilMid);
    dirt.addColorStop(1, t.soilBot);
    g.fillStyle = dirt;
    g.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);

    // Embedded rounded stones
    g.fillStyle = t.pebble;
    for (let i = 0; i < 32; i += 1) {
      g.beginPath();
      g.ellipse((i * 47 + 18) % WORLD_W, GROUND_Y + 26 + (i % 3) * 16, 12 + (i % 5) * 2, 6, (i % 3 - 1) * 0.15, 0, Math.PI * 2);
      g.fill();
    }

    // Turf overhang shadow on soil
    g.fillStyle = 'rgba(0, 0, 0, 0.18)';
    g.fillRect(0, GROUND_Y + 12, WORLD_W, 8);

    // Scalloped lush turf strip
    g.fillStyle = t.turfShade;
    g.fillRect(0, GROUND_Y, WORLD_W, 15);
    g.fillStyle = t.turf;
    g.fillRect(0, GROUND_Y - 4, WORLD_W, 13);
    for (let x = 14; x < WORLD_W; x += 28) {
      g.beginPath();
      g.arc(x, GROUND_Y + 10, 9, 0, Math.PI);
      g.fill();
    }
    g.fillStyle = t.turfHi;
    g.fillRect(0, GROUND_Y - 4, WORLD_W, 4);

    // Little grass blades & tiny wildflowers along ground edge
    for (let x = 24; x < WORLD_W; x += 68) {
      if (Math.abs(x - SLING_X) < 55) continue;
      g.fillStyle = t.turfHi;
      g.beginPath(); g.moveTo(x, GROUND_Y - 2); g.lineTo(x - 4, GROUND_Y - 12); g.lineTo(x + 2, GROUND_Y - 2); g.fill();
      g.beginPath(); g.moveTo(x + 5, GROUND_Y - 2); g.lineTo(x + 9, GROUND_Y - 10); g.lineTo(x + 11, GROUND_Y - 2); g.fill();
      if (key === 'meadow' || key === 'sakura') {
        g.fillStyle = x % 136 === 24 ? '#ffffff' : '#fde047';
        g.beginPath(); g.arc(x + 3, GROUND_Y - 11, 2.6, 0, Math.PI * 2); g.fill();
      }
    }

    // Raised grassy slingshot mound
    g.fillStyle = t.turfShade;
    g.beginPath(); g.ellipse(SLING_X, GROUND_Y + 6, 56, 15, 0, Math.PI, 0); g.fill();
    g.fillStyle = t.turf;
    g.beginPath(); g.ellipse(SLING_X, GROUND_Y + 3, 52, 13, 0, Math.PI, 0); g.fill();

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

    // Seamless edge-to-edge full-bleed sky & soil fill
    const groundScreenY = this.offsetY + GROUND_Y * this.scale;
    ctx.fillStyle = theme.sky[0];
    ctx.fillRect(0, 0, this.viewW, Math.max(0, groundScreenY + 4));
    ctx.fillStyle = theme.soilBot;
    ctx.fillRect(0, Math.max(0, groundScreenY), this.viewW, Math.max(0, this.viewH - groundScreenY));

    let sx = 0, sy = 0;
    if (state.shakeTime > 0) {
      sx = (Math.random() - 0.5) * 2 * state.shakeMag;
      sy = (Math.random() - 0.5) * 2 * state.shakeMag;
    }

    ctx.translate(this.offsetX + sx, this.offsetY + sy);
    ctx.scale(this.scale, this.scale);

    const bg = this._ensureBackdrop(ch);
    if (bg) ctx.drawImage(bg, 0, 0);

    this._drawClouds(ctx, state.time, theme.cloud);
    this._drawMotes(ctx, state.time, theme.mote);

    // Classic alternating small/large white memory dots from last shot
    for (let i = 0; i < state.lastTrail.length; i += 1) {
      const pt = state.lastTrail[i];
      ctx.fillStyle = 'rgba(255,255,255,0.44)';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, i % 2 === 0 ? 5.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp outlined golden hint arc (drawn behind blocks; tap-here star drawn on top layer below!)
    if (state.hintVisible && state.hintPoints.length > 0) {
      const pulse = 0.8 + Math.sin(state.time * 6) * 0.18;
      for (let i = 0; i < state.hintPoints.length; i += 1) {
        const pt = state.hintPoints[i];
        const r = Math.max(3.6, 6.8 - i * 0.12);
        ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
        ctx.strokeStyle = `rgba(120, 53, 15, ${pulse * 0.72})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Active flight trail (alternating crisp white beads)
    for (let i = 0; i < state.activeTrail.length; i += 1) {
      const pt = state.activeTrail[i];
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, i % 2 === 0 ? 5.5 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Live aim trajectory dots
    const isAiming = state.phase === 'aiming';
    if (isAiming && state.previewPoints.length > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(SLING_X, SLING_Y, MAX_PULL, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < state.previewPoints.length; i += 1) {
        const pt = state.previewPoints[i];
        const a = Math.max(0.22, 0.96 - i * 0.036);
        const r = Math.max(3.2, 7.6 - i * 0.18);
        ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        ctx.strokeStyle = `rgba(15, 23, 42, ${a * 0.36})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // Indestructible static terrain cliffs / shields / floating islands
    for (const pl of state.platforms || []) {
      this._drawPlatform(ctx, pl, theme);
    }

    // Blocks & boulders
    for (const block of state.blocks) {
      if (!block.destroyed) this._drawBlock(ctx, block);
    }

    // Piggies
    for (const pig of state.pigs) {
      if (!pig.popped) this._drawPig(ctx, pig, state.time);
    }

    // Waiting queue birds doing playful little hops (even 7 birds stay comfortably inside frame!)
    const waitingCount = Math.max(1, state.queue.length - 1);
    const startOffset = waitingCount >= 6 ? 44 : 54;
    const birdStep = waitingCount >= 6 ? 27 : waitingCount >= 5 ? 32 : waitingCount === 4 ? 36 : 42;
    for (let i = 0; i < state.queue.length; i += 1) {
      if (i === 0 && (state.phase === 'ready' || isAiming)) continue;
      const type = state.queue[i];
      const cfg = SLINGSHOT_BIRDS[type] || SLINGSHOT_BIRDS.red;
      const hop = Math.max(0, Math.sin(state.time * 4.4 + i * 1.5)) * 7;
      const bx = SLING_X - startOffset - (i - 1) * birdStep;
      const by = GROUND_Y - cfg.radius - hop;
      this._drawBird(ctx, bx, by, type, cfg.radius, 0, state.time + i, false, false);
    }

    // Slingshot with dynamic thickness-tapering bands
    const pouchX = isAiming ? SLING_X + state.pullDx : SLING_X + state.slingBounce * 26;
    const pouchY = isAiming ? SLING_Y + state.pullDy : SLING_Y - Math.abs(state.slingBounce) * 5;
    const stretch = isAiming ? Math.min(1, Math.hypot(state.pullDx, state.pullDy) / MAX_PULL) : 0;

    this._drawSlingFork(ctx, 'back');
    this._drawElastic(ctx, SLING_X + 18, SLING_Y - 14, pouchX, pouchY, true, stretch);
    if (!isAiming) {
      this._drawPouch(ctx, pouchX, pouchY);
      this._drawElastic(ctx, SLING_X - 20, SLING_Y - 10, pouchX, pouchY, false, stretch);
      this._drawSlingFork(ctx, 'front');
    }

    if ((state.phase === 'ready' || isAiming) && state.queue.length > 0) {
      const nextType = state.queue[0];
      const cfg = SLINGSHOT_BIRDS[nextType] || SLINGSHOT_BIRDS.red;
      const ang = isAiming ? Math.atan2(-state.pullDy, -state.pullDx) * 0.25 : 0;
      this._drawBird(ctx, pouchX, pouchY - 2, nextType, cfg.radius, ang, state.time, false, false);
    }

    for (const bird of state.activeBirds) {
      if (bird.removed) continue;
      const ang = Math.atan2(bird.body.velocity.y, bird.body.velocity.x) * 0.35;
      const bombPulse = bird.type === 'bomb' && bird.impacted && !bird.abilityUsed;
      this._drawBird(ctx, bird.body.position.x, bird.body.position.y, bird.type, bird.radius, ang, state.time, true, bird.dazedTimer > 0, bombPulse);
    }

    // Falling Matilda egg projectiles
    for (const egg of state.eggs || []) {
      if (egg.exploded) continue;
      this._drawEgg(ctx, egg.body.position.x, egg.body.position.y, egg.r);
    }

    if (isAiming) {
      this._drawPouch(ctx, pouchX, pouchY);
      this._drawElastic(ctx, SLING_X - 20, SLING_Y - 10, pouchX, pouchY, false, stretch);
      this._drawSlingFork(ctx, 'front');
    }

    // Cartoon POOF clouds on pig pop / explosions
    for (const pf of state.poofs || []) {
      const t = 1 - pf.life / pf.maxLife;
      const alpha = Math.max(0, 1 - t * 1.05);
      const r = pf.r * (0.7 + t * 0.9);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pf.x, pf.y, r * 0.65, 0, Math.PI * 2);
      ctx.arc(pf.x - r * 0.45, pf.y + r * 0.12, r * 0.48, 0, Math.PI * 2);
      ctx.arc(pf.x + r * 0.45, pf.y + r * 0.1, r * 0.5, 0, Math.PI * 2);
      ctx.arc(pf.x, pf.y - r * 0.38, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Shockwaves
    for (const sw of state.shockwaves) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = 6 * a + 2;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Debris & feathers & confetti
    for (const p of state.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath(); ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      }
      ctx.restore();
    }

    // Top-layer pulsing golden tap-here ability hint marker (never occluded by terrain/blocks!)
    if (state.hintVisible && state.hintAbilityPoint) {
      const ap = state.hintAbilityPoint;
      const rr = 16 + Math.sin(state.time * 8) * 3.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.72)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(ap.x, ap.y, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(ap.x, ap.y, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '900 20px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✨', ap.x, ap.y - 24);
      ctx.restore();
    }

    // Crisp comic floating texts
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of state.floatingTexts) {
      const a = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px "PingFang SC", system-ui, sans-serif`;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.lineWidth = 5.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawClouds(ctx, t, palette) {
    const [top, mid, shade] = palette;
    const clouds = [
      { bx: 150, y: 88, s: 1.05, spd: 11 },
      { bx: 520, y: 122, s: 0.9, spd: 8 },
      { bx: 890, y: 74, s: 1.12, spd: 13 },
      { bx: 1220, y: 146, s: 0.76, spd: 7 }
    ];
    for (const c of clouds) {
      const x = ((c.bx + t * c.spd) % (WORLD_W + 260)) - 130;
      ctx.save();
      ctx.translate(x, c.y);
      ctx.scale(c.s, c.s);
      // Soft bottom shadow puff
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(0, 6, 25, 0, Math.PI * 2);
      ctx.arc(30, 2, 28, 0, Math.PI * 2);
      ctx.arc(60, 6, 23, 0, Math.PI * 2);
      ctx.fill();
      // Mid cloud body
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.arc(28, -10, 31, 0, Math.PI * 2);
      ctx.arc(58, 0, 24, 0, Math.PI * 2);
      ctx.arc(28, 6, 22, 0, Math.PI * 2);
      ctx.fill();
      // Bright sunward crown
      ctx.fillStyle = top;
      ctx.beginPath();
      ctx.arc(26, -15, 22, 0, Math.PI * 2);
      ctx.arc(2, -4, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawMotes(ctx, t, kind) {
    for (let i = 0; i < 16; i += 1) {
      const x = ((i * 101 + t * (kind === 'snow' ? 18 : 26)) % WORLD_W);
      const y = ((i * 73 + t * (kind === 'sparkle' ? -14 : 24 + (i % 3) * 8)) % (GROUND_Y - 12) + GROUND_Y) % (GROUND_Y - 12);
      if (kind === 'petal') {
        ctx.fillStyle = 'rgba(251, 207, 232, 0.88)';
        ctx.beginPath(); ctx.ellipse(x, y, 5, 3, t * 2 + i, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
        ctx.beginPath(); ctx.arc(x, y, 2.4 + (i % 3), 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'dust') {
        ctx.fillStyle = 'rgba(254, 215, 170, 0.5)';
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'ember') {
        const alpha = 0.45 + 0.5 * Math.sin(t * 6 + i);
        ctx.fillStyle = `rgba(255, 120, 40, ${alpha})`;
        ctx.beginPath(); ctx.arc(x, y, 2.6 + (i % 2), 0, Math.PI * 2); ctx.fill();
      } else {
        const alpha = 0.35 + 0.5 * Math.sin(t * 4 + i);
        ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  _drawSlingFork(ctx, layer) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (layer === 'back') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.beginPath(); ctx.ellipse(SLING_X, GROUND_Y + 1, 32, 7, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#4a250e';
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(SLING_X, GROUND_Y + 1);
      ctx.lineTo(SLING_X, SLING_Y + 28);
      ctx.quadraticCurveTo(SLING_X + 20, SLING_Y + 12, SLING_X + 18, SLING_Y - 16);
      ctx.stroke();

      ctx.strokeStyle = '#8b5125';
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(SLING_X, GROUND_Y + 1);
      ctx.lineTo(SLING_X, SLING_Y + 28);
      ctx.quadraticCurveTo(SLING_X + 20, SLING_Y + 12, SLING_X + 18, SLING_Y - 16);
      ctx.stroke();

      // Crimson leather fork wrap
      ctx.fillStyle = '#991b1b';
      this._roundRectPath(ctx, SLING_X - 10, SLING_Y + 24, 20, 12, 4);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#4a250e';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(SLING_X - 2, SLING_Y + 30);
      ctx.quadraticCurveTo(SLING_X - 24, SLING_Y + 14, SLING_X - 20, SLING_Y - 12);
      ctx.stroke();

      ctx.strokeStyle = '#a4612e';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(SLING_X - 2, SLING_Y + 30);
      ctx.quadraticCurveTo(SLING_X - 24, SLING_Y + 14, SLING_X - 20, SLING_Y - 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawElastic(ctx, ax, ay, bx, by, isBack, stretch = 0) {
    ctx.save();
    ctx.strokeStyle = isBack ? '#2f1608' : '#4a230e';
    ctx.lineWidth = (isBack ? 8.5 : 9.5) - stretch * 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.restore();
  }

  _drawPouch(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = '#3f1c0b';
    ctx.strokeStyle = '#210d04';
    ctx.lineWidth = 1.6;
    this._roundRectPath(ctx, x - 10, y - 6, 20, 13, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawPlatform(ctx, pl, theme) {
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.rotate(pl.angle || 0);
    const x = -pl.w * 0.5;
    const y = -pl.h * 0.5;
    const style = pl.style || 'grass';

    if (style === 'ice') {
      const grad = ctx.createLinearGradient(x, y, x, y + pl.h);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.55, '#7dd3fc');
      grad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = grad;
      this._roundRectPath(ctx, x, y, pl.w, pl.h, 7);
      ctx.fill();
      ctx.strokeStyle = '#0c4a6e'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      this._roundRectPath(ctx, x + 2, y + 1, pl.w - 4, Math.min(9, pl.h * 0.35), 4);
      ctx.fill();
    } else if (style === 'volcano') {
      const grad = ctx.createLinearGradient(x, y, x, y + pl.h);
      grad.addColorStop(0, '#523232');
      grad.addColorStop(1, '#221114');
      ctx.fillStyle = grad;
      this._roundRectPath(ctx, x, y, pl.w, pl.h, 6);
      ctx.fill();
      ctx.strokeStyle = '#12080a'; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.fillStyle = '#ff6b2b';
      ctx.fillRect(x + 4, y + 2, pl.w - 8, 4);
    } else if (style === 'cloud') {
      // Fluffy sculpted sky island with lush emerald grass crown
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.2;
      this._roundRectPath(ctx, x, y + 4, pl.w, pl.h - 2, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22c55e';
      this._roundRectPath(ctx, x - 2, y, pl.w + 4, Math.min(12, pl.h * 0.52), 6);
      ctx.fill();
      ctx.fillStyle = '#86efac';
      ctx.fillRect(x + 4, y + 1, pl.w - 8, 3.5);
    } else if (style === 'rock') {
      const grad = ctx.createLinearGradient(x, y, x, y + pl.h);
      grad.addColorStop(0, '#7c6a5a');
      grad.addColorStop(1, '#473c33');
      ctx.fillStyle = grad;
      this._roundRectPath(ctx, x, y, pl.w, pl.h, 6);
      ctx.fill();
      ctx.strokeStyle = '#29211c'; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x + 4, y + 3, pl.w - 8, 5);
    } else {
      // Grass-topped earthen cliff matching the active theme
      const grad = ctx.createLinearGradient(x, y, x, y + pl.h);
      grad.addColorStop(0, theme.soilTop);
      grad.addColorStop(1, theme.soilBot);
      ctx.fillStyle = grad;
      this._roundRectPath(ctx, x, y, pl.w, pl.h, 7);
      ctx.fill();
      ctx.strokeStyle = '#2f1a0d'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = theme.turf;
      this._roundRectPath(ctx, x - 2, y, pl.w + 4, Math.min(12, pl.h * 0.5), 6);
      ctx.fill();
      ctx.fillStyle = theme.turfHi;
      ctx.fillRect(x + 4, y + 1, pl.w - 8, 3.5);
    }
    ctx.restore();
  }

  _drawBlock(ctx, b) {
    const dmgRatio = 1 - b.hp / b.maxHp;
    ctx.save();
    ctx.translate(b.body.position.x, b.body.position.y);
    ctx.rotate(b.body.angle);

    if (b.shape === 'circle' || b.mat === 'boulder') {
      const r = b.r || 22;
      const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.15, 0, 0, r);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(0.55, '#64748b');
      grad.addColorStop(1, '#334155');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.3, r * 0.28, r * 0.16, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }

    const x = -b.w * 0.5;
    const y = -b.h * 0.5;

    if (b.mat === 'tnt') {
      const grad = ctx.createLinearGradient(x, y, x, y + b.h);
      grad.addColorStop(0, '#ef4444');
      grad.addColorStop(1, '#b91c1c');
      ctx.fillStyle = grad;
      this._roundRectPath(ctx, x, y, b.w, b.h, 5);
      ctx.fill();
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(x + 2, -10, b.w - 4, 20);
      ctx.fillStyle = '#991b1b';
      ctx.font = '900 12px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('TNT', 0, 0.5);
      // Corner bolts
      ctx.fillStyle = '#7f1d1d';
      [[x + 5, y + 5], [x + b.w - 5, y + 5], [x + 5, y + b.h - 5], [x + b.w - 5, y + b.h - 5]].forEach(([nx, ny]) => {
        ctx.beginPath(); ctx.arc(nx, ny, 2, 0, Math.PI * 2); ctx.fill();
      });
    } else if (b.mat === 'ice') {
      ctx.fillStyle = 'rgba(135, 218, 255, 0.86)';
      this._roundRectPath(ctx, x, y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.1; ctx.stroke();
      // Diagonal glass shine bar
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 4);
      ctx.lineTo(x + Math.min(b.w - 4, 20), y + 4);
      ctx.lineTo(x + 4, y + Math.min(b.h - 4, 20));
      ctx.closePath();
      ctx.fill();
    } else if (b.mat === 'stone') {
      const grad = ctx.createLinearGradient(x, y, x, y + b.h);
      grad.addColorStop(0, '#94a3b8');
      grad.addColorStop(1, '#475569');
      ctx.fillStyle = grad;
      this._roundRectPath(ctx, x, y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 3, y + 3, b.w - 6, Math.max(3, b.h * 0.16));
      ctx.fillStyle = 'rgba(15,23,42,0.16)';
      ctx.fillRect(x + 3, y + b.h - Math.max(4, b.h * 0.16), b.w - 6, Math.max(3, b.h * 0.14));
    } else {
      const grad = ctx.createLinearGradient(x, y, x, y + b.h);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.55, '#d97706');
      grad.addColorStop(1, '#92400e');
      ctx.fillStyle = grad;
      this._roundRectPath(ctx, x, y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#5c2b0a'; ctx.lineWidth = 2.3; ctx.stroke();
      // Wood grain + bevel highlight
      ctx.fillStyle = 'rgba(255, 240, 195, 0.28)';
      ctx.fillRect(x + 3, y + 3, b.w - 6, 3.5);
      ctx.strokeStyle = 'rgba(92, 43, 10, 0.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x + 5, 0); ctx.lineTo(x + b.w - 5, 0); ctx.stroke();
      // Corner iron nails
      ctx.fillStyle = '#451a03';
      [[x + 5, y + 5], [x + b.w - 5, y + 5], [x + 5, y + b.h - 5], [x + b.w - 5, y + b.h - 5]].forEach(([nx, ny]) => {
        ctx.beginPath(); ctx.arc(nx, ny, 1.8, 0, Math.PI * 2); ctx.fill();
      });
    }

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
        ctx.moveTo(2, 0);
        ctx.lineTo(b.w * 0.24, -b.h * 0.2);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawEgg(ctx, x, y, r = 13) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#fefce8';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.85, r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -r * 0.3, r * 0.22, r * 0.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawBird(ctx, x, y, type, r, rot = 0, t = 0, flying = false, dazed = false, bombPulse = false) {
    const cfg = SLINGSHOT_BIRDS[type] || SLINGSHOT_BIRDS.red;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Pulsing danger glow for Bomb right before blast
    if (bombPulse && Math.sin(t * 26) > 0) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
      ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2); ctx.fill();
    }

    // Tail feathers
    ctx.fillStyle = cfg.dark;
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, 0);
    ctx.lineTo(-r * 1.42, -r * 0.36);
    ctx.lineTo(-r * 1.24, 0);
    ctx.lineTo(-r * 1.42, r * 0.36);
    ctx.closePath();
    ctx.fill();

    // Iconic crest / fuse
    if (type === 'bomb') {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.9); ctx.quadraticCurveTo(4, -r * 1.38, 11, -r * 1.28); ctx.stroke();
      ctx.fillStyle = Math.sin(t * 22) > 0 ? '#fef08a' : '#fb923c';
      ctx.beginPath(); ctx.arc(11, -r * 1.28, 4.8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = type === 'white' ? '#f1f5f9' : cfg.color;
      ctx.strokeStyle = cfg.dark; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(-3, -r * 1.0, 5.5, 9.5, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(3, -r * 0.96, 4.5, 7.5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Shaded body silhouette
    const bGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.12, 0, 0, r * 1.15);
    bGrad.addColorStop(0, type === 'bomb' ? '#525866' : type === 'white' ? '#ffffff' : cfg.color);
    bGrad.addColorStop(1, bombPulse && Math.sin(t * 26) > 0 ? '#dc2626' : cfg.color);
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = cfg.dark;
    ctx.lineWidth = 2.6;

    if (type === 'yellow') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.16);
      ctx.quadraticCurveTo(r * 1.22, r * 0.42, r * 0.96, r * 0.92);
      ctx.lineTo(-r * 0.96, r * 0.92);
      ctx.quadraticCurveTo(-r * 1.22, r * 0.42, 0, -r * 1.16);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (type === 'white') {
      ctx.beginPath();
      ctx.ellipse(0, 2, r * 0.92, r * 1.06, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Belly patch
    ctx.fillStyle = cfg.belly;
    ctx.beginPath(); ctx.ellipse(2, r * 0.44, r * 0.64, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();

    // Red cheek spots for classic Red / rosy cheeks for Matilda
    if (type === 'red') {
      ctx.fillStyle = 'rgba(139, 14, 11, 0.45)';
      ctx.beginPath(); ctx.arc(-r * 0.45, r * 0.08, r * 0.16, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'white') {
      ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.beginPath(); ctx.arc(-r * 0.36, r * 0.18, r * 0.18, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'bomb') {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.ellipse(0, -r * 0.54, r * 0.24, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Specular shine
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * 0.44, r * 0.22, r * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();

    // Eyes (with dizzy X eyes after impact!)
    const eyeY = -r * 0.15;
    [-r * 0.04, r * 0.34].forEach((ex) => {
      if (type === 'blue') {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.arc(ex, eyeY, r * 0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(ex, eyeY, r * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (dazed) {
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(ex - 3, eyeY - 3); ctx.lineTo(ex + 3, eyeY + 3);
        ctx.moveTo(ex + 3, eyeY - 3); ctx.lineTo(ex - 3, eyeY + 3); ctx.stroke();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(ex + 1.5, eyeY, r * 0.11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex + 2.5, eyeY - 1.5, r * 0.045, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Iconic thick eyebrows
    ctx.strokeStyle = type === 'yellow' ? '#7c2d12' : '#0f172a';
    ctx.lineWidth = type === 'red' ? 3.2 : 2.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, eyeY - r * 0.28); ctx.lineTo(r * 0.15, eyeY - r * 0.11);
    ctx.moveTo(r * 0.58, eyeY - r * 0.28); ctx.lineTo(r * 0.15, eyeY - r * 0.11);
    ctx.stroke();

    // Beak (open battle cry while flying!)
    ctx.fillStyle = '#fb923c';
    ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.6;
    if (flying) {
      ctx.beginPath(); ctx.moveTo(r * 0.56, -r * 0.02); ctx.lineTo(r * 1.18, r * 0.04); ctx.lineTo(r * 0.56, r * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath(); ctx.moveTo(r * 0.56, r * 0.22); ctx.lineTo(r * 1.02, r * 0.44); ctx.lineTo(r * 0.54, r * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(r * 0.56, 0); ctx.lineTo(r * 1.2, r * 0.14); ctx.lineTo(r * 0.56, r * 0.38); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  _drawPig(ctx, pig, t = 0) {
    const r = pig.r;
    const hpRatio = pig.hp / pig.maxHp;
    const isHurt = hpRatio < 0.72 || pig.hurtTimer > 0;
    const isCritical = hpRatio < 0.42;
    const blink = !isHurt && Math.sin(t * 2.2 + pig.blinkSeed) > 0.96;

    ctx.save();
    ctx.translate(pig.body.position.x, pig.body.position.y);
    ctx.rotate(pig.body.angle);

    // Ears
    ctx.fillStyle = '#4ade80'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.2;
    [-r * 0.62, r * 0.62].forEach((ex) => {
      ctx.beginPath(); ctx.arc(ex, -r * 0.72, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#166534';
      ctx.beginPath(); ctx.arc(ex, -r * 0.7, r * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
    });

    // Glossy radial emerald body
    const pGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.12, 0, 0, r * 1.15);
    pGrad.addColorStop(0, '#86efac');
    pGrad.addColorStop(0.65, '#4ade80');
    pGrad.addColorStop(1, '#16a34a');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.32)';
    ctx.beginPath(); ctx.arc(-r * 0.56, r * 0.18, r * 0.18, 0, Math.PI * 2); ctx.arc(r * 0.56, r * 0.18, r * 0.18, 0, Math.PI * 2); ctx.fill();

    // Iconic slightly-off-center oval lime snout
    ctx.fillStyle = '#bbf7d0'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.ellipse(0, r * 0.16, r * 0.44, r * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14532d';
    ctx.beginPath(); ctx.ellipse(-r * 0.15, r * 0.15, r * 0.085, r * 0.125, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.15, r * 0.16, r * 0.075, r * 0.11, 0.1, 0, Math.PI * 2); ctx.fill();

    // Progressive damage eyes + shiner bruises!
    const eyeY = -r * 0.22;
    [-r * 0.42, r * 0.42].forEach((ex, idx) => {
      if ((isHurt && idx === 0) || isCritical) {
        ctx.fillStyle = 'rgba(126, 34, 206, 0.45)';
        ctx.beginPath(); ctx.arc(ex, eyeY, r * 0.29, 0, Math.PI * 2); ctx.fill();
      }
      if (blink) {
        ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(ex - 4, eyeY); ctx.lineTo(ex + 4, eyeY); ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(ex, eyeY, isHurt ? r * 0.23 : r * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(ex, eyeY, r * 0.09, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Cute band-aid when bruised!
    if (isCritical) {
      ctx.save();
      ctx.translate(r * 0.48, -r * 0.42);
      ctx.rotate(0.45);
      ctx.fillStyle = '#fed7aa'; ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.2;
      this._roundRectPath(ctx, -6, -3, 12, 6, 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Distinct role headgear
    if (pig.kind === 'helmet') {
      ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, -r * 0.48, r * 0.82, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-r * 0.9, -r * 0.52, r * 1.8, 5);
    } else if (pig.kind === 'mustache') {
      // Iconic bushy ginger Foreman Pig mustache!
      ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.36);
      ctx.quadraticCurveTo(-r * 0.38, r * 0.2, -r * 0.72, r * 0.5);
      ctx.quadraticCurveTo(-r * 0.38, r * 0.72, 0, r * 0.5);
      ctx.quadraticCurveTo(r * 0.38, r * 0.72, r * 0.72, r * 0.5);
      ctx.quadraticCurveTo(r * 0.38, r * 0.2, 0, r * 0.36);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (pig.kind === 'king') {
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.58, -r * 0.72);
      ctx.lineTo(-r * 0.52, -r * 1.36);
      ctx.lineTo(-r * 0.18, -r * 0.98);
      ctx.lineTo(0, -r * 1.48);
      ctx.lineTo(r * 0.18, -r * 0.98);
      ctx.lineTo(r * 0.52, -r * 1.36);
      ctx.lineTo(r * 0.58, -r * 0.72);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, -r * 0.92, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }
}
