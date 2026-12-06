import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WATERSORT_LEVELS,
  WATERSORT_THEMES,
  generateEndlessWaterLevel
} from '../src/watersort/waterSortLevels.js';
import {
  BOTTLE_CAPACITY,
  POTION_COLORS,
  validateWaterSortPuzzle,
  solveWaterSort,
  isBottleComplete
} from '../src/watersort/waterSortSolver.js';
import { WaterSortEngine } from '../src/watersort/waterSortEngine.js';

test('all 40 rebuilt Water Sort levels are valid, monotonically progressive 2->10 colors, and 100% solvable', () => {
  assert.equal(WATERSORT_LEVELS.length, 40);
  const colorsSeen = new Set();
  const maxParByTier = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const minParByTier = { 1: Infinity, 2: Infinity, 3: Infinity, 4: Infinity };

  for (let i = 0; i < WATERSORT_LEVELS.length; i++) {
    const lvl = WATERSORT_LEVELS[i];
    assert.ok(WATERSORT_THEMES[lvl.theme], `Invalid theme ${lvl.theme} on level ${lvl.id}`);
    const v = validateWaterSortPuzzle(lvl.bottles);
    assert.equal(v.ok, true, `Level ${lvl.id} (${lvl.name}) invalid: ${v.errors.join('; ')}`);

    const res = solveWaterSort(lvl.bottles);
    assert.equal(res.solvable, true, `Level ${lvl.id} (${lvl.name}) unsolvable`);
    assert.ok(res.moves.length >= 2, `Level ${lvl.id} too trivial`);
    colorsSeen.add(lvl.numColors);

    maxParByTier[lvl.tier] = Math.max(maxParByTier[lvl.tier], lvl.par);
    minParByTier[lvl.tier] = Math.min(minParByTier[lvl.tier], lvl.par);

    if (i > 0) {
      assert.ok(
        lvl.numColors >= WATERSORT_LEVELS[i - 1].numColors,
        `Level ${lvl.id} color count decreased from ${WATERSORT_LEVELS[i - 1].numColors} to ${lvl.numColors}`
      );
    }
  }

  assert.equal(WATERSORT_LEVELS[0].numColors, 2);
  assert.equal(WATERSORT_LEVELS[39].numColors, 10);
  assert.ok(colorsSeen.size >= 9);
  assert.ok(maxParByTier[1] <= minParByTier[2], 'Tier 2 should be harder than Tier 1');
  assert.ok(maxParByTier[2] <= minParByTier[3], 'Tier 3 should be harder than Tier 2');
  assert.ok(maxParByTier[3] <= minParByTier[4], 'Tier 4 should be harder than Tier 3');
  assert.ok(Object.values(POTION_COLORS).every((c) => typeof c.motif === 'string'));
});

test('WaterSortEngine supports concurrent non-blocking pours, drag-to-pour, spring physics, and full playthroughs', () => {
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
      // Step smoothly through animation ticks until committed
      for (let t = 0; t < 12; t++) engine.update(0.08);
    }

    assert.equal(engine.state.won, true, `Level ${lvl.id} should be won`);
    const completedCount = engine.state.bottles.filter((b) => isBottleComplete(b)).length;
    assert.equal(completedCount, lvl.numColors);
  }

  // Test concurrent multi-bottle pouring without blocking, spring lift, drag-to-pour, undo & 1x extra bottle
  const eng = new WaterSortEngine();
  eng.loadLevel({
    id: 99,
    tier: 1,
    theme: 'meadow',
    name: 'Concurrent Pour Test',
    bottles: [
      ['pink', 'pink', 'gold', 'gold'],
      ['sky', 'sky', 'mint', 'mint'],
      [],
      []
    ]
  });

  // Start pour #1: bottle 0 -> bottle 2
  assert.equal(eng.tapBottle(0), true);
  eng.update(0.05);
  assert.ok(eng.state.bottleAnim[0].lift < 0, 'Selected bottle should smoothly lift upward');
  assert.equal(eng.tapBottle(2), true);
  assert.equal(eng.state.activePours.length, 1);

  // Immediately while pour #1 is mid-flight, start concurrent pour #2: bottle 1 -> bottle 3!
  eng.update(0.1);
  assert.equal(eng.tapBottle(1), true);
  assert.equal(eng.tapBottle(3), true);
  assert.equal(eng.state.activePours.length, 2, 'Two independent pours should animate concurrently!');

  // Finish both smoothly
  for (let t = 0; t < 14; t++) eng.update(0.08);
  assert.equal(eng.state.activePours.length, 0);
  assert.deepEqual(eng.state.bottles[2], ['gold', 'gold']);
  assert.deepEqual(eng.state.bottles[3], ['mint', 'mint']);
  assert.equal(eng.state.moves, 2);

  // Test undo
  assert.equal(eng.undo(), true);
  assert.equal(eng.state.bottles[3].length, 0);
  assert.equal(eng.state.moves, 1);

  // Test single-gesture drag-to-pour (1 -> 3)
  assert.equal(eng.tryDragPour(1, 3), true);
  assert.equal(eng.state.activePours.length, 1);
  eng.finishPourImmediately();
  assert.deepEqual(eng.state.bottles[3], ['mint', 'mint']);

  // Extra bottle limit (once per level)
  assert.equal(eng.state.bottles.length, 4);
  assert.equal(eng.addExtraBottle(), true);
  assert.equal(eng.state.bottles.length, 5);
  assert.equal(eng.addExtraBottle(), false);
  assert.equal(eng.state.bottles[0].length, 2);
  assert.equal(BOTTLE_CAPACITY, 4);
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
