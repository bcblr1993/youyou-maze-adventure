export const BRICK_STORAGE_KEY = 'youyou_brick_v1';

export const BRICK_W = 840;
export const BRICK_H = 960;
export const BRICK_COLS = 12;
export const BRICK_CELL_W = 64;
export const BRICK_CELL_H = 30;
export const BRICK_GAP = 4;
export const BRICK_GRID_LEFT = Math.floor((BRICK_W - (BRICK_COLS * BRICK_CELL_W + (BRICK_COLS - 1) * BRICK_GAP)) / 2); // 14
export const BRICK_GRID_TOP = 88;
export const PADDLE_Y = 876;
export const BALL_R = 10;

export const BRICK_STYLES = {
  '1': { hp: 1, fill: '#ef4444', light: '#fca5a5', dark: '#991b1b', kind: 'gem', score: 100 },
  '2': { hp: 1, fill: '#f97316', light: '#fdba74', dark: '#9a3412', kind: 'gem', score: 100 },
  '3': { hp: 1, fill: '#eab308', light: '#fef08a', dark: '#854d0e', kind: 'gem', score: 100 },
  '4': { hp: 1, fill: '#10b981', light: '#6ee7b7', dark: '#065f46', kind: 'gem', score: 100 },
  '5': { hp: 1, fill: '#3b82f6', light: '#93c5fd', dark: '#1e3a8a', kind: 'gem', score: 100 },
  '6': { hp: 1, fill: '#a855f7', light: '#d8b4fe', dark: '#581c87', kind: 'gem', score: 100 },
  S: { hp: 2, fill: '#94a3b8', light: '#e2e8f0', dark: '#334155', kind: 'silver', score: 220 },
  O: { hp: 3, fill: '#475569', light: '#94a3b8', dark: '#0f172a', kind: 'obsidian', score: 350 },
  T: { hp: 1, fill: '#dc2626', light: '#fde047', dark: '#7f1d1d', kind: 'tnt', score: 250 },
  '#': { hp: 999, fill: '#f59e0b', light: '#fef3c7', dark: '#78350f', kind: 'gold', score: 0 }
};

export const POWERUP_DEFS = {
  multi: { emoji: '✨', label: '三球分裂', color: '#38bdf8' },
  fire: { emoji: '🔥', label: '火焰穿透', color: '#f97316' },
  wide: { emoji: '↔️', label: '加宽挡板', color: '#10b981' },
  magnet: { emoji: '🧲', label: '磁力接球', color: '#a855f7' },
  laser: { emoji: '⚡', label: '激光双炮', color: '#eab308' },
  shield: { emoji: '🛡️', label: '能量护盾', color: '#0ea5e9' },
  life: { emoji: '❤️', label: '爱心 +1', color: '#f43f5e' }
};

export const POWERUP_KEYS = Object.keys(POWERUP_DEFS);

export const BRICK_CHAPTERS = [
  { id: 'meadow', name: '翡翠宝石草坪', emoji: '🍀', range: '第 1–6 关', bg: ['#ecfdf5', '#a7f3d0'], frame: '#065f46', accent: '#10b981' },
  { id: 'crystal', name: '水晶矿洞', emoji: '💎', range: '第 7–12 关', bg: ['#e0f2fe', '#bae6fd'], frame: '#0c4a6e', accent: '#0284c7' },
  { id: 'clockwork', name: '齿轮钟楼', emoji: '⚙️', range: '第 13–18 关', bg: ['#fef3c7', '#fde68a'], frame: '#78350f', accent: '#d97706' },
  { id: 'ocean', name: '碧海传送城', emoji: '🌊', range: '第 19–24 关', bg: ['#dbeafe', '#93c5fd'], frame: '#1e3a8a', accent: '#2563eb' },
  { id: 'cyber', name: '星舰黑曜堡', emoji: '🛸', range: '第 25–30 关', bg: ['#1e293b', '#0f172a'], frame: '#38bdf8', accent: '#f59e0b', dark: true },
  { id: 'crown', name: '皇家宝石殿', emoji: '👑', range: '第 31–36 关', bg: ['#2e1065', '#0f172a'], frame: '#fbbf24', accent: '#a855f7', dark: true }
];

