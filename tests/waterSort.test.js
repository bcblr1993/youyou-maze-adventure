import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WATERSORT_LEVELS,
  WATERSORT_THEMES,
  generateEndlessWaterLevel
} from '../src/watersort/waterSortLevels.js';
import {
  BOTTLE_CAPACITY,
  validateWaterSortPuzzle,
  solveWaterSort,
  isBottleComplete
} from '../src/watersort/waterSortSolver.js';
import { WaterSortEngine } from '../src/watersort/waterSortEngine.js';

test('all 40 Water Sort levels are valid, progressive from 2 to 10 colors, and 100% solvable', () => {
  assert.equal(WATERSORT_LEVELS.length, 40);
  const colorsSeen = new Set();

  for (let i = 0; i < WATERSORT_LEVELS.length; i++) {
    const lvl = WATERSORT_LEVELS[i];
    assert.ok(WATERSORT_THEMES[lvl.theme], `Invalid theme ${lvl.theme} on level ${lvl.id}`);
    const v = validateWaterSortPuzzle(lvl.bottles);
    assert.equal(v.ok, true, `Level ${lvl.id} (${lvl.name}) invalid: ${v.errors.join('; ')}`);

    const res = solveWaterSort(lvl.bottles);
    assert.equal(res.solvable, true, `Level ${lvl.id} (${lvl.name}) unsolvable`);
    assert.ok(res.moves.length >= 2, `Level ${lvl.id} too trivial`);
    colorsSeen.add(lvl.numColors);

    if (i > 0) {
      assert.ok(
        lvl.numColors >= WATERSORT_LEVELS[i - 1].numColors,
        `Level ${lvl.id} color count decreased from ${WATERSORT_LEVELS[i - 1].numColors} to ${lvl.numColors}`
      );
    }
  }

  assert.equal(WATERSORT_LEVELS[0].numColors, 2);
  assert.equal(WATERSORT_LEVELS[39].numColors, 10);
  assert.ok(colorsSeen.size >= 8);
});

test('WaterSortEngine supports multi-layer pour, mismatch rejection, undo, extra bottle, cork completion, and full playthrough', () => {
  // Play through levels 1, 15, 25, 40
  for (const idx of [0, 14, 24, 39]) {
    const lvl = WATERSORT_LEVELS[idx];
    const engine = new WaterSortEngine();
    engine.loadLevel(lvl);
    const sol = solveWaterSort(engine.state.bottles);
    assert.equal(sol.solvable, true);

    for (const mv of sol.moves) {
      assert.equal(engine.tapBottle(mv.from), true, `Level ${lvl.id} select ${mv.from}`);
      assert.equal(engine.tapBottle(mv.to), true, `Level ${lvl.id} pour ${mv.from}->${mv.to}`);
      engine.update(1.0);
    }

    assert.equal(engine.state.won, true, `Level ${lvl.id} should be won`);
    const completedCount = engine.state.bottles.filter((b) => isBottleComplete(b)).length;
    assert.equal(completedCount, lvl.numColors);
  }

  // Test undo, extra bottle (1x limit), and mismatch handling
  const eng = new WaterSortEngine();
  eng.loadLevel({
    id: 99,
    tier: 1,
    theme: 'meadow',
    name: 'Unit Test',
    bottles: [
      ['pink', 'pink', 'gold', 'gold'],
      ['gold', 'gold', 'pink', 'pink'],
      []
    ]
  });

  // Pour bottle 0 -> 2 (moves 2 gold layers!)
  assert.equal(eng.tapBottle(0), true);
  assert.equal(eng.tapBottle(2), true);
  eng.update(1.0);
  assert.deepEqual(eng.state.bottles[2], ['gold', 'gold']);
  assert.deepEqual(eng.state.bottles[0], ['pink', 'pink']);

  // Cannot pour bottle 1 ('pink' on top) into bottle 2 ('gold' on top) -> switches selection instead
  assert.equal(eng.tapBottle(1), true);
  assert.equal(eng.tapBottle(2), true); // switched selectedIdx to 2
  assert.equal(eng.state.selectedIdx, 2);

  // Undo restores bottle 2 to empty
  assert.equal(eng.undo(), true);
  assert.equal(eng.state.bottles[2].length, 0);
  assert.equal(eng.state.bottles[0].length, BOTTLE_CAPACITY);

  // Add extra bottle succeeds once, rejected second time
  assert.equal(eng.state.bottles.length, 3);
  assert.equal(eng.addExtraBottle(), true);
  assert.equal(eng.state.bottles.length, 4);
  assert.equal(eng.addExtraBottle(), false);
  assert.equal(eng.state.bottles.length, 4);
});

test('endless Water Sort generator produces 5 valid solvable levels', () => {
  for (let r = 1; r <= 5; r++) {
    const lvl = generateEndlessWaterLevel(r);
    const v = validateWaterSortPuzzle(lvl.bottles);
    assert.equal(v.ok, true, `Endless WS ${r} invalid: ${v.errors.join('; ')}`);
    const sol = solveWaterSort(lvl.bottles);
    assert.equal(sol.solvable, true, `Endless WS ${r} unsolvable`);
  }
});
