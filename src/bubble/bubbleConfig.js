export const BUBBLE_STORAGE_KEY = 'youyou_bubble_v1';

export const BUBBLE_W = 720;
export const BUBBLE_H = 960;
export const BUBBLE_R = 26;
export const BUBBLE_D = BUBBLE_R * 2;
export const HEX_ROW_H = 45;
export const GRID_COLS = 11;
export const GRID_ROWS_MAX = 14;
export const GRID_LEFT = 74;
export const GRID_TOP = 92;
export const GRID_RIGHT = GRID_LEFT + GRID_COLS * BUBBLE_D; // 646
export const DANGER_Y = GRID_TOP + (GRID_ROWS_MAX - 0.5) * HEX_ROW_H; // ~700
export const SHOOTER_X = BUBBLE_W / 2;
export const SHOOTER_Y = 842;

export const BUBBLE_COLORS = {
  red: { name: '红宝石', fill: '#ef4444', light: '#fca5a5', dark: '#991b1b', symbol: 'heart' },
  blue: { name: '蓝水滴', fill: '#3b82f6', light: '#93c5fd', dark: '#1e3a8a', symbol: 'diamond' },
  green: { name: '绿嫩叶', fill: '#10b981', light: '#6ee7b7', dark: '#065f46', symbol: 'leaf' },
  yellow: { name: '金星星', fill: '#f59e0b', light: '#fde68a', dark: '#92400e', symbol: 'star' },
  purple: { name: '紫月亮', fill: '#a855f7', light: '#d8b4fe', dark: '#581c87', symbol: 'moon' },
  orange: { name: '橙小花', fill: '#f97316', light: '#fdba74', dark: '#9a3412', symbol: 'flower' }
};

export const BUBBLE_CHAPTERS = [
  { id: 'garden', name: '花园晨露', emoji: '🌸', range: '第 1–6 关', bg: ['#ecfdf5', '#bbf7d0'], wall: '#059669', frame: '#065f46', accent: '#10b981' },
  { id: 'reef', name: '珊瑚气泡海', emoji: '🐠', range: '第 7–12 关', bg: ['#e0f2fe', '#7dd3fc'], wall: '#0284c7', frame: '#0c4a6e', accent: '#0ea5e9' },
  { id: 'glacier', name: '极光冰晶谷', emoji: '❄️', range: '第 13–18 关', bg: ['#eff6ff', '#bfdbfe'], wall: '#2563eb', frame: '#1e3a8a', accent: '#38bdf8' },
  { id: 'lantern', name: '暖灯夜市', emoji: '🏮', range: '第 19–24 关', bg: ['#fef3c7', '#fde68a'], wall: '#d97706', frame: '#78350f', accent: '#f59e0b' },
  { id: 'volcano', name: '焰石峡谷', emoji: '🌋', range: '第 25–30 关', bg: ['#ffe4e6', '#fecdd3'], wall: '#e11d48', frame: '#881337', accent: '#f43f5e' },
  { id: 'galaxy', name: '星穹银河', emoji: '🌌', range: '第 31–36 关', bg: ['#1e1b4b', '#0f172a'], wall: '#8b5cf6', frame: '#f59e0b', accent: '#a78bfa', dark: true }
];

// Row helper: char map -> cell object
// r=red, b=blue, g=green, y=yellow, p=purple, o=orange
// R/B/G/Y/P/O = ice-covered bubble (2-hit)
// * = rainbow, ! = bomb, # = stone, . = empty
const CHAR_COLOR = {
  r: 'red', b: 'blue', g: 'green', y: 'yellow', p: 'purple', o: 'orange',
  R: 'red', B: 'blue', G: 'green', Y: 'yellow', P: 'purple', O: 'orange'
};

export function parseBubbleRows(rows) {
  const cells = [];
  for (let row = 0; row < rows.length; row += 1) {
    const str = rows[row].replace(/\s+/g, '');
    const maxCols = row % 2 === 1 ? GRID_COLS - 1 : GRID_COLS;
    for (let col = 0; col < Math.min(str.length, maxCols); col += 1) {
      const ch = str[col];
      if (ch === '.' || !ch) continue;
      if (ch === '*') {
        cells.push({ row, col, kind: 'rainbow', color: null, ice: false });
      } else if (ch === '!') {
        cells.push({ row, col, kind: 'bomb', color: null, ice: false });
      } else if (ch === '#') {
        cells.push({ row, col, kind: 'stone', color: null, ice: false });
      } else if (CHAR_COLOR[ch]) {
        const isIce = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
        cells.push({ row, col, kind: 'normal', color: CHAR_COLOR[ch], ice: isIce });
      }
    }
  }
  return cells;
}

