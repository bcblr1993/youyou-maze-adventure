export const DINO_W = 960;
export const DINO_H = 540;
export const DINO_LANES = 5;
export const DINO_COLS = 9;
export const DINO_GRID = { x: 168, y: 110, cellW: 85, cellH: 82 };
export const DINO_STORAGE_KEY = 'youyou_dino_v1';

export const DINO_THEMES = {
  valley: { name: '翡翠恐龙谷', emoji: '🌴', bg: './assets/dino/bg-valley.jpg', accent: '#22c55e' },
  volcano: { name: '熔岩火山防线', emoji: '🌋', bg: './assets/dino/bg-volcano.jpg', accent: '#f97316' },
  glacier: { name: '极地冰原前哨', emoji: '❄️', bg: './assets/dino/bg-glacier.jpg', accent: '#38bdf8' },
  cyber: { name: '未来星际基地', emoji: '🚀', bg: './assets/dino/bg-cyber.jpg', accent: '#818cf8' }
};

export const DINO_UNITS = {
  solar: {
    id: 'solar',
    name: '充能晶龙',
    shortName: '充能',
    cost: 50,
    cooldown: 3.5,
    hp: 300,
    atk: 0,
    fireRate: 0,
    role: 'eco',
    unlockLevel: 1,
    spriteKey: 'dino-solar',
    color: '#fbbf24',
    desc: '背甲核能炉定期锻造 +50 超能电池并自动吸收，击败敌军也会爆出回收电池！'
  },
  rex: {
    id: 'rex',
    name: '霸王龙激光',
    shortName: '激光',
    cost: 100,
    cooldown: 3.5,
    hp: 360,
    atk: 54,
    fireRate: 0.4,
    role: 'beam',
    unlockLevel: 1,
    spriteKey: 'dino-rex',
    color: '#38bdf8',
    desc: '肩部高能激光持续射出一道贯穿光束，高热灼穿整排机械敌军！'
  },
  tricera: {
    id: 'tricera',
    name: '三角龙铁盾',
    shortName: '铁盾',
    cost: 75,
    cooldown: 6.0,
    hp: 1600,
    atk: 18,
    fireRate: 0,
    role: 'tank',
    unlockLevel: 1,
    spriteKey: 'dino-tricera',
    color: '#60a5fa',
    desc: '第1关就能上场的能量铁壁，正面卡住敌军并劈出反伤闪电！'
  },
  stego: {
    id: 'stego',
    name: '冰霜剑龙',
    shortName: '冰霜',
    cost: 125,
    cooldown: 4.5,
    hp: 340,
    atk: 30,
    fireRate: 1.25,
    role: 'frost',
    unlockLevel: 2,
    spriteKey: 'dino-stego',
    color: '#22d3ee',
    desc: '发射极寒冰晶矛，直接将敌军冰封冻在冰块中无法动弹！'
  },
  ptero: {
    id: 'ptero',
    name: '翼龙轰炸机',
    shortName: '炸弹',
    cost: 175,
    cooldown: 5.5,
    hp: 320,
    atk: 92,
    fireRate: 1.9,
    role: 'bomb_lob',
    unlockLevel: 3,
    spriteKey: 'dino-ptero',
    color: '#f43f5e',
    desc: '高空抛物线精准投掷定时炸弹，落地炸出范围火浪与焦痕弹坑！'
  },
  ankylo: {
    id: 'ankylo',
    name: '熔岩喷射龙',
    shortName: '岩浆',
    cost: 150,
    cooldown: 5.5,
    hp: 460,
    atk: 16,
    fireRate: 0.22,
    role: 'magma',
    unlockLevel: 4,
    spriteKey: 'dino-ankylo',
    color: '#f97316',
    desc: '向前喷射滚烫岩浆火流，直接点燃敌军浑身着火持续烧血！'
  }
};

export const DINO_UNIT_ORDER = ['solar', 'rex', 'tricera', 'stego', 'ptero', 'ankylo'];

