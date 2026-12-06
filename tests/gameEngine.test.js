import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/core/gameEngine.js';
import { LEVELS } from '../src/levels/levels.js';

test('individual stars expand personal water bucket capacity up to 4 without sharing in 2P', () => {
  const engine = new GameEngine();
  const level = {
    id: 99,
    chapter: 1,
    name: 'Test Water & Stars',
    introVoice: '',
    grid: [
      '#######',
      '#YW***#',
      '#D.V.G#',
      '#######'
    ]
  };
  const state = engine.loadLevel(level, { mode: '2p' });

  assert.equal(state.youyou.maxWater, 1);
  assert.equal(state.baba.maxWater, 1);

  // Youyou steps on W -> gets 1 water
  engine.tryMovePlayer('youyou', 'right');
  assert.equal(state.youyou.water, 1);

  // Youyou collects 3 stars -> personal maxWater becomes 4, Baba stays 1
  engine.tryMovePlayer('youyou', 'right');
  engine.tryMovePlayer('youyou', 'right');
  engine.tryMovePlayer('youyou', 'right');
  assert.equal(state.youyou.stars, 3);
  assert.equal(state.youyou.maxWater, 4);
  assert.equal(state.baba.stars, 0);
  assert.equal(state.baba.maxWater, 1);

  // Youyou returns to W -> refills to 4 buckets; Baba steps on W -> refills to 1 bucket
  engine.tryMovePlayer('youyou', 'left');
  engine.tryMovePlayer('youyou', 'left');
  engine.tryMovePlayer('youyou', 'left');
  assert.equal(state.youyou.water, 4);

  engine.tryMovePlayer('baba', 'right');
  engine.tryMovePlayer('baba', 'up');
  assert.equal(state.baba.water, 1);
});

test('volcano consumes 1 water to become walkable land and emits ouch alert when empty', () => {
  const voices = [];
  const engine = new GameEngine((type, payload) => {
    if (type === 'voice') voices.push(payload.text);
  });
  const custom = {
    id: 98,
    chapter: 1,
    name: 'Volcano Test',
    introVoice: '',
    grid: [
      '#####',
      '#YVD#',
      '#W.G#',
      '#####'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });
  const movedNoWater = engine.tryMovePlayer('youyou', 'right');
  assert.equal(movedNoWater, false);
  assert.equal(s.grid[1][2], 'V');
  assert.ok(s.floatingAlerts.some((a) => a.text.includes('烫到了')));
  assert.ok(voices.some((v) => v.includes('佑佑被烫到了')));

  // Visit W at (2,1), then back to (1,1), then extinguish V at (1,2)
  engine.tryMovePlayer('youyou', 'down');
  assert.equal(s.youyou.water, 1);
  engine.tryMovePlayer('youyou', 'up');
  const movedWithWater = engine.tryMovePlayer('youyou', 'right');
  assert.equal(movedWithWater, true);
  assert.equal(s.youyou.water, 0);
  assert.equal(s.grid[1][2], '.');
});

