export const WORLD_W = 1200;
export const WORLD_H = 600;
export const GROUND_Y = 530;
export const SLING_X = 225;
export const SLING_Y = 432;
export const MAX_PULL = 112;
export const LAUNCH_SPEED_SCALE = 0.215;
export const SLINGSHOT_STORAGE_KEY = 'youyou_slingshot_v1';

export const SLINGSHOT_BIRDS = {
  red: {
    id: 'red',
    name: '小红豆',
    emoji: '🐦',
    radius: 19,
    mass: 2.2,
    color: '#ef4444',
    dark: '#991b1b',
    belly: '#fde68a',
    ability: null,
    desc: '大力撞击小能手'
  },
  yellow: {
    id: 'yellow',
    name: '闪电黄',
    emoji: '⚡',
    radius: 18,
    mass: 2.0,
    color: '#facc15',
    dark: '#a16207',
    belly: '#fef9c3',
    ability: 'dash',
    desc: '空中轻点：闪电加速冲碎木头！'
  },
  blue: {
    id: 'blue',
    name: '分身蓝',
    emoji: '❄️',
    radius: 15,
    mass: 1.5,
    color: '#38bdf8',
    dark: '#0369a1',
    belly: '#e0f2fe',
    ability: 'split',
    desc: '空中轻点：一变三碎冰块！'
  },
  bomb: {
    id: 'bomb',
    name: '爆爆黑',
    emoji: '💥',
    radius: 22,
    mass: 2.9,
    color: '#334155',
    dark: '#0f172a',
    belly: '#94a3b8',
    ability: 'explode',
    desc: '空中轻点或落地：超级爆炸轰飞石堡！'
  }
};

export const SLINGSHOT_MATERIALS = {
  ice: { hp: 22, density: 0.0014, friction: 0.28, restitution: 0.14, score: 300 },
  wood: { hp: 42, density: 0.0022, friction: 0.58, restitution: 0.1, score: 500 },
  stone: { hp: 88, density: 0.0038, friction: 0.72, restitution: 0.06, score: 800 },
  tnt: { hp: 12, density: 0.002, friction: 0.55, restitution: 0.08, score: 1000 }
};

export const SLINGSHOT_PIGS = {
  normal: { kind: 'normal', r: 18, hp: 18, score: 5000 },
  helmet: { kind: 'helmet', r: 20, hp: 34, score: 6500 },
  king: { kind: 'king', r: 24, hp: 50, score: 8000 }
};

export const SLINGSHOT_CHAPTERS = [
  {
    id: 'meadow',
    name: '阳光青草坡',
    emoji: '🌿',
    range: '第 1–6 关',
    subtitle: '小红豆初试身手 · 积木冰块TNT'
  },
  {
    id: 'beach',
    name: '蔚蓝海风湾',
    emoji: '🏖️',
    range: '第 7–12 关',
    subtitle: '解锁闪电黄 · 空中冲刺破木堡'
  },
  {
    id: 'sakura',
    name: '樱花糖果镇',
    emoji: '🌸',
    range: '第 13–18 关',
    subtitle: '解锁分身蓝 · 一变三横扫冰塔'
  },
  {
    id: 'snow',
    name: '冰雪水晶谷',
    emoji: '❄️',
    range: '第 19–24 关',
    subtitle: '解锁爆爆黑 · 超级爆炸轰石堡'
  },
  {
    id: 'sunset',
    name: '黄金落日城堡',
    emoji: '🏰',
    range: '第 25–30 关',
    subtitle: '四鸟齐上阵 · 连锁爆破终极城堡'
  }
];

// Bottom-up structure builders so every block & piggy sits mathematically flush on GROUND_Y
function rect(mat, cx, bottomY, w, h) {
  return { mat, x: cx, y: bottomY - h / 2, w, h, angle: 0 };
}

function pig(kind, cx, bottomY) {
  const r = SLINGSHOT_PIGS[kind].r;
  return { kind, x: cx, y: bottomY - r, r };
}

function tnt(cx, bottomY, size = 38) {
  return rect('tnt', cx, bottomY, size, size);
}

/**
 * Single bay arch: two pillars + roof beam. Returns { blocks, topY }.
 */
