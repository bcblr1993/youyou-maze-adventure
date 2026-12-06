export const THUNDER_W = 480;
export const THUNDER_H = 800;
export const THUNDER_STORAGE_KEY = 'youyou_thunder_v1';

export const FIGHTERS = {
  alien: {
    id: 'alien',
    name: '神魔异形',
    subtitle: '贯穿月牙 · 全能王牌',
    unlockCost: 0,
    baseAtk: 42,
    fireRate: 11.5,
    special: 'pierce',
    color: '#38bdf8',
    accent: '#c084fc',
    glow: '#7dd3fc',
    desc: '高能半月光刃可穿透前方一整列敌机，无尽清怪与 Boss 输出最稳王牌。'
  },
  phantom: {
    id: 'phantom',
    name: '幻影零式',
    subtitle: '聚焦激光 · 极限爆伤',
    unlockCost: 1800,
    baseAtk: 50,
    fireRate: 13.0,
    special: 'laser',
    color: '#f43f5e',
    accent: '#fda4af',
    glow: '#fb7185',
    desc: '前线高密度聚能光束，单体秒伤全机最高，专治高阶厚血 Boss。'
  },
  dawn: {
    id: 'dawn',
    name: '智慧曙光',
    subtitle: '九道光弧 · 全屏清场',
    unlockCost: 3600,
    baseAtk: 46,
    fireRate: 10.5,
    special: 'spread',
    color: '#fbbf24',
    accent: '#fef08a',
    glow: '#fde047',
    desc: '超宽扇形圣光弹幕覆盖全屏，暴走时形成 9 道黄金光瀑清怪如割草。'
  },
  phoenix: {
    id: 'phoenix',
    name: '烈焰凤凰',
    subtitle: '凤凰火柱 · 爆炎导弹',
    unlockCost: 5500,
    baseAtk: 54,
    fireRate: 12.2,
    special: 'flame',
    color: '#f97316',
    accent: '#fde047',
    glow: '#fb923c',
    desc: '炽热凤炎双轨主炮搭配两侧穿空火焰导弹，视觉与火力双重炸裂。'
  }
};

export const ARMORS = {
  dragon: {
    id: 'dragon',
    name: '魔龙之鳞',
    subtitle: '生命再生 · 续航神器',
    unlockCost: 0,
    baseHp: 320,
    regenRate: 0.018, // 1.8% maxHp/sec
    grazeBonus: 1.0,
    color: '#ef4444',
    desc: '魔龙生命再生，每秒自动回复 1.8% 生命值，无尽模式持久战首选。'
  },
  golden: {
    id: 'golden',
    name: '黄金圣甲',
    subtitle: '受伤反击 · 瞬间暴走',
    unlockCost: 2200,
    baseHp: 300,
    regenRate: 0.004,
    grazeBonus: 1.0,
    counterOverdrive: true,
    color: '#facc15',
    desc: '中弹受伤时自动激发【暴走】反击并震碎周围弹幕（8秒冷却）。'
  },
  energy: {
    id: 'energy',
    name: '聚能之光',
    subtitle: '极限擦弹 · 充能冲榜',
    unlockCost: 3200,
    baseHp: 280,
    regenRate: 0.006,
    grazeBonus: 2.2, // +120% graze score & +80% OD charge
    odChargeMult: 1.8,
    color: '#22d3ee',
    desc: '擦过敌弹得分提升 120%，且擦弹蓄能速度暴涨 80%，高频触发暴走！'
  }
};