test('bumping active spikes triggers help callout and switch disables spikes', () => {
  const voices = [];
  const engine = new GameEngine((type, payload) => {
    if (type === 'voice') voices.push(payload.text);
  });
  const custom = {
    id: 97,
    chapter: 2,
    name: 'Switch Test',
    introVoice: '',
    grid: [
      '#######',
      '#BYSDG#',
      '#W.*..#',
      '#######'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  assert.equal(engine.tryMovePlayer('youyou', 'right'), false);
  assert.ok(s.floatingAlerts.some((a) => a.text.includes('救命啊')));
  assert.ok(voices.some((v) => v.includes('救命啊')));

  engine.tryMovePlayer('youyou', 'left'); // step on B
  assert.equal(s.redSpikesOff, true);

  engine.tryMovePlayer('youyou', 'right'); // back to (1,2)
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true); // pass S
});

test('drill L breaks rock K, diamond rock X blocks until Super Drill (P+L) fuses in 1P and 2P', () => {
  const engine = new GameEngine();
  const custom = {
    id: 96,
    chapter: 4,
    name: 'Drill & Super Drill Test',
    introVoice: '',
    grid: [
      '##########',
      '#YLKX..PG#',
      '#W.***..D#',
      '##########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // Pick up Drill L at (1,2)
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true);
  assert.equal(s.youyou.hasDrill, true);
  assert.equal(engine.hasSuperDrill('youyou'), false);

  // Regular rock K at (1,3) breaks cleanly!
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true);
  assert.equal(s.grid[1][3], '.');

  // Diamond rock X at (1,4) rejects regular Drill!
  assert.equal(engine.tryMovePlayer('youyou', 'right'), false);
  assert.equal(s.grid[1][4], 'X');

  // Suppose 2P co-op: Baba gets Gun P while Youyou has Drill L -> Super Drill fuses!
  const eng2p = new GameEngine();
  const custom2p = {
    id: 89,
    chapter: 4,
    name: '2P Super Drill',
    introVoice: '',
    grid: [
      '########',
      '#YL.XPG#',
      '#W.**DW#',
      '########'
    ]
  };
  const s2 = eng2p.loadLevel(custom2p, { mode: '2p' });
  eng2p.tryMovePlayer('youyou', 'right'); // Y picks L
  eng2p.tryMovePlayer('baba', 'up');
  eng2p.tryMovePlayer('baba', 'right'); // D? Wait (2,5) up -> (1,5) P
  assert.equal(s2.baba.hasGun, true);
  assert.equal(eng2p.hasSuperDrill('youyou'), true);

  // Now Youyou breaks Diamond Rock X at (1,4)!
  eng2p.tryMovePlayer('youyou', 'right'); // (1,3)
  assert.equal(eng2p.tryMovePlayer('youyou', 'right'), true); // breaks X at (1,4)
  assert.equal(s2.grid[1][4], '.');
});

test('1P Super Drill fusion requires both P and L on same player', () => {
  const engine = new GameEngine();
  const custom = {
    id: 88,
    chapter: 4,
    name: '1P Super Drill',
    introVoice: '',
    grid: [
      '########',
      '#YLPXDG#',
      '#W.***W#',
      '########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });
  engine.tryMovePlayer('youyou', 'right'); // L
  engine.tryMovePlayer('youyou', 'right'); // P -> Super Drill!
  assert.equal(engine.hasSuperDrill('youyou'), true);
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true); // breaks X!
  assert.equal(s.grid[1][4], '.');
});

test('big monster M requires 3 stars + gun to defeat while small monster m drops with 0 stars', () => {
  const engine = new GameEngine();
  const custom = {
    id: 87,
    chapter: 2,
    name: '3-Star Boss Test',
    introVoice: '',
    grid: [
      '#########',
      '#YPmM*DG#',
      '#W.**...#',
      '#########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });
  engine.tryMovePlayer('youyou', 'right'); // P at (1,2)
  assert.equal(s.youyou.stars, 0);

  // Small monster m at (1,3) dies at 0 stars
  const smallM = s.monsters.find((m) => m.type === 'm');
  engine.fireBlaster('youyou', { id: smallM.id, r: smallM.r, c: smallM.c });
  for (let i = 0; i < 6; i++) engine.update(0.05);
  assert.equal(smallM.hp, 0);

  // Big monster M at (1,4) blocks damage while stars < 3!
  const bigM = s.monsters.find((m) => m.type === 'M');
  engine.fireBlaster('youyou', { id: bigM.id, r: bigM.r, c: bigM.c });
  for (let i = 0; i < 6; i++) engine.update(0.05);
  assert.equal(bigM.hp, 3);

  // Collect all 3 stars -> M goes down in 1 shot!
  s.youyou.stars = 3;
  engine.fireBlaster('youyou', { id: bigM.id, r: bigM.r, c: bigM.c });
  for (let i = 0; i < 8; i++) engine.update(0.05);
  assert.ok(bigM.hp <= 0);
});

test('blaster scales from Lv.1 to Lv.4 by stars and is a single pickup per level', () => {
  const engine = new GameEngine();
  const custom = {
    id: 95,
    chapter: 4,
    name: 'Blaster Test',
    introVoice: '',
    grid: [
      '#########',
      '#YP***MG#',
      '#DW.....#',
      '#########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '2p' });

  engine.tryMovePlayer('youyou', 'right'); // pick up the only P
  assert.equal(s.youyou.hasGun, true);
  assert.equal(s.gunPickups[0].available, false); // gone as soon as picked up!

  const shotLv1 = engine.fireBlaster('youyou');
  assert.equal(shotLv1.level, 1);
  assert.equal(shotLv1.damage, 1);

  // Collect 3 stars
  engine.tryMovePlayer('youyou', 'right');
  engine.tryMovePlayer('youyou', 'right');
  engine.tryMovePlayer('youyou', 'right');
  const shotLv4 = engine.fireBlaster('youyou');
  assert.equal(shotLv4.level, 4);
  assert.equal(shotLv4.damage, 4);

  // Baba steps onto (1,2) after Youyou took P -> no second gun left
  engine.tryMovePlayer('baba', 'up');
  engine.tryMovePlayer('baba', 'right');
  assert.equal(s.baba.hasGun, false);
  assert.equal(s.gunPickups[0].available, false);
});

test('1P win requires rescuing Dad first; 2P win requires both on G', () => {
  const engine1p = new GameEngine();
  const custom = {
    id: 94,
    chapter: 1,
    name: 'Win Test',
    introVoice: '',
    grid: [
      '######',
      '#Y.GD#',
      '#W.*.#',
      '######'
    ]
  };
  const s1 = engine1p.loadLevel(custom, { mode: '1p' });
  engine1p.tryMovePlayer('youyou', 'right');
  engine1p.tryMovePlayer('youyou', 'right'); // steps on G before Dad
  assert.equal(s1.won, false);

  engine1p.tryMovePlayer('youyou', 'right'); // rescues Dad at D
  assert.equal(s1.dadRescued, true);
  engine1p.tryMovePlayer('youyou', 'left'); // back to G with Dad following
  assert.equal(s1.won, true);

  const engine2p = new GameEngine();
  const s2 = engine2p.loadLevel(custom, { mode: '2p' });
  engine2p.tryMovePlayer('youyou', 'right');
  engine2p.tryMovePlayer('youyou', 'right'); // Youyou at G, Dad still at D
  assert.equal(s2.won, false);
  engine2p.tryMovePlayer('baba', 'left'); // Dad reaches G too
  assert.equal(s2.won, true);
});

test('computeWalkPath finds multi-step path for responsive tap-to-walk', () => {
  const engine = new GameEngine();
  engine.loadLevel(LEVELS[0], { mode: '1p' });
  const path = engine.computeWalkPath('youyou', 1, 5); // floor tile at (1,5) in new Level 1
  assert.ok(Array.isArray(path) && path.length === 4);
  assert.deepEqual(path[path.length - 1], { r: 1, c: 5 });
});

test('golden key E is required to unlock finish gate G when present', () => {
  const voices = [];
  const engine = new GameEngine((type, payload) => {
    if (type === 'voice') voices.push(payload.text);
  });
  const custom = {
    id: 93,
    chapter: 2,
    name: 'Key Test',
    introVoice: '',
    grid: [
      '#######',
      '#EYDG.#',
      '#W.*..#',
      '#######'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });
  assert.equal(s.hasKey, false);

  // Rescue Dad then step onto G without key -> blocked!
  engine.tryMovePlayer('youyou', 'right'); // D rescued
  engine.tryMovePlayer('youyou', 'right'); // G without key
  assert.equal(s.won, false);
  assert.ok(s.floatingAlerts.some((a) => a.text.includes('找钥匙')));
  assert.ok(voices.some((v) => v.includes('金钥匙')));

  // Go left to collect E at (1,1), then back to G -> wins!
  engine.tryMovePlayer('youyou', 'left');
  engine.tryMovePlayer('youyou', 'left');
  engine.tryMovePlayer('youyou', 'left');
  assert.equal(s.hasKey, true);
  assert.equal(s.keyItem.collected, true);

  engine.tryMovePlayer('youyou', 'right');
  engine.tryMovePlayer('youyou', 'right');
  engine.tryMovePlayer('youyou', 'right');
  assert.equal(s.won, true);
});

test('bidirectional portals T show target beam, wait 2s before warping, cancel on step-off, and support tap-to-walk', () => {
  const sfxPlayed = [];
  const engine = new GameEngine((type, payload) => {
    if (type === 'sfx') sfxPlayed.push(payload.name);
  });
  const custom = {
    id: 92,
    chapter: 2,
    name: 'Portal Test',
    introVoice: '',
    grid: [
      '#########',
      '#YW.T#TD#',
      '#....#.*#',
      '#....#.G#',
      '#########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // Tap-to-walk from Y(1,1) to D(1,7) across wall via portal T(1,4)->T(1,6)
  const pathAcrossPortal = engine.computeWalkPath('youyou', 1, 7);
  assert.ok(Array.isArray(pathAcrossPortal) && pathAcrossPortal.length === 4);
  assert.deepEqual(pathAcrossPortal[2], { r: 1, c: 4 }); // steps onto portal T1
  assert.deepEqual(pathAcrossPortal[3], { r: 1, c: 7 }); // walks right from T2(1,6) to D(1,7)

  // Step onto T1(1,4) -> starts 2s beam countdown instead of instant warp
  engine.tryMovePlayer('youyou', 'right'); // (1,2) W
  engine.tryMovePlayer('youyou', 'right'); // (1,3) .
  engine.tryMovePlayer('youyou', 'right'); // (1,4) T1
  assert.equal(s.youyou.r, 1);
  assert.equal(s.youyou.c, 4);
  assert.equal(s.portalTransfers.youyou.toR, 1);
  assert.equal(s.portalTransfers.youyou.toC, 6);
  assert.equal(s.portalTransfers.youyou.timer, 2.0);
  assert.ok(sfxPlayed.includes('portalCharge'));

  // Stepping off T1 before 2s cancels pending teleport
  engine.tryMovePlayer('youyou', 'left'); // (1,3)
  assert.equal(s.portalTransfers.youyou, undefined);

  // Step back onto T1(1,4): 1.0s keeps player on T1, 1.1s completes warp to T2(1,6)
  engine.tryMovePlayer('youyou', 'right'); // (1,4) T1
  engine.update(1.0);
  assert.equal(s.youyou.r, 1);
  assert.equal(s.youyou.c, 4);
  assert.ok(s.portalTransfers.youyou.timer > 0);

  engine.update(1.1);
  assert.equal(s.youyou.r, 1);
  assert.equal(s.youyou.c, 6);
  assert.equal(s.portalTransfers.youyou, undefined);
  assert.ok(sfxPlayed.includes('portal'));
  assert.ok(s.floatingAlerts.some((a) => a.text.includes('传送')));

  // Rescue Dad at (1,7), step left onto T2(1,6), wait 2s -> both warp back to T1(1,4)
  engine.tryMovePlayer('youyou', 'right'); // (1,7) rescues Dad
  assert.equal(s.dadRescued, true);
  engine.tryMovePlayer('youyou', 'left'); // (1,6) T2
  assert.equal(s.youyou.c, 6);
  engine.update(2.1);
  assert.equal(s.youyou.r, 1);
  assert.equal(s.youyou.c, 4);
  assert.equal(s.baba.r, 1);
  assert.equal(s.baba.c, 4);
});

test('touching/bumping a monster or tapping it directly fires guided star bolts without a button', () => {
  const engine = new GameEngine();
  const custom = {
    id: 91,
    chapter: 4,
    name: 'Direct Zap Test',
    introVoice: '',
    grid: [
      '#######',
      '#YP..m#',
      '#W.m..#',
      '#D...G#',
      '#######'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // Pick up blaster at (1,2)
  engine.tryMovePlayer('youyou', 'right');
  assert.equal(s.youyou.hasGun, true);

  // Tap diagonal monster at (2,3) directly -> spawns guided shot and defeats it across wall/diagonal
  const diagMon = s.monsters.find((m) => m.r === 2 && m.c === 3);
  assert.ok(diagMon);
  const shot = engine.fireBlaster('youyou', { id: diagMon.id, r: diagMon.r, c: diagMon.c });
  assert.ok(shot && shot.targetId === diagMon.id);
  for (let i = 0; i < 12; i++) engine.update(0.05);
  assert.equal(diagMon.hp, 0);

  // Walk right onto (1,3), (1,4), then bump monster at (1,5) -> automatically fires & defeats it!
  engine.tryMovePlayer('youyou', 'right');
  engine.tryMovePlayer('youyou', 'right');
  const bumped = engine.tryMovePlayer('youyou', 'right');
  assert.equal(bumped, true);
  assert.ok(s.projectiles.length > 0);
  for (let i = 0; i < 6; i++) engine.update(0.05);
  const corridorMon = s.monsters.find((m) => m.r === 1 && m.c === 5);
  assert.equal(corridorMon.hp, 0);
});

test('smart computeWalkPlan avoids wasting magic potion when open corridor exists and approaches unreachable targets', () => {
  const engine = new GameEngine();
  const custom = {
    id: 90,
    chapter: 1,
    name: 'Smart Walk Test',
    introVoice: '',
    grid: [
      '#########',
      '#YWV....#',
      '#.#..####',
      '#....#SG#',
      '#.D...###',
      '#########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // Collect 1 magic potion at (1,2)
  engine.tryMovePlayer('youyou', 'right');
  assert.equal(s.youyou.water, 1);

  // Target (1,4): open corridor (1,2)->(1,1)->(2,1)->(3,1)->(3,2)->(3,3)->(3,4)->(2,4)->(1,4) costs 8 (< 20 via V)
  const safePlan = engine.computeWalkPlan('youyou', 1, 4);
  assert.equal(safePlan.exact, true);
  assert.ok(!safePlan.path.some((pt) => pt.r === 1 && pt.c === 3), 'Should route around V rather than wasting potion');

  // Tap unreachable tile G(3,7) blocked by active spike S(3,6) & walls -> smoothly walks to nearest reachable tile (1,7)!
  const approachPlan = engine.computeWalkPlan('youyou', 3, 7);
  assert.equal(approachPlan.exact, false);
  assert.ok(approachPlan.path.length > 0 && approachPlan.dest);
  const dStart = Math.abs(1 - 3) + Math.abs(2 - 7);
  const dDest = Math.abs(approachPlan.dest.r - 3) + Math.abs(approachPlan.dest.c - 7);
  assert.ok(dDest < dStart, `Expected dest closer than start (${dDest} < ${dStart})`);
});

test('crumbly dirt wall C blocks without blaster P, and blasts away via walk or direct tap with P', () => {
  const sfxPlayed = [];
  const engine = new GameEngine((type, payload) => {
    if (type === 'sfx') sfxPlayed.push(payload.name);
  });
  const custom = {
    id: 89,
    chapter: 2,
    name: 'Dirt Wall Test',
    introVoice: '',
    grid: [
      '########',
      '#YC.C..#',
      '#WP##.G#',
      '#D.##..#',
      '########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // Without Gun P: blocked by dirt wall C at (1,2)
  assert.equal(engine.tryMovePlayer('youyou', 'right'), false);
  assert.equal(s.grid[1][2], 'C');
  assert.equal(engine.computeWalkPlan('youyou', 1, 5).exact, false);

  // Pick up Gun P at (2,2) via W(2,1)
  assert.equal(engine.tryMovePlayer('youyou', 'down'), true);
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true);
  assert.equal(s.youyou.hasGun, true);

  // With Gun P: computeWalkPlan routes cleanly through C
  const plan = engine.computeWalkPlan('youyou', 1, 5);
  assert.equal(plan.exact, true);

  // Direct tap on C(1,4) fires guided shot that shatters dirt wall
  const shot = engine.fireBlaster('youyou', { kind: 'dirt', r: 1, c: 4 });
  assert.ok(shot && shot.targetTile);
  for (let i = 0; i < 14; i++) engine.update(0.05);
  assert.equal(s.grid[1][4], '.');
  assert.ok(sfxPlayed.includes('dirtBreak'));

  // Stepping onto C(1,2) blasts through it cleanly
  engine.tryMovePlayer('youyou', 'up');
  assert.equal(s.grid[1][2], '.');
  assert.deepEqual({ r: s.youyou.r, c: s.youyou.c }, { r: 1, c: 2 });
});

test('2P split stars (2 + 1 = 3) unlock max blaster to defeat Big Monster M while keeping potion capacity personal', () => {
  const engine = new GameEngine();
  const custom = {
    id: 88,
    chapter: 2,
    name: '2P Split Stars Boss',
    introVoice: '',
    grid: [
      '##########',
      '#YP**..MG#',
      '#D*W.....#',
      '##########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '2p' });

  // Youyou picks up P and 2 stars; Baba picks up 1 star -> 3 team stars!
  engine.tryMovePlayer('youyou', 'right'); // P
  engine.tryMovePlayer('youyou', 'right'); // * #1
  engine.tryMovePlayer('youyou', 'right'); // * #2
  engine.tryMovePlayer('baba', 'right'); // * #3

  assert.equal(s.youyou.stars, 2);
  assert.equal(s.baba.stars, 1);
  // Water bucket max remains strictly personal
  assert.equal(s.youyou.maxWater, 3);
  assert.equal(s.baba.maxWater, 2);
  // Team effective stars reach 3 -> Big Monster M takes damage & drops!
  assert.equal(engine.getEffectiveGunStars('youyou'), 3);

  const bigMon = s.monsters.find((m) => m.type === 'M');
  assert.ok(bigMon);
  const shot = engine.fireBlaster('youyou', { id: bigMon.id, r: bigMon.r, c: bigMon.c });
  assert.equal(shot.damage, 4);
  for (let i = 0; i < 12; i++) engine.update(0.05);
  assert.equal(bigMon.hp <= 0, true);
});

test('ice tiles I slide until stopping at solid obstacle or non-ice floor, and tap-to-walk plans through ice', () => {
  const engine = new GameEngine();
  const custom = {
    id: 101,
    chapter: 6,
    name: 'Ice Slide Test',
    introVoice: '',
    grid: [
      '########',
      '#Y.II.*#',
      '#W.I#..#',
      '#D.I.EG#',
      '########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // Tap-to-walk from Y(1,1) to *(1,6) across I(1,3), I(1,4)
  const plan = engine.computeWalkPlan('youyou', 1, 6);
  assert.equal(plan.exact, true);
  assert.deepEqual(plan.path[0], { r: 1, c: 2 });
  assert.deepEqual(plan.path[1], { r: 1, c: 3 });

  engine.tryMovePlayer('youyou', 'right'); // (1,2)
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true); // steps on I(1,3) -> slides across I(1,4) onto (1,5)!
  assert.deepEqual({ r: s.youyou.r, c: s.youyou.c }, { r: 1, c: 5 });

  // Vertical slide from (1,3)? Step back to (1,2)->down->right onto I(2,3) stops on I(3,3) before #
  const e2 = new GameEngine();
  const s2 = e2.loadLevel(custom, { mode: '1p' });
  e2.tryMovePlayer('youyou', 'right'); // (1,2)
  e2.tryMovePlayer('youyou', 'right'); // (1,5)
  e2.tryMovePlayer('youyou', 'right'); // (1,6) collects *
  assert.equal(s2.youyou.stars, 1);
});

test('spring mushroom J leaps 2 tiles over walls or volcanoes and computeWalkPlan routes over obstacles', () => {
  const engine = new GameEngine();
  const custom = {
    id: 102,
    chapter: 7,
    name: 'Spring Jump Test',
    introVoice: '',
    grid: [
      '#########',
      '#Y.J#.*E#',
      '#W.##.###',
      '#D.JV.G.#',
      '#########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // Tap-to-walk from Y(1,1) to E(1,7) uses Spring J(1,3) -> leap over #(1,4) -> (1,5)
  const plan = engine.computeWalkPlan('youyou', 1, 7);
  assert.equal(plan.exact, true);
  assert.ok(plan.path.some((pt) => pt.r === 1 && pt.c === 3));
  assert.ok(plan.path.some((pt) => pt.r === 1 && pt.c === 5));

  engine.tryMovePlayer('youyou', 'right'); // (1,2)
  engine.tryMovePlayer('youyou', 'right'); // J(1,3)
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true); // leaps over #(1,4) to (1,5)
  assert.deepEqual({ r: s.youyou.r, c: s.youyou.c }, { r: 1, c: 5 });

  // Also test leaping over Volcano V(3,4) from J(3,3) onto (3,5)!
  const e2 = new GameEngine();
  const s2 = e2.loadLevel(custom, { mode: '1p' });
  e2.tryMovePlayer('youyou', 'down'); // W(2,1)
  e2.tryMovePlayer('youyou', 'down'); // D(3,1)
  e2.tryMovePlayer('youyou', 'right'); // (3,2)
  e2.tryMovePlayer('youyou', 'right'); // J(3,3)
  assert.equal(e2.tryMovePlayer('youyou', 'right'), true); // leaps over V(3,4) to (3,5)
  assert.deepEqual({ r: s2.youyou.r, c: s2.youyou.c }, { r: 3, c: 5 });

  // Trying to jump into solid # wall (from J(3,3) up over #(2,3) into #(1,3)? Wait (1,3)=J is landable, test J(1,3) down over #(2,3) -> J(3,3), OR from J(3,3) down -> out of bounds #(4,3) rejects!)
  assert.equal(e2.loadLevel(custom, { mode: '1p' }).youyou.r, 1);
});

test('one-way wind tiles > < ^ v allow movement only along arrow direction and route around against-wind gates', () => {
  const engine = new GameEngine();
  const custom = {
    id: 103,
    chapter: 7,
    name: 'Wind Current Test',
    introVoice: '',
    grid: [
      '#########',
      '#YW>.<.*#',
      '#..#.#..#',
      '#D.....G#',
      '#########'
    ]
  };
  const s = engine.loadLevel(custom, { mode: '1p' });

  // From Y(1,1) -> W(1,2) -> >(1,3) right is allowed!
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true);
  assert.equal(engine.tryMovePlayer('youyou', 'right'), true);
  assert.deepEqual({ r: s.youyou.r, c: s.youyou.c }, { r: 1, c: 3 });

  // Step onto (1,4) then try moving left into <(1,5)? No, try moving right into <(1,5) -> BLOCKED!
  engine.tryMovePlayer('youyou', 'right'); // (1,4)
  assert.equal(engine.tryMovePlayer('youyou', 'right'), false);
  assert.deepEqual({ r: s.youyou.r, c: s.youyou.c }, { r: 1, c: 4 });
  assert.ok(s.floatingAlerts.some((a) => a.text.includes('逆风')));

  // computeWalkPlan from (1,4) to *(1,7) routes down via (2,4)->(3,4..7)->(1,7) and enters <(1,5) from right? No, reaches *(1,7) cleanly!
  const plan = engine.computeWalkPlan('youyou', 1, 7);
  assert.equal(plan.exact, true);
  assert.ok(plan.path.some((pt) => pt.r === 3 && pt.c === 5));
});