function arch(cx, bottomY, { span = 88, h = 78, pillarW = 18, beamH = 16, mat = 'wood', roofMat = null } = {}) {
  const rMat = roofMat || mat;
  const half = span / 2;
  const blocks = [
    rect(mat, cx - half, bottomY, pillarW, h),
    rect(mat, cx + half, bottomY, pillarW, h),
    rect(rMat, cx, bottomY - h, span + pillarW + 10, beamH)
  ];
  return { blocks, topY: bottomY - h - beamH };
}

/**
 * Wide double-bay shelf: 3 pillars + 2 roof beams. Returns { blocks, topY }.
 */
function doubleBay(cx, bottomY, { bay = 82, h = 74, pillarW = 18, beamH = 16, mat = 'wood', roofMat = null } = {}) {
  const rMat = roofMat || mat;
  const beamW = bay - 2;
  const blocks = [
    rect(mat, cx - bay, bottomY, pillarW, h),
    rect(mat, cx, bottomY, pillarW, h),
    rect(mat, cx + bay, bottomY, pillarW, h),
    rect(rMat, cx - bay / 2, bottomY - h, beamW, beamH),
    rect(rMat, cx + bay / 2, bottomY - h, beamW, beamH)
  ];
  return { blocks, topY: bottomY - h - beamH };
}

/**
 * Helper to create a clean stacked fortress from declarative specs.
 */
function buildFort(parts) {
  const blocks = [];
  const pigs = [];
  for (const p of parts) {
    if (p.blocks) blocks.push(...p.blocks);
    else if (p.mat) blocks.push(p);
    else if (p.kind) pigs.push(p);
  }
  return { blocks, pigs };
}

const G = GROUND_Y;

// Helper factory to compose levels cleanly
function makeLevel(id, chapter, title, tip, birds, parts, hintShots = []) {
  const { blocks, pigs } = buildFort(parts);
  return { id, chapter, title, tip, birds, blocks, pigs, hintShots };
}

// Reusable architectural blueprints
function hut(cx, mat = 'wood', pigKind = 'normal', opts = {}) {
  const a = arch(cx, opts.baseY ?? G, { span: opts.span ?? 88, h: opts.h ?? 78, mat, roofMat: opts.roofMat || mat });
  return [...a.blocks, pig(pigKind, cx, opts.baseY ?? G)];
}

function twoStory(cx, { lowerMat = 'wood', upperMat = 'ice', p1 = 'normal', p2 = 'normal', roofPig = null, tntInside = false, h1 = 76, h2 = 68, span = 88 } = {}) {
  const b1 = arch(cx, G, { span, h: h1, mat: lowerMat, roofMat: lowerMat });
  const b2 = arch(cx, b1.topY, { span: span - 8, h: h2, mat: upperMat, roofMat: upperMat });
  const out = [...b1.blocks, ...b2.blocks];
  if (tntInside) out.push(tnt(cx, G));
  else if (p1) out.push(pig(p1, cx, G));
  if (p2) out.push(pig(p2, cx, b1.topY));
  if (roofPig) out.push(pig(roofPig, cx, b2.topY));
  return out;
}

function castleWide(cx, { lowerMat = 'wood', upperMat = 'wood', roofMat = 'ice', pLeft = 'normal', pRight = 'normal', pTop = 'helmet', centerTnt = false, topTnt = false } = {}) {
  const d = doubleBay(cx, G, { bay: 86, h: 74, mat: lowerMat, roofMat: lowerMat });
  const top = arch(cx, d.topY, { span: 84, h: 68, mat: upperMat, roofMat });
  const out = [...d.blocks, ...top.blocks];
  if (pLeft) out.push(pig(pLeft, cx - 43, G));
  if (pRight) out.push(pig(pRight, cx + 43, G));
  if (centerTnt) out.push(tnt(cx, d.topY));
  else if (topTnt) out.push(tnt(cx, top.topY));
  if (pTop) out.push(pig(pTop, cx, centerTnt ? top.topY : d.topY));
  return out;
}

