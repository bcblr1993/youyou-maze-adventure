export const WORLD_W = 960;
export const WORLD_H = 560;
export const BALL_RADIUS = 20;
export const STROKE_THICKNESS = 10;
export const SKETCH_STORAGE_KEY = 'youyou_sketch_v1';

export const SKETCH_PENS = {
  wood: {
    id: 'wood',
    name: '木头笔',
    emoji: '🪵',
    color: '#C27A3E',
    stroke: '#5C3317',
    desc: '实心落重力：能搭桥、砸开关、压跷跷板'
  },
  jelly: {
    id: 'jelly',
    name: '果冻笔',
    emoji: '🍓',
    color: '#E84A7F',
    stroke: '#8F1D48',
    desc: '粘在空中不掉落：撞上去 Duang 弹高高'
  },
  balloon: {
    id: 'balloon',
    name: '气球笔',
    emoji: '☁️',
    color: '#3B9AE1',
    stroke: '#1B5E9E',
    desc: '自动往上飘：画云朵电梯托起球球'
  }
};

export const SKETCH_PEN_ORDER = ['wood', 'jelly', 'balloon'];

export const SKETCH_CHAPTERS = [
  {
    id: 'garden',
    name: '积木花园',
    emoji: '🪵',
    range: '第 1–6 关',
    subtitle: '木头画笔 · 搭桥修坡压机关'
  },
  {
    id: 'circus',
    name: '弹跳马戏团',
    emoji: '🍓',
    range: '第 7–12 关',
    subtitle: '解锁果冻笔 · Duang 弹跃高墙'
  },
  {
    id: 'cloud',
    name: '云端气球城',
    emoji: '☁️',
    range: '第 13–18 关',
    subtitle: '解锁气球笔 · 浮空云梯巧搬运'
  },
  {
    id: 'clockwork',
    name: '奇幻机关堡',
    emoji: '⚙️',
    range: '第 19–24 关',
    subtitle: '风扇 · 传送门 · 跷跷板三笔大显身手'
  },
  {
    id: 'reunion',
    name: '亲子团圆赛',
    emoji: '👨‍👦',
    range: '第 25–30 关',
    subtitle: '佑佑与爸爸双球重逢 · 脑洞大挑战'
  },
  {
    id: 'master',
    name: '星际机关大师赛',
    emoji: '🚀',
    range: '第 31–36 关',
    subtitle: '三笔联协 · 弹球翘板传送门终极秀'
  }
];

export const SANDBOX_TOOLS = [
  { id: 'platform', name: '地板', emoji: '🧱' },
  { id: 'star', name: '星星', emoji: '⭐' },
  { id: 'seesaw', name: '跷跷板', emoji: '⚖️' },
  { id: 'fan', name: '风扇', emoji: '💨' },
  { id: 'bumper', name: '弹球', emoji: '🔴' },
  { id: 'spike', name: '尖刺', emoji: '🔺' },
  { id: 'eraseItem', name: '删物件', emoji: '🧹' }
];

export function createDefaultSandboxLevel() {
  return {
    id: 0,
    chapter: 'sandbox',
    title: '我的机关游乐场',
    tip: '拖放喜欢的机关，点「试玩画线」就能亲自挑战啦！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 1200,
    maxInk: 2400,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 150 }],
    goal: { x: 820, y: 400, r: 34 },
    stars: [
      { x: 460, y: 270 },
      { x: 640, y: 340 },
      { x: 750, y: 410 }
    ],
    platforms: [
      { x: 170, y: 230, w: 220, h: 24, angle: 0.14 },
      { x: 780, y: 460, w: 240, h: 26, angle: 0.02 }
    ],
    switches: [],
    gates: [],
    seesaws: [],
    fans: [],
    portals: [],
    hazards: [],
    boulders: [],
    bumpers: [],
    hintStrokes: []
  };
}