export function parseBrickRows(rows) {
  const bricks = [];
  for (let r = 0; r < rows.length; r += 1) {
    const str = rows[r].replace(/\s+/g, '');
    for (let c = 0; c < Math.min(str.length, BRICK_COLS); c += 1) {
      const ch = str[c];
      if (ch === '.' || !BRICK_STYLES[ch]) continue;
      const st = BRICK_STYLES[ch];
      bricks.push({
        id: `b_${r}_${c}`,
        row: r,
        col: c,
        x: BRICK_GRID_LEFT + c * (BRICK_CELL_W + BRICK_GAP),
        y: BRICK_GRID_TOP + r * (BRICK_CELL_H + BRICK_GAP),
        w: BRICK_CELL_W,
        h: BRICK_CELL_H,
        token: ch,
        kind: st.kind,
        hp: st.hp,
        maxHp: st.hp,
        score: st.score,
        fill: st.fill,
        light: st.light,
        dark: st.dark,
        alive: true
      });
    }
  }
  return bricks;
}

const mk = (id, chapter, title, tip, speed, rows, extras = {}) => ({
  id,
  chapter,
  title,
  tip,
  ballSpeed: speed,
  rows,
  bricks: parseBrickRows(rows),
  patrolBars: extras.patrolBars || [],
  portals: extras.portals || [],
  dropRate: extras.dropRate ?? 0.24
});