export const DINO_ENEMIES = {
  grunt: {
    id: 'grunt',
    name: '铁皮发条兵',
    hp: 105,
    speed: 19,
    dmg: 32,
    attackCd: 1.05,
    score: 80,
    ultCharge: 14,
    batteryDrop: 25,
    spriteKey: 'bot-grunt',
    size: 74
  },
  shield: {
    id: 'shield',
    name: '重盾铁卫',
    hp: 270,
    speed: 16,
    dmg: 44,
    attackCd: 1.1,
    score: 180,
    ultCharge: 18,
    batteryDrop: 50,
    spriteKey: 'bot-shield',
    size: 82
  },
  hound: {
    id: 'hound',
    name: '疾风机械狼',
    hp: 145,
    speed: 34,
    dmg: 46,
    attackCd: 0.85,
    score: 140,
    ultCharge: 16,
    batteryDrop: 25,
    spriteKey: 'bot-hound',
    size: 80
  },
  drone: {
    id: 'drone',
    name: '悬浮轰炸机',
    hp: 210,
    speed: 25,
    dmg: 42,
    attackCd: 0.95,
    score: 210,
    ultCharge: 18,
    batteryDrop: 50,
    spriteKey: 'bot-drone',
    size: 78
  },
  boss: {
    id: 'boss',
    name: '灭世暴君机甲龙',
    hp: 2100,
    speed: 10,
    dmg: 115,
    attackCd: 1.25,
    score: 1500,
    ultCharge: 50,
    batteryDrop: 150,
    spriteKey: 'bot-boss',
    size: 136
  }
};

const LEVEL_NAMES = [
  '初遇发条军团', '冰霜剑龙冰封', '翼龙炸弹空袭', '熔岩甲龙喷浆', '机械狼群突袭',
  '双线电池防卫', '重盾铁卫来袭', '空中无人机阵', '火炮协同守备', '山谷守护总动员',
  '火山口热浪战', '重盾与狼共舞', '悬空无人机编队', '炎狱防线总攻', '烈焰暴君初现',
  '玄武岩双路围城', '极速机狼大冲锋', '火山核心守卫战', '三军联合作战', '深渊暴君再临',
  '极地冰原第一战', '寒冰防线稳固术', '暴雪无人奇袭', '晶龙经济风暴', '极光双狼压境',
  '星际前哨遭遇战', '太空钢盾防波堤', '超能全员大集结', '终极机械海啸', '星海暴君决战日'
];

function buildWavesForLevel(levelId) {
  if (levelId === 1) {
    const counts = [2, 3, 4];
    const midLanes = [1, 2, 3];
    return counts.map((cnt, w) => ({
      id: w + 1,
      isBigWave: w === 2,
      spawns: Array.from({ length: cnt }, (_, i) => ({
        type: 'grunt',
        lane: midLanes[(w + i) % midLanes.length],
        delay: i * 2.8
      }))
    }));
  }

  const waves = [];
  const numWaves = Math.min(8, 3 + Math.floor((levelId - 1) / 4));
  const pool = ['grunt'];
  if (levelId >= 2) pool.push('shield');
  if (levelId >= 5) pool.push('hound');
  if (levelId >= 7) pool.push('drone');

  for (let w = 0; w < numWaves; w++) {
    const count = Math.min(12, 2 + Math.floor(levelId / 4) + Math.floor(w * 1.3));
    const list = [];
    for (let i = 0; i < count; i++) {
      const pick = pool[(w * 3 + i + levelId) % pool.length];
      list.push({
        type: i === 0 && w === numWaves - 1 && levelId >= 15 && levelId % 5 === 0 ? 'boss' : pick,
        lane: (w + i * 2 + levelId) % DINO_LANES,
        delay: i * Math.max(1.05, 2.75 - levelId * 0.048)
      });
    }
    waves.push({
      id: w + 1,
      isBigWave: w === numWaves - 1,
      spawns: list
    });
  }
  return waves;
}

export const DINO_LEVELS = Array.from({ length: 30 }, (_, idx) => {
  const id = idx + 1;
  const theme = id <= 10 ? 'valley' : id <= 20 ? 'volcano' : id <= 25 ? 'glacier' : 'cyber';
  const hpMult = Number((1 + (id - 1) * 0.065).toFixed(2));
  return {
    id,
    theme,
    name: LEVEL_NAMES[idx] || `防线第 ${id} 关`,
    startEnergy: id === 1 ? 250 : id <= 5 ? 225 : 200,
    hpMult,
    hasBoss: id >= 15 && id % 5 === 0,
    waves: buildWavesForLevel(id)
  };
});

export function generateEndlessDinoLevel(round = 1) {
  const themes = ['valley', 'volcano', 'glacier', 'cyber'];
  const waves = buildWavesForLevel(16 + round * 2);
  if (round % 2 === 0 && waves.length > 0) {
    waves[waves.length - 1].spawns.unshift({ type: 'boss', lane: 2, delay: 0.5 });
  }
  return {
    id: `endless-${round}`,
    theme: themes[(round - 1) % themes.length],
    name: `无尽守卫波 #${round}`,
    startEnergy: 250,
    hpMult: Number((1.65 + round * 0.25).toFixed(2)),
    hasBoss: round % 2 === 0,
    waves,
    isEndless: true
  };
}
