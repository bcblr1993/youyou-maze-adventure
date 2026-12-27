export const ROPE_STORAGE_KEY = 'youyou_rope_v1';

export const ROPE_W = 900;
export const ROPE_H = 620;
export const CANDY_R = 18;
export const MONSTER_R = 40;
export const STAR_R = 20;
export const BUBBLE_R = 30;
export const HAT_R = 30;
export const CUSHION_R = 28;
export const SPIKE_R = 22;

export const ROPE_CHAPTERS = [
  { id: 'cardboard', name: '纸箱糖果屋', emoji: '📦', range: '第 1–6 关', bg: ['#fdf0d5', '#edd2a6'], stripe: '#d9b57e', frame: '#8d5b32', accent: '#f97316' },
  { id: 'fabric', name: '绒布双绳网', emoji: '🧵', range: '第 7–12 关', bg: ['#e6f4ea', '#c1e1cb'], stripe: '#9fcba9', frame: '#2d6a4f', accent: '#10b981' },
  { id: 'airbox', name: '气囊风鼓箱', emoji: '💨', range: '第 13–18 关', bg: ['#e0f2fe', '#bae6fd'], stripe: '#93c5fd', frame: '#1d4ed8', accent: '#0ea5e9' },
  { id: 'magic', name: '魔术礼帽盒', emoji: '🎩', range: '第 19–24 关', bg: ['#f3e8ff', '#ddd6fe'], stripe: '#c4b5fd', frame: '#5b21b6', accent: '#9333ea' },
  { id: 'spiky', name: '泡泡尖刺盒', emoji: '🫧', range: '第 25–30 关', bg: ['#ffe4e6', '#fecdd3'], stripe: '#fda4af', frame: '#9f1239', accent: '#f43f5e' },
  { id: 'cosmic', name: '星际重力盒', emoji: '🪐', range: '第 31–36 关', bg: ['#1e293b', '#0f172a'], stripe: '#334155', frame: '#f59e0b', accent: '#38bdf8', dark: true }
];

const mkLevel = (id, chapter, title, tip, cfg) => ({
  id,
  chapter,
  title,
  tip,
  candy: cfg.candy,
  monster: cfg.monster,
  stars: cfg.stars,
  ropes: cfg.ropes || [],
  autoHooks: cfg.autoHooks || [],
  bubbles: cfg.bubbles || [],
  cushions: cfg.cushions || [],
  hats: cfg.hats || [],
  spikes: cfg.spikes || [],
  gravSwitch: cfg.gravSwitch || null,
  hintActions: cfg.hintActions || []
});

