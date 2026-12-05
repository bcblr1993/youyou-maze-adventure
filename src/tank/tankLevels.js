/**
 * 《佑佑坦克大作战》10 个经典《坦克大战》风味手工关卡 + 无限守卫生成
 * 格图尺寸严格为 13×13：
 * '.' 空地   'B' 红砖墙(可击破)   'S' 钢板墙(3星可击破)
 * 'G' 绿草丛 'W' 蓝色小河         'I' 滑冰道
 * 'E' 星鹰大本营（固定于底部中心 (12, 6)）
 * 敌方出生位固定在 (0, 0), (0, 6), (0, 12)；我方出生在 (12, 4), (12, 8)
 */
export const TANK_STAGES = [
  {
    id: 1,
    name: '草原初阵地',
    theme: 'meadow',
    introVoice: '第一关草原初阵地！打碎红砖块，捡星星升级坦克，保护底下的星鹰基地哦！',
    waves: ['basic', 'basic', 'basic', 'fast', 'basic', 'basic', 'fast', 'armor'],
    grid: [
      '.............',
      '.BB.BB.BB.BB.',
      '.BB.BB.BB.BB.',
      '.BB.BBSBB.BB.',
      '....G...G....',
      '.BB..BBB..BB.',
      '.GG..B.B..GG.',
      '.BB.BBBBB.BB.',
      '....B...B....',
      '.BB.B.S.B.BB.',
      '.BB.......BB.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 2,
    name: '森林小河桥',
    theme: 'meadow',
    introVoice: '第二关有蓝色小河和草丛！子弹能飞过水面，躲在绿草丛里偷偷开炮吧！',
    waves: ['basic', 'fast', 'basic', 'basic', 'fast', 'power', 'fast', 'basic', 'armor'],
    grid: [
      '.............',
      '.BB.WW.WW.BB.',
      '.BB.BB.BB.BB.',
      '.GG..S.S..GG.',
      '.GG.BBBBB.GG.',
      '.WW...B...WW.',
      '.BB.B...B.BB.',
      '....BB.BB....',
      '.BB.G...G.BB.',
      '.BB.BBBBB.BB.',
      '.SS.......SS.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 3,
    name: '沙漠钢铁堡',
    theme: 'desert',
    introVoice: '第三关出现了闪亮的银色钢板！多吃两颗星星升级成超级坦克就能击碎钢墙！',
    waves: ['basic', 'fast', 'power', 'basic', 'fast', 'basic', 'power', 'fast', 'armor', 'armor'],
    grid: [
      '.............',
      '.BB.SS.SS.BB.',
      '.BB.......BB.',
      '..B.BBSBB.B..',
      '.SS.B...B.SS.',
      '.GG...S...GG.',
      '.BB.BBBBB.BB.',
      '.BB.GGGGG.BB.',
      '....B...B....',
      '.BB.BBSBB.BB.',
      '.............',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 4,
    name: '冰雪滑行谷',
    theme: 'snow',
    introVoice: '第四关来到滑溜溜的冰雪谷！冰面上会往前滑一小段，注意用小铁锹加固基地哦！',
    waves: ['fast', 'fast', 'basic', 'power', 'fast', 'basic', 'power', 'armor', 'fast', 'armor'],
    grid: [
      '.............',
      '.BB.IIIII.BB.',
      '.BB.BB.BB.BB.',
      '.SS...S...SS.',
      '.II.BBBBB.II.',
      '.GG.I...I.GG.',
      '.BB.BB.BB.BB.',
      '.WW..GGG..WW.',
      '.BB.BBBBB.BB.',
      '.II.......II.',
      '.BB.SS.SS.BB.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 5,
    name: '双河防线战',
    theme: 'desert',
    introVoice: '第五关敌人兵分三路进攻！盯紧雷达上方小怪，捡定身时钟让它们全部站住！',
    waves: ['basic', 'power', 'fast', 'fast', 'power', 'basic', 'armor', 'fast', 'power', 'armor', 'basic'],
    grid: [
      '.............',
      '.BB.GG.GG.BB.',
      '.WW..BBB..WW.',
      '.WW.S...S.WW.',
      '.BB.BBBBB.BB.',
      '....G...G....',
      '.SS.BB.BB.SS.',
      '.BB..GGG..BB.',
      '.BB.B...B.BB.',
      '....BBBBB....',
      '.BB.I...I.BB.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 6,
    name: '紫晶迷宫城',
    theme: 'fortress',
    introVoice: '第六关进入紫晶钢铁迷宫！砖墙里面藏着偷袭路径，先清前方再守家！',
    waves: ['fast', 'power', 'basic', 'armor', 'fast', 'power', 'fast', 'basic', 'armor', 'power', 'armor'],
    grid: [
      '.............',
      '.SS.BB.BB.SS.',
      '.BB.SS.SS.BB.',
      '.BB...B...BB.',
      '.GG.BBBBB.GG.',
      '.WW.G.S.G.WW.',
      '.BB.BB.BB.BB.',
      '....B...B....',
      '.SS.BBBBB.SS.',
      '.GG.......GG.',
      '.BB.BB.BB.BB.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 7,
    name: '星夜偷袭战',
    theme: 'night',
    introVoice: '第七关星夜潜行！敌人最爱躲进绿色草丛里，小心两侧通道直接绕到基地旁！',
    waves: ['fast', 'fast', 'power', 'fast', 'armor', 'power', 'fast', 'armor', 'basic', 'power', 'fast', 'armor'],
    grid: [
      '.............',
      '.GG.BB.BB.GG.',
      '.GG.WW.WW.GG.',
      '.BB..SSS..BB.',
      '.II.BB.BB.II.',
      '.GG...B...GG.',
      '.BB.GGGGG.BB.',
      '.SS.BB.BB.SS.',
      '.GG...S...GG.',
      '.BB.BBBBB.BB.',
      '....I...I....',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 8,
    name: '天险大决战',
    theme: 'fortress',
    introVoice: '第八关重装红坦克变多啦！打红坦克一定会掉落超级道具，捡到炸弹清全场！',
    waves: ['power', 'fast', 'armor', 'power', 'fast', 'armor', 'basic', 'power', 'fast', 'armor', 'power', 'armor'],
    grid: [
      '.............',
      '.BB.SS.SS.BB.',
      '.WW.BB.BB.WW.',
      '.SS..GGG..SS.',
      '.BB.BBSBB.BB.',
      '.II...B...II.',
      '.WW.BB.BB.WW.',
      '.GG.SS.SS.GG.',
      '.BB.BBBBB.BB.',
      '....G...G....',
      '.SS..BBB..SS.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 9,
    name: '冰火双阵营',
    theme: 'snow',
    introVoice: '第九关冰河与钢墙交错！记得先吃满 3 颗星打碎钢壁直捣敌阵！',
    waves: ['fast', 'power', 'armor', 'fast', 'power', 'armor', 'fast', 'power', 'basic', 'armor', 'fast', 'power', 'armor'],
    grid: [
      '.............',
      '.II.SS.SS.II.',
      '.BB.BB.BB.BB.',
      '.WW..SSS..WW.',
      '.GG.BB.BB.GG.',
      '.II.BBBBB.II.',
      '.SS..G.G..SS.',
      '.BB.BB.BB.BB.',
      '.WW.IIIII.WW.',
      '.BB.BBBBB.BB.',
      '.GG.......GG.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  },
  {
    id: 10,
    name: '皇家总决赛',
    theme: 'royal',
    introVoice: '第十关皇家总决赛！十六波最强敌军来袭，和爸爸一起守卫荣耀星鹰城堡吧！',
    waves: [
      'power',
      'fast',
      'armor',
      'fast',
      'power',
      'armor',
      'fast',
      'power',
      'armor',
      'fast',
      'power',
      'armor',
      'fast',
      'power',
      'armor',
      'armor'
    ],
    grid: [
      '.............',
      '.SS.BB.BB.SS.',
      '.GG.SS.SS.GG.',
      '.WW.BBBBB.WW.',
      '.II..G.G..II.',
      '.BB.BBSBB.BB.',
      '.SS.GGGGG.SS.',
      '.BB.BB.BB.BB.',
      '.WW.IIIII.WW.',
      '.BB.BBBBB.BB.',
      '.GG.SS.SS.GG.',
      '.....BBB.....',
      '.....BEB.....'
    ]
  }
];

export function generateEndlessTankStage(round = 1) {
  const base = TANK_STAGES[(round - 1) % TANK_STAGES.length];
  const themes = ['meadow', 'desert', 'snow', 'fortress', 'night', 'royal'];
  const pool = ['basic', 'fast', 'power', 'armor'];
  const count = Math.min(20, 8 + round * 2);
  const waves = [];
  for (let i = 0; i < count; i++) {
    if (i % 4 === 3 || i === count - 1) waves.push('armor');
    else waves.push(pool[(i + round) % pool.length]);
  }
  return {
    id: `endless-${round}`,
    name: `无限守卫第 ${round} 波`,
    theme: themes[(round - 1) % themes.length],
    introVoice: `无限守卫战第 ${round} 波开始！一共 ${count} 台敌方坦克进攻，守住星鹰基地！`,
    waves,
    grid: [...base.grid],
    isEndless: true
  };
}
