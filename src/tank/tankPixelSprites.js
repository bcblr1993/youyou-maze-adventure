/**
 * 原创 FC / NES《90坦克大战》像素风精灵矩阵生成引擎
 * 所有精灵均通过精确像素矩阵绘制到离屏 Canvas 并缓存，搭配 imageSmoothingEnabled = false 渲染
 */

const spriteCache = new Map();

function createOffscreen(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function rotateRows(rows, dir) {
  const h = rows.length;
  const w = rows[0].length;
  if (dir === 'up') return rows;
  const out = [];
  if (dir === 'right') {
    for (let r = 0; r < w; r++) {
      let line = '';
      for (let c = 0; c < h; c++) {
        line += rows[h - 1 - c][r];
      }
      out.push(line);
    }
    return out;
  }
  if (dir === 'down') {
    for (let r = 0; r < h; r++) {
      let line = '';
      for (let c = 0; c < w; c++) {
        line += rows[h - 1 - r][w - 1 - c];
      }
      out.push(line);
    }
    return out;
  }
  // left
  for (let r = 0; r < w; r++) {
    let line = '';
    for (let c = 0; c < h; c++) {
      line += rows[c][w - 1 - r];
    }
    out.push(line);
  }
  return out;
}

function buildPixelSprite(key, rows, palette) {
  if (spriteCache.has(key)) return spriteCache.get(key);
  const h = rows.length;
  const w = rows[0].length;
  const canvas = createOffscreen(w, h);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  for (let r = 0; r < h; r++) {
    const row = rows[r];
    for (let c = 0; c < w; c++) {
      const ch = row[c];
      if (ch === '.' || !palette[ch]) continue;
      ctx.fillStyle = palette[ch];
      ctx.fillRect(c, r, 1, 1);
    }
  }
  spriteCache.set(key, canvas);
  return canvas;
}

function getTankPalette(role, variant = 'normal') {
  if (role === 'youyou') {
    return { d: '#8B5000', m: '#E79C21', l: '#FFD84B', w: '#FFF8B8' };
  }
  if (role === 'baba') {
    return { d: '#005000', m: '#00A800', l: '#80D010', w: '#D8F878' };
  }
  if (variant === 'red') {
    return { d: '#7C0800', m: '#D82800', l: '#FC7460', w: '#FFFFFF' };
  }
  if (variant === 'hp4') {
    return { d: '#004800', m: '#009400', l: '#80D010', w: '#E79C21' };
  }
  if (variant === 'hp3') {
    return { d: '#8B5000', m: '#E79C21', l: '#FFD84B', w: '#FFFFFF' };
  }
  if (variant === 'hp2') {
    return { d: '#4A4A4A', m: '#BCBCBC', l: '#FFFFFF', w: '#FFFFFF' };
  }
  return { d: '#3E3E3E', m: '#757575', l: '#BCBCBC', w: '#FCFCFC' };
}

function applyTreadRows(baseRows, frame) {
  return baseRows.map((row, idx) => {
    const isNotch = frame === 0 ? idx % 2 === 1 : idx % 2 === 0;
    const chars = row.split('');
    for (let c = 0; c < chars.length; c++) {
      if (chars[c] === 'T') chars[c] = isNotch ? 'd' : 'm';
      else if (chars[c] === 't') chars[c] = isNotch ? 'm' : 'l';
    }
    return chars.join('');
  });
}

// 16×16 玩家坦克 4 阶外观（面朝上）
const PLAYER_ROWS_BY_LEVEL = {
  1: [
    '.......ll.......',
    '.......mm.......',
    '.TTT...mm...TTT.',
    '.tmt.dddddd.tmt.',
    '.TTTdmmmmmmTdmT.',
    '.tmtdmllllmdmTt.',
    '.TTTdmlddlmdTTT.',
    '.tmtdmllllmdmTt.',
    '.TTTdmmmmmmTdTT.',
    '.tmt.dmmmmmd.mt.',
    '.TTT.dmmmmmd.TT.',
    '.tmt.dddddd.tmt.',
    '.TTT........TTT.',
    '.tmt........tmt.',
    '................',
    '................'
  ],
  2: [
    '.......ww.......',
    '.......ll.......',
    '.TTT...mm...TTT.',
    '.tmt...mm...tmt.',
    '.TTTdmmmmmmTdTT.',
    '.tmtdmllllmdmTt.',
    '.TTTdmlwwlmdTTT.',
    '.tmtdmllllmdmTt.',
    '.TTTdmmmmmmTdTT.',
    '.tmtdmmddmmdmTt.',
    '.TTT.dddddd.TTT.',
    '.tmt........tmt.',
    '.TTT........TTT.',
    '.tmt........tmt.',
    '................',
    '................'
  ],
  3: [
    '......w..w......',
    '......l..l......',
    '.TTT..m..m..TTT.',
    '.tmt.dmmmmmd.mt.',
    '.TTTdmllllmdTTT.',
    '.tmt.mlwwlm.tmt.',
    '.TTTdmlwwlmdTTT.',
    '.tmt.mlwwlm.tmt.',
    '.TTTdmllllmdTTT.',
    '.tmt.dmmmmmd.mt.',
    '.TTTdmmmmmmTdTT.',
    '.tmt.dddddd.tmt.',
    '.TTT........TTT.',
    '.tmt........tmt.',
    '................',
    '................'
  ],
  4: [
    '......wllw......',
    '......mwwm......',
    '.TTT..mllm..TTT.',
    '.tmt.dmmmmmd.mt.',
    '.TTTdmllllmdTTT.',
    '.tmtdmlwwlmdmTt.',
    '.TTTdmlwwlmdTTT.',
    '.tmtdmlwwlmdmTt.',
    '.TTTdmllllmdTTT.',
    '.tmtdmmmmmmmdTt.',
    '.TTTdmdllmdmdTT.',
    '.tmt.dddddd.tmt.',
    '.TTT........TTT.',
    '.tmt........tmt.',
    '................',
    '................'
  ]
};

// 修复确保每一行长度严格为 16
function normalize16(rows) {
  return rows.map((r) => (r.length === 16 ? r : r.padEnd(16, '.').slice(0, 16)));
}

const ENEMY_ROWS_BY_TYPE = {
  basic: normalize16([
    '.......mm.......',
    '.......mm.......',
    '..TTT..mm..TTT..',
    '..tmt.dddd.tmt..',
    '..TTTdmmmmTdTT..',
    '..tmtdmllmdmTt..',
    '..TTTdmlldmdTT..',
    '..tmtdmllmdmTt..',
    '..TTTdmmmmTdTT..',
    '..tmt.dddd.tmt..',
    '..TTT......TTT..',
    '..tmt......tmt..',
    '..TTT......TTT..',
    '................',
    '................',
    '................'
  ]),
  fast: normalize16([
    '.......ll.......',
    '.......mm.......',
    '.......mm.......',
    '..TTT.dmmmdTTT..',
    '..tmt.mllmm.mt..',
    '..TTTdmllmdTTT..',
    '..tmtdmllmdmTt..',
    '..TTT.mllmmTTT..',
    '..tmt.dmmmd.mt..',
    '..TTT.dddd.TTT..',
    '..tmt......tmt..',
    '..TTT......TTT..',
    '..tmt......tmt..',
    '..TTT......TTT..',
    '................',
    '................'
  ]),
  power: normalize16([
    '......wmmw......',
    '......mllm......',
    '.TTT...mm...TTT.',
    '.tmtdmmmmmm.tmt.',
    '.TTTdmllllmdTTT.',
    '.tmt.mlwwlm.tmt.',
    '.TTTdmlwwlmdTTT.',
    '.tmt.mlwwlm.tmt.',
    '.TTTdmmmmmmTdTT.',
    '.tmt.dmmmmmd.mt.',
    '.TTT..dddd..TTT.',
    '.tmt........tmt.',
    '.TTT........TTT.',
    '.tmt........tmt.',
    '................',
    '................'
  ]),
  armor: normalize16([
    '......wllw......',
    '......mwwm......',
    '.TTTT..mm..TTTT.',
    '.tmmtdmmmmmdmmt.',
    '.TTTTmlllllmTTT.',
    '.tmmtmllwllmTmt.',
    '.TTTTmllwllmTTT.',
    '.tmmtmlllllmTmt.',
    '.TTTTmmmmmmmTTT.',
    '.tmmtdmddmdmdmt.',
    '.TTTTddddddTTTT.',
    '.tmmt......tmmt.',
    '.TTTT......TTTT.',
    '.tmmt......tmmt.',
    '................',
    '................'
  ])
};

const BOAT_OVERLAY_ROWS = normalize16([
  '.....rrrrrr.....',
  '...rrwwwwwwrr...',
  '..rwggggggggwr..',
  '.rwg........gwr.',
  '.rw..........wr.',
  '.rw..........wr.',
  '.rw..........wr.',
  '.rw..........wr.',
  '.rw..........wr.',
  '.rw..........wr.',
  '.rw..........wr.',
  '.rw..........wr.',
  '.rwg........gwr.',
  '..rwggggggggwr..',
  '...rrrrrrrrrr...',
  '................'
]);

const BOAT_PALETTE = {
  r: '#D82800',
  w: '#FFFFFF',
  g: '#BCBCBC'
};

// 8×8 子格地形
const SUBTILE_BRICK_ROWS = [
  'kbbbbbbb',
  'kbbbblll',
  'kbbbblll',
  'kkkkkkkk',
  'bbbklbbb',
  'bbbklbbb',
  'bbbklbbb',
  'kkkkkkkk'
];

const SUBTILE_STEEL_ROWS = [
  'wwwwwwwg',
  'wllllllg',
  'wlwwwwdg',
  'wlwllwdg',
  'wlwllddg',
  'wlwddddg',
  'wddddddg',
  'gggggggg'
];

const SUBTILE_WATER_0 = [
  'bbbbbbbb',
  'bcwbcbbb',
  'bbbbbbbb',
  'bbbbbcwb',
  'bbbbbbbb',
  'bcwbbbbb',
  'bbbbbcwb',
  'bbbbbbbb'
];

const SUBTILE_WATER_1 = [
  'bbbbbbbb',
  'bbbbbcwb',
  'bbbbbbbb',
  'bcwbbbbb',
  'bbbbbbbb',
  'bbbbbcwb',
  'bcwbbbbb',
  'bbbbbbbb'
];

const SUBTILE_BUSH_ROWS = [
  '.gg.llg.',
  'ggllgglg',
  'gllggddg',
  '.ggdggl.',
  'lgdggllg',
  'ggddgdd.',
  '.dg.dgg.',
  '..d..d..'
];

const SUBTILE_ICE_ROWS = [
  'iiwwiiii',
  'iwwiiiww',
  'iwiiiwwi',
  'iiiiwwii',
  'iiwwiiii',
  'iwwiiiwi',
  'wwiiiiii',
  'iiddiiii'
];

// 16×16 老鹰大本营
const EAGLE_ALIVE_ROWS = normalize16([
  '......d..d......',
  '.....dw..wd.....',
  '....dgwddwgd....',
  '...dgwwwwwwgd...',
  '..dgwggwwggwgd..',
  '.dgwgwggggwgwgd.',
  '.dwwgwgwwgwgwwd.',
  '..dggwgwwgwggd..',
  '...dggwyywggd...',
  '..dwggwyywggwd..',
  '.dwgggwyywgggwd.',
  '.dggggwwwwggggd.',
  '..ddggwwwwggdd..',
  '....dggggggd....',
  '....ddyyyydd....',
  '.....dddddd.....'
]);

const EAGLE_DEAD_ROWS = normalize16([
  '................',
  '................',
  '......wwwwww....',
  '......wggggww...',
  '......wwwwggw...',
  '......w.........',
  '......w.........',
  '......w.........',
  '.....dwd........',
  '....dgggd.......',
  '...dgdddgd......',
  '..dgdddddgd.....',
  '..dddddddddddddd',
  '..dggggdgggggggd',
  '...dddddddddddd.',
  '................'
]);

const EAGLE_PALETTE = {
  d: '#4A4A4A',
  g: '#BCBCBC',
  w: '#FFFFFF',
  y: '#E79C21'
};

// 8 种经典 16×16 道具图标卡（带 NES 立体框）
function makeCardFrame(innerRows) {
  const out = ['wwwwwwwwwwwwwwww', 'wbbbbbbbbbbbbbbg'];
  for (let i = 0; i < 12; i++) {
    const mid = (innerRows[i] || '').padEnd(12, '.').slice(0, 12);
    out.push(`wb${mid}bg`);
  }
  out.push('wbbbbbbbbbbbbbbg');
  out.push('gggggggggggggggg');
  return out;
}

const POWERUP_INNER = {
  star: [
    '.....yy.....',
    '.....yy.....',
    '....yyyy....',
    '.yyyywyyyyy.',
    '..yyyywyyy..',
    '...yyyyyy...',
    '...yyyyyy...',
    '..yyy..yyy..',
    '.yyy....yyy.',
    '.yy......yy.',
    '............',
    '............'
  ],
  pistol: [
    '............',
    '..wwwwwwwww.',
    '..wrrrrrrrw.',
    '..wwwwwwrrw.',
    '.....wwrrw..',
    '....wwrww...',
    '...wwrww....',
    '...wwww.....',
    '...ww.......',
    '............',
    '............',
    '............'
  ],
  ship: [
    '....ww......',
    '....wrr.....',
    '....wrrrr...',
    '....wrr.....',
    '....ww......',
    '.wwwwwwwwww.',
    '..wrrrrrrw..',
    '...wwwwww...',
    '.cc..cc..cc.',
    'cccccccccccc',
    '............',
    '............'
  ],
  helmet: [
    '....wwww....',
    '..wwggggww..',
    '.wggggggggw.',
    '.wgwwwwgggw.',
    '.wgwggggggw.',
    '.wggggggggw.',
    '.wwwwwwwwww.',
    '..ddwwwwdd..',
    '..dddddddd..',
    '............',
    '............',
    '............'
  ],
  shovel: [
    '......wwww..',
    '......wrrw..',
    '......wrrw..',
    '.....wggw...',
    '....wggw....',
    '...wwww.....',
    '..wggggw....',
    '.wggggggw...',
    '.wggggw.....',
    '..wwww......',
    '............',
    '............'
  ],
  clock: [
    '....yyyy....',
    '..yywwwwyy..',
    '.ywggwwggwy.',
    '.ywggwgggwy.',
    '.ywggwwwgwy.',
    '.ywggggggwy.',
    '.ywggggggwy.',
    '..yywwwwyy..',
    '....yyyy....',
    '...yy..yy...',
    '............',
    '............'
  ],
  bomb: [
    '.......yy...',
    '......y..y..',
    '.....w......',
    '...wwggww...',
    '..wggggggw..',
    '..wgwwwwgw..',
    '..wggggggw..',
    '..wggggggw..',
    '...wggggw...',
    '....wwww....',
    '............',
    '............'
  ],
  tank: [
    '.....yy.....',
    '.....yy.....',
    '.gg..yy..gg.',
    '.ggyyyyyygg.',
    '.ggyywwyygg.',
    '.ggyyyyyygg.',
    '.ggyyyyyygg.',
    '.gg..yy..gg.',
    '.gg......gg.',
    '............',
    '............',
    '............'
  ]
};

const POWERUP_PALETTE = {
  w: '#FFFFFF',
  g: '#BCBCBC',
  d: '#525252',
  b: '#14244B',
  y: '#FFD84B',
  r: '#E75A10',
  c: '#3CBCFC'
};

// 闪烁出生星 (16×16)
const SPAWN_FRAMES = [
  normalize16([
    '................',
    '................',
    '.......ww.......',
    '......w..w......',
    '.......ww.......',
    '................',
    '....w......w....',
    '....w......w....',
    '................',
    '.......ww.......',
    '......w..w......',
    '.......ww.......',
    '................',
    '................',
    '................',
    '................'
  ]),
  normalize16([
    '................',
    '.......ww.......',
    '.......ww.......',
    '....w......w....',
    '.....ww..ww.....',
    '......wwww......',
    '..ww.w....w.ww..',
    '..ww.w....w.ww..',
    '......wwww......',
    '.....ww..ww.....',
    '....w......w....',
    '.......ww.......',
    '.......ww.......',
    '................',
    '................',
    '................'
  ]),
  normalize16([
    '.......ww.......',
    '..w....ww....w..',
    '...w...ww...w...',
    '....ww....ww....',
    '......wwww......',
    'wwww..w..w..wwww',
    '......wwww......',
    '....ww....ww....',
    '...w...ww...w...',
    '..w....ww....w..',
    '.......ww.......',
    '................',
    '................',
    '................',
    '................',
    '................'
  ])
];

// 像素爆炸 3 帧
const BOOM_FRAMES = [
  normalize16([
    '................',
    '................',
    '................',
    '......yyyy......',
    '....yywwwwyy....',
    '...ywwwwwrrwy...',
    '...ywrrrrrrwy...',
    '...ywrrrrrrwy...',
    '...ywwwwwrrwy...',
    '....yywwwwyy....',
    '......yyyy......',
    '................',
    '................',
    '................',
    '................',
    '................'
  ]),
  normalize16([
    '....y......y....',
    '..r..yy..yy..r..',
    '..ryywwwwwwyyr..',
    '.rywwwwwwwwwwyr.',
    '..ywwrrrrrrwwy..',
    '.rwwrrrwwrrrwwr.',
    '.rwwrrwwwwrrwwr.',
    '.rwwrrrwwrrrwwr.',
    '..ywwrrrrrrwwy..',
    '.rywwwwwwwwwwyr.',
    '..ryywwwwwwyyr..',
    '..r..yy..yy..r..',
    '....y......y....',
    '................',
    '................',
    '................'
  ]),
  normalize16([
    'r......yy......r',
    '.rr..yywwyy..rr.',
    '..ryywwrrwwyyr..',
    '..ywwrrrrrrwwy..',
    '.rwrr......rrwr.',
    '.ywr........rwy.',
    '.ywr........rwy.',
    '.rwrr......rrwr.',
    '..ywwrrrrrrwwy..',
    '..ryywwrrwwyyr..',
    '.rr..yywwyy..rr.',
    'r......yy......r',
    '................',
    '................',
    '................',
    '................'
  ])
];

// 右侧复古 HUD 小图标
const HUD_ENEMY_ICON = [
  '.dd.dd.',
  '.dd.dd.',
  'ddddddd',
  '.ddddd.',
  'ddddddd',
  'dd...dd',
  'dd...dd',
  '.......'
];

const HUD_FLAG_ICON = normalize16([
  '..rr............',
  '..rrrrrrrr......',
  '..rryyyyyyrr....',
  '..rryyyyyyyyy...',
  '..rrrrrrrrrr....',
  '..rr............',
  '..rr............',
  '..rr............',
  '..rr............',
  '..rr............',
  '..rr............',
  '.gggg...........',
  'gggggg..........',
  '................',
  '................',
  '................'
]);

export function getSubTileSprite(kind, frame = 0) {
  if (kind === 'brick') {
    return buildPixelSprite('sub_brick', SUBTILE_BRICK_ROWS, {
      b: '#B53120',
      l: '#E75A10',
      k: '#525252'
    });
  }
  if (kind === 'steel') {
    return buildPixelSprite('sub_steel', SUBTILE_STEEL_ROWS, {
      w: '#FFFFFF',
      l: '#BCBCBC',
      d: '#757575',
      g: '#525252'
    });
  }
  if (kind === 'water') {
    const f = frame % 2;
    return buildPixelSprite(`sub_water_${f}`, f === 0 ? SUBTILE_WATER_0 : SUBTILE_WATER_1, {
      b: '#2038EC',
      c: '#3CBCFC',
      w: '#A4E4FC'
    });
  }
  if (kind === 'bush') {
    return buildPixelSprite('sub_bush', SUBTILE_BUSH_ROWS, {
      g: '#00A800',
      l: '#80D010',
      d: '#005000'
    });
  }
  if (kind === 'ice') {
    return buildPixelSprite('sub_ice', SUBTILE_ICE_ROWS, {
      i: '#BCBCBC',
      w: '#FFFFFF',
      d: '#757575'
    });
  }
  return null;
}

export function getEagleSprite(alive = true) {
  return buildPixelSprite(
    alive ? 'eagle_alive' : 'eagle_dead',
    alive ? EAGLE_ALIVE_ROWS : EAGLE_DEAD_ROWS,
    EAGLE_PALETTE
  );
}

export function getTankSprite({ isPlayer, role, type = 'basic', level = 1, hp = 1, bonusFlash = false, dir = 'up', frame = 0 }) {
  const f = frame % 2;
  let baseRows;
  let variant = 'normal';
  let keyRole = role || 'enemy';

  if (isPlayer) {
    const lv = Math.max(1, Math.min(4, level || 1));
    baseRows = normalize16(PLAYER_ROWS_BY_LEVEL[lv] || PLAYER_ROWS_BY_LEVEL[1]);
    keyRole = role === 'baba' ? 'baba' : 'youyou';
    variant = `lv${lv}`;
  } else {
    baseRows = ENEMY_ROWS_BY_TYPE[type] || ENEMY_ROWS_BY_TYPE.basic;
    if (bonusFlash) {
      variant = 'red';
    } else if (type === 'armor') {
      variant = hp >= 4 ? 'hp4' : hp === 3 ? 'hp3' : hp === 2 ? 'hp2' : 'normal';
    } else if (type === 'power') {
      variant = 'hp3';
    } else if (type === 'fast') {
      variant = 'hp2';
    }
    keyRole = `enemy_${type}`;
  }

  const key = `tank_${keyRole}_${variant}_${dir}_${f}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const pal = getTankPalette(isPlayer ? keyRole : 'enemy', isPlayer ? 'normal' : variant);
  const treadRows = applyTreadRows(baseRows, f);
  const rotRows = rotateRows(treadRows, dir);
  return buildPixelSprite(key, rotRows, pal);
}

export function getBoatSprite(dir = 'up') {
  const key = `boat_${dir}`;
  if (spriteCache.has(key)) return spriteCache.get(key);
  return buildPixelSprite(key, rotateRows(BOAT_OVERLAY_ROWS, dir), BOAT_PALETTE);
}

export function getPowerupSprite(type) {
  const inner = POWERUP_INNER[type] || POWERUP_INNER.star;
  return buildPixelSprite(`pw_${type}`, makeCardFrame(inner), POWERUP_PALETTE);
}

export function getSpawnSprite(frame = 0) {
  const f = frame % SPAWN_FRAMES.length;
  return buildPixelSprite(`spawn_${f}`, SPAWN_FRAMES[f], { w: '#FFFFFF' });
}

export function getBoomSprite(frame = 0) {
  const f = Math.max(0, Math.min(BOOM_FRAMES.length - 1, frame));
  return buildPixelSprite(`boom_${f}`, BOOM_FRAMES[f], {
    w: '#FFFFFF',
    y: '#FFD84B',
    r: '#E75A10'
  });
}

export function getHudMiniIcon(kind) {
  if (kind === 'enemy') {
    return buildPixelSprite('hud_enemy', HUD_ENEMY_ICON, { d: '#E75A10' });
  }
  if (kind === 'p1') {
    return buildPixelSprite('hud_p1', HUD_ENEMY_ICON, { d: '#E79C21' });
  }
  if (kind === 'p2') {
    return buildPixelSprite('hud_p2', HUD_ENEMY_ICON, { d: '#00A800' });
  }
  return buildPixelSprite('hud_flag', HUD_FLAG_ICON, {
    r: '#E75A10',
    y: '#FFD84B',
    g: '#333333'
  });
}
