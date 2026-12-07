import test from 'node:test';
import assert from 'node:assert/strict';
import { PARKING_LEVELS, PARKING_THEMES, generateEndlessParkingLevel } from '../src/parking/parkingLevels.js';
import { validateParkingBoard, solveParking, getBlockingCarId, isHeroExitClear } from '../src/parking/parkingSolver.js';
import { ParkingEngine } from '../src/parking/parkingEngine.js';
import {
  HERO_SKINS,
  getHeroSkin,
  getNextLockedSkin,
  getTotalParkingStars,
  isSkinUnlocked
} from '../src/parking/parkingSkins.js';

test('all 40 Parking levels have valid non-overlapping boards, exact optimal par, and progressive difficulty', () => {
  assert.equal(PARKING_LEVELS.length, 40);
  const seen = new Set();
  const maxParByTier = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const minParByTier = { 1: Infinity, 2: Infinity, 3: Infinity, 4: Infinity };

  for (const level of PARKING_LEVELS) {
    assert.ok(PARKING_THEMES[level.theme], `Invalid theme ${level.theme} on level ${level.id}`);
    const v = validateParkingBoard(level.cars);
    assert.equal(v.ok, true, `Level ${level.id} invalid board: ${v.errors.join('; ')}`);

    const solved = solveParking(level.cars);
    assert.equal(solved.solvable, true, `Level ${level.id} (${level.name}) should be solvable`);
    assert.equal(solved.minMoves, level.par, `Level ${level.id} par mismatch`);

    const sig = level.cars.map((c) => `${c.dir}${c.len}@${c.r},${c.c}`).sort().join('|');
    assert.equal(seen.has(sig), false, `Duplicate layout on level ${level.id}`);
    seen.add(sig);

    maxParByTier[level.tier] = Math.max(maxParByTier[level.tier], level.par);
    minParByTier[level.tier] = Math.min(minParByTier[level.tier], level.par);
  }

  assert.ok(maxParByTier[1] <= minParByTier[2], 'Tier 2 should be at least as hard as Tier 1');
  assert.ok(maxParByTier[2] <= minParByTier[3], 'Tier 3 should be at least as hard as Tier 2');
  assert.ok(maxParByTier[3] <= minParByTier[4], 'Tier 4 should be at least as hard as Tier 3');

  const distinctPars = new Set(PARKING_LEVELS.map((l) => l.par));
  assert.ok(distinctPars.size >= 14, `Expected diverse progressive par steps, got ${distinctPars.size}`);
  assert.ok(maxParByTier[4] >= 18, `Expected master tier par >= 18, got ${maxParByTier[4]}`);
  for (let i = 1; i < PARKING_LEVELS.length; i++) {
    assert.ok(
      PARKING_LEVELS[i].par >= PARKING_LEVELS[i - 1].par,
      `Level ${PARKING_LEVELS[i].id} par ${PARKING_LEVELS[i].par} dropped below previous ${PARKING_LEVELS[i - 1].par}`
    );
  }
});

test('ParkingEngine slides cars within bounds, undoes cleanly, provides hints, and solves levels 1, 15, 25, 40', () => {
  for (const idx of [0, 14, 24, 39]) {
    const level = PARKING_LEVELS[idx];
    const engine = new ParkingEngine();
    engine.loadLevel(level);

    const solved = solveParking(engine.state.cars);
    assert.equal(solved.solvable, true);

    for (const step of solved.solution) {
      const moved = engine.moveCarTo(step.id, step.target);
      assert.equal(moved, true, `Failed step ${JSON.stringify(step)} on level ${level.id}`);
    }

    assert.equal(engine.state.won, true, `Level ${level.id} should be won after full solution`);
    assert.equal(engine.state.moves, level.par);
  }

  // Test undo & hint on Level 10
  const eng = new ParkingEngine();
  eng.loadLevel(PARKING_LEVELS[9]);
  const hint = eng.requestHint();
  assert.ok(hint && hint.id);
  const startSnap = JSON.stringify(eng.state.cars.map((c) => [c.r, c.c]));
  assert.equal(eng.moveCarTo(hint.id, hint.target), true);
  assert.equal(eng.state.moves, 1);
  assert.equal(eng.undo(), true);
  assert.equal(eng.state.moves, 0);
  assert.equal(JSON.stringify(eng.state.cars.map((c) => [c.r, c.c])), startSnap);
});

test('endless Parking generator produces 5 valid solvable levels', () => {
  for (let r = 1; r <= 5; r++) {
    const lvl = generateEndlessParkingLevel(r);
    const v = validateParkingBoard(lvl.cars);
    assert.equal(v.ok, true, `Endless parking ${r} invalid: ${v.errors.join('; ')}`);
    const solved = solveParking(lvl.cars);
    assert.equal(solved.solvable, true, `Endless parking ${r} unsolvable`);
  }
});

