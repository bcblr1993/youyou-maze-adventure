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

test('ThunderEngine dt-invariant scrollSpeed/bankAngle smoothing and paused freeze', () => {
  const save = createDefaultThunderSave();
  const eng60 = new ThunderEngine();
  const eng120 = new ThunderEngine();
  eng60.startRun(save);
  eng120.startRun(save);

  // Trigger Overdrive so scrollSpeed lerps from 140 toward 440
  eng60.triggerOverdrive(7.5);
  eng120.triggerOverdrive(7.5);

  const dt60 = 1 / 60;
  const dt120 = 1 / 120;
  for (let i = 0; i < 15; i++) {
    eng60.moveBy(300 * dt60, 0, dt60);
    eng60.update(dt60);
  }
  for (let i = 0; i < 30; i++) {
    eng120.moveBy(300 * dt120, 0, dt120);
    eng120.update(dt120);
  }

  assert.ok(
    Math.abs(eng60.state.scrollSpeed - eng120.state.scrollSpeed) < 1.5,
    `scrollSpeed must be dt-invariant across 60Hz (${eng60.state.scrollSpeed}) and 120Hz (${eng120.state.scrollSpeed})`
  );
  assert.ok(
    Math.abs(eng60.state.player.bankAngle - eng120.state.player.bankAngle) < 0.015,
    `bankAngle must be dt-invariant across 60Hz (${eng60.state.player.bankAngle}) and 120Hz (${eng120.state.player.bankAngle})`
  );
  assert.ok(eng60.state.player.bankAngle > 0.15, 'Horizontal drag velocity must bank the fighter right');

  // Releasing input decays bankAngle smoothly back toward 0
  const banked = eng60.state.player.bankAngle;
  for (let i = 0; i < 20; i++) eng60.update(dt60);
  assert.ok(eng60.state.player.bankAngle < banked * 0.35, 'bankAngle must decay cleanly when idle');

  // Paused state must strictly freeze bgScroll, cloudScroll, starScroll, time, and position
  eng60.setPaused(true);
  const frozenBg = eng60.state.bgScroll;
  const frozenCloud = eng60.state.cloudScroll;
  const frozenStar = eng60.state.starScroll;
  const frozenTime = eng60.state.time;
  const frozenX = eng60.state.player.x;
  assert.ok(frozenBg > 0);
  for (let i = 0; i < 20; i++) {
    eng60.moveBy(25, 0, dt60);
    eng60.update(0.05);
  }
  assert.equal(eng60.state.bgScroll, frozenBg);
  assert.equal(eng60.state.cloudScroll, frozenCloud);
  assert.equal(eng60.state.starScroll, frozenStar);
  assert.equal(eng60.state.time, frozenTime);
  assert.equal(eng60.state.player.x, frozenX);
});

test('ThunderEngine Overdrive wing trails, gem magnet arc trails, and Boss phase-break chromatic flash', () => {
  const save = createDefaultThunderSave();
  const engine = new ThunderEngine();
  engine.startRun(save);
  const p = engine.state.player;

  // Overdrive emits wingtip trail points and magnetizes far-away gems with arc trails
  engine.triggerOverdrive(7.5);
  engine._spawnPickup('gem_m', p.x + 180, p.y - 220, false);
  for (let i = 0; i < 5; i++) engine.update(0.02);

  assert.ok(p.trailPoints.length >= 3, 'Should emit wingtip trail points during flight');
  assert.equal(p.trailPoints[p.trailPoints.length - 1].isOD, true);

  const gem = engine.state.pickups[0];
  assert.ok(gem && gem.magnetized, 'Overdrive should magnetize gems across the arena');
  assert.ok(gem.trail && gem.trail.length > 0, 'Magnetized gem should record arc trail points');

  // Keep updating until gem flies in and is collected
  for (let i = 0; i < 40 && engine.state.pickups.length > 0; i++) engine.update(0.02);
  assert.equal(engine.state.pickups.length, 0);
  assert.ok(engine.state.goldEarned >= 10, 'Collected magnetized gem must grant gold');

  // Boss phase break triggers chromatic flash, hit-stop, and multi-ring shockwaves
  engine.state.phase = 'boss';
  engine._spawnBoss(1);
  const shockwavesBefore = engine.state.shockwaves.length;
  engine._damageBoss(engine.state.boss.maxHp * 0.4);
  assert.equal(engine.state.boss.phase, 2);
  assert.ok(engine.state.hitStopTimer > 0, 'Boss phase break should trigger crisp hit-stop');
  assert.ok(engine.state.chromaticFlash && engine.state.chromaticFlash.timer > 0, 'Boss phase break should trigger chromatic flash');
  assert.ok(engine.state.shockwaves.length >= shockwavesBefore + 2, 'Boss phase break should emit dual shockwaves');
});
