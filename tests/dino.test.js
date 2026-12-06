import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DINO_GRID,
  DINO_LEVELS,
  DINO_THEMES,
  DINO_UNITS,
  generateEndlessDinoLevel
} from '../src/dino/dinoConfig.js';
import { DinoEngine } from '../src/dino/dinoEngine.js';

test('all 30 Dino Mecha Defense levels & endless rounds have valid themes, escalating HP, and waves', () => {
  assert.equal(DINO_LEVELS.length, 30);
  for (let i = 0; i < DINO_LEVELS.length; i++) {
    const lvl = DINO_LEVELS[i];
    assert.ok(DINO_THEMES[lvl.theme], `Invalid theme ${lvl.theme} on level ${lvl.id}`);
    assert.ok(Array.isArray(lvl.waves) && lvl.waves.length >= 3);
    if (i > 0) {
      assert.ok(lvl.hpMult >= DINO_LEVELS[i - 1].hpMult);
    }
  }
  assert.equal(DINO_LEVELS[14].hasBoss, true);
  assert.equal(DINO_LEVELS[29].hasBoss, true);

  for (let r = 1; r <= 3; r++) {
    const end = generateEndlessDinoLevel(r);
    assert.ok(DINO_THEMES[end.theme]);
    assert.ok(end.waves.length >= 4);
  }
});

test('DinoEngine places units, enforces cooldowns/energy, moves tactically, refunds 50% on shovel, and collects batteries', () => {
  const engine = new DinoEngine();
  engine.loadLevel(DINO_LEVELS[0]);
  const initEnergy = engine.state.energy;
  assert.equal(initEnergy, 250);

  // Place Reactor Dino (cost 50)
  assert.equal(engine.placeUnit('solar', 2, 1), true);
  assert.equal(engine.state.energy, initEnergy - 50);
  assert.ok(engine.state.grid[2][1]);

  // Same unit cannot be immediately placed again during cooldown
  assert.equal(engine.placeUnit('solar', 2, 2), false);
  assert.equal(engine.getPlaceBlockReason('solar', 2, 2), 'cooldown');

  // Cannot place on occupied tile
  assert.equal(engine.placeUnit('rex', 2, 1), false);
  assert.equal(engine.getPlaceBlockReason('rex', 2, 1), 'occupied');

  // Tactical drag-to-reposition moves unit cleanly and enforces move cooldown
  assert.equal(engine.moveUnit(2, 1, 1, 2), true);
  assert.equal(engine.state.grid[2][1], null);
  assert.ok(engine.state.grid[1][2]);
  assert.equal(engine.moveUnit(1, 2, 0, 2), false);

  // Shovel refunds 50% (25)
  assert.equal(engine.removeUnit(1, 2), true);
  assert.equal(engine.state.grid[1][2], null);
  assert.equal(engine.state.energy, initEnergy - 25);

  // Bezier battery collection adds +50 energy cleanly (manual tap + auto-collect)
  engine.state.orbs.push({ kind: 'reactor', x: 300, y: 200, targetY: 200, vy: 0, rot: 0, value: 50, life: 10, autoCollectTimer: 1.2, collecting: false, collectT: 0 });
  assert.equal(engine.collectOrbAt(310, 205, 50), 1);
  for (let i = 0; i < 20; i++) engine.update(0.05);
  assert.equal(engine.state.energy, initEnergy + 25);

  // Untouched battery auto-collects smoothly after timer expires
  engine.state.orbs.push({ kind: 'drop', x: 350, y: 240, targetY: 240, vy: 0, rot: 0, value: 50, life: 10, autoCollectTimer: 1.0, collecting: false, collectT: 0 });
  for (let i = 0; i < 32; i++) engine.update(0.05);
  assert.equal(engine.state.energy, initEnergy + 75);

  // Defeating an enemy drops a salvage Energy Battery that auto-collects cleanly while battle continues
  engine._spawnEnemy('grunt', 0);
  engine.state.enemies[engine.state.enemies.length - 1].x = 850;
  engine._spawnEnemy('grunt', 4);
  engine._damageEnemy(engine.state.enemies.length - 1, 999);
  assert.ok(engine.state.orbs.some((o) => o.kind === 'salvage'), 'Enemy defeat drops salvaged battery');
  for (let i = 0; i < 35; i++) engine.update(0.05);
  assert.ok(engine.state.energy >= initEnergy + 100, 'Salvage battery auto-collects into energy pool');
});

