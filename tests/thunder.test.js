import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultThunderSave,
  computeLoadoutStats,
  upgradeEquipment,
  getUpgradeCost
} from '../src/thunder/thunderConfig.js';
import { ThunderEngine } from '../src/thunder/thunderEngine.js';

test('Thunder loadout upgrades, unlocks, and combat power scale properly', () => {
  const save = createDefaultThunderSave();
  const baseStats = computeLoadoutStats(save);
  assert.equal(baseStats.fighter.id, 'alien');
  assert.equal(baseStats.armor.id, 'dragon');
  assert.equal(baseStats.sub.id, 'piercer');
  assert.equal(baseStats.wingman.id, 'guardian');

  // Upgrade fighter Lv.1 -> Lv.2
  save.gold = 5000;
  const cost1 = getUpgradeCost(1);
  const upRes = upgradeEquipment(save, 'fighter', 'alien');
  assert.equal(upRes.ok, true);
  assert.equal(upRes.level, 2);
  assert.equal(save.gold, 5000 - cost1);

  // Unlock Phantom fighter
  const unlockRes = upgradeEquipment(save, 'fighter', 'phantom');
  assert.equal(unlockRes.ok, true);
  assert.equal(unlockRes.action, 'unlocked');
  assert.equal(save.loadout.fighter, 'phantom');

  const upgradedStats = computeLoadoutStats(save);
  assert.ok(upgradedStats.combatPower > baseStats.combatPower);
});

test('ThunderEngine P-crystal upgrades Lv1->4->Overdrive, Guardian cancels bullets, and Bomb clears bullets into gems', () => {
  const engine = new ThunderEngine();
  const save = createDefaultThunderSave();
  engine.startRun(save, { boosters: { fireStart: false, startShield: false } });
  const p = engine.state.player;
  assert.equal(p.weaponLevel, 1);

  // Collect 3 P crystals -> reaches Lv.4, 4th triggers Overdrive!
  for (let i = 0; i < 3; i++) {
    engine._collectPickup('power', p.x, p.y);
  }
  assert.equal(p.weaponLevel, 4);
  assert.equal(p.overdriveTimer, 0);

  engine._collectPickup('power', p.x, p.y);
  assert.ok(p.overdriveTimer > 6.5, 'Collecting P at Lv.4 must trigger Overdrive');

  // Guardian wingman projectile cancels enemy bullet
  engine.state.enemyBullets.push({ x: p.x - 44, y: p.y - 40, vx: 0, vy: 120, r: 6, color: '#fff', grazed: false });
  engine.state.playerBullets.push({
    kind: 'guard', x: p.x - 44, y: p.y - 36, vx: 0, vy: -560,
    dmg: 20, r: 14, pierce: 2, cancelsBullets: true, hitSet: new Set(), color: '#2dd4bf'
  });
  engine._updatePlayerBullets(0.016);
  assert.equal(engine.state.enemyBullets.length, 0, 'Guardian wingman must cancel colliding enemy bullet');

  // Bomb converts enemy bullets into gold gems
  engine.state.enemyBullets.push(
    { x: 100, y: 200, vx: 0, vy: 100, r: 6, color: '#fff', grazed: false },
    { x: 300, y: 250, vx: 0, vy: 100, r: 6, color: '#fff', grazed: false }
  );
  const startPickups = engine.state.pickups.length;
  const bombsBefore = p.bombs;
  assert.equal(engine.triggerBomb(), true);
  assert.equal(p.bombs, bombsBefore - 1);
  assert.equal(engine.state.enemyBullets.length, 0);
  assert.ok(engine.state.pickups.length >= startPickups + 2, 'Bomb should turn enemy bullets into gem pickups');
});

test('ThunderEngine Graze, Energy/Golden/Dragon Armor passives, and endless Stage Boss escalation work cleanly', () => {
  const save = createDefaultThunderSave();
  save.loadout.armor = 'energy';
  const engine = new ThunderEngine();
  engine.startRun(save);
  const p = engine.state.player;

  // Graze bullet near hitbox without colliding
  engine.state.enemyBullets.push({ x: p.x + 18, y: p.y, vx: 0, vy: 100, r: 6, color: '#fff', grazed: false });
  engine._updateEnemyBullets(0.016);
  assert.equal(engine.state.grazeCount, 1);
  assert.ok(p.overdriveGauge > 5, 'Energy armor must boost overdrive charge on graze');

  // Dragon armor regen + Golden armor counter-overdrive test
  save.loadout.armor = 'golden';
  engine.startRun(save);
  engine.state.player.invulnTimer = 0;
  engine._hitPlayer(50);
  assert.ok(engine.state.player.overdriveTimer > 5, 'Golden armor must trigger counter-Overdrive on hull hit');

  // Endless loop: clear waves -> warning -> Boss spawn -> Boss defeat -> Stage 2
  engine.state.phase = 'waves';
  engine.state.waveInStage = 4;
  engine.state.enemies = [];
  engine.state.waveTimer = 0.01;
  engine.update(0.05);
  assert.equal(engine.state.phase, 'warning');

  for (let t = 0; t < 50; t++) engine.update(0.05);
  assert.equal(engine.state.phase, 'boss');
  assert.ok(engine.state.boss, 'Boss must spawn after warning banner');

  engine._damageBoss(999999);
  assert.equal(engine.state.boss, null);
  assert.equal(engine.state.stage, 2, 'Defeating Stage 1 Boss must advance seamlessly to Endless Stage 2');
  assert.equal(engine.state.bossesDefeated, 1);
});
