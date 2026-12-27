export const WORLD_W = 1320;
export const WORLD_H = 620;
export const GROUND_Y = 542;
export const SLING_X = 215;
export const SLING_Y = 428;
export const MAX_PULL = 116;
export const LAUNCH_SPEED_SCALE = 0.222;
export const SLINGSHOT_STORAGE_KEY = 'youyou_slingshot_v1';

export const SLINGSHOT_BIRDS = {
  red: {
    id: 'red', name: '小红豆', emoji: '🐦', radius: 19, mass: 2.25,
    color: '#e52521', dark: '#8d0e0b', belly: '#fde9c9', ability: null,
    desc: '经典大力撞击小能手'
  },
  yellow: {
    id: 'yellow', name: '闪电黄', emoji: '⚡', radius: 18, mass: 2.05,
    color: '#fbd000', dark: '#9c7400', belly: '#fff9cc', ability: 'dash',
    desc: '空中轻点：超音速冲刺劈碎木堡！'
  },
  blue: {
    id: 'blue', name: '分身蓝', emoji: '❄️', radius: 15, mass: 1.55,
    color: '#2eb5f0', dark: '#065f8d', belly: '#dff6ff', ability: 'split',
    desc: '空中轻点：一变三横扫冰塔！'
  },
  bomb: {
    id: 'bomb', name: '爆爆黑', emoji: '💥', radius: 22, mass: 2.95,
    color: '#2d3138', dark: '#0f1115', belly: '#9aa4b2', ability: 'explode',
    desc: '空中轻点或落地：超级爆炸轰飞石堡！'
  },
  white: {
    id: 'white', name: '下蛋大白', emoji: '🥚', radius: 21, mass: 2.45,
    color: '#f7f8fa', dark: '#475569', belly: '#fef0c7', ability: 'eggDrop',
    desc: '空中轻点：投下爆裂金蛋并向上弹射！'
  }
};

// Rebalanced tougher materials so players dismantle fortresses strategically over 2–4 shots
export const SLINGSHOT_MATERIALS = {
  ice: { hp: 26, density: 0.0015, friction: 0.3, restitution: 0.14, score: 350 },
  wood: { hp: 56, density: 0.0024, friction: 0.6, restitution: 0.1, score: 550 },
  stone: { hp: 125, density: 0.0042, friction: 0.74, restitution: 0.06, score: 900 },
  boulder: { hp: 180, density: 0.0054, friction: 0.35, restitution: 0.22, score: 1000 },
  tnt: { hp: 14, density: 0.002, friction: 0.55, restitution: 0.08, score: 1000 }
};

export const SLINGSHOT_PIGS = {
  normal: { kind: 'normal', r: 17, hp: 22, score: 5000 },
  helmet: { kind: 'helmet', r: 20, hp: 44, score: 6500 },
  mustache: { kind: 'mustache', r: 22, hp: 58, score: 7500 },
  king: { kind: 'king', r: 26, hp: 78, score: 9500 }
};

export const SLINGSHOT_CHAPTERS = [
  { id: 'meadow', name: '阳光青草坡', emoji: '🌿', range: '第 1–6 关', subtitle: '小红豆启蒙 · 木屋冰屋与炸药桶' },
  { id: 'beach', name: '蔚蓝海风湾', emoji: '🏖️', range: '第 7–12 关', subtitle: '解锁闪电黄 · 双塔与沙滩高台' },
  { id: 'sakura', name: '樱花糖果镇', emoji: '🌸', range: '第 13–18 关', subtitle: '解锁分身蓝 · 上下露台双线破冰' },
  { id: 'snow', name: '冰雪水晶谷', emoji: '❄️', range: '第 19–24 关', subtitle: '冰川岩壁掩体 · 爆爆黑与工头猪' },
  { id: 'canyon', name: '奇趣滚石峡谷', emoji: '🏜️', range: '第 25–30 关', subtitle: '峡谷高墙战壕 · 下蛋大白与滚石' },
  { id: 'sunset', name: '黄金落日城堡', emoji: '🌅', range: '第 31–36 关', subtitle: '阶梯悬崖城堡 · 前后双翼攻坚' },
  { id: 'forest', name: '暮光幽林要塞', emoji: '🌲', range: '第 37–42 关', subtitle: '厚顶掩体地堡 · 多发配合拆堡' },
  { id: 'night', name: '星夜魔王皇宫', emoji: '🌙', range: '第 43–48 关', subtitle: '双子石堡防线 · 围剿猪猪国王' },
  { id: 'volcano', name: '火山熔岩堡', emoji: '🌋', range: '第 49–54 关', subtitle: '黑曜石掩体 · 熔岩地堡多段爆破' },
  { id: 'sky', name: '天空浮空城', emoji: '☁️', range: '第 55–60 关', subtitle: '多层云端浮岛 · 终极大师破阵' }
];

export const SKILL_INFO = {
  dash: '轻点超音速冲刺！',
  split: '轻点一分为三！',
  explode: '轻点超级爆炸！',
  eggDrop: '轻点垂直下爆裂蛋！'
};

const G = GROUND_Y;

// Indestructible static terrain platform helper (specifies exact topY for clean stacking)
function plat(cx, topY, w, h, style = 'grass') {
  return { _isPlat: true, x: cx, y: topY + h / 2, w, h, topY, style };
}

function rect(mat, cx, bottomY, w, h, angle = 0) {
  return { mat, shape: 'rect', x: cx, y: bottomY - h / 2, w, h, angle };
}

function boulder(cx, bottomY, r = 22) {
  return { mat: 'boulder', shape: 'circle', x: cx, y: bottomY - r, r, w: r * 2, h: r * 2 };
}

function pig(kind, cx, bottomY) {
  const r = SLINGSHOT_PIGS[kind].r;
  return { kind, x: cx, y: bottomY - r, r };
}

function tnt(cx, bottomY, size = 36) {
  return rect('tnt', cx, bottomY, size, size);
}

function arch(cx, bottomY, { span = 86, h = 74, pillarW = 18, beamH = 16, mat = 'wood', roofMat = null } = {}) {
  const rMat = roofMat || mat;
  const half = span / 2;
  return {
    blocks: [
      rect(mat, cx - half, bottomY, pillarW, h),
      rect(mat, cx + half, bottomY, pillarW, h),
      rect(rMat, cx, bottomY - h, span + pillarW + 10, beamH)
    ],
    topY: bottomY - h - beamH
  };
}

