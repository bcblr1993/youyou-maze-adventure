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
    id: 'red',
    name: '小红豆',
    emoji: '🐦',
    radius: 19,
    mass: 2.25,
    color: '#e52521',
    dark: '#8d0e0b',
    belly: '#fde9c9',
    ability: null,
    desc: '经典大力撞击小能手'
  },
  yellow: {
    id: 'yellow',
    name: '闪电黄',
    emoji: '⚡',
    radius: 18,
    mass: 2.05,
    color: '#fbd000',
    dark: '#9c7400',
    belly: '#fff9cc',
    ability: 'dash',
    desc: '空中轻点：超音速冲刺劈碎木堡！'
  },
  blue: {
    id: 'blue',
    name: '分身蓝',
    emoji: '❄️',
    radius: 15,
    mass: 1.55,
    color: '#2eb5f0',
    dark: '#065f8d',
    belly: '#dff6ff',
    ability: 'split',
    desc: '空中轻点：一变三横扫冰塔！'
  },
  bomb: {
    id: 'bomb',
    name: '爆爆黑',
    emoji: '💥',
    radius: 22,
    mass: 2.95,
    color: '#2d3138',
    dark: '#0f1115',
    belly: '#9aa4b2',
    ability: 'explode',
    desc: '空中轻点或落地：超级爆炸轰飞石堡！'
  },
  white: {
    id: 'white',
    name: '下蛋大白',
    emoji: '🥚',
    radius: 21,
    mass: 2.45,
    color: '#f7f8fa',
    dark: '#475569',
    belly: '#fef0c7',
    ability: 'eggDrop',
    desc: '空中轻点：投下爆裂金蛋并向上弹射！'
  }
};

export const SLINGSHOT_MATERIALS = {
  ice: { hp: 22, density: 0.0014, friction: 0.28, restitution: 0.14, score: 300 },
  wood: { hp: 42, density: 0.0022, friction: 0.58, restitution: 0.1, score: 500 },
  stone: { hp: 88, density: 0.0038, friction: 0.72, restitution: 0.06, score: 800 },
  boulder: { hp: 145, density: 0.0052, friction: 0.35, restitution: 0.22, score: 900 },
  tnt: { hp: 12, density: 0.002, friction: 0.55, restitution: 0.08, score: 1000 }
};

export const SLINGSHOT_PIGS = {
  normal: { kind: 'normal', r: 17, hp: 18, score: 5000 },
  helmet: { kind: 'helmet', r: 20, hp: 34, score: 6500 },
  mustache: { kind: 'mustache', r: 22, hp: 44, score: 7000 },
  king: { kind: 'king', r: 26, hp: 56, score: 8500 }
};

export const SLINGSHOT_CHAPTERS = [
  {
    id: 'meadow',
    name: '阳光青草坡',
    emoji: '🌿',
    range: '第 1–6 关',
    subtitle: '小红豆初试身手 · 木屋冰屋与炸药桶'
  },
  {
    id: 'beach',
    name: '蔚蓝海风湾',
    emoji: '🏖️',
    range: '第 7–12 关',
    subtitle: '解锁闪电黄 · 极速冲刺破木堡'
  },
  {
    id: 'sakura',
    name: '樱花糖果镇',
    emoji: '🌸',
    range: '第 13–18 关',
    subtitle: '解锁分身蓝 · 一变三横扫冰宫'
  },
  {
    id: 'snow',
    name: '冰雪水晶谷',
    emoji: '❄️',
    range: '第 19–24 关',
    subtitle: '解锁爆爆黑 & 胡子工头猪'
  },
  {
    id: 'canyon',
    name: '奇趣滚石峡谷',
    emoji: '🏜️',
    range: '第 25–30 关',
    subtitle: '解锁下蛋大白 & 滚石机关'
  },
  {
    id: 'sunset',
    name: '黄金落日城堡',
    emoji: '🌅',
    range: '第 31–36 关',
    subtitle: '多层皇室堡垒 · 连锁大爆破'
  },
  {
    id: 'forest',
    name: '暮光幽林要塞',
    emoji: '🌲',
    range: '第 37–42 关',
    subtitle: '厚石地堡 · 高空投蛋奇袭'
  },
  {
    id: 'night',
    name: '星夜魔王皇宫',
    emoji: '🌙',
    range: '第 43–48 关',
    subtitle: '三翼终极王宫 · 决战猪猪国王'
  }
];

