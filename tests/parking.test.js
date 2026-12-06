import test from 'node:test';
import assert from 'node:assert/strict';
import { PARKING_LEVELS, PARKING_THEMES, generateEndlessParkingLevel } from '../src/parking/parkingLevels.js';
import { validateParkingBoard, solveParking } from '../src/parking/parkingSolver.js';
import { ParkingEngine } from '../src/parking/parkingEngine.js';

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