const mk = (id, chapter, title, tip, shots, specials, rows) => ({
  id,
  chapter,
  title,
  tip,
  shots,
  specials: specials || [], // e.g. ['rainbow', 'bomb']
  rows,
  cells: parseBubbleRows(rows)
});

export const BUBBLE_LEVELS = [
  // ============ Ch.1 Garden (L1–6) ============
  mk(1, 'garden', '三色小花坛', '拖动手指导引瞄准线，凑够 3 个同色泡泡就啪啪消除！', 22, [], [
    'rrrbbggyybb',
    'rrrbbggyyb',
    '..rbbggyy..',
    '...b..g...'
  ]),
  mk(2, 'garden', '彩虹糖果雨', '先消掉中间支撑柱，让两边的泡泡雪崩掉落！', 24, ['rainbow'], [
    'rr.bb.gg.yy',
    'rr.bb.gg.y',
    '.r..*..g..',
    '...yybb...'
  ]),
  mk(3, 'garden', '绿叶小拱门', '可以打墙壁反弹，把泡泡绕到顶上消掉整片！', 24, ['rainbow'], [
    'ggggggyyyyy',
    'ggbbgbyybb',
    'g.bb..yy.b',
    '..rr..rr..'
  ]),
  mk(4, 'garden', '蝴蝶翅膀阵', '双色交替排列，交换备弹泡泡能打得更准！', 26, ['rainbow'], [
    'rryyggbbrry',
    'rryyggbbrr',
    '.ry.gb.ry.',
    '.r..gg..r.'
  ]),
  mk(5, 'garden', '嫩芽小城堡', '瞄准顶部相同颜色，一炮触发连锁大掉落！', 26, ['bomb'], [
    'bbrrggyybbr',
    'bbrr!gyybb',
    '.rr.gg.yy.',
    '..b.gg.b..'
  ]),
  mk(6, 'garden', '花园大派对', '五彩斑斓的收官花坛，用彩虹泡和炸弹清屏吧！', 28, ['rainbow', 'bomb'], [
    'rrbbggyyoob',
    'rrbbggyyoo',
    '.bb.gg.oo.',
    '.r..*!..y.',
    '..gg..yy..'
  ]),

  // ============ Ch.2 Reef (L7–12) ============
  mk(7, 'reef', '珊瑚拱桥', '把蓝色海浪打进两边缺口，一次掉一大串！', 26, ['rainbow'], [
    'bbbggbbggbb',
    'bbyybbbyyb',
    '.r.yy..yy.',
    '.r..bb..r.'
  ]),
  mk(8, 'reef', '珍珠小项链', '沿着墙壁反弹瞄准高处的同色泡泡！', 28, ['rainbow'], [
    'rrbbppyyrbb',
    'rrbbppyyrb',
    '..r.pp.y..',
    '..o..*..o.',
    '..oo...oo.'
  ]),
  mk(9, 'reef', '海星大迷宫', '先点炸弹泡泡炸开通道，再享受雪崩快感！', 28, ['bomb'], [
    'ggbbggrryyg',
    'ggb!ggrryy',
    '.b..gg..r.',
    '.y.oopp.y.',
    '..o.pp.o..'
  ]),
  mk(10, 'reef', '水母漂流记', '注意下方垂下来的长串，从根部一击全落！', 28, ['rainbow'], [
    'bbppggrrbbp',
    'b.pp..rr.b',
    '.y..gg..y.',
    '.y..oo..y.',
    '..r.oo.r..'
  ]),
  mk(11, 'reef', '沉船小宝藏', '五色珊瑚交错，用交换按钮先挑最顺手的颜色！', 30, ['rainbow', 'bomb'], [
    'oorrbbggyyo',
    'oorrbbggyy',
    '.r.#bb#.g.',
    '.y.*..!.p.',
    '..gg..bb..'
  ]),
  mk(12, 'reef', '深海之王阵', '击落两侧石头锚点附近的泡泡，把石头一起抖下去！', 30, ['rainbow', 'bomb'], [
    'bbggbbrrggb',
    '#bgg!brrg#',
    '.yy.oo.yy.',
    '.p..pp..p.',
    '..r.bb.r..'
  ]),

  // ============ Ch.3 Glacier / Ice (L13–18) ============
  mk(13, 'glacier', '初遇冰晶泡', '冰冻泡泡需要敲两下：先碎冰，再同色消除！', 28, ['rainbow'], [
    'bbBBggGGbbB',
    'bbyyBBggyy',
    '.rr.bb.rr.',
    '..y.gg.y..'
  ]),
  mk(14, 'glacier', '极光双层墙', '炸弹泡可以直接炸碎冰壳，超级解压！', 28, ['bomb'], [
    'BBggRRbbGGb',
    'bBgg!RbbGg',
    '.p..yy..p.',
    '.r..bb..r.'
  ]),
  mk(15, 'glacier', '雪花六芒星', '六角对称冰阵，反弹打掉两侧冰柱最省炮！', 30, ['rainbow'], [
    'bbppBBppbbp',
    '.bPPggPPb.',
    '..rr..rr..',
    '..y.bb.y..',
    '...g..g...'
  ]),
  mk(16, 'glacier', '冰川滑滑梯', '先破开左边的冰，整片蓝冰都会哗啦啦掉下来！', 30, ['rainbow', 'bomb'], [
    'BBbbrrGGggb',
    'B.b.rr..g.',
    '.YY.oo.PP.',
    '.y..*!..p.',
    '..rr..gg..'
  ]),
  mk(17, 'glacier', '企鹅冰堡垒', '五色冰壳守护着中心彩虹球，瞄准它大连锁！', 32, ['rainbow', 'bomb'], [
    'RRbbGGyyPPr',
    'rRbBgGyYpP',
    '.#..**..#.',
    '.o..bb..o.',
    '..g.yy.g..'
  ]),
  mk(18, 'glacier', '冰晶女皇关', '打碎两排冰晶并引爆炸弹，闪耀全屏！', 32, ['rainbow', 'bomb'], [
    'BBggRRyyPPo',
    'bbGG!ryypp',
    '.R..BB..G.',
    '.y..oo..r.',
    '..p.bb.g..'
  ]),

  // ============ Ch.4 Lantern (L19–24) ============
  mk(19, 'lantern', '红灯笼一条街', '红橙黄暖色灯笼排排挂，打中顶串最爽快！', 30, ['rainbow'], [
    'rrooyyrrooy',
    'rrOOyyRRoo',
    '.pp.gg.pp.',
    '.b..**..b.',
    '..r.yy.o..'
  ]),
  mk(20, 'lantern', '糖葫芦串串', '一长串同色泡泡，看准角度一炮清一整排！', 30, ['bomb'], [
    'yy.rr.oo.pp',
    'yy.rr.oo.p',
    '.g..!!..g.',
    '.b.rryy.b.',
    '..o.pp.g..'
  ]),
  mk(21, 'lantern', '夜市大牌楼', '石块横梁不能硬消，打断上面的普通泡泡让它掉落！', 32, ['rainbow', 'bomb'], [
    'rrggbbyyrrg',
    'r#g#b#y#r#',
    '.oo.pp.oo.',
    '.y..gg..y.',
    '..r.bb.o..'
  ]),
  mk(22, 'lantern', '彩纸风车阵', '六色风车旋转布局，彩虹泡是破局神器！', 32, ['rainbow'], [
    'rryyggbboop',
    'ooyyBBggpp',
    '.r..**..p.',
    '.g..yy..o.',
    '..b.rr.b..'
  ]),
  mk(23, 'lantern', '烟花绽放夜', '三颗炸弹连成一线，一炮点燃满天烟花！', 32, ['bomb'], [
    'ppoorrggbby',
    'p!oo!rgg!b',
    '.y..RR..y.',
    '.o..BB..o.',
    '..p.gg.r..'
  ]),
  mk(24, 'lantern', '灯会总冠军', '石桥、冰灯、炸弹齐上阵，挑战最少炮数通关！', 34, ['rainbow', 'bomb'], [
    'rrooyybbggp',
    'RR#ooyy#GG',
    '.p..**..r.',
    '.b.!!oo.y.',
    '..g.pp.b..'
  ]),

  // ============ Ch.5 Volcano (L25–30) ============
  mk(25, 'volcano', '熔岩双通道', '穿过两根石柱间隙，精准反弹打爆顶层！', 32, ['bomb'], [
    'rroorrbboor',
    '#o#r!b#o#r',
    '.yy.gg.pp.',
    '.R..oo..R.',
    '..b.yy.g..'
  ]),
  mk(26, 'volcano', '火山口冒泡', '六色岩浆泡沫翻滚，利用墙壁折线直达核心！', 34, ['rainbow', 'bomb'], [
    'oorrOOrrYYp',
    'orBBggRRpo',
    '.#..!!..#.',
    '.g..yy..b.',
    '..o.pp.r..'
  ]),
  mk(27, 'volcano', '黑曜石铁壁', '三道冰晶锁住红宝石，一颗炸弹就能打开缺口！', 34, ['bomb'], [
    'RRbbGGooPPy',
    'r#b#g#o#p#',
    '.y..**..r.',
    '.g..BB..o.',
    '..p.rr.y..'
  ]),
  mk(28, 'volcano', '余烬三连环', '连续引爆左右炸弹，触发震撼雪崩！', 34, ['rainbow', 'bomb'], [
    'rrppoorryyg',
    'r!p#oo#r!y',
    '.b..gg..b.',
    '.O..pp..O.',
    '..r.yy.b..'
  ]),
  mk(29, 'volcano', '炎龙鳞片甲', '多层交错冰鳞，先削薄一边就能整片坍塌！', 36, ['rainbow', 'bomb'], [
    'RROOYYGGBBP',
    'rr#ooyy#bb',
    '.g..**..p.',
    '.r.o!y.b..',
    '..y.gg.o..'
  ]),
  mk(30, 'volcano', '焰石大爆发', '火山章节总考官，全屏连爆超解压！', 36, ['rainbow', 'bomb'], [
    'oorrggbbyyp',
    'OO!r#g#b!Y',
    '.p..RR..o.',
    '.g..**..r.',
    '..b.yy.p..',
    '...o..g...'
  ]),

  // ============ Ch.6 Galaxy (L31–36) ============
  mk(31, 'galaxy', '星云初启', '欢迎来到深空银河！六色星泡需要精准规划哦！', 34, ['rainbow', 'bomb'], [
    'ppbbggyyoor',
    'PPb!ggrrOO',
    '.y..**..p.',
    '.b..rr..g.',
    '..o.pp.y..'
  ]),
  mk(32, 'galaxy', '土星光环阵', '绕过石块光环打中顶部彩色核心！', 36, ['rainbow', 'bomb'], [
    'bbppggrrooy',
    '#bP#gg#Rr#',
    '.y..!!..b.',
    '.o..**..p.',
    '..g.bb.r..',
    '...y..o...'
  ]),
  mk(33, 'galaxy', '流星雨瀑布', '两侧垂下长串流星，先从底部彩虹切入！', 36, ['rainbow', 'bomb'], [
    'rryyggbboop',
    'R.y.gg..o.',
    '.p..**..r.',
    '.b.!YY!.g.',
    '..o.pp.y..',
    '...b..r...'
  ]),
  mk(34, 'galaxy', '双子黑洞门', '两个石环护卫着冰冻核心，反弹打进去超帅！', 38, ['rainbow', 'bomb'], [
    'ppRRbbGGyyo',
    'p#r#b#g#y#',
    '.o..**..p.',
    '.r.BBYY.g.',
    '..b.oo.r..',
    '...g..p...'
  ]),
  mk(35, 'galaxy', '极光大圣殿', '满屏冰晶加炸弹矩阵，一连串连锁反应爽翻天！', 38, ['rainbow', 'bomb'], [
    'BBPPGGYYOOR',
    'b!p#g#y#o!',
    '.r..**..b.',
    '.p..RR..o.',
    '..g.yy.p..',
    '...r..b...'
  ]),
  mk(36, 'galaxy', '银河泡泡大王', '终极 36 关！六色星泡、冰晶、石桥、彩虹与炸弹巅峰对决！', 42, ['rainbow', 'bomb'], [
    'rrooyyggbbp',
    'RR#o!y!g#B',
    '.p..**..r.',
    '.O.GGbb.Y.',
    '..r.pp.o..',
    '..y.!!..g.',
    '...b..r...'
  ])
];