export const SKILL_INFO = {
  dash: '轻点超音速冲刺！',
  split: '轻点一分为三！',
  explode: '轻点超级爆炸！',
  eggDrop: '轻点垂直下爆裂蛋！'
};

const G = GROUND_Y;

// Bottom-up exact geometry builders (zero overlaps!)
function rect(mat, cx, bottomY, w, h, angle = 0) {
  return { mat, shape: 'rect', x: cx, y: bottomY - h / 2, w, h, angle };
}

function boulder(cx, bottomY, r = 24) {
  return { mat: 'boulder', shape: 'circle', x: cx, y: bottomY - r, r, w: r * 2, h: r * 2 };
}

function pig(kind, cx, bottomY) {
  const r = SLINGSHOT_PIGS[kind].r;
  return { kind, x: cx, y: bottomY - r, r };
}

function tnt(cx, bottomY, size = 38) {
  return rect('tnt', cx, bottomY, size, size);
}

function arch(cx, bottomY, { span = 88, h = 76, pillarW = 18, beamH = 16, mat = 'wood', roofMat = null } = {}) {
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

function doubleBay(cx, bottomY, { bay = 86, h = 74, pillarW = 18, beamH = 16, mat = 'wood', roofMat = null } = {}) {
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
  const a = arch(cx, baseY, { span: opts.span ?? 88, h: opts.h ?? 76, mat, roofMat: opts.roofMat || mat });
  return [...a.blocks, ...(pigKind ? [pig(pigKind, cx, baseY)] : [])];
}

function twoStory(cx, { lowerMat = 'wood', upperMat = 'ice', roofMat = null, p1 = 'normal', p2 = 'normal', roofPig = null, tntInside = false, h1 = 74, h2 = 66, span = 88, baseY = G } = {}) {
  const b1 = arch(cx, baseY, { span, h: h1, mat: lowerMat, roofMat: lowerMat });
  const b2 = arch(cx, b1.topY, { span: span - 8, h: h2, mat: upperMat, roofMat: roofMat || upperMat });
  const out = [...b1.blocks, ...b2.blocks];
  if (tntInside) out.push(tnt(cx, baseY));
  else if (p1) out.push(pig(p1, cx, baseY));
  if (p2) out.push(pig(p2, cx, b1.topY));
  if (roofPig) out.push(pig(roofPig, cx, b2.topY));
  return out;
}

function threeStory(cx, { m1 = 'stone', m2 = 'wood', m3 = 'ice', p1 = 'helmet', p2 = 'normal', p3 = 'normal', topPig = 'king', tntFloor = 1 } = {}) {
  const b1 = arch(cx, G, { span: 94, h: 72, mat: m1, roofMat: m1 });
  const b2 = arch(cx, b1.topY, { span: 84, h: 64, mat: m2, roofMat: m2 });
  const b3 = arch(cx, b2.topY, { span: 72, h: 56, mat: m3, roofMat: m3 });
  const out = [...b1.blocks, ...b2.blocks, ...b3.blocks];
  if (tntFloor === 1) out.push(tnt(cx, G, 38));
  else if (p1) out.push(pig(p1, cx, G));
  if (tntFloor === 2) out.push(tnt(cx, b1.topY, 36));
  else if (p2) out.push(pig(p2, cx, b1.topY));
  if (p3) out.push(pig(p3, cx, b2.topY));
  if (topPig) out.push(pig(topPig, cx, b3.topY));
  return out;
}

function castleWide(cx, { lowerMat = 'wood', upperMat = 'wood', roofMat = 'ice', pLeft = 'normal', pRight = 'normal', pTop = 'helmet', centerTnt = false, topTnt = false, bay = 86, h1 = 74, h2 = 66 } = {}) {
  const d = doubleBay(cx, G, { bay, h: h1, mat: lowerMat, roofMat: lowerMat });
  const top = arch(cx, d.topY, { span: bay - 2, h: h2, mat: upperMat, roofMat });
  const out = [...d.blocks, ...top.blocks];
  if (pLeft) out.push(pig(pLeft, cx - bay / 2, G));
  if (pRight) out.push(pig(pRight, cx + bay / 2, G));
  if (centerTnt) out.push(tnt(cx, d.topY));
  else if (topTnt) out.push(tnt(cx, top.topY));
  if (pTop) out.push(pig(pTop, cx, centerTnt ? top.topY : d.topY));
  return out;
}

function pillarStack(cx, baseMat, topMat, pigKind = 'normal', h = 68) {
  return [
    rect(baseMat, cx, G, 28, h),
    rect(topMat, cx, G - h, 52, 16),
    ...(pigKind ? [pig(pigKind, cx, G - h - 16)] : [])
  ];
}

function makeLevel(id, chapter, title, tip, birds, parts, hintShots = []) {
  const blocks = [];
  const pigs = [];
  for (const p of parts) {
    if (p.blocks) blocks.push(...p.blocks);
    else if (p.mat) blocks.push(p);
    else if (p.kind) pigs.push(p);
  }
  const basePigScore = pigs.reduce((acc, p) => acc + (SLINGSHOT_PIGS[p.kind]?.score || 5000), 0);
  const starThresholds = [
    Math.round(basePigScore * 0.9),
    Math.round(basePigScore + 12000),
    Math.round(basePigScore + 22000)
  ];
  return { id, chapter, title, tip, birds, blocks, pigs, hintShots, starThresholds };
}

export const SLINGSHOT_LEVELS = [
  // ==================== 第 1 章：阳光青草坡 (1-6) ====================
  makeLevel(1, 'meadow', '小试身手', '向后拉动弹弓瞄准小木屋，松手啪地发射！',
    ['red', 'red', 'red'],
    [...hut(840, 'wood', 'normal')],
    [{ pullDx: -114, pullDy: 14 }]
  ),
  makeLevel(2, 'meadow', '脆脆冰方块', '透明冰块超级脆，一撞就哗啦啦碎成星屑！',
    ['red', 'red', 'red'],
    [...hut(820, 'ice', 'normal'), rect('ice', 820, G - 92, 46, 22), pig('normal', 820, G - 114)],
    [{ pullDx: -114, pullDy: 14 }]
  ),
  makeLevel(3, 'meadow', 'BOOM 炸药箱', '瞄准红色 TNT 炸药箱，嘭的一声全部掀飞！',
    ['red', 'red', 'red'],
    [...hut(775, 'wood', 'normal', { span: 78, h: 72 }), tnt(870, G, 40), ...hut(965, 'wood', 'normal', { span: 78, h: 72 })],
    [{ pullDx: -114, pullDy: 18 }]
  ),
  makeLevel(4, 'meadow', '双层积木塔', '撞倒一楼木柱，楼上的绿猪自己就会摔晕！',
    ['red', 'red', 'red', 'red'],
    [...twoStory(860, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'normal' })],
    [{ pullDx: -108, pullDy: 24 }]
  ),
  makeLevel(5, 'meadow', '草坡双胞胎', '一冰一木两座小房子，中间藏着大惊喜！',
    ['red', 'red', 'red', 'red'],
    [...hut(750, 'ice', 'normal', { span: 76, h: 72 }), tnt(850, G, 38), ...hut(950, 'wood', 'normal', { span: 76, h: 72 })],
    [{ pullDx: -94, pullDy: 22 }]
  ),
  makeLevel(6, 'meadow', '小猪大本营', '第一章压轴！打爆中间 TNT 把双跨城堡掀翻！',
    ['red', 'red', 'red', 'red'],
    [...castleWide(880, { lowerMat: 'wood', upperMat: 'ice', pLeft: 'normal', pRight: 'normal', pTop: 'helmet', centerTnt: true })],
    [{ pullDx: -108, pullDy: 24 }]
  ),

  // ==================== 第 2 章：蔚蓝海风湾 (7-12) ====================
  makeLevel(7, 'beach', '闪电黄登场', '飞行时轻点屏幕，闪电黄咻地超音速劈开木墙！',
    ['yellow', 'red', 'red', 'red'],
    [rect('wood', 780, G, 20, 96), rect('wood', 816, G, 20, 96), ...hut(920, 'wood', 'normal')],
    [{ pullDx: -114, pullDy: 14, abilityTick: 24 }]
  ),
  makeLevel(8, 'beach', '木头多米诺', '直线冲刺穿透三根高脚木台！',
    ['yellow', 'yellow', 'red', 'red'],
    [...pillarStack(740, 'wood', 'wood', 'normal', 64), ...pillarStack(865, 'wood', 'wood', 'normal', 76), ...pillarStack(990, 'wood', 'ice', 'helmet', 64)],
    [{ pullDx: -114, pullDy: 18, abilityTick: 18 }]
  ),
  makeLevel(9, 'beach', '海边小灯塔', '高高的木灯塔，撞中腰部轰然倒塌！',
    ['yellow', 'red', 'red', 'red'],
    [...twoStory(850, { lowerMat: 'wood', upperMat: 'wood', p1: 'normal', p2: 'normal', roofPig: 'normal', h1: 70, h2: 64 }), tnt(755, G, 38)],
    [{ pullDx: -114, pullDy: 14, abilityTick: 18 }]
  ),
  makeLevel(10, 'beach', '沙滩炸药阵', '引爆前排木架后面的炸药箱，连锁炸翻！',
    ['yellow', 'red', 'red', 'red'],
    [rect('wood', 735, G, 18, 92), tnt(800, G, 40), ...hut(915, 'wood', 'normal', { span: 84, h: 74 }), tnt(1010, G, 38), pig('helmet', 915, G - 90)],
    [{ pullDx: -114, pullDy: 14, abilityTick: 18 }]
  ),
  makeLevel(11, 'beach', '椰林双塔', '两座双层木塔夹着炸药桶，闪电黄冲呀！',
    ['yellow', 'yellow', 'red', 'red'],
    [...twoStory(775, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'normal', h1: 68, h2: 60, span: 74 }), tnt(870, G, 38), ...twoStory(965, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'helmet', h1: 68, h2: 60, span: 74 })],
    [{ pullDx: -114, pullDy: 14, abilityTick: 30 }]
  ),
  makeLevel(12, 'beach', '海湾大木堡', '海风湾大决战！打爆二楼 TNT 掀翻小猪指挥部！',
    ['yellow', 'yellow', 'red', 'red', 'red'],
    [tnt(750, G, 38), ...castleWide(895, { lowerMat: 'wood', upperMat: 'wood', roofMat: 'wood', pLeft: 'normal', pRight: 'helmet', pTop: 'king', centerTnt: true })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 24 }]
  ),

  // ==================== 第 3 章：樱花糖果镇 (13-18) ====================
  makeLevel(13, 'sakura', '分身蓝来啦', '空中轻点，分身蓝咔嚓一变三横扫冰屋！',
    ['blue', 'blue', 'red', 'red'],
    [...hut(790, 'ice', 'normal', { span: 74, h: 68 }), pig('normal', 870, G), ...hut(950, 'ice', 'normal', { span: 74, h: 68 })],
    [{ pullDx: -104, pullDy: 24, abilityTick: 22 }, { pullDx: -110, pullDy: 18, abilityTick: 24 }]
  ),
  makeLevel(14, 'sakura', '水晶三连击', '三只小猪排成台阶，一变三刚刚好！',
    ['blue', 'blue', 'yellow', 'red'],
    [...pillarStack(740, 'ice', 'ice', 'normal', 54), ...pillarStack(870, 'ice', 'ice', 'normal', 82), ...pillarStack(1000, 'ice', 'ice', 'normal', 54)],
    [{ pullDx: -114, pullDy: 14, abilityTick: 36 }]
  ),
  makeLevel(15, 'sakura', '糖果冰宫殿', '整座水晶宫里藏着惊喜炸药桶！',
    ['blue', 'yellow', 'red', 'red'],
    [...twoStory(860, { lowerMat: 'ice', upperMat: 'ice', p1: null, p2: 'normal', roofPig: 'helmet', tntInside: true, h1: 72, h2: 64 })],
    [{ pullDx: -104, pullDy: 24, abilityTick: 22 }]
  ),
  makeLevel(16, 'sakura', '樱花拱桥', '三只分身小蓝鸟同时飞越冰拱桥！',
    ['blue', 'blue', 'yellow', 'red'],
    [...doubleBay(880, G, { bay: 90, h: 74, mat: 'ice', roofMat: 'wood' }).blocks, pig('normal', 835, G), pig('normal', 925, G), tnt(880, G - 90, 38), pig('helmet', 825, G - 90), pig('normal', 935, G - 90)],
    [{ pullDx: -108, pullDy: 24, abilityTick: 24 }]
  ),
  makeLevel(17, 'sakura', '冰火两重天', '先碎外层冰壳，再引爆里面的木屋 TNT！',
    ['blue', 'yellow', 'red', 'red'],
    [rect('ice', 740, G, 18, 92), rect('ice', 740, G - 92, 18, 72), tnt(800, G, 40), ...twoStory(925, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'helmet', h1: 72, h2: 64, span: 82 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 22 }]
  ),
  makeLevel(18, 'sakura', '樱花玻璃大城', '晶莹剔透的大城堡，冰块碎片漫天飞舞！',
    ['blue', 'yellow', 'blue', 'red', 'red'],
    [...hut(715, 'ice', 'normal', { span: 64, h: 58 }), ...castleWide(895, { lowerMat: 'ice', upperMat: 'ice', roofMat: 'ice', pLeft: 'normal', pRight: 'normal', pTop: 'king', centerTnt: true })],
    [{ pullDx: -108, pullDy: 22, abilityTick: 20 }]
  ),

  // ==================== 第 4 章：冰雪水晶谷 (19-24) ====================
  makeLevel(19, 'snow', '爆爆黑上线', '硬石头不怕普通撞击！爆爆黑轰隆炸飞！',
    ['bomb', 'bomb', 'red', 'red'],
    [...hut(850, 'stone', 'helmet', { span: 86, h: 78 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 32 }]
  ),
  makeLevel(20, 'snow', '石墙躲猫猫', '胡子工头猪躲在石墙后？一炸全开花！',
    ['bomb', 'yellow', 'red', 'red'],
    [rect('stone', 745, G, 24, 96), tnt(805, G, 38), pig('normal', 860, G), rect('stone', 925, G, 24, 96), pig('mustache', 990, G)],
    [{ pullDx: -114, pullDy: 26, abilityTick: 36 }]
  ),
  makeLevel(21, 'snow', '冰石三明治', '下层厚石头，上层薄冰块，看准时机引爆！',
    ['bomb', 'blue', 'red', 'red'],
    [...twoStory(870, { lowerMat: 'stone', upperMat: 'ice', p1: 'mustache', p2: 'normal', roofPig: 'normal', h1: 72, h2: 64 })],
    [{ pullDx: -108, pullDy: 26, abilityTick: 32 }]
  ),
  makeLevel(22, 'snow', '雪山双堡', '一边石屋一边冰屋，炸弹冲击波一次震塌！',
    ['bomb', 'bomb', 'yellow', 'red'],
    [...hut(765, 'stone', 'helmet', { span: 76, h: 72 }), tnt(865, G, 40), ...hut(965, 'ice', 'normal', { span: 76, h: 72 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(23, 'snow', '雪王石阵', '胡子工头猪和国王坐在石台上，轰飞他们！',
    ['bomb', 'yellow', 'blue', 'red'],
    [...doubleBay(885, G, { bay: 88, h: 74, mat: 'stone', roofMat: 'wood' }).blocks, pig('normal', 840, G), pig('mustache', 930, G), tnt(885, G - 90, 40), pig('king', 822, G - 90), pig('helmet', 948, G - 90)],
    [{ pullDx: -110, pullDy: 24, abilityTick: 32 }]
  ),
  makeLevel(24, 'snow', '水晶堡垒', '冰雪谷压轴石堡！爆爆黑开路，连锁 TNT 轰隆隆！',
    ['bomb', 'bomb', 'yellow', 'blue', 'red'],
    [tnt(745, G, 38), ...castleWide(895, { lowerMat: 'stone', upperMat: 'ice', roofMat: 'wood', pLeft: 'helmet', pRight: 'mustache', pTop: 'king', centerTnt: true })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),

  // ==================== 第 5 章：奇趣滚石峡谷 (25-30) ====================
  makeLevel(25, 'canyon', '下蛋大白登场', '飞到城堡正上方轻点屏幕，投下爆裂金蛋！',
    ['white', 'white', 'red', 'red'],
    [...hut(845, 'stone', 'helmet', { span: 94, h: 76 })],
    [{ pullDx: -96, pullDy: 46, abilityTick: 48 }]
  ),
  makeLevel(26, 'canyon', '滚石初体验', '高台上的大圆石只要一松动，就会哗啦啦压扁小猪！',
    ['yellow', 'white', 'red', 'red'],
    [rect('wood', 780, G, 18, 92), rect('wood', 835, G, 18, 92), rect('wood', 808, G - 92, 92, 16), boulder(808, G - 108, 24), tnt(905, G, 38), pig('helmet', 975, G), pig('normal', 1040, G)],
    [{ pullDx: -114, pullDy: 14, abilityTick: 24 }]
  ),
  makeLevel(27, 'canyon', '峡谷轰炸机', '下蛋大白从屋顶炸穿双层木石堡！',
    ['white', 'bomb', 'red', 'red'],
    [...hut(775, 'wood', 'normal', { span: 76, h: 70 }), tnt(870, G, 40), ...hut(965, 'stone', 'mustache', { span: 78, h: 70 })],
    [{ pullDx: -98, pullDy: 48, abilityTick: 46 }]
  ),
  makeLevel(28, 'canyon', '滚石连环阵', '推落顶部大石球，撞响 TNT 一路滚到底！',
    ['white', 'yellow', 'bomb', 'red'],
    [rect('ice', 760, G, 20, 86), rect('ice', 816, G, 20, 86), rect('wood', 788, G - 86, 94, 16), boulder(788, G - 102, 24), tnt(880, G, 40), ...hut(985, 'wood', 'mustache', { span: 82, h: 74 })],
    [{ pullDx: -106, pullDy: 26, abilityTick: 32 }]
  ),
  makeLevel(29, 'canyon', '双蛋空袭', '两座坚固地堡排成排，一枚金蛋精准空投！',
    ['white', 'white', 'bomb', 'red'],
    [...twoStory(775, { lowerMat: 'stone', upperMat: 'wood', p1: 'helmet', p2: 'normal', h1: 70, h2: 60, span: 78 }), tnt(875, G, 40), ...twoStory(975, { lowerMat: 'stone', upperMat: 'ice', p1: 'mustache', p2: 'normal', h1: 70, h2: 60, span: 78 })],
    [{ pullDx: -98, pullDy: 48, abilityTick: 48 }]
  ),
  makeLevel(30, 'canyon', '滚石大峡谷王', '双滚石加双炸药，轰出峡谷大雪崩！',
    ['bomb', 'white', 'yellow', 'red', 'red'],
    [...castleWide(880, { lowerMat: 'stone', upperMat: 'wood', roofMat: 'wood', pLeft: 'helmet', pRight: 'mustache', pTop: 'king', centerTnt: true }), tnt(740, G, 38), boulder(810, G - 90, 18)],
    [{ pullDx: -108, pullDy: 24, abilityTick: 32 }]
  ),

  // ==================== 第 6 章：黄金落日城堡 (31-36) ====================
  makeLevel(31, 'sunset', '落日连锁雷', '一整排 TNT 藏在木石之间，像烟花一样炸开！',
    ['bomb', 'yellow', 'blue', 'white', 'red'],
    [tnt(735, G, 38), ...hut(835, 'wood', 'helmet', { span: 78, h: 72 }), tnt(935, G, 38), ...hut(1035, 'ice', 'normal', { span: 78, h: 72 })],
    [{ pullDx: -114, pullDy: 14, abilityTick: 30 }]
  ),
  makeLevel(32, 'sunset', '黄金双子塔', '两座高耸的双层塔楼，左右各藏大炸药！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [...twoStory(775, { lowerMat: 'wood', upperMat: 'ice', p1: null, p2: 'helmet', tntInside: true, h1: 72, h2: 64, span: 76 }), ...twoStory(975, { lowerMat: 'wood', upperMat: 'ice', p1: null, p2: 'mustache', roofPig: 'normal', tntInside: true, h1: 72, h2: 64, span: 76 })],
    [{ pullDx: -114, pullDy: 14, abilityTick: 36 }]
  ),
  makeLevel(33, 'sunset', '三层黄金塔', '三层摩天小猪塔，直捣黄龙轰塌底柱！',
    ['bomb', 'yellow', 'white', 'red', 'red'],
    [...threeStory(880, { m1: 'stone', m2: 'wood', m3: 'ice', p1: null, p2: 'mustache', p3: 'helmet', topPig: 'king', tntFloor: 1 }), tnt(780, G, 38)],
    [{ pullDx: -114, pullDy: 22, abilityTick: 36 }]
  ),
  makeLevel(34, 'sunset', '空中花园', '小猪住在二楼三楼，瞄准炸药核心全部掀翻！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [...doubleBay(885, G, { bay: 92, h: 76, mat: 'stone', roofMat: 'wood' }).blocks, tnt(840, G, 38), tnt(930, G, 38), ...arch(885, G - 92, { span: 94, h: 68, mat: 'wood', roofMat: 'ice' }).blocks, pig('helmet', 816, G - 92), pig('mustache', 954, G - 92), pig('king', 885, G - 92)],
    [{ pullDx: -108, pullDy: 24, abilityTick: 32 }]
  ),
  makeLevel(35, 'sunset', '皇家三联城', '三座小城堡手拉手，连锁炸药爽翻天！',
    ['bomb', 'bomb', 'yellow', 'blue', 'red'],
    [...hut(730, 'wood', 'normal', { span: 68, h: 66 }), tnt(808, G, 38), ...hut(885, 'stone', 'king', { span: 72, h: 72 }), tnt(962, G, 38), ...hut(1040, 'ice', 'helmet', { span: 68, h: 66 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(36, 'sunset', '落日总督堡', '黄金落日大决战！轰塌城墙迎彩带！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [tnt(720, G, 38), ...castleWide(895, { lowerMat: 'stone', upperMat: 'wood', roofMat: 'ice', pLeft: 'helmet', pRight: 'mustache', pTop: 'king', centerTnt: true }), tnt(1055, G, 38), pig('normal', 822, G - 90), pig('normal', 968, G - 90)],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),

  // ==================== 第 7 章：暮光幽林要塞 (37-42) ====================
  makeLevel(37, 'forest', '幽林石地堡', '前排有厚石盾？让爆爆黑绕过或炸飞它！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [rect('stone', 735, G, 26, 110), tnt(798, G, 40), ...twoStory(915, { lowerMat: 'stone', upperMat: 'wood', p1: 'mustache', p2: 'helmet', roofPig: 'normal', h1: 72, h2: 64, span: 84 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(38, 'forest', '林间滚石阱', '两颗大圆石夹击幽林小猪军团！',
    ['white', 'bomb', 'yellow', 'red', 'red'],
    [rect('wood', 765, G, 18, 86), rect('wood', 819, G, 18, 86), rect('ice', 792, G - 86, 86, 16), boulder(792, G - 102, 22), tnt(885, G, 40), ...hut(990, 'stone', 'mustache', { span: 80, h: 72 }), tnt(1070, G, 38)],
    [{ pullDx: -106, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(39, 'forest', '古树哨塔', '高高三层哨塔矗立在暮光森林里！',
    ['bomb', 'yellow', 'white', 'blue', 'red'],
    [...threeStory(810, { m1: 'wood', m2: 'wood', m3: 'ice', p1: 'helmet', p2: 'normal', p3: 'normal', topPig: 'mustache', tntFloor: 1 }), tnt(905, G, 40), ...twoStory(1005, { lowerMat: 'stone', upperMat: 'ice', p1: 'helmet', p2: 'king', h1: 68, h2: 60, span: 78 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(40, 'forest', '双翼守卫阵', '左右双翼各守一只工头猪，炸通中间引爆全场！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [...hut(730, 'ice', 'helmet', { span: 72, h: 66 }), tnt(815, G, 40), ...castleWide(955, { lowerMat: 'stone', upperMat: 'wood', roofMat: 'ice', pLeft: 'mustache', pRight: 'helmet', pTop: 'king', centerTnt: true })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(41, 'forest', '幽谷三叠浪', '一层石、二层木、三层冰，配三颗 TNT！',
    ['bomb', 'white', 'blue', 'yellow', 'red'],
    [tnt(730, G, 38), ...threeStory(860, { m1: 'stone', m2: 'wood', m3: 'ice', p1: 'helmet', p2: null, p3: 'mustache', topPig: 'king', tntFloor: 2 }), tnt(990, G, 38), ...hut(1075, 'wood', 'normal', { span: 68, h: 64 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(42, 'forest', '暮光大要塞', '幽林终极关！炸药链贯穿两座大堡垒！',
    ['bomb', 'bomb', 'white', 'yellow', 'red'],
    [...twoStory(760, { lowerMat: 'stone', upperMat: 'wood', p1: null, p2: 'mustache', tntInside: true, h1: 72, h2: 62, span: 78 }), tnt(860, G, 40), ...castleWide(1000, { lowerMat: 'stone', upperMat: 'ice', roofMat: 'wood', pLeft: 'helmet', pRight: 'helmet', pTop: 'king', centerTnt: true })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),

  // ==================== 第 8 章：星夜魔王皇宫 (43-48) ====================
  makeLevel(43, 'night', '星夜前哨站', '月光下的第一道石木防线，轰开城门！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [tnt(735, G, 38), ...threeStory(855, { m1: 'stone', m2: 'wood', m3: 'ice', p1: 'mustache', p2: 'helmet', p3: 'normal', topPig: 'king', tntFloor: 1 }), tnt(975, G, 38), pig('helmet', 1045, G)],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(44, 'night', '暗夜双子皇塔', '月光闪闪的双子皇塔，连环爆破如烟花！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue'],
    [...threeStory(775, { m1: 'stone', m2: 'ice', m3: 'wood', p1: null, p2: 'helmet', p3: 'normal', topPig: 'mustache', tntFloor: 1 }), tnt(875, G, 40), ...threeStory(985, { m1: 'stone', m2: 'wood', m3: 'ice', p1: null, p2: 'mustache', p3: 'normal', topPig: 'king', tntFloor: 1 })],
    [{ pullDx: -109, pullDy: 50, abilityTick: 36 }]
  ),
  makeLevel(45, 'night', '流星滚石雨', '屋顶两颗石球待命，炸塌支撑一举全歼！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [...castleWide(885, { lowerMat: 'stone', upperMat: 'wood', roofMat: 'wood', pLeft: 'helmet', pRight: 'mustache', pTop: 'king', centerTnt: true }), tnt(740, G, 38), tnt(1030, G, 38), boulder(814, G - 90, 20), boulder(956, G - 90, 20)],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(46, 'night', '银河大长廊', '超长三段式皇家走廊，从左炸到最右！',
    ['bomb', 'white', 'yellow', 'blue', 'red'],
    [tnt(705, G, 38), ...hut(790, 'ice', 'helmet', { span: 72, h: 68 }), tnt(875, G, 40), ...hut(960, 'stone', 'king', { span: 76, h: 72 }), tnt(1045, G, 38), ...hut(1125, 'wood', 'mustache', { span: 68, h: 64 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(47, 'night', '魔王双层殿', '三层王宫居中，左右卫塔齐守护！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue'],
    [...hut(725, 'stone', 'helmet', { span: 68, h: 68 }), tnt(800, G, 40), ...threeStory(900, { m1: 'stone', m2: 'wood', m3: 'ice', p1: 'mustache', p2: null, p3: 'helmet', topPig: 'king', tntFloor: 2 }), tnt(1000, G, 40), ...hut(1075, 'ice', 'normal', { span: 68, h: 68 })],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  ),
  makeLevel(48, 'night', '星夜魔王总决赛', '48 关终极王宫！五鸟齐阵，轰翻猪猪国王夺回皇冠！',
    ['bomb', 'bomb', 'white', 'yellow', 'blue', 'red'],
    [
      tnt(695, G, 38),
      ...castleWide(855, { lowerMat: 'stone', upperMat: 'wood', roofMat: 'ice', pLeft: 'helmet', pRight: 'mustache', pTop: 'king', centerTnt: true }),
      tnt(995, G, 40),
      ...twoStory(1095, { lowerMat: 'stone', upperMat: 'ice', p1: 'helmet', p2: 'mustache', roofPig: 'normal', h1: 72, h2: 64, span: 76 }),
      pig('normal', 782, G - 90),
      pig('normal', 928, G - 90)
    ],
    [{ pullDx: -108, pullDy: 24, abilityTick: 30 }]
  )
];
