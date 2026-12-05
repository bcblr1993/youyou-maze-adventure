import test from 'node:test';
import assert from 'node:assert/strict';
import { TankEngine } from '../src/tank/tankEngine.js';
import { TANK_STAGES, generateEndlessTankStage } from '../src/tank/tankLevels.js';

test('all 15 FC Tank 1990 stages and endless stages have valid 13x13 shape and required spawns', () => {
  assert.equal(TANK_STAGES.length, 15);
  const allStages = [...TANK_STAGES, generateEndlessTankStage(1), generateEndlessTankStage(3)];
  for (const st of allStages) {
    assert.equal(st.grid.length, 13, `Stage ${st.id} rows != 13`);
    for (const row of st.grid) {
      assert.equal(row.length, 13, `Stage ${st.id} cols != 13`);
    }
    assert.equal(st.grid[12][6], 'E', `Stage ${st.id} base missing at (12,6)`);
    assert.equal(st.grid[0][0], '.');
    assert.equal(st.grid[0][6], '.');
    assert.equal(st.grid[0][12], '.');
    assert.equal(st.grid[12][4], '.');
    assert.equal(st.grid[12][8], '.');
    assert.ok(Array.isArray(st.waves) && st.waves.length >= 14);
  }
});

test('26x26 half-brick chipping destroys half a brick wall per shot, and Lv4/pistol pierces steel S', () => {
  const engine = new TankEngine();
  const custom = {
    id: 99,
    name: 'Half-Brick & Steel Test',
    waves: ['basic'],
    grid: [
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '....B...S....',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.....BBB.....',
      '.....BEB.....'
    ]
  };
  const s = engine.loadStage(custom, { mode: '1p' });
  assert.equal(s.subGrid.length, 26);
  assert.equal(s.subGrid[10][8], 'B');
  assert.equal(s.subGrid[11][8], 'B');

  // 第 1 炮打中 (5,4) 下半部砖块 -> subGrid[11][8..9] 清空，上半部 subGrid[10][8..9] 保留！
  s.youyou.x = 4;
  s.youyou.y = 7;
  s.youyou.dir = 'up';
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.subGrid[11][8], '.');
  assert.equal(s.subGrid[11][9], '.');
  assert.equal(s.subGrid[10][8], 'B');
  assert.equal(s.grid[5][4], 'B');

  // 第 2 炮击毁上半部砖块 -> 整格 (5,4) 彻底清空为 '.'
  s.youyou.fireCd = 0;
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.subGrid[10][8], '.');
  assert.equal(s.grid[5][4], '.');

  // 移动到钢板 (5,8) 下方：Lv1-3 均打不碎钢板 S
  s.youyou.x = 8;
  s.youyou.y = 7;
  s.youyou.dir = 'up';
  s.youyou.level = 3;
  s.youyou.fireCd = 0;
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.grid[5][8], 'S');

  // 升至 4 阶后打碎钢板 S（每次打掉一半）
  s.youyou.level = 4;
  s.youyou.fireCd = 0;
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.subGrid[11][16], '.');
  assert.equal(s.subGrid[10][16], 'S');

  s.youyou.fireCd = 0;
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.grid[5][8], '.');
});