function doubleBay(cx, bottomY, { bay = 82, h = 72, pillarW = 18, beamH = 16, mat = 'wood', roofMat = null } = {}) {
  const rMat = roofMat || mat;
  const beamW = bay - 2;
  return {
    blocks: [
      rect(mat, cx - bay, bottomY, pillarW, h),
      rect(mat, cx, bottomY, pillarW, h),
      rect(mat, cx + bay, bottomY, pillarW, h),
      rect(rMat, cx - bay / 2, bottomY - h, beamW, beamH),
      rect(rMat, cx + bay / 2, bottomY - h, beamW, beamH)
    ],
    topY: bottomY - h - beamH
  };
}

function hut(cx, mat = 'wood', pigKind = 'normal', opts = {}) {
  const baseY = opts.baseY ?? G;
  const a = arch(cx, baseY, { span: opts.span ?? 84, h: opts.h ?? 72, mat, roofMat: opts.roofMat || mat });
  return [...a.blocks, ...(pigKind ? [pig(pigKind, cx, baseY)] : [])];
}

function twoStory(cx, { lowerMat = 'wood', upperMat = 'ice', roofMat = null, p1 = 'normal', p2 = 'normal', roofPig = null, tntInside = false, h1 = 70, h2 = 62, span = 84, baseY = G } = {}) {
  const b1 = arch(cx, baseY, { span, h: h1, mat: lowerMat, roofMat: lowerMat });
  const b2 = arch(cx, b1.topY, { span: span - 8, h: h2, mat: upperMat, roofMat: roofMat || upperMat });
  const out = [...b1.blocks, ...b2.blocks];
  if (tntInside) out.push(tnt(cx, baseY, 34));
  else if (p1) out.push(pig(p1, cx, baseY));
  if (p2) out.push(pig(p2, cx, b1.topY));
  if (roofPig) out.push(pig(roofPig, cx, b2.topY));
  return out;
}

function castleWide(cx, { lowerMat = 'wood', upperMat = 'wood', roofMat = 'ice', pLeft = 'normal', pRight = 'normal', pTop = 'helmet', centerTnt = false, topTnt = false, bay = 82, h1 = 70, h2 = 62, baseY = G } = {}) {
  const d = doubleBay(cx, baseY, { bay, h: h1, mat: lowerMat, roofMat: lowerMat });
  const top = arch(cx, d.topY, { span: bay - 2, h: h2, mat: upperMat, roofMat });
  const out = [...d.blocks, ...top.blocks];
  if (pLeft) out.push(pig(pLeft, cx - bay / 2, baseY));
  if (pRight) out.push(pig(pRight, cx + bay / 2, baseY));
  if (centerTnt) out.push(tnt(cx, d.topY, 34));
  else if (topTnt) out.push(tnt(cx, top.topY, 34));
  if (pTop) out.push(pig(pTop, cx, centerTnt ? top.topY : d.topY));
  return out;
}

function pillarStack(cx, baseMat, topMat, pigKind = 'normal', h = 64, baseY = G) {
  return [
    rect(baseMat, cx, baseY, 26, h),
    rect(topMat, cx, baseY - h, 50, 16),
    ...(pigKind ? [pig(pigKind, cx, baseY - h - 16)] : [])
  ];
}

function makeLevel(id, chapter, title, tip, birds, parts, hintShots = []) {
  const blocks = [];
  const platforms = [];
  const pigs = [];
  for (const p of parts) {
    if (p._isPlat) platforms.push({ x: p.x, y: p.y, w: p.w, h: p.h, style: p.style });
    else if (p.blocks) blocks.push(...p.blocks);
    else if (p.mat) blocks.push(p);
    else if (p.kind) pigs.push(p);
  }
  const basePigScore = pigs.reduce((acc, p) => acc + (SLINGSHOT_PIGS[p.kind]?.score || 5000), 0);
  const starThresholds = [
    Math.round(basePigScore * 0.9),
    Math.round(basePigScore + 12000),
    Math.round(basePigScore + 24000)
  ];
  return { id, chapter, title, tip, birds, blocks, platforms, pigs, hintShots, starThresholds };
}