export const SUB_WEAPONS = {
  piercer: {
    id: 'piercer',
    name: '超导穿甲弹',
    subtitle: '重型轨炮 · 贯通击穿',
    unlockCost: 0,
    baseAtk: 26,
    cooldown: 0.42,
    color: '#38bdf8',
    desc: '发射穿透敌机装甲的高速超导钢芯弹，可对 Boss 造成多段贯穿判定。'
  },
  blast: {
    id: 'blast',
    name: '爆破榴弹',
    subtitle: '范围爆炸 · 连锁清屏',
    unlockCost: 1600,
    baseAtk: 32,
    cooldown: 0.52,
    color: '#fb923c',
    desc: '命中目标后引发高能等离子大爆炸，清扫成群编队敌机威力惊人。'
  },
  lightning: {
    id: 'lightning',
    name: '追踪闪电球',
    subtitle: '自动索敌 · 连锁电弧',
    unlockCost: 2800,
    baseAtk: 28,
    cooldown: 0.36,
    color: '#a855f7',
    desc: '自动追踪锁定敌机与 Boss 弱点，命中释放高压连锁电弧，走位更专注！'
  }
};

export const WINGMEN = {
  guardian: {
    id: 'guardian',
    name: '超能守卫',
    subtitle: '月牙护盾 · 抵消敌弹',
    unlockCost: 0,
    baseAtk: 18,
    cooldown: 0.34,
    cancelsBullets: true,
    color: '#2dd4bf',
    desc: '经典保命神僚机！发射的超能守卫月牙可直接抵消迎面飞来的敌方子弹！'
  },
  plasma: {
    id: 'plasma',
    name: '超导激光炮',
    subtitle: '瞬发贯通 · 暴走巨柱',
    unlockCost: 2400,
    baseAtk: 24,
    cooldown: 0.28,
    color: '#c084fc',
    desc: '双翼高频脉冲射线，暴走期间进化为全屏贯穿激光柱，瞬间融化敌阵！'
  },
  rapid: {
    id: 'rapid',
    name: '极速加特林',
    subtitle: '扇面倾泻 · 弹幕压制',
    unlockCost: 1500,
    baseAtk: 20,
    cooldown: 0.2,
    color: '#fbbf24',
    desc: '超高射速倾斜火神炮网，搭配高移速清理侧翼小兵绝不漏网。'
  }
};

export const BOSS_ROSTER = [
  {
    id: 'pegasus',
    spriteKey: 'boss-pegasus',
    name: '天马座 · 破坏战舰',
    subtitle: 'PHASE-1 · 圣光交叉弹幕',
    primary: '#38bdf8',
    secondary: '#f43f5e',
    core: '#fde047'
  },
  {
    id: 'dark_disc',
    spriteKey: 'boss-darkdisc',
    name: '暗黑魔碟 · 炼狱之眼',
    subtitle: 'PHASE-2 · 螺旋黑洞弹帘',
    primary: '#a855f7',
    secondary: '#ec4899',
    core: '#38bdf8'
  },
  {
    id: 'destroyer',
    spriteKey: 'boss-destroyer',
    name: '破坏者 · 末日母舰',
    subtitle: 'PHASE-3 · 重炮锁定激光',
    primary: '#ef4444',
    secondary: '#f97316',
    core: '#fef08a'
  },
  {
    id: 'usurper',
    spriteKey: 'boss-pegasus',
    name: '夺权者 · 量子机甲',
    subtitle: 'PHASE-4 · 相位闪烁齐射',
    primary: '#10b981',
    secondary: '#38bdf8',
    core: '#f43f5e'
  },
  {
    id: 'inferno',
    spriteKey: 'boss-destroyer',
    name: '炽焰魔神 · 终极旗舰',
    subtitle: 'PHASE-X · 全屏交织炼狱',
    primary: '#fbbf24',
    secondary: '#ef4444',
    core: '#c084fc'
  }
];

export const BOOSTER_COSTS = {
  fireStart: 300,   // 开局狂暴冲刺
  startShield: 200, // 开局高能护盾
  extraBombs: 250   // 额外 2 枚高能爆弹
};