test('HERO_SKINS progression, solver helpers, directional nudge, helicopter airlift, and undo work cleanly', () => {
  assert.equal(HERO_SKINS.length, 6);
  assert.equal(getHeroSkin('classic').id, 'classic');
  assert.equal(getTotalParkingStars({ 1: 3, 2: 3 }), 6);
  assert.equal(isSkinUnlocked('lightning', 6, false), true);
  assert.equal(isSkinUnlocked('sheriff', 6, false), false);
  assert.equal(isSkinUnlocked('dragon', 0, true), true);
  assert.equal(getNextLockedSkin(6)?.id, 'sheriff');
  assert.equal(getNextLockedSkin(90), null);

  // Level 1: hero at (r=2, c=3), blocked at right by c2 (r=1..2, c=5)
  const lvl1 = PARKING_LEVELS[0];
  assert.equal(isHeroExitClear(lvl1.cars), false);
  const heroIdx = lvl1.cars.findIndex((c) => c.id === 'hero');
  assert.equal(getBlockingCarId(lvl1.cars, heroIdx, 1), 'c2');

  const events = [];
  const eng = new ParkingEngine((t, p) => events.push({ t, p }));
  eng.loadLevel(lvl1, { heroSkin: 'lightning' });
  assert.equal(eng.state.heroSkin, 'lightning');
  assert.equal(eng.state.airliftsLeft, 1);
  assert.equal(eng.getLiveStarRating(), 3);

  // Tapping hero forward while blocked triggers bump + blocker reaction
  assert.equal(eng.nudgeCar('hero', 1), false);
  assert.equal(eng.state.bumpedCarId, 'c2');

  // Helicopter airlift removes c2 (not hero), clears exit, and caps stars to <= 2
  assert.equal(eng.triggerAirlift('hero'), false);
  assert.equal(eng.toggleAirliftMode(), true);
  assert.equal(eng.triggerAirlift('c2'), true);
  assert.equal(eng.state.airliftMode, false);

  // Step animation to completion
  for (let i = 0; i < 25; i++) eng.update(0.05);
  assert.equal(eng.state.airliftAnim, null);
  assert.equal(eng.state.airliftsLeft, 0);
  assert.equal(eng.state.usedAirlift, true);
  assert.equal(eng.state.exitClear, true);
  assert.equal(eng.state.cars.some((c) => c.id === 'c2'), false);
  assert.equal(eng.getLiveStarRating(), 2);

  // Undo restores airlifted car, airliftsLeft, and moves
  assert.equal(eng.undo(), true);
  assert.equal(eng.state.airliftsLeft, 1);
  assert.equal(eng.state.usedAirlift, false);
  assert.equal(eng.state.exitClear, false);
  assert.equal(eng.state.cars.some((c) => c.id === 'c2'), true);
  assert.equal(eng.state.moves, 0);

  // Clear c2 manually via directional nudge up (-1) then tap hero to auto-escape
  assert.equal(eng.nudgeCar('c2', -1), true);
  assert.equal(eng.state.exitClear, true);
  assert.equal(eng.nudgeCar('hero', 1), true);
  assert.equal(eng.state.won, true);
  assert.equal(eng.getLiveStarRating(), 3);
});

test('draggingCarId prevents update(dt) from pulling vx/vy back toward old cell during active drag', async () => {
  const eng = new ParkingEngine();
  eng.loadLevel(PARKING_LEVELS[0]);
  assert.equal(eng.state.draggingCarId, null);

  // Horizontal car ('hero' at r=2, c=3) dragged left to vx=1.45
  assert.equal(eng.startDrag('hero'), true);
  assert.equal(eng.state.draggingCarId, 'hero');
  eng.setDragVisualPos('hero', 1.45, 0);

  const hero = eng.state.cars.find((c) => c.id === 'hero');
  assert.equal(hero.c, 3);
  assert.equal(hero.vx, 1.45);

  // Another car not being dragged should still lerp toward its integer cell
  const c2 = eng.state.cars.find((c) => c.id === 'c2');
  const origC2Row = c2.r;
  c2.vy = origC2Row - 0.5;

  for (let i = 0; i < 10; i++) eng.update(0.05);
  assert.equal(hero.vx, 1.45, 'Actively dragged horizontal car vx must not snap back during update(dt)');
  assert.ok(Math.abs(c2.vy - origC2Row) < 0.05, 'Non-dragged car vy should still lerp toward car.r');

  // Releasing drag clears draggingCarId and lets update(dt) lerp hero.vx back toward hero.c
  eng.endDrag();
  assert.equal(eng.state.draggingCarId, null);
  for (let i = 0; i < 5; i++) eng.update(0.05);
  assert.ok(hero.vx > 2.8, `Released car vx should lerp back toward hero.c (3), got ${hero.vx}`);

  // Vertical car ('c2') with rubber-band offset also holds steady during active drag, and loadLevel resets it
  assert.equal(eng.startDrag('c2'), true);
  eng.setDragVisualPos('c2', origC2Row, -0.14);
  for (let i = 0; i < 8; i++) eng.update(0.05);
  assert.equal(c2.vy, origC2Row - 0.14, 'Actively dragged vertical car vy must preserve drag + rubber offset');

  // Committing a move clears draggingCarId and evaluates optimalLeft off the immediate move frame
  const prevMoves = eng.state.moves;
  assert.equal(eng.moveCarTo('c2', origC2Row - 1), true);
  assert.equal(eng.state.draggingCarId, null);
  assert.equal(eng.state.moves, prevMoves + 1);
  await new Promise((resolve) => setTimeout(resolve, 15));
  assert.equal(eng.state.optimalLeft, 1);

  // Resetting level clears any active drag state
  eng.startDrag('hero');
  assert.equal(eng.state.draggingCarId, 'hero');
  eng.loadLevel(PARKING_LEVELS[0]);
  assert.equal(eng.state.draggingCarId, null);
});