test('DinoEngine signature weapons: continuous laser beam, ice freeze block, magma burn DoT, parabolic bomb, Sweeper & Meteor', () => {
  const engine = new DinoEngine();
  engine.loadLevel(DINO_LEVELS[9], { unlockedUnits: Object.keys(DINO_UNITS) });
  engine.state.energy = 2500;
  engine.state.waveIndex = engine.state.level.waves.length;
  engine.state.spawnQueue = [];

  // 1. Tricera shield pushback & forward blocking
  const blockPos = engine.cellCenter(1, 3);
  engine._spawnEnemy('shield', 1);
  const blockerTarget = engine.state.enemies[engine.state.enemies.length - 1];
  blockerTarget.x = blockPos.x + 10;
  assert.equal(engine.placeUnit('tricera', 1, 3), true);
  assert.ok(blockerTarget.x >= blockPos.x + 46, 'Deploying Tricera pushes overlapping enemy in front of shield');

  // 2. Rex continuous laser beam activates and melts enemy HP continuously
  assert.equal(engine.placeUnit('rex', 4, 1), true);
  engine._spawnEnemy('shield', 4);
  const beamTarget = engine.state.enemies[engine.state.enemies.length - 1];
  beamTarget.x = 640;
  const beamInitHp = beamTarget.hp;
  for (let i = 0; i < 12; i++) engine.update(0.05);
  assert.equal(engine.state.grid[4][1].beamActive, true, 'Rex fires continuous laser beam line');
  assert.ok(beamTarget.hp < beamInitHp, 'Laser beam continuously damages target');

  // 3. Stego freezes enemy solid inside ice block & immobilizes X position
  assert.equal(engine.placeUnit('stego', 0, 1), true);
  engine._spawnEnemy('shield', 0);
  const frozenEnemy = engine.state.enemies[engine.state.enemies.length - 1];
  frozenEnemy.x = 500;
  for (let i = 0; i < 25; i++) engine.update(0.05);
  assert.ok(frozenEnemy.freezeTimer > 0, 'Frost Stego freezes enemy solid');
  const frozenX = frozenEnemy.x;
  engine.update(0.05);
  engine.update(0.05);
  assert.equal(frozenEnemy.x, frozenX, 'Frozen enemy is completely immobilized');

  // 4. Ankylo sprays magma stream leaving burning DoT
  assert.equal(engine.placeUnit('ankylo', 2, 2), true);
  engine._spawnEnemy('shield', 2);
  const burnEnemy = engine.state.enemies[engine.state.enemies.length - 1];
  burnEnemy.x = 460;
  for (let i = 0; i < 20; i++) engine.update(0.05);
  assert.equal(engine.state.grid[2][2].magmaActive, true, 'Ankylo sprays molten magma stream');
  assert.ok(burnEnemy.burnTimer > 0, 'Magma ignites enemy with burning flames DoT');

  // 5. Ptero lobs parabolic arcing bomb -> explodes & creates crater
  assert.equal(engine.placeUnit('ptero', 0, 0), true);
  for (let i = 0; i < 20; i++) engine.update(0.05);
  assert.ok(engine.state.craters.length > 0 || engine.state.projectiles.some((p) => p.kind === 'bomb'), 'Ptero lobs parabolic bomb leaving crater');

  // Keep battle active and test Sweeper + Meteor -> Win
  engine._spawnEnemy('shield', 3);
  engine.state.enemies[engine.state.enemies.length - 1].x = DINO_GRID.x + 5;
  for (let i = 0; i < 40; i++) engine.update(0.05);
  assert.equal(engine.state.sweepers[3].used, true);

  engine.state.ultimateGauge = 100;
  assert.equal(engine.triggerMeteorUltimate(), true);
  for (let i = 0; i < 80; i++) engine.update(0.05);
  assert.equal(engine.state.enemies.length, 0);
  assert.equal(engine.state.won, true);
});
