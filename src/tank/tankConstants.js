export const TANK_GRID_SIZE = 13;

export const TANK_DIRS = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 }
};

export const TANK_THEMES = {
  meadow: {
    name: '青青草地营',
    bgA: '#eefbe8',
    bgB: '#e1f7d8',
    speck: '#bce6a8',
    brickTop: '#e76f51',
    brickSide: '#c1492f',
    mortar: '#fce3d4',
    steelTop: '#cbd5e1',
    steelSide: '#64748b'
  },
  desert: {
    name: '金沙峡谷营',
    bgA: '#fff5e2',
    bgB: '#fde9c8',
    speck: '#ecc48d',
    brickTop: '#d97706',
    brickSide: '#92400e',
    mortar: '#fef3c7',
    steelTop: '#cbd5e1',
    steelSide: '#475569'
  },
  snow: {
    name: '冰雪堡垒营',
    bgA: '#eef8ff',
    bgB: '#ddf0ff',
    speck: '#b8dcfa',
    brickTop: '#ef4444',
    brickSide: '#b91c1c',
    mortar: '#ffe4e6',
    steelTop: '#e2e8f0',
    steelSide: '#64748b'
  },
  fortress: {
    name: '紫晶钢铁城',
    bgA: '#f4f0ff',
    bgB: '#e7dfff',
    speck: '#c9bcf8',
    brickTop: '#c026d3',
    brickSide: '#86198f',
    mortar: '#fae8ff',
    steelTop: '#e2e8f0',
    steelSide: '#475569'
  },
  night: {
    name: '星夜巡逻营',
    bgA: '#e8eefc',
    bgB: '#dbe4fa',
    speck: '#b8c7f0',
    brickTop: '#fb7185',
    brickSide: '#be123c',
    mortar: '#ffe4e6',
    steelTop: '#cbd5e1',
    steelSide: '#334155'
  },
  royal: {
    name: '皇家荣耀殿',
    bgA: '#fff8e5',
    bgB: '#fef0c7',
    speck: '#f6d57a',
    brickTop: '#f97316',
    brickSide: '#c2410c',
    mortar: '#ffedd5',
    steelTop: '#e2e8f0',
    steelSide: '#475569'
  }
};

export const ENEMY_SPECS = {
  basic: { hp: 1, speed: 2.35, fireCd: 1.55, bulletSpd: 6.4, color: '#8b5cf6', accent: '#ddd6fe', label: '小紫兵' },
  fast: { hp: 1, speed: 3.65, fireCd: 1.25, bulletSpd: 7.4, color: '#0ea5e9', accent: '#bae6fd', label: '闪电兵' },
  power: { hp: 2, speed: 2.65, fireCd: 1.0, bulletSpd: 8.8, color: '#f97316', accent: '#fed7aa', label: '快炮兵' },
  armor: { hp: 3, speed: 2.15, fireCd: 1.15, bulletSpd: 7.8, color: '#dc2626', accent: '#fde047', label: '重装王' }
};

export const POWERUP_META = {
  star: { icon: '⭐', name: '星星升级', color: '#f59e0b', bg: '#fef3c7' },
  shield: { icon: '🛡️', name: '彩虹护盾', color: '#3b82f6', bg: '#dbeafe' },
  shovel: { icon: '🧱', name: '钢墙铁壁', color: '#64748b', bg: '#e2e8f0' },
  clock: { icon: '⏱️', name: '定身时钟', color: '#06b6d4', bg: '#cffafe' },
  bomb: { icon: '💣', name: '糖果全清', color: '#ef4444', bg: '#fee2e2' },
  life: { icon: '❤️', name: '加一命', color: '#ec4899', bg: '#fce7f3' }
};

export const TANK_STORAGE_KEY = 'youyou_tank_save_v1';
