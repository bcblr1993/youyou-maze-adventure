import test from 'node:test';
import assert from 'node:assert/strict';
import { TankEngine } from '../src/tank/tankEngine.js';
import { TANK_STAGES, generateEndlessTankStage } from '../src/tank/tankLevels.js';

test('all 10 Tank Battle stages and endless stages have valid 13x13 shape and required spawns', () => {
  assert.equal(TANK_STAGES.length, 10);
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
    assert.ok(Array.isArray(st.waves) && st.waves.length >= 8);
  }
});

test('tank bullets destroy bricks B cleanly, bounce off steel S at Lv1-2, and pierce steel S at Lv3', () => {
  const engine = new TankEngine();
  const custom = {
    id: 99,
    name: 'Brick Steel Test',
    theme: 'meadow',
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

  // Fire straight up at brick B at (5,4)
  s.youyou.x = 4;
  s.youyou.y = 7;
  s.youyou.dir = 'up';
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.grid[5][4], '.');

  // Move under steel S at (5,8): Lv1 bullet does NOT break S
  s.youyou.x = 8;
  s.youyou.y = 7;
  s.youyou.dir = 'up';
  s.youyou.fireCd = 0;
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.grid[5][8], 'S');

  // Upgrade to Lv3 via star power-up -> Lv3 bullet breaks steel S!
  s.youyou.level = 3;
  s.youyou.fireCd = 0;
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.grid[5][8], '.');
});

test('all 6 tank power-ups work: star, shield, shovel (fortify & revert), clock, bomb, life', () => {
  const engine = new TankEngine();
  const custom = {
    id: 98,
    name: 'Powerups Test',
    theme: 'desert',
    waves: ['basic', 'fast'],
    grid: [...TANK_STAGES[0].grid]
  };
  const s = engine.loadStage(custom, { mode: '1p' });

  // Spawn an active enemy
  s.enemies.push({
    id: 777,
    type: 'basic',
    x: 6,
    y: 2,
    dir: 'down',
    hp: 1,
    maxHp: 1,
    speed: 2,
    fireCd: 1,
    turnTimer: 1,
    bonusDrop: false,
    alive: true
  });

  // 1. Star upgrades level
  engine.spawnPowerup('star', 4, 12);
  engine.update(0.02);
  assert.equal(s.youyou.level, 2);

  // 2. Life adds +1
  engine.spawnPowerup('life', 4, 12);
  engine.update(0.02);
  assert.equal(s.youyou.lives, 6);

  // 3. Shield sets 10s
  engine.spawnPowerup('shield', 4, 12);
  engine.update(0.02);
  assert.ok(s.youyou.shieldTimer >= 9.5);

  // 4. Shovel upgrades base ring to S and reverts to B after 15s
  engine.spawnPowerup('shovel', 4, 12);
  engine.update(0.02);
  assert.equal(s.grid[11][6], 'S');
  s.shovelTimer = 0.01;
  engine.update(0.02);
  assert.equal(s.grid[11][6], 'B');

  // 5. Clock freezes enemies for 8s
  engine.spawnPowerup('clock', 4, 12);
  engine.update(0.02);
  assert.ok(s.freezeTimer >= 7.5);

  // 6. Bomb clears active enemies
  engine.spawnPowerup('bomb', 4, 12);
  engine.update(0.02);
  assert.equal(s.enemies.length, 0);
});

test('destroying last wave enemy triggers victory, hitting base E triggers defeat, and snapshot syncs cleanly', () => {
  const engine = new TankEngine();
  const custom = {
    id: 97,
    name: 'Win Lose Sync Test',
    theme: 'royal',
    waves: [],
    grid: [...TANK_STAGES[0].grid]
  };
  const s = engine.loadStage(custom, { mode: '2p' });
  s.enemies.push({
    id: 10,
    type: 'basic',
    x: 4,
    y: 10,
    dir: 'down',
    hp: 1,
    maxHp: 1,
    speed: 0,
    fireCd: 99,
    turnTimer: 99,
    bonusDrop: false,
    alive: true
  });

  const snap = engine.serializeState();
  const mirror = new TankEngine();
  mirror.applySnapshot(snap);
  assert.equal(mirror.state.enemies.length, 1);
  assert.equal(mirror.state.mode, '2p');

  // Shoot down the sole enemy -> victory!
  engine.firePlayer('youyou');
  for (let i = 0; i < 20; i++) engine.update(0.03);
  assert.equal(s.won, true);

  // Separate round: enemy bullet hits base E -> defeat!
  const e2 = new TankEngine();
  const s2 = e2.loadStage(TANK_STAGES[0], { mode: '1p' });
  s2.bullets.push({ id: 1, owner: 'enemy-1', isPlayer: false, level: 1, x: 6.5, y: 11.9, vx: 0, vy: 8 });
  e2.update(0.05);
  assert.equal(s2.base.alive, false);
  assert.equal(s2.lost, true);
});