export const BRICK_LEVELS = [
  // ============ Ch.1 Meadow (L1–6) ============
  mk(1, 'meadow', '彩虹欢迎墙', '左右滑动挡板接住弹球，敲碎全部彩色宝石砖块！', 520, [
    '111111111111',
    '222222222222',
    '333333333333',
    '444444444444'
  ]),
  mk(2, 'meadow', '翡翠小金字塔', '瞄准两侧斜角，让弹球在顶层来回疯狂弹射！', 535, [
    '.....33.....',
    '....4444....',
    '...555555...',
    '..44444444..',
    '.3333333333.'
  ]),
  mk(3, 'meadow', '微笑太阳花', '打掉 TNT 炸药砖块，嘭的一声炸开周围九格！', 540, [
    '..33333333..',
    '.3222TT2223.',
    '.3233333323.',
    '..32444423..',
    '...333333...'
  ]),
  mk(4, 'meadow', '爱心小花园', '接住掉落的道具胶囊：三球分裂、加宽挡板超爽快！', 545, [
    '..111..111..',
    '.1111111111.',
    '.122T22T221.',
    '..11222211..',
    '...111111...',
    '....1111....'
  ]),
  mk(5, 'meadow', '蝴蝶双翼阵', '从中间缺口打进顶部，球会自己帮你清空一大片！', 550, [
    '66.555555.66',
    '656.4444.656',
    '65T4.33.4T56',
    '656.4444.656',
    '66.555555.66'
  ]),
  mk(6, 'meadow', '草坪小城堡', '草坪收官关！两颗 TNT 连环爆破超解压！', 560, [
    '44..4444..44',
    '4S44333344S4',
    '.433T33T334.',
    '.4322222234.',
    '..44444444..'
  ]),

  // ============ Ch.2 Crystal (L7–12) ============
  mk(7, 'crystal', '银砖初体验', '银色装甲砖需要敲两下！看裂纹就能知道还剩几滴血！', 565, [
    'SSSSSSSSSSSS',
    '555555555555',
    '4444T44T4444',
    '555555555555'
  ]),
  mk(8, 'crystal', '蓝钻闪闪亮', '银砖守护着里面的宝石和炸药，钻个洞进去爆破吧！', 570, [
    '.....SS.....',
    '...SS55SS...',
    '..S55TT55S..',
    '.S55444455S.',
    '..S555555S..',
    '...SS55SS...'
  ]),
  mk(9, 'crystal', 'TNT 宝库', '打中任意一颗 TNT 就会触发震撼连锁大爆炸！', 575, [
    'SS.S.SS.S.SS',
    'S5T5T55T5T5S',
    'S5555555555S',
    '.SSSSSSSSSS.'
  ]),
  mk(10, 'crystal', '双塔水晶桥', '两侧高塔中间悬空，瞄准边角一球打穿双塔！', 580, [
    'SSSS....SSSS',
    'S55S3333S55S',
    'S5TS3TT3ST5S',
    'S55S3333S55S',
    'SSSS....SSSS'
  ]),
  mk(11, 'crystal', '矿洞拱门', '金盾砖块打不碎，找准中间缺口弹射到背面！', 585, [
    '555555555555',
    '5SS44TT44SS5',
    '5S..4444..S5',
    '##..SSSS..##'
  ]),
  mk(12, 'crystal', '水晶之王关', '金盾加银砖加三连 TNT，拿个火焰穿透球直接无双！', 595, [
    'OSSSSSSSSSSO',
    'S666T66T666S',
    'S5555555555S',
    '#.444TT444.#',
    '..SSSSSSSS..'
  ]),

  // ============ Ch.3 Clockwork / Patrol Bars (L13–18) ============
  mk(13, 'clockwork', '钟摆初登场', '中间有移动黄铜横梁，找准空隙把球送上去！', 590, [
    '333333333333',
    '2S2S2TT2S2S2',
    '333333333333',
    'SS..2222..SS'
  ], {
    patrolBars: [{ y: 420, w: 140, h: 18, speed: 150, minX: 60, maxX: 780 }]
  }),
  mk(14, 'clockwork', '齿轮沙漏', '细腰沙漏造型，横梁护着下方通道，耐心瞄准两侧！', 595, [
    'SSSSSSSSSSSS',
    '.333T33T333.',
    '..22222222..',
    '...S3333S...',
    '..22222222..',
    '.3333333333.'
  ], {
    patrolBars: [{ y: 455, w: 150, h: 18, speed: 175, minX: 60, maxX: 780 }]
  }),
  mk(15, 'clockwork', '双层表盘', '金色表框绕着红心炸药，先清外圈还是穿洞引爆？', 600, [
    '..###SS###..',
    '.#33TTTT33#.',
    '.S22333322S.',
    '.S22222222S.',
    '..SS3333SS..'
  ], {
    patrolBars: [{ y: 470, w: 155, h: 18, speed: 190, minX: 80, maxX: 760 }]
  }),
  mk(16, 'clockwork', '发条骑士', '黑曜石砖块要敲三下！抓紧机会多吃激光和三球！', 605, [
    'OO33OOOO33OO',
    'S22T2222T22S',
    'S3333333333S',
    '.S.SSSSSS.S.'
  ], {
    patrolBars: [{ y: 440, w: 160, h: 18, speed: 210, minX: 60, maxX: 780 }]
  }),
  mk(17, 'clockwork', '左右双巡逻', '两道移动挡杆交替出现，考验你的预判节奏！', 610, [
    'SSSSSSSSSSSS',
    '22T22OO22T22',
    '333333333333',
    'OO.SS..SS.OO'
  ], {
    patrolBars: [
      { y: 380, w: 130, h: 18, speed: 180, minX: 50, maxX: 790, dir: 1 },
      { y: 500, w: 130, h: 18, speed: 210, minX: 50, maxX: 790, dir: -1 }
    ]
  }),
  mk(18, 'clockwork', '大笨钟总考官', '打穿底部金门，引爆钟心四连 TNT 大合唱！', 620, [
    'O###OOOO###O',
    'S3T3S33S3T3S',
    'S2222TT2222S',
    'SS33333333SS',
    '..#..SS..#..'
  ], {
    patrolBars: [{ y: 465, w: 170, h: 18, speed: 225, minX: 60, maxX: 780 }]
  }),

  // ============ Ch.4 Ocean / Portals (L19–24) ============
  mk(19, 'ocean', '蓝海传送门', '球钻进蓝色旋涡就会从另一边飞出来！太好玩啦！', 605, [
    '555555555555',
    '4444T44T4444',
    '55SS5555SS55',
    '##..4444..##'
  ], {
    portals: [{ x1: 120, y1: 480, x2: 720, y2: 145, r: 28, color: '#0ea5e9' }]
  }),
  mk(20, 'ocean', '珊瑚双旋涡', '从两侧旋涡偷袭顶层宝石，省力又帅气！', 610, [
    'OO55555555OO',
    'S44T4444T44S',
    'S5555OO5555S',
    '.S44444444S.'
  ], {
    portals: [{ x1: 720, y1: 490, x2: 120, y2: 145, r: 28, color: '#06b6d4' }]
  }),
  mk(21, 'ocean', '珍珠贝壳阵', '贝壳中间藏着三颗炸药，送进旋涡直击内部！', 615, [
    '..44444444..',
    '.55SSSSSS55.',
    '55S5TTTT5S55',
    '.55#5555#55.',
    '..44444444..'
  ], {
    portals: [{ x1: 115, y1: 520, x2: 420, y2: 120, r: 28, color: '#3b82f6' }]
  }),
  mk(22, 'ocean', '海马迷宫', '传送门配巡逻横杆，弹球瞬间穿梭上下半场！', 620, [
    'SSSSSSSSSSSS',
    '5#4T4##4T4#5',
    '444444444444',
    '55OO5555OO55'
  ], {
    portals: [{ x1: 130, y1: 495, x2: 710, y2: 495, r: 28, color: '#2563eb' }],
    patrolBars: [{ y: 400, w: 150, h: 18, speed: 180, minX: 60, maxX: 780 }]
  }),
  mk(23, 'ocean', '亚特兰蒂斯', '对称神殿造型，打穿金柱后的通道就能连消一整排！', 625, [
    'OO.555555.OO',
    'S4S4TTTT4S4S',
    'S#S444444S#S',
    '555SSSSSS555',
    '.4444..4444.'
  ], {
    portals: [
      { x1: 110, y1: 470, x2: 730, y2: 135, r: 26, color: '#0ea5e9' }
    ]
  }),
  mk(24, 'ocean', '碧海总考官', '双色传送门加四连炸药，全屏烟花秀！', 630, [
    'O55OOOOOO55O',
    'S4T4T44T4T4S',
    '##555SS555##',
    'S4444444444S',
    '..OOSSSSOO..'
  ], {
    portals: [{ x1: 105, y1: 515, x2: 735, y2: 150, r: 28, color: '#06b6d4' }],
    patrolBars: [{ y: 430, w: 155, h: 18, speed: 205, minX: 60, maxX: 780 }]
  }),

  // ============ Ch.5 Cyber (L25–30) ============
  mk(25, 'cyber', '霓虹护盾阵', '深空星舰登场！黑曜石防线需要三连撞击或炸药突破！', 625, [
    'OOOOOOOOOOOO',
    '5T5T5555T5T5',
    '666666666666',
    'SS..5555..SS'
  ], {
    patrolBars: [{ y: 455, w: 150, h: 18, speed: 215, minX: 60, maxX: 780 }]
  }),
  mk(26, 'cyber', '星舰能量核', '核心四周全都是 TNT，打进传送门直炸中央！', 630, [
    '5#OO5555OO#5',
    '5SOO6TT6OOS5',
    '5555T55T5555',
    'S6666666666S',
    '..##SSSS##..'
  ], {
    portals: [{ x1: 120, y1: 510, x2: 720, y2: 145, r: 28, color: '#f59e0b' }]
  }),
  mk(27, 'cyber', '激光走廊', '两侧黑曜石柱夹着宝石通道，吃激光双炮爽到飞起！', 635, [
    'OO555TT555OO',
    'O#66666666#O',
    'O#555SS555#O',
    'OO666TT666OO',
    '..SSSSSSSS..'
  ], {
    patrolBars: [{ y: 420, w: 165, h: 18, speed: 230, minX: 60, maxX: 780 }]
  }),
  mk(28, 'cyber', '双门跃迁堡', '两组传送门与双层移动横梁，挑战极限弹道！', 640, [
    '66OO6666OO66',
    '5T55T55T55T5',
    'SSSSSSSSSSSS',
    'O#.555555.#O'
  ], {
    portals: [{ x1: 110, y1: 495, x2: 730, y2: 130, r: 26, color: '#a855f7' }],
    patrolBars: [
      { y: 380, w: 135, h: 18, speed: 195, minX: 50, maxX: 790, dir: 1 },
      { y: 505, w: 135, h: 18, speed: 230, minX: 50, maxX: 790, dir: -1 }
    ]
  }),
  mk(29, 'cyber', '暗物质矩阵', '棋盘格黑曜石配爆裂炸药，每颗球都超有成就感！', 645, [
    'O5O5O6O6O5O5',
    '5TO6TO6TO6T5',
    'O6O5O6O5O6O5',
    'SSSSSSSSSSSS',
    '.##.TTTT.##.'
  ], {
    patrolBars: [{ y: 465, w: 170, h: 18, speed: 235, minX: 60, maxX: 780 }]
  }),
  mk(30, 'cyber', '星舰指挥官', '第五章大决战！清光黑曜石穹顶拿下五星勋章！', 650, [
    '###OOOOOO###',
    'O6T6O55O6T6O',
    'S555TTTT555S',
    'OO66SSSS66OO',
    '5555#55#5555'
  ], {
    portals: [{ x1: 120, y1: 500, x2: 720, y2: 140, r: 28, color: '#38bdf8' }],
    patrolBars: [{ y: 430, w: 165, h: 18, speed: 245, minX: 60, maxX: 780 }]
  }),

  // ============ Ch.6 Crown (L31–36) ============
  mk(31, 'crown', '黄金皇冠', '皇家宝石殿开战！打碎闪烁的黄金皇冠吧！', 645, [
    '3..33..33..3',
    '33.3O33O3.33',
    '3O33TTTT33O3',
    '3333SSSS3333',
    'O#O#3333#O#O'
  ], {
    patrolBars: [{ y: 460, w: 160, h: 18, speed: 225, minX: 60, maxX: 780 }]
  }),
  mk(32, 'crown', '紫晶双塔殿', '用传送门绕开底部金盾，直击高塔炸药库！', 650, [
    'OO66....66OO',
    'O6T666666T6O',
    'S666OOOO666S',
    '##55TTTT55##',
    'SSSS5555SSSS'
  ], {
    portals: [{ x1: 110, y1: 510, x2: 730, y2: 145, r: 28, color: '#a855f7' }]
  }),
  mk(33, 'crown', '宝石大教堂', '六色彩窗配黑曜石拱柱，打穿一格连锁满屏！', 655, [
    'O1O2O3O4O5O6',
    'S1T2S3T4S5T6',
    '654321123456',
    'OO#SSSSSS#OO',
    '..33TTTT33..'
  ], {
    patrolBars: [{ y: 455, w: 170, h: 18, speed: 240, minX: 60, maxX: 780 }]
  }),
  mk(34, 'crown', '星辰护卫队', '双巡逻梁护卫宝石殿堂，瞄准拐角一球三弹！', 660, [
    'OOOOOOOOOOOO',
    '3T3#6666#3T3',
    '6666TTTT6666',
    'SS55OOOO55SS',
    '444444444444'
  ], {
    patrolBars: [
      { y: 390, w: 140, h: 18, speed: 215, minX: 50, maxX: 790, dir: 1 },
      { y: 505, w: 140, h: 18, speed: 245, minX: 50, maxX: 790, dir: -1 }
    ]
  }),
  mk(35, 'crown', '钻石终极阵', '钻石形状黑曜石要塞，炸药连环引爆最震撼！', 665, [
    '.....OO.....',
    '...OO33OO...',
    '..O6TTTT6O..',
    '.O6T3333T6O.',
    '..O6TTTT6O..',
    '...OO33OO...',
    '##..SSSS..##'
  ], {
    portals: [{ x1: 115, y1: 500, x2: 725, y2: 145, r: 28, color: '#fbbf24' }],
    patrolBars: [{ y: 465, w: 155, h: 18, speed: 240, minX: 60, maxX: 780 }]
  }),
  mk(36, 'crown', '宝石殿大王者', '终极 36 关！全屏金盾、黑曜石、传送门与双巡逻巅峰荣耀！', 675, [
    '##O3OOOO3O##',
    'O6T3S66S3T6O',
    'S555TTTT555S',
    'OO66O33O66OO',
    'S1234TT4321S',
    '..#OOOOOO#..'
  ], {
    portals: [{ x1: 110, y1: 515, x2: 730, y2: 145, r: 28, color: '#fbbf24' }],
    patrolBars: [
      { y: 410, w: 145, h: 18, speed: 220, minX: 50, maxX: 790, dir: 1 },
      { y: 520, w: 145, h: 18, speed: 255, minX: 50, maxX: 790, dir: -1 }
    ]
  })
];
