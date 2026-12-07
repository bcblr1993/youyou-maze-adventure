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
import { WaterSortRenderer, computeTiltedSloshY } from '../src/watersort/waterSortRenderer.js';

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

test('WaterSortEngine harmonic springs overshoot underdamped and settle identically at 60Hz and 120Hz', () => {
  const level = {
    id: 101,
    tier: 1,
    theme: 'meadow',
    name: 'Spring Sync Test',
    bottles: [
      ['pink', 'pink', 'gold', 'gold'],
      ['sky', 'sky', 'mint', 'mint'],
      [],
      []
    ]
  };

  const eng60 = new WaterSortEngine();
  const eng120 = new WaterSortEngine();
  eng60.loadLevel(level);
  eng120.loadLevel(level);

  assert.equal(eng60.tapBottle(0), true);
  assert.equal(eng120.tapBottle(0), true);

  let minLift60 = 0;
  let maxScaleX60 = 0;

  // Step 0.15s (9 frames @ 60Hz vs 18 frames @ 120Hz) and compare mid-flight
  for (let i = 0; i < 9; i++) {
    eng60.update(1 / 60);
    minLift60 = Math.min(minLift60, eng60.state.bottleAnim[0].lift);
    maxScaleX60 = Math.max(maxScaleX60, eng60.state.bottleAnim[0].scaleX);
  }
  for (let i = 0; i < 18; i++) {
    eng120.update(1 / 120);
  }

  const a60Mid = eng60.state.bottleAnim[0];
  const a120Mid = eng120.state.bottleAnim[0];
  assert.ok(minLift60 < -20, `Expected underdamped lift overshoot below -20, got ${minLift60}`);
  assert.ok(Math.abs(a60Mid.lift - a120Mid.lift) < 1e-4);
  assert.ok(Math.abs(a60Mid.liftVel - a120Mid.liftVel) < 1e-3);
  assert.ok(Math.abs(a60Mid.scaleX - a120Mid.scaleX) < 1e-5);
  assert.ok(Math.abs(a60Mid.scaleY - a120Mid.scaleY) < 1e-5);

  // Step remaining 1.05s to reach full settle (total 1.2s)
  for (let i = 0; i < 63; i++) {
    eng60.update(1 / 60);
    maxScaleX60 = Math.max(maxScaleX60, eng60.state.bottleAnim[0].scaleX);
  }
  for (let i = 0; i < 126; i++) {
    eng120.update(1 / 120);
  }

  assert.ok(maxScaleX60 > 1.0, `Expected underdamped scaleX recoil overshoot > 1.0, got ${maxScaleX60}`);
  assert.equal(a60Mid.lift, -20);
  assert.equal(a120Mid.lift, -20);
  assert.equal(a60Mid.liftVel, 0);
  assert.equal(a120Mid.liftVel, 0);
  assert.equal(a60Mid.scaleX, 1);
  assert.equal(a120Mid.scaleX, 1);
  assert.equal(a60Mid.scaleY, 1);
  assert.equal(a120Mid.scaleY, 1);
  assert.equal(a60Mid.scaleXVel, 0);
  assert.equal(a60Mid.scaleYVel, 0);

  // Deselect and verify return settle matches at 60Hz and 120Hz
  assert.equal(eng60.tapBottle(0), true);
  assert.equal(eng120.tapBottle(0), true);
  for (let i = 0; i < 12; i++) eng60.update(1 / 60);
  for (let i = 0; i < 24; i++) eng120.update(1 / 120);
  assert.ok(Math.abs(eng60.state.bottleAnim[0].lift - eng120.state.bottleAnim[0].lift) < 1e-4);

  for (let i = 0; i < 60; i++) eng60.update(1 / 60);
  for (let i = 0; i < 120; i++) eng120.update(1 / 120);
  assert.equal(eng60.state.bottleAnim[0].lift, 0);
  assert.equal(eng120.state.bottleAnim[0].lift, 0);
});

