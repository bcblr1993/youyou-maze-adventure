/**
 * 《90坦克大战 · 中文游戏300经典复刻》15 大经典 FC 阵地关卡 + 无限守卫波
 * 格图尺寸严格为 13×13（引擎自动扩展为 26×26 可打半砖子格）：
 * '.' 空地   'B' 红砖墙   'S' 钢板墙(4阶/手枪可击破)
 * 'G' 绿树林 'W' 蓝色水面(轮船可渡)  'I' 滑冰面
 * 'E' 老鹰大本营（固定于底部中心 (12, 6)）
 */

function makeWaves(basic, fast, power, armor) {
  const out = [];
  const total = basic + fast + power + armor;
  const spec = [
    ['basic', basic],
    ['fast', fast],
    ['power', power],
    ['armor', armor]
  ];
  let idx = 0;
  while (out.length < total) {
    const entry = spec[idx % spec.length];
    if (entry[1] > 0) {
      out.push(entry[0]);
      entry[1] -= 1;
    }
    idx += 1;
  }
  return out;
}

export const TANK_STAGES = [
  {
    id: 1,
    name: '经典初阵地',
    introVoice: '第一关经典初阵地！打穿红砖墙，吃星星和手枪升级战车，守住老鹰基地！',
    waves: makeWaves(10, 4, 0, 0),
    grid: [
      '.............',
      '.B.B.B.B.B.B.',
      '.B.B.B.B.B.B.',
      '.B.B.BSB.B.B.',
      '.B.B..B..B.B.',
      '.....B.B.....',
      'B.BB.....BB.B',
      'S.BB.BBB.BB.S',
      '..B..B.B..B..',
      '.B.B.BBB.B.B.',
      '.B.B.....B.B.',
      '.B.B.BBB.B.B.',
      '.....BEB.....'
    ]
  },
  {
    id: 2,
    name: '钢墙林立',
    introVoice: '第二关钢墙林立！红色闪烁坦克会掉落 8 种经典道具，捡手枪直接满级打穿钢墙！',
    waves: makeWaves(8, 4, 2, 2),
    grid: [
      '.............',
      '.B.S.B.B.S.B.',
      '.B.B.BBB.B.B.',
      '...B..S..B...',
      '.S.BB.G.BB.S.',
      '.G.B..B..B.G.',
      'GG.B.SSS.B.GG',
      '.....B.B.....',
      '.B.S.BBB.S.B.',
      '.B.B.B.B.B.B.',
      '.B.B..S..B.B.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 3,
    name: '渡河奇兵',
    introVoice: '第三关有蓝色大河！捡到渡河轮船可以直接开上水面作战，还能多挡一发炮弹！',
    waves: makeWaves(6, 5, 3, 2),
    grid: [
      '.............',
      '.G.G.B.B.G.G.',
      '.BB..BBB..BB.',
      'WWW.BB.BB.WWW',
      'WWW..S.S..WWW',
      '.G.B.GGG.B.G.',
      '..BB..B..BB..',
      '.BB.WW.WW.BB.',
      '.BB.BB.BB.BB.',
      '.G..B...B..G.',
      '.BB..BBB..BB.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 4,
    name: '砖石迷城',
    introVoice: '第四关砖石迷城！先打穿前面砖块铺路，拿到铁锹就把基地变成坚固钢板防线！',
    waves: makeWaves(6, 4, 4, 4),
    grid: [
      '.............',
      '.BBB.BBB.BBB.',
      '.B...B.B...B.',
      '.B.S.BBB.S.B.',
      '...B.....B...',
      '.BBBB.S.BBBB.',
      '....B...B....',
      '.BB.BBBBB.BB.',
      '.B..B...B..B.',
      '.B.SB.S.BS.B.',
      '.B.........B.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 5,
    name: '丛林伏击',
    introVoice: '第五关密集绿树林！子弹和坦克都可以穿过树林，注意红坦克偷袭路线！',
    waves: makeWaves(5, 5, 4, 4),
    grid: [
      '.............',
      '.GG.BB.BB.GG.',
      '.GG.S...S.GG.',
      '.WW..BBB..WW.',
      '.G.B.GGG.B.G.',
      '.G.B.B.B.B.G.',
      '..SS.GGG.SS..',
      '.BB..B.B..BB.',
      '.GG.BBBBB.GG.',
      '.BB...S...BB.',
      '.....B.B.....',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 6,
    name: '冰雪滑行关',
    introVoice: '第六关冰雪路面滑溜溜！小心冰面上多滑一段，用定身时钟定住全部敌军！',
    waves: makeWaves(4, 6, 4, 4),
    grid: [
      '.............',
      '.II.BB.BB.II.',
      '.BB.SS.SS.BB.',
      '.II...B...II.',
      '.GG.BBBBB.GG.',
      '..I.B...B.I..',
      '.SS.B.S.B.SS.',
      '.II.BBBBB.II.',
      '.BB..GGG..BB.',
      '.II.S...S.II.',
      '.BB.......BB.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 7,
    name: '钢铁堡垒',
    introVoice: '第七关钢铁堡垒！银色钢墙纵横交错，吃满三颗星或手枪即可轰开通道！',
    waves: makeWaves(4, 5, 5, 6),
    grid: [
      '.............',
      '.BB.SS.SS.BB.',
      '.B...B.B...B.',
      '.S.BB.S.BB.S.',
      '.B.G..B..G.B.',
      '.SS.BBSBB.SS.',
      '....B...B....',
      '.BB.SSSSS.BB.',
      '.B..G...G..B.',
      '.S.BB.B.BB.S.',
      '.B.........B.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 8,
    name: '双河防线',
    introVoice: '第八关双河防线！三条桥路守卫森严，有轮船就能横渡水面抄后路！',
    waves: makeWaves(4, 5, 5, 6),
    grid: [
      '.............',
      '.BB.WW.WW.BB.',
      '.B..BB.BB..B.',
      '.WW.S...S.WW.',
      '.GG.BBBBB.GG.',
      '.WW...B...WW.',
      '.BB.GGGGG.BB.',
      '....B...B....',
      '.WW.BBSBB.WW.',
      '.BB...B...BB.',
      '.SS.......SS.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 9,
    name: '十字要塞',
    introVoice: '第九关十字钢铁要塞！中央钢十字护着高能阵地，注意保护两边砖墙！',
    waves: makeWaves(3, 5, 6, 6),
    grid: [
      '.............',
      '.BB.BB.BB.BB.',
      '.B.S..S..S.B.',
      '..B..BBB..B..',
      '.SS.BBSBB.SS.',
      '.GG...S...GG.',
      '.BB.SSSSS.BB.',
      '.GG...S...GG.',
      '.BB.BBSBB.BB.',
      '..B.......B..',
      '.S.B.B.B.B.S.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 10,
    name: '夜袭河谷',
    introVoice: '第十关夜袭河谷！敌人会沿树丛与冰道快速冲锋，盯紧红坦克掉的手雷！',
    waves: makeWaves(3, 6, 5, 6),
    grid: [
      '.............',
      '.GG.WW.WW.GG.',
      '.BB.BB.BB.BB.',
      '.II..SSS..II.',
      '.GG.BB.BB.GG.',
      '.WW...B...WW.',
      '.BB.IIIII.BB.',
      '.SS.BB.BB.SS.',
      '.GG..SSS..GG.',
      '.BB.BBBBB.BB.',
      '....I...I....',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 11,
    name: '重装兵团',
    introVoice: '第十一关重装兵团！绿色4格装甲重型坦克登场，越打颜色越变！',
    waves: makeWaves(2, 4, 6, 8),
    grid: [
      '.............',
      '.SS.BB.BB.SS.',
      '.B..SS.SS..B.',
      '.GG.BB.BB.GG.',
      '.BB...S...BB.',
      '.S.BB.B.BB.S.',
      '.B..GGGGG..B.',
      '.SS.BB.BB.SS.',
      '.BB.BBSBB.BB.',
      '.GG.......GG.',
      '.BB.SS.SS.BB.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 12,
    name: '迷宫水网',
    introVoice: '第十二关迷宫水网！河道纵横隔断战场，多收集道具强化火力！',
    waves: makeWaves(2, 5, 6, 7),
    grid: [
      '.............',
      '.B.WW.B.WW.B.',
      '.B.BB.S.BB.B.',
      '..G..BBB..G..',
      '.WW.S...S.WW.',
      '.BB.BBBBB.BB.',
      '.GG..WWW..GG.',
      '.BB.BB.BB.BB.',
      '.SS...S...SS.',
      '.B..BBBBB..B.',
      '.WW.......WW.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 13,
    name: '冰封钢城',
    introVoice: '第十三关冰封钢城！20辆精锐敌军集结，利用无敌钢盔冲锋陷阵！',
    waves: makeWaves(2, 5, 5, 8),
    grid: [
      '.............',
      '.II.SS.SS.II.',
      '.BB.BB.BB.BB.',
      '.SS..III..SS.',
      '.BB.BBSBB.BB.',
      '.II.GGGGG.II.',
      '.WW.B...B.WW.',
      '.BB.SSSSS.BB.',
      '.II.BB.BB.II.',
      '.GG.BBBBB.GG.',
      '.SS.......SS.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 14,
    name: '五关斩将',
    introVoice: '第十四关五道城防！一层层轰碎砖墙和钢壁，守好老鹰大本营！',
    waves: makeWaves(1, 5, 6, 8),
    grid: [
      '.............',
      '.BBBB.S.BBBB.',
      '....B...B....',
      '.SS.BBBBB.SS.',
      '.GG..S.S..GG.',
      '.BBBB.B.BBBB.',
      '.WW.GGGGG.WW.',
      '.BB.SSSSS.BB.',
      '..B..B.B..B..',
      '.SS.BBBBB.SS.',
      '....B...B....',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 15,
    name: '90巅峰决战',
    introVoice: '第十五关终极巅峰决战！最强敌军全军出动，父子并肩创造传奇！',
    waves: makeWaves(1, 4, 6, 9),
    grid: [
      '.............',
      '.SS.BB.BB.SS.',
      '.GG.SS.SS.GG.',
      '.WW.BBSBB.WW.',
      '.II..GGG..II.',
      '.BB.SSSSS.BB.',
      '.GG.BB.BB.GG.',
      '.WW.IIIII.WW.',
      '.SS.BBBBB.SS.',
      '.BB...S...BB.',
      '.GG.SS.SS.GG.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  }
];

export function generateEndlessTankStage(round = 1) {
  const base = TANK_STAGES[(round - 1) % TANK_STAGES.length];
  const count = 20;
  const armor = Math.min(12, 4 + round);
  const power = 6;
  const fast = 5;
  const basic = Math.max(0, count - armor - power - fast);
  return {
    id: `endless-${round}`,
    name: `无限守卫第 ${round} 关`,
    introVoice: `无限经典战第 ${round} 关开始！20 辆敌军坦克大举进攻，守住老鹰！`,
    waves: makeWaves(basic, fast, power, armor),
    grid: [...base.grid],
    isEndless: true
  };
}