test('all 8 Tank 1990 power-ups work: star, pistol, ship (water + shield), helmet, shovel, clock, bomb, tank', () => {
  const engine = new TankEngine();
  const custom = {
    id: 98,
    name: '8 Powerups Test',
    waves: ['basic', 'fast'],
    grid: [
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.....BBB.....',
      '...W.BEB.....'
    ]
  };
  const s = engine.loadStage(custom, { mode: '1p' });

  // 在安全空位放置 1 辆敌军坦克
  s.enemies.push({
    id: 777,
    type: 'basic',
    x: 10,
    y: 4,
    dir: 'down',
    hp: 1,
    maxHp: 1,
    speed: 2,
    fireCd: 1,
    turnTimer: 1,
    bonusDrop: false,
    alive: true,
    animDist: 0
  });

  // 1. Star 升一级
  engine.spawnPowerup('star', 4, 12);
  engine.update(0.02);
  assert.equal(s.youyou.level, 2);

  // 2. Pistol 直接满级 4 阶
  engine.spawnPowerup('pistol', 4, 12);
  engine.update(0.02);
  assert.equal(s.youyou.level, 4);

  // 3. Ship 可渡河 'W' 并抵挡 1 发敌方炮弹
  assert.equal(engine.moveTank(s.youyou, 'left', 0.25), false); // 没船前不能下水
  s.youyou.x = 4;
  engine.spawnPowerup('ship', 4, 12);
  engine.update(0.02);
  assert.equal(s.youyou.hasBoat, true);
  assert.equal(engine.moveTank(s.youyou, 'left', 0.25), true); // 有船可以开进水面 W！

  // 关闭初始无敌，测试轮船挡下一发子弹（掉船不掉命且不降级）
  s.youyou.shieldTimer = 0;
  const livesBeforeHit = s.youyou.lives;
  s.bullets.push({ id: 888, owner: 'enemy-1', isPlayer: false, level: 1, x: s.youyou.x + 0.5, y: s.youyou.y + 0.5, vx: 0, vy: 5 });
  engine.update(0.01);
  assert.equal(s.youyou.hasBoat, false);
  assert.equal(s.youyou.lives, livesBeforeHit);
  assert.equal(s.youyou.level, 4);

  // 4. Tank 1UP 加一命
  engine.spawnPowerup('tank', s.youyou.x, s.youyou.y);
  engine.update(0.02);
  assert.equal(s.youyou.lives, livesBeforeHit + 1);

  // 5. Helmet 无敌钢盔 10s
  engine.spawnPowerup('helmet', s.youyou.x, s.youyou.y);
  engine.update(0.02);
  assert.ok(s.youyou.shieldTimer >= 9.5);

  // 6. Shovel 基地 26x26 紧贴围墙变钢板 S 并在 15s 后变回 B
  engine.spawnPowerup('shovel', s.youyou.x, s.youyou.y);
  engine.update(0.02);
  assert.equal(s.subGrid[23][12], 'S');
  s.shovelTimer = 0.01;
  engine.update(0.02);
  assert.equal(s.subGrid[23][12], 'B');

  // 7. Clock 定身敌军 10s
  engine.spawnPowerup('clock', s.youyou.x, s.youyou.y);
  engine.update(0.02);
  assert.ok(s.freezeTimer >= 9.5);

  // 8. Bomb 手雷清屏
  engine.spawnPowerup('bomb', s.youyou.x, s.youyou.y);
  engine.update(0.02);
  assert.equal(s.enemies.length, 0);
});

test('armor tank requires 4 hits, victory/defeat trigger, and snapshot round-trips subGrid & ship state', () => {
  const engine = new TankEngine();
  const custom = {
    id: 97,
    name: 'Armor & Sync Test',
    waves: [],
    grid: [...TANK_STAGES[0].grid]
  };
  const s = engine.loadStage(custom, { mode: '2p' });
  s.youyou.hasBoat = true;
  s.enemies.push({
    id: 10,
    type: 'armor',
    x: 4,
    y: 9,
    dir: 'down',
    hp: 4,
    maxHp: 4,
    speed: 0,
    fireCd: 99,
    turnTimer: 99,
    bonusDrop: true,
    alive: true,
    animDist: 0
  });

  const snap = engine.serializeState();
  const mirror = new TankEngine();
  mirror.applySnapshot(snap);
  assert.equal(mirror.state.enemies.length, 1);
  assert.equal(mirror.state.subGrid.length, 26);
  assert.equal(mirror.state.youyou.hasBoat, true);

  // 第 1 炮打掉 bonusDrop 掉落 1 个道具，Armor HP -> 3
  engine.firePlayer('youyou');
  for (let i = 0; i < 16; i++) engine.update(0.03);
  assert.equal(s.enemies[0].hp, 3);
  assert.equal(s.powerups.length, 1);

  // 再击中 3 炮摧毁重装坦克并获胜
  for (let hit = 0; hit < 3; hit++) {
    s.youyou.fireCd = 0;
    engine.firePlayer('youyou');
    for (let i = 0; i < 18; i++) engine.update(0.03);
  }
  assert.equal(s.won, true);
  assert.ok(s.youyou.score >= 400);

  // 敌弹直接击中底部老鹰 (12,6) -> 触发战败
  const e2 = new TankEngine();
  const s2 = e2.loadStage(TANK_STAGES[0], { mode: '1p' });
  s2.bullets.push({ id: 1, owner: 'enemy-1', isPlayer: false, level: 1, x: 6.5, y: 12.1, vx: 0, vy: 8 });
  e2.update(0.03);
  assert.equal(s2.base.alive, false);
  assert.equal(s2.lost, true);
});