// All levels are authored around deterministic Matter.js physics
// and verified by scripts/tests so 0-action never auto-wins and hintActions always win.
export const ROPE_LEVELS = [
  // ============ Ch.1 Cardboard (L1–6) ============
  mkLevel(1, 'cardboard', '第一口糖果', '用手指轻轻划断绳子，把糖果喂给小绿怪！', {
    candy: { x: 450, y: 185 },
    monster: { x: 450, y: 500 },
    stars: [{ x: 450, y: 270 }, { x: 450, y: 345 }, { x: 450, y: 420 }],
    ropes: [{ id: 'r1', x: 450, y: 75 }],
    hintActions: [{ t: 0.1, type: 'cut', id: 'r1' }]
  }),
  mkLevel(2, 'cardboard', '双绳小秋千', '先划断左边绳子，等糖果荡到小怪兽嘴边再剪右边！', {
    candy: { x: 400, y: 195 },
    monster: { x: 545, y: 495 },
    stars: [{ x: 445, y: 240 }, { x: 510, y: 310 }, { x: 540, y: 405 }],
    ropes: [{ id: 'r1', x: 280, y: 80 }, { id: 'r2', x: 550, y: 80 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 0.56, type: 'cut', id: 'r2' }
    ]
  }),
  mkLevel(3, 'cardboard', '斜线滑滑梯', '先剪右上方的绳子，让糖果顺着左绳晃过去！', {
    candy: { x: 525, y: 180 },
    monster: { x: 345, y: 495 },
    stars: [{ x: 460, y: 265 }, { x: 400, y: 345 }, { x: 360, y: 420 }],
    ropes: [{ id: 'r1', x: 340, y: 75 }, { id: 'r2', x: 640, y: 95 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.65, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(4, 'cardboard', '三绳小天梯', '三根绳子拉着糖果，依次剪断左右就能精准掉进大嘴！', {
    candy: { x: 450, y: 170 },
    monster: { x: 450, y: 505 },
    stars: [{ x: 450, y: 260 }, { x: 450, y: 345 }, { x: 450, y: 425 }],
    ropes: [
      { id: 'r1', x: 290, y: 90 },
      { id: 'r2', x: 610, y: 90 },
      { id: 'r3', x: 450, y: 60 }
    ],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 0.25, type: 'cut', id: 'r2' },
      { t: 0.55, type: 'cut', id: 'r3' }
    ]
  }),
  mkLevel(5, 'cardboard', '左摆大回环', '剪掉右绳借力大摆动，糖果会划过满天星星！', {
    candy: { x: 610, y: 180 },
    monster: { x: 320, y: 495 },
    stars: [{ x: 535, y: 265 }, { x: 430, y: 325 }, { x: 345, y: 410 }],
    ropes: [{ id: 'r1', x: 390, y: 75 }, { id: 'r2', x: 690, y: 95 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.72, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(6, 'cardboard', '纸箱大师考', '看准节奏连剪三根绳，让糖果稳稳落入怀抱！', {
    candy: { x: 320, y: 175 },
    monster: { x: 530, y: 495 },
    stars: [{ x: 380, y: 265 }, { x: 445, y: 345 }, { x: 500, y: 425 }],
    ropes: [
      { id: 'r1', x: 200, y: 80 },
      { id: 'r2', x: 455, y: 70 },
      { id: 'r3', x: 585, y: 110 }
    ],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 0.45, type: 'cut', id: 'r3' },
      { t: 0.92, type: 'cut', id: 'r2' }
    ]
  }),

  // ============ Ch.2 Fabric / Auto-Hooks (L7–12) ============
  mkLevel(7, 'fabric', '魔法挂钩接力', '剪断左边拉绳让糖果荡向圆环挂钩，再剪断喂小绿怪！', {
    candy: { x: 270, y: 190 },
    monster: { x: 560, y: 505 },
    stars: [{ x: 350, y: 245 }, { x: 430, y: 270 }, { x: 540, y: 390 }],
    ropes: [{ id: 'r1', x: 390, y: 75 }, { id: 'r2', x: 185, y: 105 }],
    autoHooks: [{ id: 'h1', x: 540, y: 175, grabRadius: 135 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.65, type: 'cut', id: 'r1' },
      { t: 1.45, type: 'cut', id: 'h1' }
    ]
  }),
  mkLevel(8, 'fabric', '左右双钩荡', '先荡到右边挂钩接住，再剪断直奔小绿怪！', {
    candy: { x: 260, y: 175 },
    monster: { x: 745, y: 495 },
    stars: [{ x: 360, y: 235 }, { x: 445, y: 315 }, { x: 675, y: 390 }],
    ropes: [{ id: 'r1', x: 400, y: 70 }, { id: 'r2', x: 175, y: 100 }],
    autoHooks: [{ id: 'h1', x: 485, y: 215, grabRadius: 135 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.62, type: 'cut', id: 'r1' },
      { t: 1.25, type: 'cut', id: 'h1' }
    ]
  }),
  mkLevel(9, 'fabric', '交叉蛛网阵', '四根细绳牵着糖果，仔细看先剪哪边才不会跑偏！', {
    candy: { x: 450, y: 195 },
    monster: { x: 450, y: 510 },
    stars: [{ x: 450, y: 275 }, { x: 450, y: 355 }, { x: 450, y: 430 }],
    ropes: [
      { id: 'r1', x: 240, y: 80 },
      { id: 'r2', x: 660, y: 80 },
      { id: 'r3', x: 250, y: 300 },
      { id: 'r4', x: 650, y: 300 }
    ],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r3' },
      { t: 0.12, type: 'cut', id: 'r4' },
      { t: 0.3, type: 'cut', id: 'r1' },
      { t: 0.32, type: 'cut', id: 'r2' }
    ]
  }),
  mkLevel(10, 'fabric', '高低接力跳', '从高台荡到左处圆环，松手那一刻刚好掉进大嘴！', {
    candy: { x: 625, y: 175 },
    monster: { x: 325, y: 500 },
    stars: [{ x: 525, y: 235 }, { x: 445, y: 265 }, { x: 345, y: 395 }],
    ropes: [{ id: 'r1', x: 495, y: 70 }, { id: 'r2', x: 715, y: 100 }],
    autoHooks: [{ id: 'h1', x: 345, y: 185, grabRadius: 140 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.62, type: 'cut', id: 'r1' },
      { t: 1.4, type: 'cut', id: 'h1' }
    ]
  }),
  mkLevel(11, 'fabric', '双钩大穿梭', '一钩接一钩，把糖果稳稳运过整个绒布盒子！', {
    candy: { x: 225, y: 165 },
    monster: { x: 505, y: 505 },
    stars: [{ x: 335, y: 245 }, { x: 465, y: 315 }, { x: 495, y: 445 }],
    ropes: [{ id: 'r1', x: 345, y: 70 }, { id: 'r2', x: 140, y: 95 }],
    autoHooks: [
      { id: 'h1', x: 430, y: 215, grabRadius: 135 },
      { id: 'h2', x: 500, y: 310, grabRadius: 145 }
    ],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.58, type: 'cut', id: 'r1' },
      { t: 1.05, type: 'cut', id: 'h1' },
      { t: 1.45, type: 'cut', id: 'h2' }
    ]
  }),
  mkLevel(12, 'fabric', '绒布总考官', '交叉绳加自动挂钩，节奏对了就是三星！', {
    candy: { x: 450, y: 155 },
    monster: { x: 450, y: 515 },
    stars: [{ x: 450, y: 235 }, { x: 450, y: 315 }, { x: 450, y: 425 }],
    ropes: [
      { id: 'r1', x: 295, y: 70 },
      { id: 'r2', x: 605, y: 70 },
      { id: 'r3', x: 450, y: 50 }
    ],
    autoHooks: [{ id: 'h1', x: 450, y: 280, grabRadius: 105 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 0.12, type: 'cut', id: 'r2' },
      { t: 0.35, type: 'cut', id: 'r3' },
      { t: 1.0, type: 'cut', id: 'h1' }
    ]
  }),

  // ============ Ch.3 Airbox / Cushions (L13–18) ============
  mkLevel(13, 'airbox', '噗噗小风鼓', '轻点蓝色气囊吹出大风，把悬着的糖果吹进怪兽嘴里！', {
    candy: { x: 320, y: 260 },
    monster: { x: 580, y: 495 },
    stars: [{ x: 420, y: 260 }, { x: 515, y: 315 }, { x: 570, y: 415 }],
    ropes: [{ id: 'r1', x: 320, y: 80 }],
    cushions: [{ id: 'c1', x: 175, y: 265, angle: 0, power: 0.04 }],
    hintActions: [
      { t: 0.2, type: 'puff', id: 'c1' },
      { t: 0.52, type: 'puff', id: 'c1' },
      { t: 0.85, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(14, 'airbox', '向左吹呀吹', '点右边气囊吹出阵风，等糖果摆到最左就剪断！', {
    candy: { x: 580, y: 265 },
    monster: { x: 310, y: 500 },
    stars: [{ x: 475, y: 265 }, { x: 375, y: 315 }, { x: 325, y: 415 }],
    ropes: [{ id: 'r1', x: 580, y: 80 }],
    cushions: [{ id: 'c1', x: 725, y: 265, angle: Math.PI, power: 0.04 }],
    hintActions: [
      { t: 0.2, type: 'puff', id: 'c1' },
      { t: 0.52, type: 'puff', id: 'c1' },
      { t: 0.85, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(15, 'airbox', '双风鼓接力', '先吹左边再吹右边，像打乒乓球一样好玩！', {
    candy: { x: 450, y: 270 },
    monster: { x: 735, y: 495 },
    stars: [{ x: 530, y: 250 }, { x: 615, y: 185 }, { x: 720, y: 390 }],
    ropes: [{ id: 'r1', x: 450, y: 80 }],
    cushions: [
      { id: 'c1', x: 255, y: 275, angle: 0, power: 0.045 },
      { id: 'c2', x: 660, y: 215, angle: Math.PI, power: 0.032 }
    ],
    hintActions: [
      { t: 0.18, type: 'puff', id: 'c1' },
      { t: 0.45, type: 'puff', id: 'c1' },
      { t: 0.72, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(16, 'airbox', '风鼓配挂钩', '用气囊把糖果推向右边，被挂钩抓住再轻松放下！', {
    candy: { x: 295, y: 250 },
    monster: { x: 730, y: 485 },
    stars: [{ x: 390, y: 225 }, { x: 495, y: 280 }, { x: 675, y: 395 }],
    ropes: [{ id: 'r1', x: 295, y: 80 }],
    cushions: [{ id: 'c1', x: 155, y: 250, angle: 0, power: 0.045 }],
    autoHooks: [{ id: 'h1', x: 560, y: 175, grabRadius: 125 }],
    hintActions: [
      { t: 0.2, type: 'puff', id: 'c1' },
      { t: 0.5, type: 'puff', id: 'c1' },
      { t: 0.75, type: 'cut', id: 'r1' },
      { t: 1.38, type: 'cut', id: 'h1' }
    ]
  }),
  mkLevel(17, 'airbox', '上升小旋风', '剪断绳子后，在半空中轻点下方的气囊把糖果托过去！', {
    candy: { x: 300, y: 185 },
    monster: { x: 545, y: 495 },
    stars: [{ x: 345, y: 280 }, { x: 455, y: 310 }, { x: 535, y: 410 }],
    ropes: [{ id: 'r1', x: 300, y: 75 }],
    cushions: [{ id: 'c1', x: 185, y: 350, angle: -0.25, power: 0.045 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 0.45, type: 'puff', id: 'c1' },
      { t: 0.65, type: 'puff', id: 'c1' }
    ]
  }),
  mkLevel(18, 'airbox', '风鼓交响曲', '先切右绳荡起来，再补一口气囊神吹直达终点！', {
    candy: { x: 350, y: 225 },
    monster: { x: 540, y: 500 },
    stars: [{ x: 420, y: 205 }, { x: 515, y: 185 }, { x: 535, y: 400 }],
    ropes: [{ id: 'r1', x: 350, y: 75 }, { id: 'r2', x: 500, y: 95 }],
    cushions: [{ id: 'c1', x: 185, y: 260, angle: 0, power: 0.045 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.25, type: 'puff', id: 'c1' },
      { t: 0.55, type: 'puff', id: 'c1' },
      { t: 0.85, type: 'cut', id: 'r1' }
    ]
  }),

  // ============ Ch.4 Magic Hats (L19–24) ============
  mkLevel(19, 'magic', '魔术传送门', '糖果掉进紫礼帽，就会从另一顶礼帽飞出来啦！', {
    candy: { x: 265, y: 155 },
    monster: { x: 640, y: 500 },
    stars: [{ x: 265, y: 250 }, { x: 640, y: 310 }, { x: 640, y: 410 }],
    ropes: [{ id: 'r1', x: 265, y: 65 }],
    hats: [{ id: 'p1', color: '#9333ea', x1: 265, y1: 350, angle1: -Math.PI / 2, x2: 640, y2: 205, angle2: Math.PI / 2, r: 34 }],
    hintActions: [{ t: 0.1, type: 'cut', id: 'r1' }]
  }),
  mkLevel(20, 'magic', '礼帽喷泉', '掉进下面礼帽后，从高处朝小怪兽方向优雅落下！', {
    candy: { x: 250, y: 165 },
    monster: { x: 750, y: 495 },
    stars: [{ x: 250, y: 270 }, { x: 615, y: 245 }, { x: 725, y: 390 }],
    ropes: [{ id: 'r1', x: 250, y: 65 }, { id: 'r2', x: 405, y: 95 }],
    hats: [{ id: 'p1', color: '#db2777', x1: 250, y1: 400, angle1: -Math.PI / 2, x2: 470, y2: 215, angle2: 0.35, r: 34 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.35, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(21, 'magic', '双重礼帽屋', '穿过两对魔术礼帽，接力飞越大半个糖果盒！', {
    candy: { x: 200, y: 150 },
    monster: { x: 700, y: 505 },
    stars: [{ x: 200, y: 245 }, { x: 450, y: 280 }, { x: 700, y: 405 }],
    ropes: [{ id: 'r1', x: 200, y: 65 }],
    hats: [
      { id: 'p1', color: '#9333ea', x1: 200, y1: 355, angle1: -Math.PI / 2, x2: 450, y2: 185, angle2: Math.PI / 2, r: 34 },
      { id: 'p2', color: '#0ea5e9', x1: 450, y1: 395, angle1: -Math.PI / 2, x2: 700, y2: 195, angle2: Math.PI / 2, r: 34 }
    ],
    hintActions: [{ t: 0.1, type: 'cut', id: 'r1' }]
  }),
  mkLevel(22, 'magic', '风吹进礼帽', '先吹气囊把糖果送进左侧礼帽，再瞬间传送到怪兽头顶！', {
    candy: { x: 450, y: 240 },
    monster: { x: 660, y: 500 },
    stars: [{ x: 355, y: 255 }, { x: 245, y: 315 }, { x: 660, y: 400 }],
    ropes: [{ id: 'r1', x: 450, y: 75 }],
    cushions: [{ id: 'c1', x: 615, y: 240, angle: Math.PI, power: 0.045 }],
    hats: [{ id: 'p1', color: '#d97706', x1: 250, y1: 400, angle1: -Math.PI / 2, x2: 660, y2: 185, angle2: Math.PI / 2, r: 36 }],
    hintActions: [
      { t: 0.18, type: 'puff', id: 'c1' },
      { t: 0.45, type: 'puff', id: 'c1' },
      { t: 0.72, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(23, 'magic', '礼帽挂钩秀', '从右礼帽掉下来会被挂钩稳稳接住，再剪断喂怪兽！', {
    candy: { x: 240, y: 155 },
    monster: { x: 745, y: 495 },
    stars: [{ x: 240, y: 260 }, { x: 540, y: 270 }, { x: 685, y: 390 }],
    ropes: [{ id: 'r1', x: 240, y: 65 }],
    hats: [{ id: 'p1', color: '#7c3aed', x1: 240, y1: 390, angle1: -Math.PI / 2, x2: 525, y2: 175, angle2: Math.PI / 2, r: 34 }],
    autoHooks: [{ id: 'h1', x: 565, y: 220, grabRadius: 130 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 1.0, type: 'cut', id: 'h1' }
    ]
  }),
  mkLevel(24, 'magic', '魔术师终极秀', '斜荡入帽、双门接力、精准落口，魔术满分！', {
    candy: { x: 655, y: 155 },
    monster: { x: 450, y: 505 },
    stars: [{ x: 655, y: 265 }, { x: 245, y: 280 }, { x: 450, y: 405 }],
    ropes: [{ id: 'r1', x: 655, y: 65 }, { id: 'r2', x: 505, y: 95 }],
    hats: [
      { id: 'p1', color: '#9333ea', x1: 655, y1: 390, angle1: -Math.PI / 2, x2: 245, y2: 185, angle2: Math.PI / 2, r: 36 },
      { id: 'p2', color: '#10b981', x1: 245, y1: 400, angle1: -Math.PI / 2, x2: 450, y2: 195, angle2: Math.PI / 2, r: 36 }
    ],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.45, type: 'cut', id: 'r1' }
    ]
  }),

  // ============ Ch.5 Bubbles & Spikes (L25–30) ============
  mkLevel(25, 'spiky', '飘飘大泡泡', '糖果进泡泡后会往上飘！飘到小怪兽正下方再点破泡泡吧！', {
    candy: { x: 450, y: 440 },
    monster: { x: 450, y: 145 },
    stars: [{ x: 450, y: 360 }, { x: 450, y: 285 }, { x: 450, y: 215 }],
    ropes: [{ id: 'r1', x: 450, y: 555 }],
    bubbles: [{ id: 'b1', x: 450, y: 440 }],
    hintActions: [{ t: 0.1, type: 'cut', id: 'r1' }]
  }),
  mkLevel(26, 'spiky', '戳破泡泡吃糖', '先飘上去拿星，到了小怪兽正上方就轻点戳破泡泡！', {
    candy: { x: 450, y: 390 },
    monster: { x: 450, y: 485 },
    stars: [{ x: 450, y: 300 }, { x: 450, y: 225 }, { x: 450, y: 175 }],
    ropes: [{ id: 'r1', x: 450, y: 525 }],
    bubbles: [{ id: 'b1', x: 450, y: 390 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 1.85, type: 'pop' }
    ]
  }),
  mkLevel(27, 'spiky', '绕开小刺猬', '左右都是尖刺！剪断外绳把糖果稳稳荡进中间安全区！', {
    candy: { x: 350, y: 185 },
    monster: { x: 505, y: 500 },
    stars: [{ x: 400, y: 215 }, { x: 455, y: 310 }, { x: 495, y: 415 }],
    ropes: [{ id: 'r1', x: 450, y: 65 }, { id: 'r2', x: 255, y: 95 }],
    spikes: [
      { x: 265, y: 350, r: 22 },
      { x: 635, y: 350, r: 22 }
    ],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r2' },
      { t: 0.5, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(28, 'spiky', '泡泡加风鼓', '用泡泡飘起来后，点左边气囊把泡泡吹到怪兽头顶再戳破！', {
    candy: { x: 295, y: 420 },
    monster: { x: 575, y: 495 },
    stars: [{ x: 295, y: 315 }, { x: 455, y: 255 }, { x: 560, y: 365 }],
    ropes: [{ id: 'r1', x: 295, y: 535 }],
    bubbles: [{ id: 'b1', x: 295, y: 420 }],
    cushions: [{ id: 'c1', x: 145, y: 220, angle: 0, power: 0.036 }],
    spikes: [{ x: 455, y: 420, r: 22 }],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 1.05, type: 'puff', id: 'c1' },
      { t: 1.8, type: 'pop' }
    ]
  }),
  mkLevel(29, 'spiky', '气泡穿越礼帽', '带着糖果进礼帽，从另一侧继续飞跃尖刺！', {
    candy: { x: 250, y: 365 },
    monster: { x: 650, y: 495 },
    stars: [{ x: 250, y: 255 }, { x: 650, y: 300 }, { x: 650, y: 405 }],
    ropes: [{ id: 'r1', x: 250, y: 495 }],
    bubbles: [{ id: 'b1', x: 250, y: 365 }],
    hats: [{ id: 'p1', color: '#f43f5e', x1: 250, y1: 165, angle1: Math.PI / 2, x2: 650, y2: 185, angle2: Math.PI / 2, r: 36 }],
    spikes: [{ x: 450, y: 320, r: 24 }],
    hintActions: [{ t: 0.1, type: 'cut', id: 'r1' }]
  }),
  mkLevel(30, 'spiky', '尖刺盒终极关', '闪避尖刺、巧用风鼓与挂钩，拿下红箱满分评价！', {
    candy: { x: 270, y: 175 },
    monster: { x: 650, y: 500 },
    stars: [{ x: 350, y: 245 }, { x: 475, y: 285 }, { x: 635, y: 410 }],
    ropes: [{ id: 'r1', x: 270, y: 65 }, { id: 'r2', x: 430, y: 80 }],
    cushions: [{ id: 'c1', x: 145, y: 245, angle: 0, power: 0.032 }],
    autoHooks: [{ id: 'h1', x: 625, y: 215, grabRadius: 155 }],
    spikes: [
      { x: 305, y: 420, r: 22 },
      { x: 465, y: 430, r: 22 }
    ],
    hintActions: [
      { t: 0.1, type: 'cut', id: 'r1' },
      { t: 0.4, type: 'puff', id: 'c1' },
      { t: 0.62, type: 'cut', id: 'r2' },
      { t: 1.45, type: 'cut', id: 'h1' }
    ]
  }),

  // ============ Ch.6 Cosmic Gravity (L31–36) ============
  mkLevel(31, 'cosmic', '太空倒转重力', '点紫色重力按钮让糖果往上飞，喂给天花板上的小绿怪！', {
    candy: { x: 450, y: 440 },
    monster: { x: 450, y: 135 },
    stars: [{ x: 450, y: 355 }, { x: 450, y: 280 }, { x: 450, y: 210 }],
    ropes: [{ id: 'r1', x: 450, y: 555 }],
    gravSwitch: { x: 155, y: 310, r: 30 },
    hintActions: [
      { t: 0.1, type: 'gravity' },
      { t: 0.25, type: 'cut', id: 'r1' }
    ]
  }),
  mkLevel(32, 'cosmic', '上下往返拿星', '先反重力飞上去拿星星，再翻回正常重力落进大嘴！', {
    candy: { x: 450, y: 365 },
    monster: { x: 450, y: 505 },
    stars: [{ x: 450, y: 265 }, { x: 450, y: 185 }, { x: 450, y: 435 }],
    ropes: [{ id: 'r1', x: 450, y: 480 }],
    gravSwitch: { x: 745, y: 310, r: 30 },
    hintActions: [
      { t: 0.1, type: 'gravity' },
      { t: 0.2, type: 'cut', id: 'r1' },
      { t: 0.85, type: 'gravity' }
    ]
  }),
  mkLevel(33, 'cosmic', '星际礼帽跃迁', '倒转重力飞进上方礼帽，从右侧再正常落入怪兽怀抱！', {
    candy: { x: 245, y: 425 },
    monster: { x: 655, y: 505 },
    stars: [{ x: 245, y: 310 }, { x: 655, y: 295 }, { x: 655, y: 410 }],
    ropes: [{ id: 'r1', x: 245, y: 540 }],
    hats: [{ id: 'p1', color: '#38bdf8', x1: 245, y1: 165, angle1: Math.PI / 2, x2: 655, y2: 180, angle2: Math.PI / 2, r: 36 }],
    gravSwitch: { x: 450, y: 310, r: 30 },
    hintActions: [
      { t: 0.1, type: 'gravity' },
      { t: 0.22, type: 'cut', id: 'r1' },
      { t: 1.05, type: 'gravity' }
    ]
  }),
  mkLevel(34, 'cosmic', '失重风鼓舞', '重力翻转加风鼓推进，像宇航员一样优雅转弯！', {
    candy: { x: 290, y: 430 },
    monster: { x: 445, y: 125 },
    stars: [{ x: 290, y: 305 }, { x: 365, y: 225 }, { x: 420, y: 155 }],
    ropes: [{ id: 'r1', x: 290, y: 540 }],
    cushions: [{ id: 'c1', x: 145, y: 265, angle: 0, power: 0.048 }],
    gravSwitch: { x: 755, y: 360, r: 30 },
    spikes: [{ x: 450, y: 420, r: 22 }],
    hintActions: [
      { t: 0.1, type: 'gravity' },
      { t: 0.22, type: 'cut', id: 'r1' },
      { t: 0.72, type: 'puff', id: 'c1' },
      { t: 0.95, type: 'puff', id: 'c1' }
    ]
  }),
  mkLevel(35, 'cosmic', '星云双门大逃脱', '翻转重力穿过星际双门，最后再切回重力稳稳入嘴！', {
    candy: { x: 205, y: 435 },
    monster: { x: 695, y: 505 },
    stars: [{ x: 205, y: 305 }, { x: 450, y: 280 }, { x: 695, y: 405 }],
    ropes: [{ id: 'r1', x: 205, y: 540 }],
    hats: [
      { id: 'p1', color: '#a855f7', x1: 205, y1: 165, angle1: Math.PI / 2, x2: 450, y2: 185, angle2: Math.PI / 2, r: 36 },
      { id: 'p2', color: '#f59e0b', x1: 450, y1: 405, angle1: -Math.PI / 2, x2: 695, y2: 185, angle2: Math.PI / 2, r: 36 }
    ],
    gravSwitch: { x: 330, y: 310, r: 28 },
    hintActions: [
      { t: 0.1, type: 'gravity' },
      { t: 0.22, type: 'cut', id: 'r1' },
      { t: 1.0, type: 'gravity' }
    ]
  }),
  mkLevel(36, 'cosmic', '糖果宇宙大王', '终极大考！集齐重力开关、风鼓、礼帽与挂钩，你是最强小天才！', {
    candy: { x: 235, y: 425 },
    monster: { x: 675, y: 505 },
    stars: [{ x: 235, y: 300 }, { x: 480, y: 310 }, { x: 635, y: 430 }],
    ropes: [{ id: 'r1', x: 235, y: 540 }],
    hats: [{ id: 'p1', color: '#38bdf8', x1: 235, y1: 160, angle1: Math.PI / 2, x2: 475, y2: 175, angle2: Math.PI / 2, r: 36 }],
    cushions: [{ id: 'c1', x: 350, y: 290, angle: 0, power: 0.04 }],
    autoHooks: [{ id: 'h1', x: 640, y: 280, grabRadius: 145 }],
    gravSwitch: { x: 130, y: 155, r: 28 },
    spikes: [{ x: 475, y: 465, r: 22 }],
    hintActions: [
      { t: 0.1, type: 'gravity' },
      { t: 0.22, type: 'cut', id: 'r1' },
      { t: 1.0, type: 'gravity' },
      { t: 1.08, type: 'puff', id: 'c1' },
      { t: 1.25, type: 'puff', id: 'c1' },
      { t: 1.55, type: 'cut', id: 'h1' }
    ]
  })
];