export function createDefaultThunderSave() {
  return {
    gold: 600,
    highScore: 0,
    bestStage: 1,
    bestBosses: 0,
    totalRuns: 0,
    chestsOpened: 0,
    muted: false,
    bgmEnabled: true,
    loadout: {
      fighter: 'alien',
      armor: 'dragon',
      sub: 'piercer',
      wingman: 'guardian'
    },
    unlocked: {
      fighter: ['alien'],
      armor: ['dragon'],
      sub: ['piercer'],
      wingman: ['guardian']
    },
    levels: {
      fighter: { alien: 1, phantom: 1, dawn: 1, phoenix: 1 },
      armor: { dragon: 1, golden: 1, energy: 1 },
      sub: { piercer: 1, blast: 1, lightning: 1 },
      wingman: { guardian: 1, plasma: 1, rapid: 1 }
    }
  };
}

export function getUpgradeCost(level) {
  return Math.round(120 + level * 85 + level * level * 14);
}

export function getSlotCatalog(slot) {
  if (slot === 'fighter') return FIGHTERS;
  if (slot === 'armor') return ARMORS;
  if (slot === 'sub') return SUB_WEAPONS;
  if (slot === 'wingman') return WINGMEN;
  return {};
}

export function upgradeEquipment(saveData, slot, equipId) {
  const catalog = getSlotCatalog(slot);
  const item = catalog[equipId];
  if (!item) return { ok: false, reason: 'unknown_item' };

  const unlockedArr = saveData.unlocked[slot] || [];
  if (!unlockedArr.includes(equipId)) {
    if (saveData.gold < item.unlockCost) return { ok: false, reason: 'insufficient_gold', cost: item.unlockCost };
    saveData.gold -= item.unlockCost;
    saveData.unlocked[slot] = [...unlockedArr, equipId];
    saveData.loadout[slot] = equipId;
    return { ok: true, action: 'unlocked', cost: item.unlockCost, level: saveData.levels[slot][equipId] || 1 };
  }

  const curLevel = saveData.levels[slot]?.[equipId] || 1;
  if (curLevel >= 60) return { ok: false, reason: 'max_level' };
  const cost = getUpgradeCost(curLevel);
  if (saveData.gold < cost) return { ok: false, reason: 'insufficient_gold', cost };

  saveData.gold -= cost;
  saveData.levels[slot][equipId] = curLevel + 1;
  saveData.loadout[slot] = equipId;
  return { ok: true, action: 'upgraded', cost, level: curLevel + 1 };
}

export function computeLoadoutStats(saveData) {
  const s = saveData || createDefaultThunderSave();
  const fId = s.loadout?.fighter || 'alien';
  const aId = s.loadout?.armor || 'dragon';
  const subId = s.loadout?.sub || 'piercer';
  const wId = s.loadout?.wingman || 'guardian';

  const fLv = s.levels?.fighter?.[fId] || 1;
  const aLv = s.levels?.armor?.[aId] || 1;
  const subLv = s.levels?.sub?.[subId] || 1;
  const wLv = s.levels?.wingman?.[wId] || 1;

  const fighter = FIGHTERS[fId] || FIGHTERS.alien;
  const armor = ARMORS[aId] || ARMORS.dragon;
  const sub = SUB_WEAPONS[subId] || SUB_WEAPONS.piercer;
  const wingman = WINGMEN[wId] || WINGMEN.guardian;

  const fighterAtk = Math.round(fighter.baseAtk * (1 + (fLv - 1) * 0.13));
  const maxHp = Math.round(armor.baseHp * (1 + (aLv - 1) * 0.12));
  const subAtk = Math.round(sub.baseAtk * (1 + (subLv - 1) * 0.13));
  const wingmanAtk = Math.round(wingman.baseAtk * (1 + (wLv - 1) * 0.13));
  const combatPower = Math.round(fighterAtk * 28 + maxHp * 4.5 + subAtk * 22 + wingmanAtk * 18);

  return {
    fighter,
    armor,
    sub,
    wingman,
    fighterLevel: fLv,
    armorLevel: aLv,
    subLevel: subLv,
    wingmanLevel: wLv,
    fighterAtk,
    maxHp,
    subAtk,
    wingmanAtk,
    combatPower
  };
}