function pillarStack(cx, baseMat, topMat, pigKind = 'normal', h = 68) {
  return [
    rect(baseMat, cx, G, 28, h),
    rect(topMat, cx, G - h, 52, 16),
    pig(pigKind, cx, G - h - 16)
  ];
}

export const SKILL_INFO = {
  dash: '轻点加速冲刺！',
  split: '轻点一分为三！',
  explode: '轻点超级爆炸！'
};

export const SLINGSHOT_LEVELS = [
  // ==================== 第 1 章：阳光青草坡 (1-6) ====================
  makeLevel(
    1, 'meadow', '小试身手', '向后拉动弹弓瞄准小木屋，松手啪地发射！',
    ['red', 'red', 'red'],
    [...hut(760, 'wood', 'normal')],
    [{ pullDx: -108, pullDy: 20 }]
  ),
  makeLevel(
    2, 'meadow', '脆脆冰方块', '冰块超级脆，轻轻一撞就会哗啦啦碎掉！',
    ['red', 'red', 'red'],
    [...hut(740, 'ice', 'normal'), rect('ice', 740, G - 94, 44, 24), pig('normal', 740, G - 118)],
    [{ pullDx: -108, pullDy: 20 }]
  ),
  makeLevel(
    3, 'meadow', 'BOOM 炸药箱', '瞄准红色的 TNT 炸药箱，嘭的一声全飞啦！',
    ['red', 'red', 'red'],
    [
      ...hut(710, 'wood', 'normal', { span: 78, h: 72 }),
      tnt(805, G, 40),
      ...hut(900, 'wood', 'normal', { span: 78, h: 72 })
    ],
    [{ pullDx: -83, pullDy: 28 }]
  ),
  makeLevel(
    4, 'meadow', '双层积木塔', '撞倒一楼木柱，楼上的小绿猪自己就会摔下来！',
    ['red', 'red', 'red', 'red'],
    [...twoStory(780, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'normal' })],
    [{ pullDx: -106, pullDy: 30 }]
  ),
  makeLevel(
    5, 'meadow', '草坡双胞胎', '一左一右两座小房子，看谁撞得更准！',
    ['red', 'red', 'red', 'red'],
    [
      ...hut(680, 'ice', 'normal', { span: 76, h: 72 }),
      ...hut(880, 'wood', 'normal', { span: 76, h: 72 }),
      tnt(780, G, 38)
    ],
    [{ pullDx: -103, pullDy: 20 }]
  ),
  makeLevel(
    6, 'meadow', '小猪大本营', '第一章压轴关！打爆中间的炸药桶，把两层城堡掀翻！',
    ['red', 'red', 'red', 'red'],
    [...castleWide(800, { lowerMat: 'wood', upperMat: 'ice', pLeft: 'normal', pRight: 'normal', pTop: 'helmet', centerTnt: true })],
    [{ pullDx: -108, pullDy: 36 }]
  ),

  // ==================== 第 2 章：蔚蓝海风湾 (7-12) ====================
  makeLevel(
    7, 'beach', '闪电黄登场', '飞行时在屏幕上轻点一下，闪电黄会咻地冲碎木板！',
    ['yellow', 'red', 'red', 'red'],
    [rect('wood', 710, G, 20, 96), rect('wood', 745, G, 20, 96), ...hut(850, 'wood', 'normal')],
    [{ pullDx: -104, pullDy: 20, abilityTick: 24 }, { pullDx: -108, pullDy: 22 }]
  ),
  makeLevel(
    8, 'beach', '木头排排站', '一根直线冲刺，看闪电黄一口气穿透木墙！',
    ['yellow', 'yellow', 'red', 'red'],
    [
      ...pillarStack(680, 'wood', 'wood', 'normal', 64),
      ...pillarStack(805, 'wood', 'wood', 'normal', 76),
      ...pillarStack(930, 'wood', 'ice', 'helmet', 64)
    ],
    [{ pullDx: -98, pullDy: 20, abilityTick: 24 }]
  ),
  makeLevel(
    9, 'beach', '海边小灯塔', '高高的小灯塔，撞中腰部就会轰然倒塌！',
    ['yellow', 'red', 'red', 'red'],
    [
      ...twoStory(770, { lowerMat: 'wood', upperMat: 'wood', p1: 'normal', p2: 'normal', roofPig: 'normal', h1: 70, h2: 66 }),
      tnt(680, G, 36)
    ],
    [{ pullDx: -98, pullDy: 24, abilityTick: 26 }]
  ),
  makeLevel(
    10, 'beach', '沙滩炸药阵', '引爆前排木架后的炸药箱，连锁大爆破！',
    ['yellow', 'red', 'red', 'red'],
    [
      rect('wood', 665, G, 18, 92),
      tnt(730, G, 40),
      ...hut(845, 'wood', 'normal', { span: 84, h: 74 }),
      tnt(935, G, 38),
      pig('helmet', 845, G - 90)
    ],
    [{ pullDx: -108, pullDy: 20, abilityTick: 18 }]
  ),
  makeLevel(
    11, 'beach', '椰林双塔', '两座高木塔连成一排，用闪电冲刺打穿它们！',
    ['yellow', 'yellow', 'red', 'red'],
    [
      ...twoStory(705, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'normal', h1: 68, h2: 60, span: 74 }),
      ...twoStory(895, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'helmet', h1: 68, h2: 60, span: 74 }),
      tnt(800, G, 38)
    ],
    [{ pullDx: -108, pullDy: 20, abilityTick: 24 }]
  ),
  makeLevel(
    12, 'beach', '海湾大木堡', '海风湾大决战！打爆二楼炸药箱掀翻小猪指挥部！',
    ['yellow', 'yellow', 'red', 'red', 'red'],
    [
      ...castleWide(820, { lowerMat: 'wood', upperMat: 'wood', roofMat: 'wood', pLeft: 'normal', pRight: 'helmet', pTop: 'king', centerTnt: true }),
      tnt(685, G, 36)
    ],
    [{ pullDx: -106, pullDy: 38, abilityTick: 25 }]
  ),

  // ==================== 第 3 章：樱花糖果镇 (13-18) ====================
  makeLevel(
    13, 'sakura', '分身蓝来啦', '空中轻点一下，分身蓝会咔嚓一变三碎掉所有冰屋！',
    ['blue', 'blue', 'red', 'red'],
    [
      ...hut(730, 'ice', 'normal', { span: 74, h: 68 }),
      ...hut(880, 'ice', 'normal', { span: 74, h: 68 }),
      pig('normal', 805, G)
    ],
    [{ pullDx: -104, pullDy: 24, abilityTick: 22 }, { pullDx: -110, pullDy: 14, abilityTick: 26 }]
  ),
  makeLevel(
    14, 'sakura', '水晶三连击', '三只小猪排在冰台阶上，一变三刚刚好一人一下！',
    ['blue', 'blue', 'yellow', 'red'],
    [
      ...pillarStack(675, 'ice', 'ice', 'normal', 54),
      ...pillarStack(805, 'ice', 'ice', 'normal', 82),
      ...pillarStack(935, 'ice', 'ice', 'normal', 54)
    ],
    [{ pullDx: -108, pullDy: 20, abilityTick: 30 }]
  ),
  makeLevel(
    15, 'sakura', '糖果冰宫殿', '整座冰宫闪闪发光，中间藏着惊喜 TNT！',
    ['blue', 'yellow', 'red', 'red'],
    [...twoStory(795, { lowerMat: 'ice', upperMat: 'ice', p1: null, p2: 'normal', roofPig: 'helmet', tntInside: true, h1: 72, h2: 64 })],
    [{ pullDx: -102, pullDy: 28, abilityTick: 20 }]
  ),
  makeLevel(
    16, 'sakura', '樱花拱桥', '三只分身小蓝鸟同时飞越拱桥，把下面一扫而空！',
    ['blue', 'blue', 'yellow', 'red'],
    [
      ...doubleBay(800, G, { bay: 90, h: 74, mat: 'ice', roofMat: 'wood' }).blocks,
      pig('normal', 755, G),
      pig('normal', 845, G),
      tnt(800, G - 90, 38),
      pig('helmet', 745, G - 90),
      pig('normal', 855, G - 90)
    ],
    [{ pullDx: -104, pullDy: 40, abilityTick: 24 }]
  ),
  makeLevel(
    17, 'sakura', '冰火两重天', '外层是冰壳，里面是木屋和炸药箱！',
    ['blue', 'yellow', 'red', 'red'],
    [
      rect('ice', 670, G, 18, 92),
      rect('ice', 670, G - 92, 18, 72),
      tnt(730, G, 40),
      ...twoStory(855, { lowerMat: 'wood', upperMat: 'ice', p1: 'normal', p2: 'helmet', h1: 72, h2: 64, span: 82 })
    ],
    [{ pullDx: -104, pullDy: 34, abilityTick: 22 }]
  ),
  makeLevel(
    18, 'sakura', '樱花玻璃大城', '晶莹剔透的大城堡，用蓝鸟分身和黄鸟冲刺联手拿下！',
    ['blue', 'yellow', 'blue', 'red', 'red'],
    [
      ...castleWide(815, { lowerMat: 'ice', upperMat: 'ice', roofMat: 'ice', pLeft: 'normal', pRight: 'normal', pTop: 'king', centerTnt: true }),
      ...hut(645, 'ice', 'normal', { span: 64, h: 58 })
    ],
    [{ pullDx: -108, pullDy: 20, abilityTick: 18 }]
  ),

  // ==================== 第 4 章：冰雪水晶谷 (19-24) ====================
  makeLevel(
    19, 'snow', '爆爆黑上线', '硬石头不怕普通撞击！派爆爆黑靠近它，轰隆炸飞！',
    ['bomb', 'bomb', 'red', 'red'],
    [...hut(775, 'stone', 'helmet', { span: 86, h: 78 })],
    [{ pullDx: -104, pullDy: 34, abilityTick: 32 }]
  ),
  makeLevel(
    20, 'snow', '石墙后面躲猫猫', '两堵厚石墙护着小猪？爆爆黑飞过去一炸全开花！',
    ['bomb', 'yellow', 'red', 'red'],
    [
      rect('stone', 675, G, 24, 96),
      tnt(735, G, 38),
      pig('normal', 790, G),
      rect('stone', 855, G, 24, 96),
      pig('helmet', 915, G)
    ],
    [{ pullDx: -102, pullDy: 36, abilityTick: 28 }]
  ),
  makeLevel(
    21, 'snow', '冰石三明治', '下层厚石头，上层薄冰块，看准时机在屋顶引爆！',
    ['bomb', 'blue', 'red', 'red'],
    [...twoStory(795, { lowerMat: 'stone', upperMat: 'ice', p1: 'helmet', p2: 'normal', roofPig: 'normal', h1: 72, h2: 64 })],
    [{ pullDx: -104, pullDy: 38, abilityTick: 32 }]
  ),
  makeLevel(
    22, 'snow', '雪山双堡', '一边是冰屋一边是石屋，炸弹爆炸波一次震塌！',
    ['bomb', 'bomb', 'yellow', 'red'],
    [
      ...hut(695, 'stone', 'helmet', { span: 76, h: 72 }),
      tnt(795, G, 40),
      ...hut(895, 'ice', 'normal', { span: 76, h: 72 })
    ],
    [{ pullDx: -106, pullDy: 34, abilityTick: 30 }]
  ),
  makeLevel(
    23, 'snow', '雪王石阵', '小猪国王戴着金皇冠坐在石台上，轰飞他！',
    ['bomb', 'yellow', 'blue', 'red'],
    [
      ...doubleBay(815, G, { bay: 86, h: 74, mat: 'stone', roofMat: 'wood' }).blocks,
      pig('normal', 772, G),
      pig('normal', 858, G),
      tnt(815, G - 90, 40),
      pig('king', 755, G - 90),
      pig('helmet', 875, G - 90)
    ],
    [{ pullDx: -108, pullDy: 36, abilityTick: 32 }]
  ),
  makeLevel(
    24, 'snow', '水晶堡垒', '冰雪谷压轴石堡！爆爆黑开路，连锁 TNT 轰隆隆！',
    ['bomb', 'bomb', 'yellow', 'blue', 'red'],
    [
      ...castleWide(820, { lowerMat: 'stone', upperMat: 'ice', roofMat: 'wood', pLeft: 'helmet', pRight: 'helmet', pTop: 'king', centerTnt: true }),
      tnt(680, G, 38)
    ],
    [{ pullDx: -104, pullDy: 34, abilityTick: 30 }]
  ),

  // ==================== 第 5 章：黄金落日城堡 (25-30) ====================
  makeLevel(
    25, 'sunset', '落日连锁雷', '一整排 TNT 藏在木石之间，打响第一颗就像放烟花！',
    ['bomb', 'yellow', 'blue', 'red', 'red'],
    [
      tnt(665, G, 38),
      ...hut(765, 'wood', 'helmet', { span: 78, h: 72 }),
      tnt(865, G, 38),
      ...hut(965, 'ice', 'normal', { span: 78, h: 72 })
    ],
    [{ pullDx: -108, pullDy: 20, abilityTick: 30 }]
  ),
  makeLevel(
    26, 'sunset', '黄金双子塔', '两座高耸的双层塔楼，左右各藏一颗大炸药！',
    ['bomb', 'yellow', 'blue', 'red', 'red'],
    [
      ...twoStory(705, { lowerMat: 'wood', upperMat: 'ice', p1: null, p2: 'helmet', tntInside: true, h1: 72, h2: 64, span: 76 }),
      ...twoStory(905, { lowerMat: 'wood', upperMat: 'ice', p1: null, p2: 'normal', roofPig: 'normal', tntInside: true, h1: 72, h2: 64, span: 76 })
    ],
    [{ pullDx: -104, pullDy: 32, abilityTick: 28 }]
  ),
  makeLevel(
    27, 'sunset', '护卫舰队', '前面是冰墙护卫，中间是炸药库，后面是小猪国王！',
    ['blue', 'bomb', 'yellow', 'red', 'red'],
    [
      rect('ice', 660, G, 18, 96),
      tnt(720, G, 40),
      ...hut(825, 'stone', 'helmet', { span: 80, h: 72 }),
      tnt(920, G, 40),
      pig('king', 980, G)
    ],
    [{ pullDx: -104, pullDy: 34, abilityTick: 24 }]
  ),
  makeLevel(
    28, 'sunset', '高空空中花园', '小猪都住在二楼和三楼，瞄准高空把楼板掀翻！',
    ['bomb', 'yellow', 'blue', 'red', 'red'],
    [
      ...doubleBay(815, G, { bay: 90, h: 78, mat: 'stone', roofMat: 'wood' }).blocks,
      tnt(770, G, 38),
      tnt(860, G, 38),
      ...arch(815, G - 94, { span: 94, h: 68, mat: 'wood', roofMat: 'ice' }).blocks,
      pig('helmet', 745, G - 94),
      pig('helmet', 885, G - 94),
      pig('king', 815, G - 94)
    ],
    [{ pullDx: -108, pullDy: 36, abilityTick: 32 }]
  ),
  makeLevel(
    29, 'sunset', '皇家三联城', '三座小城堡手拉手，连锁炸药让你爽翻天！',
    ['bomb', 'bomb', 'yellow', 'blue', 'red'],
    [
      ...hut(665, 'wood', 'normal', { span: 68, h: 66 }),
      tnt(740, G, 38),
      ...hut(815, 'stone', 'king', { span: 72, h: 72 }),
      tnt(890, G, 38),
      ...hut(965, 'ice', 'helmet', { span: 68, h: 66 })
    ],
    [{ pullDx: -106, pullDy: 34, abilityTick: 30 }]
  ),
  makeLevel(
    30, 'sunset', '黄金落日总决赛', '终极魔王大城堡！炸飞所有炸药桶，迎接漫天彩带！',
    ['bomb', 'bomb', 'yellow', 'blue', 'red'],
    [
      tnt(650, G, 38),
      ...castleWide(825, { lowerMat: 'stone', upperMat: 'wood', roofMat: 'ice', pLeft: 'helmet', pRight: 'helmet', pTop: 'king', centerTnt: true }),
      tnt(980, G, 38),
      pig('normal', 752, G - 90),
      pig('normal', 898, G - 90)
    ],
    [{ pullDx: -106, pullDy: 34, abilityTick: 30 }]
  )
];