export const SKETCH_LEVELS = [
  // ==================== 第 1 章：积木花园 (1-6) ====================
  {
    id: 1,
    chapter: 'garden',
    title: '第一座小木桥',
    tip: '在左右草地之间一笔画出下坡小木桥（两头搭住就稳，不用画桥墩），让佑佑滚到小旗子！',
    pens: ['wood'],
    parInk: 440,
    maxInk: 1400,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 240 }],
    goal: { x: 810, y: 325, r: 34 },
    stars: [
      { x: 350, y: 292 },
      { x: 485, y: 308 },
      { x: 630, y: 325 }
    ],
    platforms: [
      { x: 190, y: 310, w: 260, h: 28, angle: 0.12 },
      { x: 750, y: 365, w: 280, h: 28, angle: 0.04 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[275, 296], [460, 320], [655, 340]] }
    ]
  },
  {
    id: 2,
    chapter: 'garden',
    title: '滑梯大拐弯',
    tip: '佑佑从高台滑下来啦，在下面画一道长斜坡接住他！',
    pens: ['wood'],
    parInk: 480,
    maxInk: 1500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 110 }],
    goal: { x: 820, y: 422, r: 34 },
    stars: [
      { x: 390, y: 400 },
      { x: 540, y: 414 },
      { x: 695, y: 428 }
    ],
    platforms: [
      { x: 180, y: 190, w: 220, h: 24, angle: 0.22 },
      { x: 270, y: 440, w: 180, h: 24, angle: 0 },
      { x: 760, y: 465, w: 260, h: 28, angle: 0.035 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[245, 418], [450, 434], [670, 443]] }
    ]
  },
  {
    id: 3,
    chapter: 'garden',
    title: '别掉进大水坑',
    tip: '中间有尖刺陷阱！画一道结实的木桥安全跨过去',
    pens: ['wood'],
    parInk: 450,
    maxInk: 1500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 240 }],
    goal: { x: 810, y: 325, r: 34 },
    stars: [
      { x: 350, y: 292 },
      { x: 485, y: 308 },
      { x: 630, y: 325 }
    ],
    platforms: [
      { x: 190, y: 310, w: 260, h: 28, angle: 0.12 },
      { x: 500, y: 470, w: 320, h: 26, angle: 0 },
      { x: 750, y: 365, w: 280, h: 28, angle: 0.04 }
    ],
    hazards: [
      { kind: 'spike', x: 500, y: 446, w: 250, h: 22 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[275, 296], [460, 320], [655, 340]] }
    ]
  },
  {
    id: 4,
    chapter: 'garden',
    title: '画个重锤砸开关',
    tip: '右边大门关着！在绿色按钮上方画块大木头压下开关吧',
    pens: ['wood'],
    parInk: 300,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 130, y: 270 }],
    goal: { x: 805, y: 398, r: 34 },
    stars: [
      { x: 365, y: 368 },
      { x: 540, y: 382 },
      { x: 740, y: 394 }
    ],
    platforms: [
      { x: 190, y: 355, w: 260, h: 26, angle: 0.12 },
      { x: 580, y: 415, w: 660, h: 28, angle: 0.08 },
      { x: 460, y: 220, w: 160, h: 20, angle: 0 },
      { x: 390, y: 202, w: 16, h: 22, angle: 0 },
      { x: 530, y: 202, w: 16, h: 22, angle: 0 }
    ],
    switches: [
      { id: 'sw4', x: 460, y: 202, w: 58, h: 16, targetGateId: 'g4' }
    ],
    gates: [
      { id: 'g4', x: 690, y: 345, w: 22, h: 120 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[425, 130], [495, 130], [495, 165], [425, 165], [425, 130]] }
    ]
  },
  {
    id: 5,
    chapter: 'garden',
    title: '安全小雨伞',
    tip: '天上会掉大石头！在两个小木桩上画个斜屋顶挡住滚石吧',
    pens: ['wood'],
    parInk: 260,
    maxInk: 1700,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 280 }],
    goal: { x: 805, y: 398, r: 34 },
    stars: [
      { x: 370, y: 368 },
      { x: 530, y: 382 },
      { x: 700, y: 392 }
    ],
    platforms: [
      { x: 185, y: 350, w: 240, h: 26, angle: 0.12 },
      { x: 600, y: 415, w: 620, h: 28, angle: 0.08 },
      { x: 480, y: 120, w: 120, h: 18, angle: 0.2 },
      { x: 415, y: 255, w: 38, h: 18, angle: 0 },
      { x: 575, y: 255, w: 38, h: 18, angle: 0 }
    ],
    boulders: [
      { x: 485, y: 80, r: 28 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[398, 236], [495, 212], [592, 236]] }
    ]
  },
  {
    id: 6,
    chapter: 'garden',
    title: '双层积木折返跑',
    tip: '佑佑往右滚会撞墙，画两座长斜梯送他拐弯回到左下角终点！',
    pens: ['wood'],
    parInk: 780,
    maxInk: 1800,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 175, y: 90 }],
    goal: { x: 175, y: 440, r: 34 },
    stars: [
      { x: 480, y: 180 },
      { x: 745, y: 210 },
      { x: 470, y: 385 }
    ],
    platforms: [
      { x: 245, y: 165, w: 300, h: 24, angle: 0.22 },
      { x: 735, y: 248, w: 180, h: 20, angle: 0.12 },
      { x: 760, y: 348, w: 230, h: 24, angle: -0.24 },
      { x: 885, y: 268, w: 24, h: 180, angle: 0 },
      { x: 240, y: 482, w: 340, h: 28, angle: -0.06 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[345, 185], [515, 212], [670, 232]] },
      { pen: 'wood', points: [[665, 366], [500, 412], [335, 456]] }
    ]
  },

  // ==================== 第 2 章：弹跳马戏团 (7-12) ====================
  {
    id: 7,
    chapter: 'circus',
    title: '初遇果冻蹦床',
    tip: '选🍓果冻笔，在沟底画一块向右下斜的蹦床，把佑佑弹过高墙！',
    pens: ['wood', 'jelly'],
    parInk: 220,
    maxInk: 1500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 170 }],
    goal: { x: 810, y: 358, r: 34 },
    stars: [
      { x: 350, y: 310 },
      { x: 500, y: 185 },
      { x: 680, y: 315 }
    ],
    platforms: [
      { x: 170, y: 235, w: 220, h: 24, angle: 0.16 },
      { x: 500, y: 380, w: 30, h: 240, angle: 0 },
      { x: 755, y: 400, w: 330, h: 26, angle: 0.03 },
      { x: 910, y: 330, w: 24, h: 150, angle: 0 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[305, 352], [415, 382]] }
    ]
  },
  {
    id: 8,
    chapter: 'circus',
    title: '果冻大灌篮',
    tip: '画一块向右下倾斜的果冻弹板，一跳直达高台篮筐！',
    pens: ['wood', 'jelly'],
    parInk: 240,
    maxInk: 1500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 150, y: 120 }],
    goal: { x: 790, y: 205, r: 34 },
    stars: [
      { x: 340, y: 315 },
      { x: 520, y: 185 },
      { x: 690, y: 190 }
    ],
    platforms: [
      { x: 180, y: 190, w: 200, h: 24, angle: 0.22 },
      { x: 705, y: 255, w: 350, h: 24, angle: 0.03 },
      { x: 895, y: 190, w: 24, h: 140, angle: 0 },
      { x: 500, y: 505, w: 480, h: 26, angle: 0 }
    ],
    hazards: [
      { kind: 'lava', x: 500, y: 484, w: 460, h: 18 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[305, 370], [405, 392]] }
    ]
  },
  {
    id: 9,
    chapter: 'circus',
    title: '连续二连跳',
    tip: '画两块向右下斜的空中果冻，像青蛙一样“Duang-Duang”跳过去！',
    pens: ['wood', 'jelly'],
    parInk: 320,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 120, y: 180 }],
    goal: { x: 830, y: 300, r: 34 },
    stars: [
      { x: 305, y: 305 },
      { x: 505, y: 245 },
      { x: 735, y: 270 }
    ],
    platforms: [
      { x: 145, y: 250, w: 170, h: 24, angle: 0.18 },
      { x: 800, y: 345, w: 240, h: 26, angle: 0.03 },
      { x: 925, y: 265, w: 24, h: 170, angle: 0 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[250, 355], [360, 385]] },
      { pen: 'jelly', points: [[465, 325], [585, 355]] }
    ]
  },
  {
    id: 10,
    chapter: 'circus',
    title: '弹球碰碰乐',
    tip: '利用中间的红色小弹球，画条果冻弹板把佑佑碰进终点！',
    pens: ['wood', 'jelly'],
    parInk: 300,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 150 }],
    goal: { x: 825, y: 338, r: 34 },
    stars: [
      { x: 340, y: 305 },
      { x: 510, y: 195 },
      { x: 715, y: 295 }
    ],
    platforms: [
      { x: 165, y: 220, w: 190, h: 24, angle: 0.2 },
      { x: 785, y: 385, w: 270, h: 26, angle: 0.03 },
      { x: 920, y: 300, w: 24, h: 180, angle: 0 }
    ],
    bumpers: [
      { x: 505, y: 235, r: 26, impulse: 10.5 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[280, 345], [395, 378]] }
    ]
  },
  {
    id: 11,
    chapter: 'circus',
    title: '反墙回旋镖',
    tip: '竖着画一堵果冻墙，把滚出来的球反弹回左下角终点！',
    pens: ['wood', 'jelly'],
    parInk: 320,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 180, y: 100 }],
    goal: { x: 185, y: 422, r: 34 },
    stars: [
      { x: 470, y: 185 },
      { x: 545, y: 280 },
      { x: 380, y: 425 }
    ],
    platforms: [
      { x: 300, y: 170, w: 340, h: 24, angle: 0.16 },
      { x: 290, y: 470, w: 440, h: 28, angle: -0.04 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[575, 225], [550, 355]] }
    ]
  },
  {
    id: 12,
    chapter: 'circus',
    title: '马戏团大飞跃',
    tip: '避开烫烫熔岩！连续画两块果冻弹板越过火坑冲进终点',
    pens: ['wood', 'jelly'],
    parInk: 340,
    maxInk: 1700,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 125, y: 210 }],
    goal: { x: 825, y: 250, r: 34 },
    stars: [
      { x: 330, y: 335 },
      { x: 525, y: 225 },
      { x: 720, y: 235 }
    ],
    platforms: [
      { x: 155, y: 275, w: 180, h: 24, angle: 0.16 },
      { x: 520, y: 495, w: 340, h: 26, angle: 0 },
      { x: 800, y: 295, w: 230, h: 24, angle: -0.04 },
      { x: 905, y: 220, w: 24, h: 160, angle: 0 }
    ],
    hazards: [
      { kind: 'lava', x: 520, y: 474, w: 320, h: 18 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[265, 370], [375, 400]] },
      { pen: 'jelly', points: [[495, 315], [605, 342]] }
    ]
  },

  // ==================== 第 3 章：云端气球城 (13-18) ====================
  {
    id: 13,
    chapter: 'cloud',
    title: '会飞的云朵电梯',
    tip: '选☁️气球笔！在佑佑脚下画朵小云船托他升空，再搭桥进终点！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 520,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 220, y: 390 }],
    goal: { x: 790, y: 245, r: 34 },
    stars: [
      { x: 245, y: 290 },
      { x: 465, y: 215 },
      { x: 645, y: 245 }
    ],
    platforms: [
      { x: 220, y: 455, w: 180, h: 26, angle: 0 },
      { x: 295, y: 345, w: 24, h: 210, angle: 0 },
      { x: 380, y: 245, w: 160, h: 20, angle: 0.14 },
      { x: 745, y: 290, w: 250, h: 24, angle: 0.03 }
    ],
    bumpers: [],
    hintStrokes: [
      { pen: 'balloon', points: [[165, 412], [220, 424], [275, 434]] },
      { pen: 'wood', points: [[405, 240], [535, 265], [655, 280]] }
    ]
  },
  {
    id: 14,
    chapter: 'cloud',
    title: '救出深井里的球',
    tip: '佑佑掉在井底了！用气球云托着他升出井口，再搭桥滚向终点',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 560,
    maxInk: 1800,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 220, y: 430 }],
    goal: { x: 805, y: 252, r: 34 },
    stars: [
      { x: 245, y: 310 },
      { x: 460, y: 220 },
      { x: 675, y: 245 }
    ],
    platforms: [
      { x: 220, y: 490, w: 180, h: 26, angle: 0 },
      { x: 120, y: 350, w: 26, h: 300, angle: 0 },
      { x: 320, y: 375, w: 26, h: 240, angle: 0 },
      { x: 395, y: 245, w: 160, h: 20, angle: 0.14 },
      { x: 765, y: 295, w: 240, h: 26, angle: 0.03 }
    ],
    bumpers: [],
    hintStrokes: [
      { pen: 'balloon', points: [[165, 452], [220, 464], [275, 474]] },
      { pen: 'wood', points: [[420, 240], [555, 265], [695, 280]] }
    ]
  },
  {
    id: 15,
    chapter: 'cloud',
    title: '气球吊走大石头',
    tip: '巨石堵在路中间！用气球云从石头下面把它顶上天吧',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 340,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 130, y: 300 }],
    goal: { x: 765, y: 390, r: 34 },
    stars: [
      { x: 345, y: 365 },
      { x: 520, y: 378 },
      { x: 700, y: 390 }
    ],
    platforms: [
      { x: 185, y: 375, w: 240, h: 26, angle: 0.12 },
      { x: 600, y: 415, w: 580, h: 28, angle: 0.08 }
    ],
    boulders: [
      { x: 515, y: 315, r: 38 }
    ],
    hintStrokes: [
      { pen: 'balloon', points: [[455, 378], [515, 384], [575, 378]] }
    ]
  },
  {
    id: 16,
    chapter: 'cloud',
    title: '云端电梯接果冻',
    tip: '先坐气球云升到二楼，滚下来踩中果冻弹进高处终点！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 440,
    maxInk: 1700,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 195, y: 400 }],
    goal: { x: 825, y: 262, r: 34 },
    stars: [
      { x: 225, y: 300 },
      { x: 480, y: 225 },
      { x: 700, y: 230 }
    ],
    platforms: [
      { x: 195, y: 465, w: 180, h: 26, angle: 0 },
      { x: 270, y: 355, w: 24, h: 200, angle: 0 },
      { x: 355, y: 245, w: 160, h: 20, angle: 0.2 },
      { x: 800, y: 310, w: 220, h: 26, angle: 0.03 },
      { x: 920, y: 235, w: 24, h: 160, angle: 0 }
    ],
    bumpers: [],
    hintStrokes: [
      { pen: 'balloon', points: [[140, 418], [195, 430], [250, 440]] },
      { pen: 'jelly', points: [[465, 340], [580, 370]] }
    ]
  },
  {
    id: 17,
    chapter: 'cloud',
    title: '天空开关钥匙',
    tip: '绿色按钮装在天花板下面！画朵气球云飘上去顶住它',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 380,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 310 }],
    goal: { x: 820, y: 392, r: 34 },
    stars: [
      { x: 360, y: 368 },
      { x: 540, y: 382 },
      { x: 720, y: 392 }
    ],
    platforms: [
      { x: 185, y: 375, w: 230, h: 26, angle: 0.12 },
      { x: 605, y: 415, w: 590, h: 28, angle: 0.065 },
      { x: 470, y: 130, w: 150, h: 22, angle: 0 }
    ],
    switches: [
      { id: 'sw17', x: 470, y: 155, w: 62, h: 16, targetGateId: 'g17' }
    ],
    gates: [
      { id: 'g17', x: 690, y: 345, w: 22, h: 120 }
    ],
    hintStrokes: [
      { pen: 'balloon', points: [[425, 250], [470, 255], [515, 250]] },
      { pen: 'wood', points: [[280, 370], [345, 385], [410, 396]] }
    ]
  },
  {
    id: 18,
    chapter: 'cloud',
    title: '穿越尖刺峡谷',
    tip: '下面满地尖刺！乘气球云飞到高处，再搭木桥滑向终点！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 540,
    maxInk: 1800,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 185, y: 310 }],
    goal: { x: 825, y: 245, r: 34 },
    stars: [
      { x: 210, y: 225 },
      { x: 495, y: 215 },
      { x: 690, y: 245 }
    ],
    platforms: [
      { x: 185, y: 380, w: 180, h: 26, angle: 0 },
      { x: 260, y: 285, w: 24, h: 180, angle: 0 },
      { x: 345, y: 210, w: 160, h: 20, angle: 0.14 },
      { x: 795, y: 285, w: 230, h: 26, angle: 0.03 },
      { x: 500, y: 505, w: 360, h: 26, angle: 0 }
    ],
    bumpers: [],
    hazards: [
      { kind: 'spike', x: 500, y: 482, w: 330, h: 22 }
    ],
    hintStrokes: [
      { pen: 'balloon', points: [[130, 336], [185, 348], [240, 358]] },
      { pen: 'wood', points: [[340, 200], [535, 236], [725, 270]] }
    ]
  },

  // ==================== 第 4 章：奇幻机关堡 (19-24) ====================
  {
    id: 19,
    chapter: 'clockwork',
    title: '魔法翘翘板',
    tip: '翘翘板歪在左边！在右边高空画块大重物砸下来压成滑梯滚过去',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 420,
    maxInk: 1700,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 295, y: 275 }],
    goal: { x: 785, y: 455, r: 34 },
    stars: [
      { x: 410, y: 280 },
      { x: 540, y: 380 },
      { x: 695, y: 452 }
    ],
    platforms: [
      { x: 220, y: 350, w: 60, h: 18, angle: 0 },
      { x: 195, y: 285, w: 20, h: 110, angle: 0 },
      { x: 475, y: 390, w: 32, h: 16, angle: 0 },
      { x: 725, y: 495, w: 320, h: 26, angle: 0.04 }
    ],
    seesaws: [
      { x: 365, y: 310, len: 290, thickness: 14, angle: -0.08 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[465, 125], [505, 125], [505, 165], [465, 165], [465, 125]] }
    ]
  },
  {
    id: 20,
    chapter: 'clockwork',
    title: '大风车吹呀吹',
    tip: '风扇往右吹！画块小桥帮佑佑飞进强风气流直达终点',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 280,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 200 }],
    goal: { x: 830, y: 303, r: 34 },
    stars: [
      { x: 365, y: 265 },
      { x: 545, y: 260 },
      { x: 715, y: 295 }
    ],
    platforms: [
      { x: 170, y: 265, w: 200, h: 24, angle: 0.14 },
      { x: 800, y: 350, w: 240, h: 26, angle: 0.03 },
      { x: 925, y: 175, w: 24, h: 350, angle: 0 }
    ],
    fans: [
      { x: 490, y: 275, w: 390, h: 200, dirX: 1.0, dirY: -0.58, power: 0.0019 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[180, 248], [305, 278]] }
    ]
  },
  {
    id: 21,
    chapter: 'clockwork',
    title: '时空传送门',
    tip: '滚进蓝色传送门就会从橙色门飞出来！搭好斜坡接住两头',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 460,
    maxInk: 1600,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 140, y: 155 }],
    goal: { x: 830, y: 405, r: 34 },
    stars: [
      { x: 280, y: 218 },
      { x: 545, y: 240 },
      { x: 725, y: 395 }
    ],
    platforms: [
      { x: 200, y: 235, w: 260, h: 24, angle: 0.14 },
      { x: 390, y: 274, w: 80, h: 20, angle: 0 },
      { x: 550, y: 320, w: 120, h: 22, angle: 0.25 },
      { x: 775, y: 455, w: 280, h: 26, angle: 0.03 }
    ],
    portals: [
      { id: 'p21a', x: 390, y: 240, r: 26, targetX: 545, targetY: 195, color: '#2563EB' },
      { id: 'p21b', x: 545, y: 195, r: 26, targetX: 390, targetY: 240, color: '#EA580C' }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[280, 232], [385, 256]] },
      { pen: 'wood', points: [[590, 324], [655, 392], [715, 436]] }
    ]
  },
  {
    id: 22,
    chapter: 'clockwork',
    title: '逆风小斜坡',
    tip: '中间有向上的强风！搭座桥让佑佑冲进上升气流飞上高台',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 420,
    maxInk: 1700,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 150, y: 310 }],
    goal: { x: 815, y: 175, r: 34 },
    stars: [
      { x: 365, y: 350 },
      { x: 500, y: 240 },
      { x: 675, y: 175 }
    ],
    platforms: [
      { x: 185, y: 375, w: 220, h: 24, angle: 0.12 },
      { x: 410, y: 410, w: 140, h: 22, angle: -0.12 },
      { x: 775, y: 220, w: 250, h: 24, angle: 0.03 },
      { x: 740, y: 45, w: 380, h: 22, angle: 0 },
      { x: 915, y: 120, w: 24, h: 260, angle: 0 }
    ],
    fans: [
      { x: 560, y: 290, w: 320, h: 310, dirX: 0.42, dirY: -1.18, power: 0.0021 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[250, 365], [385, 392]] }
    ]
  },
  {
    id: 23,
    chapter: 'clockwork',
    title: '双重机关阵',
    tip: '画木块压下开关开门，再搭小桥让佑佑滚进传送门！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 440,
    maxInk: 1800,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 130, y: 300 }],
    goal: { x: 840, y: 212, r: 34 },
    stars: [
      { x: 340, y: 365 },
      { x: 560, y: 382 },
      { x: 750, y: 205 }
    ],
    platforms: [
      { x: 180, y: 375, w: 220, h: 26, angle: 0.12 },
      { x: 470, y: 415, w: 460, h: 28, angle: 0.035 },
      { x: 340, y: 215, w: 160, h: 20, angle: 0 },
      { x: 268, y: 197, w: 16, h: 22, angle: 0 },
      { x: 412, y: 197, w: 16, h: 22, angle: 0 },
      { x: 805, y: 260, w: 220, h: 24, angle: 0.03 }
    ],
    switches: [
      { id: 'sw23', x: 340, y: 197, w: 56, h: 16, targetGateId: 'g23' }
    ],
    gates: [
      { id: 'g23', x: 480, y: 340, w: 22, h: 120 }
    ],
    portals: [
      { id: 'p23a', x: 635, y: 375, r: 26, targetX: 745, targetY: 195, color: '#2563EB' },
      { id: 'p23b', x: 745, y: 195, r: 26, targetX: 635, targetY: 375, color: '#EA580C' }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[305, 130], [375, 130], [375, 165], [305, 165], [305, 130]] },
      { pen: 'wood', points: [[250, 366], [365, 396]] }
    ]
  },
  {
    id: 24,
    chapter: 'clockwork',
    title: '神笔大师总测验',
    tip: '用果冻跳到上方平台，再借风扇顺风冲进最后的皇冠终点！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 460,
    maxInk: 1800,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 130, y: 280 }],
    goal: { x: 835, y: 180, r: 34 },
    stars: [
      { x: 340, y: 315 },
      { x: 525, y: 185 },
      { x: 715, y: 175 }
    ],
    platforms: [
      { x: 160, y: 345, w: 190, h: 24, angle: 0.14 },
      { x: 520, y: 242, w: 185, h: 22, angle: 0.03 },
      { x: 810, y: 225, w: 220, h: 24, angle: 0.03 },
      { x: 500, y: 505, w: 460, h: 26, angle: 0 }
    ],
    hazards: [
      { kind: 'spike', x: 500, y: 482, w: 430, h: 22 }
    ],
    fans: [
      { x: 615, y: 190, w: 280, h: 150, dirX: 1.25, dirY: -0.35, power: 0.0024 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[260, 390], [365, 420]] },
      { pen: 'jelly', points: [[615, 255], [705, 245]] }
    ]
  },

  // ==================== 第 5 章：亲子团圆赛 (25-30) ====================
  {
    id: 25,
    chapter: 'reunion',
    title: '爸爸和佑佑汇合',
    tip: '画两座小斜桥，让两边滑下来的爸爸和佑佑滚到一起抱抱！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 380,
    maxInk: 1600,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 145, y: 200 },
      { id: 'baba', x: 815, y: 200 }
    ],
    stars: [
      { x: 320, y: 325 },
      { x: 480, y: 375 },
      { x: 640, y: 325 }
    ],
    platforms: [
      { x: 185, y: 270, w: 220, h: 24, angle: 0.18 },
      { x: 775, y: 270, w: 220, h: 24, angle: -0.18 },
      { x: 480, y: 410, w: 320, h: 26, angle: 0 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[275, 295], [370, 365]] },
      { pen: 'wood', points: [[685, 295], [590, 365]] }
    ]
  },
  {
    id: 26,
    chapter: 'reunion',
    title: '飞越彩虹去抱抱',
    tip: '佑佑在楼上，爸爸在楼下！画一道长木滑梯让他们重逢',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 560,
    maxInk: 1700,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 150, y: 120 },
      { id: 'baba', x: 790, y: 400 }
    ],
    stars: [
      { x: 380, y: 245 },
      { x: 540, y: 340 },
      { x: 705, y: 420 }
    ],
    platforms: [
      { x: 185, y: 190, w: 240, h: 24, angle: 0.18 },
      { x: 480, y: 328, w: 150, h: 22, angle: 0.25 },
      { x: 750, y: 460, w: 280, h: 26, angle: 0 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[260, 198], [430, 290]] },
      { pen: 'wood', points: [[525, 330], [670, 434]] }
    ]
  },
  {
    id: 27,
    chapter: 'reunion',
    title: '双向果冻大跳跃',
    tip: '爸爸和佑佑被隔开了！左右各画一块果冻把他们弹到中间碰头',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 340,
    maxInk: 1700,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 140, y: 165 },
      { id: 'baba', x: 820, y: 165 }
    ],
    stars: [
      { x: 300, y: 270 },
      { x: 480, y: 215 },
      { x: 660, y: 270 }
    ],
    platforms: [
      { x: 160, y: 230, w: 180, h: 24, angle: 0.2 },
      { x: 800, y: 230, w: 180, h: 24, angle: -0.2 },
      { x: 480, y: 270, w: 230, h: 24, angle: 0 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[245, 345], [350, 378]] },
      { pen: 'jelly', points: [[715, 345], [610, 378]] }
    ]
  },
  {
    id: 28,
    chapter: 'reunion',
    title: '云朵接爸爸回家',
    tip: '爸爸在谷底！画气球云把爸爸托上二楼和佑佑见面',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 520,
    maxInk: 1700,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 760, y: 175 },
      { id: 'baba', x: 220, y: 400 }
    ],
    stars: [
      { x: 245, y: 290 },
      { x: 455, y: 215 },
      { x: 645, y: 215 }
    ],
    platforms: [
      { x: 220, y: 455, w: 180, h: 26, angle: 0 },
      { x: 295, y: 345, w: 24, h: 210, angle: 0 },
      { x: 380, y: 245, w: 160, h: 20, angle: 0.14 },
      { x: 740, y: 270, w: 260, h: 24, angle: -0.04 }
    ],
    bumpers: [],
    hintStrokes: [
      { pen: 'balloon', points: [[165, 412], [220, 424], [275, 434]] },
      { pen: 'wood', points: [[405, 240], [525, 255], [645, 260]] }
    ]
  },
  {
    id: 29,
    chapter: 'reunion',
    title: '爸爸开门救佑佑',
    tip: '佑佑被门挡住了！在左边按钮上画木块开门，就能滚到一起啦',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 340,
    maxInk: 1800,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 150, y: 300 },
      { id: 'baba', x: 800, y: 300 }
    ],
    stars: [
      { x: 350, y: 375 },
      { x: 520, y: 375 },
      { x: 680, y: 375 }
    ],
    platforms: [
      { x: 480, y: 410, w: 760, h: 28, angle: 0 },
      { x: 185, y: 355, w: 190, h: 24, angle: 0.22 },
      { x: 775, y: 355, w: 190, h: 24, angle: -0.22 },
      { x: 320, y: 205, w: 160, h: 20, angle: 0 },
      { x: 248, y: 187, w: 16, h: 22, angle: 0 },
      { x: 392, y: 187, w: 16, h: 22, angle: 0 }
    ],
    switches: [
      { id: 'sw29', x: 320, y: 187, w: 58, h: 16, targetGateId: 'g29' }
    ],
    gates: [
      { id: 'g29', x: 480, y: 335, w: 22, h: 120 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[285, 120], [355, 120], [355, 155], [285, 155], [285, 120]] }
    ]
  },
  {
    id: 30,
    chapter: 'reunion',
    title: '星光总决赛！',
    tip: '终极关卡！借助传送门与滑梯，让父子跨过峡谷大团圆！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 480,
    maxInk: 1900,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 135, y: 145 },
      { id: 'baba', x: 825, y: 380 }
    ],
    stars: [
      { x: 310, y: 220 },
      { x: 550, y: 240 },
      { x: 705, y: 395 }
    ],
    platforms: [
      { x: 190, y: 220, w: 240, h: 24, angle: 0.16 },
      { x: 385, y: 262, w: 80, h: 20, angle: 0 },
      { x: 550, y: 310, w: 120, h: 22, angle: 0.24 },
      { x: 770, y: 440, w: 260, h: 26, angle: 0 },
      { x: 480, y: 505, w: 260, h: 26, angle: 0 }
    ],
    hazards: [
      { kind: 'lava', x: 480, y: 484, w: 240, h: 18 }
    ],
    portals: [
      { id: 'p30a', x: 385, y: 228, r: 26, targetX: 545, targetY: 185, color: '#2563EB' },
      { id: 'p30b', x: 545, y: 185, r: 26, targetX: 385, targetY: 228, color: '#EA580C' }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[275, 222], [385, 242]] },
      { pen: 'wood', points: [[565, 312], [650, 388], [715, 424]] }
    ]
  },

  // ==================== 第 6 章：星际机关大师赛 (31-36) ====================
  {
    id: 31,
    chapter: 'master',
    title: '巨石跃火坑',
    tip: '先画气球云把挡路巨石吊走，再用果冻蹦床飞跃熔岩！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 380,
    maxInk: 1800,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 130, y: 265 }],
    goal: { x: 815, y: 325, r: 34 },
    stars: [
      { x: 350, y: 325 },
      { x: 610, y: 295 },
      { x: 725, y: 290 }
    ],
    platforms: [
      { x: 170, y: 335, w: 210, h: 24, angle: 0.16 },
      { x: 410, y: 375, w: 250, h: 26, angle: 0.08 },
      { x: 605, y: 508, w: 230, h: 26, angle: 0 },
      { x: 790, y: 375, w: 260, h: 26, angle: 0.02 },
      { x: 920, y: 280, w: 24, h: 200, angle: 0 }
    ],
    boulders: [
      { x: 430, y: 300, r: 34 }
    ],
    hazards: [
      { kind: 'lava', x: 605, y: 486, w: 200, h: 18 }
    ],
    hintStrokes: [
      { pen: 'balloon', points: [[385, 345], [430, 352], [475, 345]] },
      { pen: 'jelly', points: [[555, 420], [645, 442]] }
    ]
  },
  {
    id: 32,
    chapter: 'master',
    title: '双风车高空滑翔',
    tip: '画条果冻弹板跳进上升气流，让两台大风扇接力送佑佑飞上终点！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 320,
    maxInk: 1700,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 115, y: 295 }],
    goal: { x: 835, y: 205, r: 34 },
    stars: [
      { x: 295, y: 325 },
      { x: 485, y: 145 },
      { x: 705, y: 115 }
    ],
    platforms: [
      { x: 140, y: 360, w: 150, h: 24, angle: 0.14 },
      { x: 480, y: 505, w: 480, h: 26, angle: 0 },
      { x: 810, y: 255, w: 220, h: 24, angle: 0.03 },
      { x: 920, y: 165, w: 24, h: 220, angle: 0 },
      { x: 600, y: 45, w: 680, h: 22, angle: 0 }
    ],
    hazards: [
      { kind: 'spike', x: 480, y: 482, w: 450, h: 22 }
    ],
    fans: [
      { x: 425, y: 330, w: 280, h: 250, dirX: 0.85, dirY: -0.82, power: 0.0016 },
      { x: 655, y: 190, w: 290, h: 170, dirX: 1.15, dirY: -0.25, power: 0.0018 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[195, 415], [315, 448]] }
    ]
  },
  {
    id: 33,
    chapter: 'master',
    title: '弹球果冻连环秀',
    tip: '画条果冻弹板把佑佑弹向红色碰碰球，连续弹跳飞越熔岩！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 340,
    maxInk: 1700,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 135, y: 140 }],
    goal: { x: 830, y: 325, r: 34 },
    stars: [
      { x: 325, y: 295 },
      { x: 555, y: 210 },
      { x: 750, y: 245 }
    ],
    platforms: [
      { x: 165, y: 210, w: 190, h: 24, angle: 0.2 },
      { x: 515, y: 508, w: 480, h: 26, angle: 0 },
      { x: 800, y: 372, w: 250, h: 26, angle: 0.03 },
      { x: 922, y: 280, w: 24, h: 200, angle: 0 }
    ],
    bumpers: [
      { x: 475, y: 345, r: 26, impulse: 10.5 },
      { x: 635, y: 370, r: 24, impulse: 9.5 }
    ],
    hazards: [
      { kind: 'lava', x: 515, y: 486, w: 450, h: 18 }
    ],
    hintStrokes: [
      { pen: 'jelly', points: [[265, 330], [385, 370]] }
    ]
  },
  {
    id: 34,
    chapter: 'master',
    title: '跷跷板时空门',
    tip: '画重木块压翘跷板把佑佑送进蓝门，再从橙门接桥滚到终点！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 480,
    maxInk: 1800,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 255, y: 270 }],
    goal: { x: 830, y: 375, r: 34 },
    stars: [
      { x: 415, y: 290 },
      { x: 645, y: 235 },
      { x: 750, y: 350 }
    ],
    platforms: [
      { x: 195, y: 348, w: 60, h: 18, angle: 0 },
      { x: 170, y: 280, w: 20, h: 115, angle: 0 },
      { x: 445, y: 392, w: 32, h: 16, angle: 0 },
      { x: 525, y: 405, w: 120, h: 20, angle: 0 },
      { x: 645, y: 280, w: 110, h: 20, angle: 0.2 },
      { x: 805, y: 422, w: 230, h: 26, angle: 0.02 },
      { x: 515, y: 510, w: 300, h: 24, angle: 0 }
    ],
    seesaws: [
      { x: 340, y: 310, len: 290, thickness: 14, angle: -0.08 }
    ],
    portals: [
      { id: 'p34a', x: 525, y: 368, r: 26, targetX: 645, targetY: 180, color: '#2563EB' },
      { id: 'p34b', x: 645, y: 180, r: 26, targetX: 525, targetY: 368, color: '#EA580C' }
    ],
    hazards: [
      { kind: 'spike', x: 515, y: 488, w: 270, h: 20 }
    ],
    hintStrokes: [
      { pen: 'wood', points: [[430, 125], [470, 125], [470, 165], [430, 165], [430, 125]] },
      { pen: 'wood', points: [[665, 282], [755, 365]] }
    ]
  },
  {
    id: 35,
    chapter: 'master',
    title: '天空开关救爸爸',
    tip: '爸爸在深坑里等着呢！一朵气球云顶开关开门，另一朵接爸爸升空团圆！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 520,
    maxInk: 1900,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 155, y: 310 },
      { id: 'baba', x: 785, y: 430 }
    ],
    stars: [
      { x: 340, y: 380 },
      { x: 540, y: 375 },
      { x: 690, y: 215 }
    ],
    platforms: [
      { x: 420, y: 415, w: 620, h: 28, angle: 0.01 },
      { x: 185, y: 350, w: 190, h: 24, angle: 0.16 },
      { x: 785, y: 490, w: 170, h: 26, angle: 0 },
      { x: 710, y: 380, w: 24, h: 200, angle: 0 },
      { x: 870, y: 380, w: 24, h: 200, angle: 0 },
      { x: 775, y: 205, w: 190, h: 22, angle: 0.36 },
      { x: 635, y: 280, w: 160, h: 20, angle: -0.22 },
      { x: 360, y: 125, w: 150, h: 22, angle: 0 }
    ],
    switches: [
      { id: 'sw35', x: 360, y: 150, w: 62, h: 16, targetGateId: 'g35' }
    ],
    gates: [
      { id: 'g35', x: 480, y: 345, w: 22, h: 120 }
    ],
    hintStrokes: [
      { pen: 'balloon', points: [[315, 200], [360, 205], [405, 200]] },
      { pen: 'balloon', points: [[735, 448], [785, 458], [835, 448]] }
    ]
  },
  {
    id: 36,
    chapter: 'master',
    title: '三笔大师终极团圆',
    tip: '终极三笔大合体！气球托佑佑、木桥通蓝门、果冻弹爸爸飞越火坑！',
    pens: ['wood', 'jelly', 'balloon'],
    parInk: 560,
    maxInk: 2000,
    winMode: 'reunite',
    heroes: [
      { id: 'youyou', x: 155, y: 400 },
      { id: 'baba', x: 830, y: 205 }
    ],
    stars: [
      { x: 185, y: 295 },
      { x: 365, y: 220 },
      { x: 660, y: 265 }
    ],
    platforms: [
      { x: 155, y: 460, w: 170, h: 26, angle: 0 },
      { x: 230, y: 350, w: 24, h: 205, angle: 0 },
      { x: 315, y: 245, w: 155, h: 20, angle: 0.16 },
      { x: 485, y: 325, w: 210, h: 26, angle: 0 },
      { x: 805, y: 275, w: 190, h: 24, angle: -0.18 },
      { x: 695, y: 508, w: 260, h: 26, angle: 0 }
    ],
    hazards: [
      { kind: 'lava', x: 695, y: 486, w: 230, h: 18 }
    ],
    portals: [
      { id: 'p36a', x: 425, y: 240, r: 26, targetX: 485, targetY: 165, color: '#2563EB' },
      { id: 'p36b', x: 485, y: 165, r: 26, targetX: 425, targetY: 240, color: '#EA580C' }
    ],
    hintStrokes: [
      { pen: 'balloon', points: [[105, 415], [155, 428], [205, 438]] },
      { pen: 'wood', points: [[325, 240], [435, 270]] },
      { pen: 'jelly', points: [[645, 360], [740, 330]] }
    ]
  }
];
