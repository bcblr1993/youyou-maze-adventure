export const TANK_GRID_SIZE = 13;
export const TANK_SUB_GRID_SIZE = 26;

export const TANK_DIRS = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 }
};

export const ENEMY_SPECS = {
  basic: { hp: 1, speed: 2.25, fireCd: 1.55, bulletSpd: 6.8, score: 100, label: '普通坦克' },
  fast: { hp: 1, speed: 3.65, fireCd: 1.25, bulletSpd: 7.8, score: 200, label: '快速战车' },
  power: { hp: 1, speed: 2.55, fireCd: 0.9, bulletSpd: 10.2, score: 300, label: '快炮战车' },
  armor: { hp: 4, speed: 2.1, fireCd: 1.15, bulletSpd: 8.2, score: 400, label: '重装坦克' }
};

export const POWERUP_META = {
  star: { icon: '⭐', name: '星星升级', desc: '火力升1级（2阶快炮 / 3阶双连发 / 4阶破钢墙）', color: '#facc15', bg: '#fef3c7' },
  pistol: { icon: '🔫', name: '超级手枪', desc: '直接升至满级4阶，双连发且轰碎银色钢墙！', color: '#f97316', bg: '#ffedd5' },
  ship: { icon: '🚢', name: '渡河轮船', desc: '坦克可直接开过蓝色水面，并额外抵挡1发炮弹！', color: '#38bdf8', bg: '#e0f2fe' },
  helmet: { icon: '🪖', name: '无敌钢盔', desc: '开启10秒闪烁防护罩，免疫一切敌人炮火！', color: '#e2e8f0', bg: '#f1f5f9' },
  shovel: { icon: '🪏', name: '基地铁锹', desc: '老鹰基地围墙15秒变坚固钢板（最后3秒闪烁提醒）！', color: '#94a3b8', bg: '#e2e8f0' },
  clock: { icon: '⏱️', name: '定身时钟', desc: '冻结全屏所有敌军坦克10秒钟，任你火力全开！', color: '#22d3ee', bg: '#cffafe' },
  bomb: { icon: '💣', name: '全清手雷', desc: '轰隆隆！瞬间炸毁当前屏幕内所有敌方坦克！', color: '#ef4444', bg: '#fee2e2' },
  tank: { icon: '🛡️', name: '奖命坦克', desc: '生命 +1（1UP），继续守护老鹰大本营！', color: '#4ade80', bg: '#dcfce7' }
};

export const TANK_STORAGE_KEY = 'youyou_tank_save_v1';