test('Tilted pouring bottles maintain active slosh waves and renderer caches gradients without raw ctx.roundRect', () => {
  const eng = new WaterSortEngine();
  eng.loadLevel({
    id: 102,
    tier: 1,
    theme: 'ocean',
    name: 'Tilted Slosh Test',
    bottles: [
      ['pink', 'pink', 'gold', 'gold'],
      ['sky', 'sky', 'mint', 'mint'],
      [],
      []
    ]
  });

  assert.equal(eng.tapBottle(0), true);
  assert.equal(eng.tapBottle(2), true);
  assert.equal(eng.state.activePours.length, 1);

  for (let i = 0; i < 15; i++) eng.update(1 / 60);
  const pour = eng.state.activePours[0];
  assert.ok(pour && pour.progress > 0.2 && pour.progress < 0.78);
  assert.ok(
    eng.state.bottleAnim[0].waveAmp >= 0.6,
    `Pouring source bottle should retain slosh waveAmp, got ${eng.state.bottleAnim[0].waveAmp}`
  );

  // Verify slosh surface helper oscillates across horizontal coordinates and wavePhase
  const yA = computeTiltedSloshY(-12, eng.state.bottleAnim[0].waveAmp, 0.4);
  const yB = computeTiltedSloshY(12, eng.state.bottleAnim[0].waveAmp, 0.4);
  const yC = computeTiltedSloshY(-12, eng.state.bottleAnim[0].waveAmp, 1.9);
  assert.ok(Math.abs(yA - yB) > 0.1 || Math.abs(yA - yC) > 0.1, 'Tilted slosh wave should animate');
  assert.equal(computeTiltedSloshY(10, 0, 0.4), 0);

  // Verify WaterSortRenderer renders tilted slosh waves, uses offscreen caches, and never calls ctx.roundRect
  const noop = () => {};
  const createMockCtx = (stats) => ({
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    globalAlpha: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    lineDashOffset: 0,
    save: noop,
    restore: noop,
    scale: noop,
    translate: noop,
    rotate: noop,
    setTransform: noop,
    clearRect: noop,
    fillRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    arcTo: noop,
    ellipse: noop,
    rect: noop,
    bezierCurveTo: noop,
    quadraticCurveTo: noop,
    clip: noop,
    fill: noop,
    stroke: noop,
    fillText: noop,
    setLineDash: noop,
    drawImage: () => { stats.drawImages++; },
    createLinearGradient: () => {
      stats.linearGrads++;
      return { addColorStop: noop };
    },
    createRadialGradient: () => {
      stats.radialGrads++;
      return { addColorStop: noop };
    },
    roundRect: () => {
      throw new Error('Raw ctx.roundRect must not be called');
    }
  });

  const makeMockCanvas = () => {
    const stats = { linearGrads: 0, radialGrads: 0, drawImages: 0 };
    const ctx = createMockCtx(stats);
    return {
      width: 480,
      height: 640,
      style: {},
      stats,
      parentElement: { getBoundingClientRect: () => ({ width: 480, height: 640 }) },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 480, height: 640 }),
      getContext: () => ctx
    };
  };

  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  globalThis.document = { createElement: () => makeMockCanvas() };
  globalThis.window = { devicePixelRatio: 2 };
  try {
    const mainCanvas = makeMockCanvas();
    const renderer = new WaterSortRenderer(mainCanvas);
    renderer.resize(eng.state.bottles.length);

    let capturedBottleOpts = null;
    const origDrawBottle = renderer._drawBottle.bind(renderer);
    renderer._drawBottle = (ctx, bottle, x, y, w, h, opts) => {
      if (Math.abs(opts.tiltAngle || 0) > 0.1) capturedBottleOpts = opts;
      return origDrawBottle(ctx, bottle, x, y, w, h, opts);
    };

    // Frame 1 populates cached liquid gradients; Frame 2 must allocate zero gradients on main canvas
    renderer.render(eng.state, 16);
    assert.ok(capturedBottleOpts && capturedBottleOpts.waveAmp >= 0.5, 'Active pour should pass non-zero waveAmp');

    mainCanvas.stats.linearGrads = 0;
    mainCanvas.stats.radialGrads = 0;
    mainCanvas.stats.drawImages = 0;
    renderer.render(eng.state, 32);
    assert.equal(mainCanvas.stats.linearGrads, 0, 'Steady-state frame should allocate 0 linear gradients on main ctx');
    assert.equal(mainCanvas.stats.radialGrads, 0, 'Steady-state frame should allocate 0 radial gradients on main ctx');
    assert.ok(mainCanvas.stats.drawImages > 0, 'Steady-state frame should blit cached backdrop and bottle sprites');
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});