export const SLINGSHOT_LEVELS = [
  // ==================== 第 1 章：阳光青草坡 (1-6, Warmup) ====================
  makeLevel(1, 'meadow', '小试身手', '向后拉动弹弓瞄准小木屋，松手啪地发射！',
    ['red', 'red', 'red'],
    [...hut(810, 'wood', 'normal')]),
  makeLevel(2, 'meadow', '脆脆冰方块', '冰块很脆，轻轻一撞就会碎！',
    ['red', 'red', 'red'],
    [...hut(790, 'ice', 'normal'), rect('ice', 790, G - 88, 46, 22), pig('normal', 790, G - 110)]),
  makeLevel(3, 'meadow', 'BOOM 炸药箱', '打中红色 TNT 炸药箱，掀翻旁边木屋！',
    ['red', 'red', 'red'],
    [...hut(750, 'wood', 'normal', { span: 76, h: 68 }), tnt(845, G, 38), ...hut(940, 'wood', 'normal', { span: 76, h: 68 })]),
  makeLevel(4, 'meadow', '双层积木塔', '先撞倒一楼木柱，楼上的绿猪自己会摔下来！',
    ['red', 'red', 'red', 'red'],
    [...twoStory(840, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'normal' })]),
  makeLevel(5, 'meadow', '草坡双堡', '两座分离的房子，试试看要几只小鸟！',
    ['red', 'red', 'red', 'red'],
    [...hut(710, 'ice', 'normal', { span: 76, h: 70 }), ...hut(1010, 'wood', 'normal', { span: 76, h: 70 })]),
  makeLevel(6, 'meadow', '小猪大本营', '第一章压轴！前有冰哨塔、后有双层木堡！',
    ['red', 'red', 'red', 'red', 'red'],
    [...hut(690, 'ice', 'normal', { span: 72, h: 66 }), ...castleWide(955, { lowerMat: 'wood', upperMat: 'ice', pLeft: 'normal', pRight: 'normal', pTop: 'helmet', centerTnt: true })]),

  // ==================== 第 2 章：蔚蓝海风湾 (7-12, Beach Ledges) ====================
  makeLevel(7, 'beach', '闪电黄登场', '飞行时轻点屏幕，闪电黄咻地超音速劈开木墙！',
    ['yellow', 'red', 'red', 'red'],
    [rect('wood', 740, G, 20, 96), ...hut(890, 'wood', 'normal')]),
  makeLevel(8, 'beach', '沙滩高低台', '前排沙滩高台挡着视野，先打上层再打下层！',
    ['yellow', 'red', 'red', 'red', 'red'],
    [plat(740, 446, 150, 96, 'grass'), ...hut(740, 'wood', 'normal', { baseY: 446, span: 72, h: 64 }), ...hut(1020, 'wood', 'helmet', { span: 82, h: 72 })]),
  makeLevel(9, 'beach', '木头三哨所', '三根间距很开的高木柱，瞄准不同高度逐个击破！',
    ['yellow', 'yellow', 'red', 'red', 'red'],
    [...pillarStack(680, 'wood', 'wood', 'normal', 64), ...pillarStack(875, 'wood', 'wood', 'normal', 96), ...pillarStack(1080, 'wood', 'ice', 'helmet', 64)]),
  makeLevel(10, 'beach', '海湾礁石哨', '岩石矮墙后面的双层木塔，黄鸟冲刺撞开！',
    ['yellow', 'yellow', 'red', 'red', 'red'],
    [plat(740, 456, 44, 86, 'rock'), ...twoStory(910, { lowerMat: 'wood', upperMat: 'wood', p1: 'normal', p2: 'helmet' }), ...hut(1120, 'ice', 'normal', { span: 72, h: 68 })]),
  makeLevel(11, 'beach', '椰林双崖堡', '左右分开的两座悬崖堡，需要至少两发精准打击！',
    ['yellow', 'yellow', 'red', 'red', 'red'],
    [plat(730, 440, 170, 26, 'grass'), ...hut(730, 'wood', 'normal', { baseY: 440, span: 76, h: 66 }), plat(1040, 392, 180, 26, 'grass'), ...hut(1040, 'wood', 'helmet', { baseY: 392, span: 76, h: 66 })]),
  makeLevel(12, 'beach', '海风总督台', '高低错落的三只绿猪守卫，前排礁石护盾！',
    ['yellow', 'yellow', 'red', 'red', 'red', 'red'],
    [plat(695, 452, 46, 90, 'rock'), ...hut(835, 'wood', 'normal', { span: 78, h: 72 }), plat(1060, 420, 190, 26, 'grass'), ...hut(1060, 'wood', 'mustache', { baseY: 420, span: 82, h: 72 }), pig('helmet', 950, G)]),

  // ==================== 第 3 章：樱花糖果镇 (13-18, Split Ice Terraces) ====================
  makeLevel(13, 'sakura', '分身蓝来啦', '空中轻点一变三，同时击碎上下两座冰屋！',
    ['blue', 'blue', 'yellow', 'red', 'red'],
    [plat(880, 396, 190, 24, 'grass'), ...hut(880, 'ice', 'normal', { baseY: 396, span: 74, h: 64 }), ...hut(880, 'ice', 'normal', { span: 82, h: 70 })]),
  makeLevel(14, 'sakura', '樱花阶梯阵', '三级梯田各住一只小猪，蓝鸟分身覆盖全屏！',
    ['blue', 'blue', 'yellow', 'red', 'red'],
    [plat(720, 468, 130, 74, 'grass'), ...hut(720, 'ice', 'normal', { baseY: 468, span: 68, h: 60 }), plat(910, 408, 140, 24, 'grass'), ...hut(910, 'ice', 'normal', { baseY: 408, span: 68, h: 60 }), plat(1100, 344, 140, 24, 'grass'), ...hut(1100, 'ice', 'helmet', { baseY: 344, span: 68, h: 60 })]),
  makeLevel(15, 'sakura', '糖果双层冰宫', '前方有花坛石墙，需要抛高弧线砸进冰宫！',
    ['blue', 'blue', 'yellow', 'red', 'red'],
    [plat(690, 442, 42, 100, 'rock'), ...twoStory(900, { lowerMat: 'ice', upperMat: 'ice', p1: 'helmet', p2: 'normal', roofPig: 'normal', h1: 72, h2: 64 }), ...hut(1110, 'ice', 'normal', { span: 70, h: 64 })]),
  makeLevel(16, 'sakura', '双桥玻璃馆', '两座独立玻璃凉亭分居高低，至少两轮打击！',
    ['blue', 'blue', 'yellow', 'red', 'red', 'red'],
    [plat(770, 386, 170, 24, 'grass'), ...hut(770, 'ice', 'helmet', { baseY: 386, span: 74, h: 64 }), ...castleWide(1030, { lowerMat: 'ice', upperMat: 'wood', pLeft: 'normal', pRight: 'normal', pTop: 'helmet', centerTnt: false, bay: 78 })]),
  makeLevel(17, 'sakura', '冰火双线战', '一边冰屋护着炸药，一边木堡藏着工头猪！',
    ['blue', 'yellow', 'yellow', 'red', 'red', 'red'],
    [...hut(730, 'ice', 'normal', { span: 76, h: 68 }), tnt(730, G - 84, 32), plat(1040, 448, 220, 94, 'grass'), ...twoStory(1040, { baseY: 448, lowerMat: 'wood', upperMat: 'ice', p1: 'mustache', p2: 'normal', h1: 68, h2: 60 })]),
  makeLevel(18, 'sakura', '樱花晶城决战', '前排双层冰塔 + 后排高崖王冠猪！',
    ['blue', 'blue', 'yellow', 'yellow', 'red', 'red'],
    [...twoStory(745, { lowerMat: 'ice', upperMat: 'ice', p1: 'normal', p2: 'helmet' }), plat(1055, 420, 220, 26, 'grass'), ...hut(1055, 'wood', 'king', { baseY: 420, span: 88, h: 74 }), pig('normal', 900, G)]),

  // ==================== 第 4 章：冰雪水晶谷 (19-24, Glacier Shields & Stone) ====================
  makeLevel(19, 'snow', '爆爆黑破石门', '前有厚重冰川岩壁，高抛爆爆黑炸开石堡！',
    ['bomb', 'bomb', 'red', 'red', 'red'],
    [plat(680, 434, 48, 108, 'ice'), ...hut(850, 'stone', 'helmet', { span: 84, h: 74 }), ...hut(1090, 'ice', 'normal', { span: 74, h: 68 })]),
  makeLevel(20, 'snow', '双石碉堡', '左右两座独立厚石碉堡，炸药半径有限，逐座拿下！',
    ['bomb', 'bomb', 'yellow', 'red', 'red', 'red'],
    [...hut(710, 'stone', 'helmet', { span: 78, h: 70 }), plat(885, 430, 44, 112, 'ice'), ...hut(1060, 'stone', 'mustache', { span: 80, h: 72 })]),
  makeLevel(21, 'snow', '冰川高低营', '悬崖上蹲着工头猪，崖下石洞藏着小兵！',
    ['bomb', 'bomb', 'blue', 'yellow', 'red', 'red'],
    [plat(770, 396, 190, 26, 'ice'), ...hut(770, 'stone', 'mustache', { baseY: 396, span: 78, h: 66 }), ...hut(770, 'ice', 'normal', { span: 84, h: 72 }), ...hut(1080, 'stone', 'helmet', { span: 78, h: 72 })]),
  makeLevel(22, 'snow', '极地掩体战', '厚冰川墙挡住直飞，先轰后排再清前哨！',
    ['bomb', 'bomb', 'yellow', 'red', 'red', 'red'],
    [plat(650, 412, 46, 130, 'ice'), ...hut(790, 'stone', 'helmet', { span: 78, h: 72 }), plat(980, 456, 220, 86, 'ice'), ...twoStory(980, { baseY: 456, lowerMat: 'stone', upperMat: 'ice', p1: 'mustache', p2: 'normal', h1: 68, h2: 60 })]),
  makeLevel(23, 'snow', '雪山双峰堡', '两座远隔千里的石冰堡垒，必须精准双连击！',
    ['bomb', 'bomb', 'blue', 'yellow', 'red', 'red'],
    [plat(730, 450, 170, 92, 'ice'), ...hut(730, 'stone', 'helmet', { baseY: 450, span: 76, h: 68 }), plat(1070, 390, 210, 26, 'ice'), ...hut(1070, 'stone', 'king', { baseY: 390, span: 86, h: 74 }), pig('normal', 905, G)]),
  makeLevel(24, 'snow', '水晶冰谷王', '冰雪谷压轴要塞！厚岩屏障 + 三层石木塔 + 侧翼哨！',
    ['bomb', 'bomb', 'yellow', 'blue', 'red', 'red'],
    [plat(660, 434, 44, 108, 'ice'), ...twoStory(825, { lowerMat: 'stone', upperMat: 'ice', p1: 'helmet', p2: 'normal' }), plat(1100, 444, 190, 98, 'ice'), ...hut(1100, 'stone', 'king', { baseY: 444, span: 84, h: 72 })]),

  // ==================== 第 5 章：奇趣滚石峡谷 (25-30, Trenches, Matilda & Boulders) ====================
  makeLevel(25, 'canyon', '下蛋大白登场', '石墙围成战壕！让下蛋大白飞到正上方垂直投蛋！',
    ['white', 'white', 'bomb', 'red', 'red'],
    [plat(705, 424, 44, 118, 'rock'), ...hut(855, 'stone', 'helmet', { span: 84, h: 70 }), plat(1005, 424, 44, 118, 'rock'), ...hut(1125, 'wood', 'normal', { span: 68, h: 64 })]),
  makeLevel(26, 'canyon', '峡谷滚石阵', '推下高台巨石压扁下方小猪，再解决后堡！',
    ['yellow', 'white', 'bomb', 'red', 'red', 'red'],
    [plat(740, 412, 160, 24, 'rock'), boulder(740, 412, 24), pig('helmet', 885, G), pig('normal', 950, G), plat(1100, 444, 190, 98, 'rock'), ...hut(1100, 'stone', 'mustache', { baseY: 444, span: 80, h: 70 })]),
  makeLevel(27, 'canyon', '双壕轰炸机', '两座被岩壁保护的独立战壕，大白两次精准空投！',
    ['white', 'white', 'bomb', 'yellow', 'red', 'red'],
    [plat(650, 426, 42, 116, 'rock'), pig('helmet', 745, G), plat(840, 426, 42, 116, 'rock'), pig('mustache', 940, G), plat(1035, 426, 42, 116, 'rock'), ...hut(1135, 'wood', 'normal', { span: 68, h: 66 })]),
  makeLevel(28, 'canyon', '滚石双崖谷', '上层巨石护卫工头猪，右侧岩顶藏着皇冠猪！',
    ['white', 'bomb', 'yellow', 'red', 'red', 'red'],
    [plat(750, 398, 170, 24, 'rock'), boulder(720, 398, 22), ...hut(795, 'wood', 'normal', { baseY: 398, span: 70, h: 62 }), pig('mustache', 900, G), plat(1090, 420, 200, 26, 'rock'), ...hut(1090, 'stone', 'king', { baseY: 420, span: 84, h: 72 })]),
  makeLevel(29, 'canyon', '三段峡谷关', '前哨、中沟、高崖三段防御，逐步瓦解！',
    ['white', 'bomb', 'yellow', 'blue', 'red', 'red'],
    [...hut(690, 'wood', 'normal', { span: 70, h: 66 }), plat(810, 412, 42, 130, 'rock'), pig('helmet', 905, G), plat(1095, 386, 200, 26, 'rock'), ...twoStory(1095, { baseY: 386, lowerMat: 'stone', upperMat: 'ice', p1: 'mustache', p2: 'normal', h1: 66, h2: 58 })]),
  makeLevel(30, 'canyon', '滚石峡谷总帅', '双层大峡谷阵地！爆爆黑开路，大白空袭后方！',
    ['bomb', 'white', 'white', 'yellow', 'red', 'red'],
    [plat(730, 444, 170, 98, 'rock'), ...hut(730, 'stone', 'helmet', { baseY: 444, span: 74, h: 66 }), boulder(885, G, 26), plat(1065, 396, 220, 26, 'rock'), ...castleWide(1065, { baseY: 396, bay: 72, h1: 64, h2: 56, lowerMat: 'wood', upperMat: 'ice', pLeft: 'mustache', pRight: 'normal', pTop: 'king', centerTnt: true })]),

  // ==================== 第 6 章：黄金落日城堡 (31-36, Stepped Cliffs) ====================
  makeLevel(31, 'sunset', '落日双梯堡', '高低错落的两座黄金堡，需要两轮强攻！',
    ['bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(740, 464, 190, 78, 'rock'), ...hut(740, 'stone', 'helmet', { baseY: 464, span: 78, h: 68 }), plat(1060, 392, 220, 26, 'rock'), ...twoStory(1060, { baseY: 392, lowerMat: 'wood', upperMat: 'ice', p1: 'mustache', p2: 'normal', h1: 66, h2: 58 })]),
  makeLevel(32, 'sunset', '悬崖盾墙阵', '高耸悬崖隔开前哨与主堡，试试高抛绕射！',
    ['bomb', 'white', 'yellow', 'red', 'red', 'red'],
    [...hut(695, 'wood', 'normal', { span: 72, h: 66 }), plat(850, 396, 46, 146, 'rock'), ...twoStory(1035, { lowerMat: 'stone', upperMat: 'wood', p1: 'helmet', p2: 'king', h1: 72, h2: 64 })]),
  makeLevel(33, 'sunset', '黄金双子峰', '左右两座独立石塔，中间低谷还藏着小兵！',
    ['bomb', 'bomb', 'white', 'yellow', 'red', 'red'],
    [plat(735, 434, 160, 26, 'rock'), ...twoStory(735, { baseY: 434, lowerMat: 'stone', upperMat: 'ice', p1: 'helmet', p2: 'normal', h1: 66, h2: 56, span: 74 }), pig('normal', 905, G), plat(1080, 404, 180, 26, 'rock'), ...twoStory(1080, { baseY: 404, lowerMat: 'stone', upperMat: 'wood', p1: 'mustache', p2: 'king', h1: 66, h2: 56, span: 74 })]),
  makeLevel(34, 'sunset', '落日空中廊', '上层走廊守着两只工头，下层石室藏着国王！',
    ['bomb', 'white', 'blue', 'yellow', 'red', 'red'],
    [plat(900, 374, 340, 24, 'rock'), ...hut(810, 'ice', 'mustache', { baseY: 374, span: 72, h: 62 }), ...hut(990, 'wood', 'helmet', { baseY: 374, span: 72, h: 62 }), ...hut(900, 'stone', 'king', { span: 96, h: 74 })]),
  makeLevel(35, 'sunset', '三连城门战', '三座独立石木堡排成一长排，逐步攻坚！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red'],
    [...hut(695, 'wood', 'normal', { span: 68, h: 66 }), plat(810, 444, 38, 98, 'rock'), ...hut(905, 'stone', 'mustache', { span: 72, h: 70 }), plat(1010, 444, 38, 98, 'rock'), ...hut(1115, 'stone', 'king', { span: 76, h: 72 })]),
  makeLevel(36, 'sunset', '黄金皇城决战', '前有护城石墙、后有高崖主宫与侧翼哨！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red'],
    [plat(665, 424, 44, 118, 'rock'), ...hut(790, 'stone', 'helmet', { span: 74, h: 68 }), plat(1065, 412, 230, 26, 'rock'), ...castleWide(1065, { baseY: 412, bay: 78, h1: 66, h2: 56, lowerMat: 'stone', upperMat: 'wood', roofMat: 'ice', pLeft: 'mustache', pRight: 'helmet', pTop: 'king', centerTnt: true })]),

  // ==================== 第 7 章：暮光幽林要塞 (37-42, Bunkers & Overhangs) ====================
  makeLevel(37, 'forest', '幽林厚顶地堡', '上方有岩石遮蔽！直打前口或斜角炸进洞内！',
    ['bomb', 'bomb', 'yellow', 'white', 'red', 'red'],
    [plat(900, 396, 260, 26, 'rock'), ...hut(830, 'wood', 'helmet', { span: 76, h: 68 }), ...hut(980, 'stone', 'mustache', { span: 76, h: 68 }), ...hut(905, 'ice', 'normal', { baseY: 396, span: 82, h: 66 })]),
  makeLevel(38, 'forest', '林间双重哨', '两堵石墙隔出三个战区，考验全能五鸟搭配！',
    ['bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(775, 420, 42, 122, 'rock'), pig('normal', 700, G), ...hut(900, 'stone', 'mustache', { span: 76, h: 70 }), plat(1020, 420, 42, 122, 'rock'), ...hut(1120, 'wood', 'king', { span: 74, h: 68 })]),
  makeLevel(39, 'forest', '古树上下堡', '树屋架在半空，底下还藏着重甲石室！',
    ['bomb', 'white', 'blue', 'yellow', 'red', 'red'],
    [plat(760, 356, 170, 24, 'grass'), ...hut(760, 'wood', 'helmet', { baseY: 356, span: 72, h: 62 }), ...hut(760, 'stone', 'mustache', { span: 82, h: 72 }), plat(1070, 434, 210, 108, 'rock'), ...hut(1070, 'stone', 'king', { baseY: 434, span: 84, h: 72 })]),
  makeLevel(40, 'forest', '幽林滚石坡', '两颗高台滚石夹击中间工头猪，再拆后塔！',
    ['yellow', 'bomb', 'white', 'red', 'red', 'red'],
    [plat(710, 386, 130, 24, 'rock'), boulder(710, 386, 22), ...hut(875, 'wood', 'mustache', { span: 78, h: 70 }), plat(1080, 412, 200, 26, 'rock'), ...twoStory(1080, { baseY: 412, lowerMat: 'stone', upperMat: 'ice', p1: 'helmet', p2: 'king', h1: 66, h2: 56 })]),
  makeLevel(41, 'forest', '迷雾双层地堡', '一层藏三只护卫，二层顶着大石堡！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red'],
    [plat(880, 404, 300, 26, 'rock'), ...hut(790, 'stone', 'helmet', { span: 72, h: 66 }), ...hut(970, 'stone', 'helmet', { span: 72, h: 66 }), ...twoStory(880, { baseY: 404, lowerMat: 'wood', upperMat: 'ice', p1: 'mustache', p2: 'king', h1: 66, h2: 56 })]),
  makeLevel(42, 'forest', '暮光大要塞', '幽林终极战！三座彼此隔离的坚固堡垒！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(715, 444, 150, 98, 'rock'), ...hut(715, 'wood', 'helmet', { baseY: 444, span: 68, h: 62 }), ...hut(915, 'stone', 'mustache', { span: 76, h: 72 }), plat(1120, 386, 170, 26, 'rock'), ...hut(1120, 'stone', 'king', { baseY: 386, span: 74, h: 66 })]),

  // ==================== 第 8 章：星夜魔王皇宫 (43-48, Night Twin Citadels) ====================
  makeLevel(43, 'night', '星夜前哨线', '月夜双墙掩护重甲卫队与后山皇塔！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red'],
    [plat(680, 424, 42, 118, 'rock'), ...hut(805, 'stone', 'helmet', { span: 76, h: 70 }), plat(945, 424, 42, 118, 'rock'), plat(1105, 412, 190, 26, 'rock'), ...twoStory(1105, { baseY: 412, lowerMat: 'stone', upperMat: 'ice', p1: 'mustache', p2: 'king', h1: 66, h2: 56 })]),
  makeLevel(44, 'night', '暗夜悬空殿', '悬空石桥连着两座哨楼，下层还有重兵！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red'],
    [plat(900, 376, 360, 24, 'rock'), ...hut(770, 'stone', 'helmet', { baseY: 376, span: 70, h: 64 }), ...hut(1030, 'stone', 'mustache', { baseY: 376, span: 70, h: 64 }), ...hut(900, 'stone', 'king', { span: 90, h: 74 })]),
  makeLevel(45, 'night', '月下双城记', '左右两座双层石堡遥遥相望！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [...twoStory(735, { lowerMat: 'stone', upperMat: 'ice', p1: 'helmet', p2: 'normal', h1: 70, h2: 60 }), plat(910, 420, 44, 122, 'rock'), ...twoStory(1090, { lowerMat: 'stone', upperMat: 'wood', p1: 'mustache', p2: 'king', h1: 70, h2: 60 })]),
  makeLevel(46, 'night', '银河长廊阵', '三道城关层层防守，每一关都需要思考！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [...hut(695, 'ice', 'helmet', { span: 68, h: 64 }), plat(810, 434, 38, 108, 'rock'), ...hut(905, 'stone', 'mustache', { span: 72, h: 68 }), plat(1015, 434, 38, 108, 'rock'), ...hut(1120, 'stone', 'king', { span: 76, h: 72 })]),
  makeLevel(47, 'night', '星夜双翼殿', '高空双翼翼塔 + 中央重甲大殿！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(725, 396, 150, 24, 'rock'), ...hut(725, 'ice', 'helmet', { baseY: 396, span: 68, h: 62 }), ...castleWide(930, { lowerMat: 'stone', upperMat: 'wood', pLeft: 'mustache', pRight: 'helmet', pTop: 'king', bay: 76 }), plat(1140, 396, 150, 24, 'rock'), ...hut(1140, 'wood', 'normal', { baseY: 396, span: 68, h: 62 })]),
  makeLevel(48, 'night', '魔王终极宫', '星夜终极王宫！前后三道石防线 + 猪猪国王！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(690, 444, 150, 98, 'rock'), ...hut(690, 'stone', 'helmet', { baseY: 444, span: 68, h: 64 }), plat(885, 386, 44, 156, 'rock'), ...twoStory(1065, { lowerMat: 'stone', upperMat: 'wood', p1: 'mustache', p2: 'king', h1: 72, h2: 64 }), pig('helmet', 805, G)]),

  // ==================== 第 9 章：火山熔岩堡 (49-54, NEW Obsidian Bunkers) ====================
  makeLevel(49, 'volcano', '熔岩第一关', '欢迎来到火山熔岩堡！黑曜石掩体后面的双堡！',
    ['bomb', 'bomb', 'white', 'yellow', 'red', 'red'],
    [plat(670, 424, 46, 118, 'volcano'), ...hut(805, 'stone', 'helmet', { span: 76, h: 70 }), plat(1090, 420, 200, 26, 'volcano'), ...hut(1090, 'stone', 'mustache', { baseY: 420, span: 82, h: 72 })]),
  makeLevel(50, 'volcano', '黑曜石地堡', '上方是厚重黑曜石岩棚，看准时机斜打或轰炸！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red'],
    [plat(875, 386, 300, 26, 'volcano'), ...hut(790, 'stone', 'helmet', { span: 74, h: 68 }), ...hut(960, 'stone', 'mustache', { span: 74, h: 68 }), ...hut(875, 'wood', 'normal', { baseY: 386, span: 82, h: 64 }), ...hut(1140, 'ice', 'helmet', { span: 68, h: 64 })]),
  makeLevel(51, 'volcano', '火龙滚石阵', '推下火山岩顶的巨石，碾碎下层熔岩卫队！',
    ['bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(720, 382, 150, 24, 'volcano'), boulder(720, 382, 24), pig('helmet', 860, G), plat(1070, 396, 220, 26, 'volcano'), ...twoStory(1070, { baseY: 396, lowerMat: 'stone', upperMat: 'wood', p1: 'mustache', p2: 'king', h1: 66, h2: 56 })]),
  makeLevel(52, 'volcano', '熔岩三哨堡', '三座火山岩台呈阶梯上升，逐一拆毁！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(710, 464, 140, 78, 'volcano'), ...hut(710, 'stone', 'helmet', { baseY: 464, span: 68, h: 62 }), plat(910, 404, 150, 26, 'volcano'), ...hut(910, 'stone', 'mustache', { baseY: 404, span: 72, h: 64 }), plat(1120, 344, 160, 26, 'volcano'), ...hut(1120, 'stone', 'king', { baseY: 344, span: 74, h: 64 })]),
  makeLevel(53, 'volcano', '双火山口要塞', '左右双火山岩壕深不可测，大白 + 爆爆黑协同！',
    ['bomb', 'bomb', 'white', 'white', 'yellow', 'red', 'red'],
    [plat(650, 420, 42, 122, 'volcano'), ...hut(755, 'stone', 'mustache', { span: 72, h: 68 }), plat(865, 420, 42, 122, 'volcano'), ...hut(975, 'stone', 'helmet', { span: 72, h: 68 }), plat(1085, 420, 42, 122, 'volcano'), pig('king', 1165, G)]),
  makeLevel(54, 'volcano', '熔岩魔王总殿', '第九章压轴！火山双层堡 + 高台双王卫！',
    ['bomb', 'bomb', 'white', 'white', 'yellow', 'blue', 'red'],
    [plat(755, 444, 180, 98, 'volcano'), ...twoStory(755, { baseY: 444, lowerMat: 'stone', upperMat: 'wood', p1: 'helmet', p2: 'mustache', h1: 66, h2: 56 }), plat(1075, 386, 220, 26, 'volcano'), ...castleWide(1075, { baseY: 386, bay: 72, h1: 64, h2: 54, lowerMat: 'stone', upperMat: 'ice', pLeft: 'helmet', pRight: 'mustache', pTop: 'king', centerTnt: true })]),

  // ==================== 第 10 章：天空浮空城 (55-60, NEW Floating Sky Islands) ====================
  makeLevel(55, 'sky', '云端前哨岛', '三座悬浮空岛！算好弧线飞上云端拆堡！',
    ['blue', 'yellow', 'white', 'bomb', 'red', 'red'],
    [plat(740, 424, 170, 26, 'cloud'), ...hut(740, 'ice', 'helmet', { baseY: 424, span: 74, h: 64 }), plat(1060, 344, 190, 26, 'cloud'), ...hut(1060, 'wood', 'mustache', { baseY: 344, span: 78, h: 66 }), pig('normal', 900, G)]),
  makeLevel(56, 'sky', '双层浮岛阵', '高空浮岛藏着工头猪，低空冰岛藏着重甲兵！',
    ['blue', 'white', 'bomb', 'yellow', 'red', 'red', 'red'],
    [plat(770, 336, 170, 24, 'cloud'), ...hut(770, 'wood', 'mustache', { baseY: 336, span: 74, h: 62 }), plat(770, 468, 170, 24, 'cloud'), ...hut(770, 'ice', 'helmet', { baseY: 468, span: 74, h: 62 }), plat(1090, 404, 190, 26, 'cloud'), ...hut(1090, 'stone', 'king', { baseY: 404, span: 82, h: 68 })]),
  makeLevel(57, 'sky', '彩虹云桥城', '三座天空浮岛高低起伏，五鸟轮番登场！',
    ['yellow', 'blue', 'white', 'bomb', 'bomb', 'red', 'red'],
    [plat(700, 396, 150, 24, 'cloud'), ...hut(700, 'ice', 'normal', { baseY: 396, span: 68, h: 62 }), plat(920, 456, 160, 24, 'cloud'), ...hut(920, 'stone', 'mustache', { baseY: 456, span: 72, h: 64 }), plat(1130, 356, 160, 24, 'cloud'), ...hut(1130, 'stone', 'king', { baseY: 356, span: 74, h: 66 })]),
  makeLevel(58, 'sky', '云端滚石岛', '高空岛上放着巨石，砸穿下层云堡！',
    ['white', 'yellow', 'bomb', 'bomb', 'blue', 'red', 'red'],
    [plat(740, 332, 140, 24, 'cloud'), boulder(740, 332, 22), ...hut(850, 'wood', 'helmet', { span: 76, h: 68 }), plat(1070, 396, 220, 26, 'cloud'), ...twoStory(1070, { baseY: 396, lowerMat: 'stone', upperMat: 'ice', p1: 'mustache', p2: 'king', h1: 66, h2: 56 })]),
  makeLevel(59, 'sky', '天际三翼堡', '三座悬浮石堡组成终极防线，先打前锋再取中军！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [plat(720, 444, 150, 24, 'cloud'), ...hut(720, 'stone', 'helmet', { baseY: 444, span: 68, h: 62 }), plat(925, 344, 180, 24, 'cloud'), ...hut(925, 'stone', 'mustache', { baseY: 344, span: 74, h: 64 }), plat(1125, 444, 170, 24, 'cloud'), ...hut(1125, 'stone', 'king', { baseY: 444, span: 74, h: 64 })]),
  makeLevel(60, 'sky', '天空之城总决赛', '60 关终极大决战！四层浮岛皇宫 + 猪猪国王全军团！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red', 'red'],
    [
      plat(700, 456, 150, 24, 'cloud'), ...hut(700, 'stone', 'helmet', { baseY: 456, span: 68, h: 60 }),
      plat(900, 332, 160, 24, 'cloud'), ...hut(900, 'wood', 'mustache', { baseY: 332, span: 72, h: 62 }),
      plat(1095, 412, 210, 26, 'cloud'), ...twoStory(1095, { baseY: 412, lowerMat: 'stone', upperMat: 'ice', p1: 'mustache', p2: 'king', h1: 66, h2: 56 }),
      pig('helmet', 900, G)
    ])
];

export const SLINGSHOT_HINT_MAP = {"1":[{"pullDx":-115,"pullDy":12}],"2":[{"pullDx":-115,"pullDy":12},{"pullDx":-115,"pullDy":12}],"3":[{"pullDx":-92,"pullDy":22}],"4":[{"pullDx":-92,"pullDy":22}],"5":[{"pullDx":-115,"pullDy":22},{"pullDx":-104,"pullDy":12}],"6":[{"pullDx":-104,"pullDy":22},{"pullDx":-92,"pullDy":12}],"7":[{"pullDx":-115,"pullDy":12,"abilityTick":34}],"8":[{"pullDx":-115,"pullDy":32,"abilityTick":34}],"9":[{"pullDx":-115,"pullDy":22,"abilityTick":26}],"10":[{"pullDx":-115,"pullDy":32,"abilityTick":34},{"pullDx":-104,"pullDy":22,"abilityTick":18}],"11":[{"pullDx":-80,"pullDy":42,"abilityTick":26},{"pullDx":-115,"pullDy":22,"abilityTick":18}],"12":[{"pullDx":-115,"pullDy":42,"abilityTick":26},{"pullDx":-92,"pullDy":22,"abilityTick":18},{"pullDx":-115,"pullDy":22}],"13":[{"pullDx":-115,"pullDy":12,"abilityTick":18}],"14":[{"pullDx":-104,"pullDy":62,"abilityTick":26},{"pullDx":-115,"pullDy":12,"abilityTick":18}],"15":[{"pullDx":-104,"pullDy":22,"abilityTick":34}],"16":[{"pullDx":-115,"pullDy":12,"abilityTick":34},{"pullDx":-115,"pullDy":32,"abilityTick":26}],"17":[{"pullDx":-115,"pullDy":32,"abilityTick":26}],"18":[{"pullDx":-115,"pullDy":52,"abilityTick":18},{"pullDx":-115,"pullDy":12,"abilityTick":18}],"19":[{"pullDx":-115,"pullDy":32,"abilityTick":38},{"pullDx":-115,"pullDy":32,"abilityTick":46}],"20":[{"pullDx":-115,"pullDy":12,"abilityTick":38},{"pullDx":-115,"pullDy":42,"abilityTick":46}],"21":[{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":12,"abilityTick":46}],"22":[{"pullDx":-115,"pullDy":32,"abilityTick":46}],"23":[{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":22,"abilityTick":30},{"pullDx":-115,"pullDy":22,"abilityTick":34}],"24":[{"pullDx":-104,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":22,"abilityTick":38}],"25":[{"pullDx":-115,"pullDy":32,"abilityTick":44},{"pullDx":-115,"pullDy":22,"abilityTick":28}],"26":[{"pullDx":-104,"pullDy":32,"abilityTick":18},{"pullDx":-115,"pullDy":42,"abilityTick":52}],"27":[{"pullDx":-104,"pullDy":72,"abilityTick":44},{"pullDx":-115,"pullDy":52,"abilityTick":52}],"28":[{"pullDx":-104,"pullDy":72,"abilityTick":52},{"pullDx":-115,"pullDy":12,"abilityTick":30}],"29":[{"pullDx":-115,"pullDy":62,"abilityTick":52},{"pullDx":-115,"pullDy":12,"abilityTick":38}],"30":[{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":22,"abilityTick":28}],"31":[{"pullDx":-115,"pullDy":52,"abilityTick":46},{"pullDx":-115,"pullDy":12,"abilityTick":28}],"32":[{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":12,"abilityTick":28}],"33":[{"pullDx":-115,"pullDy":32,"abilityTick":30},{"pullDx":-115,"pullDy":42,"abilityTick":46}],"34":[{"pullDx":-115,"pullDy":22,"abilityTick":38},{"pullDx":-115,"pullDy":42,"abilityTick":44}],"35":[{"pullDx":-115,"pullDy":12,"abilityTick":46},{"pullDx":-115,"pullDy":32,"abilityTick":46},{"pullDx":-115,"pullDy":42,"abilityTick":52}],"36":[{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":32,"abilityTick":30}],"37":[{"pullDx":-115,"pullDy":12,"abilityTick":46}],"38":[{"pullDx":-115,"pullDy":32,"abilityTick":46},{"pullDx":-115,"pullDy":22,"abilityTick":44}],"39":[{"pullDx":-104,"pullDy":32,"abilityTick":38},{"pullDx":-115,"pullDy":52,"abilityTick":52}],"40":[{"pullDx":-104,"pullDy":42,"abilityTick":18},{"pullDx":-104,"pullDy":42,"abilityTick":46}],"41":[{"pullDx":-92,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":42,"abilityTick":46}],"42":[{"pullDx":-115,"pullDy":52,"abilityTick":46},{"pullDx":-104,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":22,"abilityTick":28}],"43":[{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":32,"abilityTick":30}],"44":[{"pullDx":-115,"pullDy":22,"abilityTick":38},{"pullDx":-115,"pullDy":12,"abilityTick":46}],"45":[{"pullDx":-115,"pullDy":12,"abilityTick":38},{"pullDx":-115,"pullDy":42,"abilityTick":46}],"46":[{"pullDx":-104,"pullDy":12,"abilityTick":46},{"pullDx":-115,"pullDy":32,"abilityTick":46},{"pullDx":-115,"pullDy":42,"abilityTick":52}],"47":[{"pullDx":-115,"pullDy":12,"abilityTick":38},{"pullDx":-115,"pullDy":42,"abilityTick":30},{"pullDx":-115,"pullDy":52,"abilityTick":52}],"48":[{"pullDx":-104,"pullDy":22,"abilityTick":46},{"pullDx":-115,"pullDy":52,"abilityTick":46},{"pullDx":-115,"pullDy":42,"abilityTick":44}],"49":[{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-115,"pullDy":32,"abilityTick":30}],"50":[{"pullDx":-115,"pullDy":22,"abilityTick":38},{"pullDx":-115,"pullDy":22,"abilityTick":46}],"51":[{"pullDx":-104,"pullDy":52,"abilityTick":46},{"pullDx":-115,"pullDy":12,"abilityTick":36}],"52":[{"pullDx":-104,"pullDy":42,"abilityTick":38},{"pullDx":-115,"pullDy":52,"abilityTick":46}],"53":[{"pullDx":-104,"pullDy":32,"abilityTick":46},{"pullDx":-115,"pullDy":42,"abilityTick":46},{"pullDx":-104,"pullDy":42,"abilityTick":52}],"54":[{"pullDx":-104,"pullDy":62,"abilityTick":46},{"pullDx":-115,"pullDy":22,"abilityTick":30}],"55":[{"pullDx":-115,"pullDy":32,"abilityTick":18},{"pullDx":-115,"pullDy":42,"abilityTick":18}],"56":[{"pullDx":-115,"pullDy":52,"abilityTick":26},{"pullDx":-115,"pullDy":32,"abilityTick":52},{"pullDx":-115,"pullDy":12,"abilityTick":30}],"57":[{"pullDx":-104,"pullDy":52,"abilityTick":34},{"pullDx":-104,"pullDy":42,"abilityTick":26},{"pullDx":-115,"pullDy":12,"abilityTick":28}],"58":[{"pullDx":-115,"pullDy":12,"abilityTick":28}],"59":[{"pullDx":-115,"pullDy":42,"abilityTick":38},{"pullDx":-115,"pullDy":52,"abilityTick":46},{"pullDx":-115,"pullDy":62,"abilityTick":52}],"60":[{"pullDx":-115,"pullDy":42,"abilityTick":38},{"pullDx":-115,"pullDy":62,"abilityTick":46},{"pullDx":-115,"pullDy":62,"abilityTick":52}]};
for (const lvl of SLINGSHOT_LEVELS) {
  if (SLINGSHOT_HINT_MAP[lvl.id]) lvl.hintShots = SLINGSHOT_HINT_MAP[lvl.id];
}
