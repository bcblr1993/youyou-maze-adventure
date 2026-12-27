import test from 'node:test';
import assert from 'node:assert/strict';
import { RestGuard } from '../src/core/restGuard.js';
import {
  WORLD_W,
  WORLD_H,
  SKETCH_CHAPTERS,
  SKETCH_LEVELS
} from '../src/sketch/sketchConfig.js';
import { SketchEngine } from '../src/sketch/sketchEngine.js';
import { SketchRenderer } from '../src/sketch/sketchRenderer.js';
import { SketchController } from '../src/sketch/sketchController.js';

test('all 36 Sketch levels span 6 chapters cleanly with valid geometry, stars, gates, and pen unlocks', () => {
  assert.equal(SKETCH_LEVELS.length, 36);
  assert.equal(SKETCH_CHAPTERS.length, 6);

  const chapterCounts = {};
  for (let i = 0; i < SKETCH_LEVELS.length; i += 1) {
    const lvl = SKETCH_LEVELS[i];
    assert.equal(lvl.id, i + 1);
    chapterCounts[lvl.chapter] = (chapterCounts[lvl.chapter] || 0) + 1;

    assert.ok(Array.isArray(lvl.heroes) && lvl.heroes.length >= 1);
    for (const h of lvl.heroes) {
      assert.ok(h.x > 0 && h.x < WORLD_W && h.y > 0 && h.y < WORLD_H);
    }

    if (lvl.winMode === 'reunite') {
      assert.ok(lvl.heroes.length >= 2, `Reunite level ${lvl.id} needs 2 heroes`);
    } else {
      assert.ok(lvl.goal && lvl.goal.x > 0 && lvl.goal.x < WORLD_W);
    }

    assert.equal(lvl.stars.length, 3, `Level ${lvl.id} should have 3 stars`);
    for (const sw of lvl.switches || []) {
      assert.ok(
        (lvl.gates || []).some((g) => g.id === sw.targetGateId),
        `Level ${lvl.id} switch ${sw.id} references missing gate ${sw.targetGateId}`
      );
    }

    assert.ok(Array.isArray(lvl.hintStrokes) && lvl.hintStrokes.length >= 1);
    for (const hs of lvl.hintStrokes) {
      assert.ok(lvl.pens.includes(hs.pen), `Level ${lvl.id} hint uses locked pen ${hs.pen}`);
      assert.ok(hs.points.length >= 2);
    }
  }

  for (const ch of SKETCH_CHAPTERS) {
    assert.equal(chapterCounts[ch.id], 6, `Chapter ${ch.id} should have 6 levels`);
  }
});

test('all 36 Sketch levels pass real matter-js physics playthroughs via hintStrokes', () => {
  const engine = new SketchEngine();
  for (const lvl of SKETCH_LEVELS) {
    if (lvl.id >= 31) {
      engine.loadLevel(lvl);
      assert.equal(engine.startRun(), true);
      for (let tick = 0; tick < 720; tick += 1) {
        engine.step(1 / 60);
        if (engine.state.phase === 'won' || engine.state.phase === 'lost') break;
      }
      assert.notEqual(
        engine.state.phase,
        'won',
        `Level ${lvl.id} (${lvl.title}) should not auto-win without strokes`
      );
    }

    engine.loadLevel(lvl);
    for (const hs of lvl.hintStrokes) {
      const added = engine.addCompleteStroke(hs.pen, hs.points);
      assert.ok(added, `Failed to add hint stroke on level ${lvl.id}`);
    }
    assert.equal(engine.startRun(), true);
    for (let tick = 0; tick < 720; tick += 1) {
      engine.step(1 / 60);
      if (engine.state.phase === 'won' || engine.state.phase === 'lost') break;
    }
    assert.equal(
      engine.state.phase,
      'won',
      `Level ${lvl.id} (${lvl.title}) did not win: phase=${engine.state.phase}, reason=${engine.state.lostReason}`
    );
  }
});

test('3-Pen physics contract: wood falls under gravity, jelly bounces with wobble, balloon floats and lifts hero', () => {
  const engine = new SketchEngine();

  // 1. Wood falls under gravity
  engine.loadLevel({
    id: 901,
    pens: ['wood', 'jelly', 'balloon'],
    maxInk: 1500,
    parInk: 500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 100, y: 100 }],
    goal: { x: 850, y: 100, r: 30 },
    stars: [],
    platforms: [{ x: 100, y: 140, w: 120, h: 20 }]
  });
  const woodStroke = engine.addCompleteStroke('wood', [[400, 120], [500, 120]]);
  const woodStartY = woodStroke.body.position.y;
  engine.startRun();
  for (let i = 0; i < 30; i += 1) engine.step(1 / 60);
  assert.ok(woodStroke.body.position.y > woodStartY + 30, 'Wood stroke must fall under gravity');

  // 2. Jelly stays static, bounces hero upward, and triggers wobble
  let bounced = false;
  const jellyEngine = new SketchEngine((evt) => {
    if (evt === 'bounceJelly') bounced = true;
  });
  jellyEngine.loadLevel({
    id: 902,
    pens: ['wood', 'jelly', 'balloon'],
    maxInk: 1500,
    parInk: 500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 400, y: 120 }],
    goal: { x: 850, y: 100, r: 30 },
    stars: [],
    platforms: []
  });
  const jellyStroke = jellyEngine.addCompleteStroke('jelly', [[320, 260], [480, 260]]);
  assert.equal(jellyStroke.body.isStatic, true);
  jellyEngine.startRun();
  let minVyAfterBounce = 0;
  let maxWobble = 0;
  for (let i = 0; i < 90; i += 1) {
    jellyEngine.step(1 / 60);
    if (jellyStroke.wobble > maxWobble) maxWobble = jellyStroke.wobble;
    if (bounced && jellyEngine.state.heroes[0].vy < minVyAfterBounce) {
      minVyAfterBounce = jellyEngine.state.heroes[0].vy;
    }
  }
  assert.equal(bounced, true, 'Hero should bounce on jelly stroke');
  assert.ok(minVyAfterBounce <= -8, 'Jelly should launch hero strongly upward');
  assert.ok(maxWobble > 0, 'Jelly bounce should activate visual wobble');

  // 3. Balloon floats upward and lifts hero resting on top of it
  engine.loadLevel({
    id: 903,
    pens: ['wood', 'jelly', 'balloon'],
    maxInk: 1500,
    parInk: 500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 400, y: 390 }],
    goal: { x: 850, y: 100, r: 30 },
    stars: [],
    platforms: [{ x: 400, y: 455, w: 200, h: 24 }]
  });
  const balloonStroke = engine.addCompleteStroke('balloon', [[340, 418], [400, 422], [460, 418]]);
  const heroInitY = engine.state.heroes[0].y;
  const balloonInitY = balloonStroke.body.position.y;
  engine.startRun();
  for (let i = 0; i < 60; i += 1) engine.step(1 / 60);
  assert.ok(balloonStroke.body.position.y < balloonInitY - 50, 'Balloon should float upward');
  assert.ok(engine.state.heroes[0].y < heroInitY - 40, 'Balloon should lift hero resting on it');
});

test('SketchEngine determinism (60Hz vs 120Hz), undo/erase ink refund, ghost retry, live draw, portals, fans, hazards & sandbox', () => {
  // 60Hz vs 120Hz identical trajectory
  const eng60 = new SketchEngine();
  const eng120 = new SketchEngine();
  eng60.loadLevel(SKETCH_LEVELS[0]);
  eng120.loadLevel(SKETCH_LEVELS[0]);
  eng60.addCompleteStroke('wood', SKETCH_LEVELS[0].hintStrokes[0].points);
  eng120.addCompleteStroke('wood', SKETCH_LEVELS[0].hintStrokes[0].points);
  eng60.startRun();
  eng120.startRun();
  for (let i = 0; i < 120; i += 1) eng60.step(1 / 60);
  for (let i = 0; i < 240; i += 1) eng120.step(1 / 120);
  assert.ok(Math.abs(eng60.state.heroes[0].x - eng120.state.heroes[0].x) < 1e-6);
  assert.ok(Math.abs(eng60.state.heroes[0].y - eng120.state.heroes[0].y) < 1e-6);

  // Undo, erase, ink refund & ghost retention on retry
  const eng = new SketchEngine();
  eng.loadLevel(SKETCH_LEVELS[0]);
  // Player draws a bridge overlapping on top of Platform 1 (like real iPad touch) -> hero climbs onto bridge and wins
  eng.addCompleteStroke('wood', [[235, 294], [655, 342]]);
  eng.startRun();
  for (let i = 0; i < 660; i += 1) {
    eng.step(1 / 60);
    if (eng.state.phase === 'won') break;
  }
  assert.equal(eng.state.phase, 'won', 'Hero should climb smoothly onto player bridge resting on Platform 1 and win');

  eng.loadLevel(SKETCH_LEVELS[0]);
  assert.equal(eng.beginStroke('wood', 300, 200), true);
  assert.equal(eng.extendStroke(420, 200), true);
  const s1 = eng.finishStroke();
  assert.ok(s1);
  assert.ok(eng.state.inkUsed > 0);
  assert.equal(eng.undoLastStroke(), true);
  assert.equal(eng.state.strokes.length, 0);
  assert.equal(eng.state.inkUsed, 0);

  eng.addCompleteStroke('wood', [[350, 220], [450, 220]]);
  assert.equal(eng.eraseStrokeAt(400, 220), true);
  assert.equal(eng.state.strokes.length, 0);
  assert.equal(eng.state.inkUsed, 0);

  eng.addCompleteStroke('wood', [[350, 220], [450, 220]]);
  eng.startRun();
  // Live rescue stroke allowed during 'run'
  const live = eng.addCompleteStroke('wood', [[500, 240], [580, 240]]);
  assert.ok(live, 'Live rescue stroke should succeed during run');
  eng.retryLevel();
  assert.equal(eng.state.phase, 'plan');
  assert.equal(eng.state.ghostStrokes.length, 1, 'Retry should preserve ghost strokes from last run');

  // Portal teleport & cooldown + Fan force + Hazard loss
  eng.loadLevel({
    id: 904,
    pens: ['wood', 'jelly', 'balloon'],
    maxInk: 1500,
    parInk: 500,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 200, y: 200 }],
    goal: { x: 850, y: 450, r: 30 },
    stars: [],
    platforms: [],
    portals: [
      { id: 'pa', x: 200, y: 230, r: 26, targetX: 600, targetY: 200, color: '#2563EB' },
      { id: 'pb', x: 600, y: 200, r: 26, targetX: 200, targetY: 230, color: '#EA580C' }
    ],
    fans: [{ x: 650, y: 240, w: 180, h: 180, dirX: 1, dirY: 0, power: 0.004 }]
  });
  eng.startRun();
  for (let i = 0; i < 45; i += 1) eng.step(1 / 60);
  assert.ok(eng.state.heroes[0].x > 590, 'Portal should teleport hero to target and fan should push right');

  // Hazard triggers lost
  eng.loadLevel({
    id: 905,
    pens: ['wood'],
    maxInk: 1200,
    parInk: 400,
    winMode: 'goal',
    heroes: [{ id: 'youyou', x: 300, y: 200 }],
    goal: { x: 800, y: 200, r: 30 },
    stars: [],
    platforms: [{ x: 300, y: 260, w: 200, h: 24 }],
    hazards: [{ kind: 'spike', x: 300, y: 238, w: 120, h: 20 }]
  });
  eng.startRun();
  for (let i = 0; i < 60; i += 1) {
    eng.step(1 / 60);
    if (eng.state.phase === 'lost') break;
  }
  assert.equal(eng.state.phase, 'lost');

  // Sandbox add & remove
  eng.loadSandbox();
  const basePlatforms = eng.state.platforms.length;
  assert.equal(eng.addSandboxItem('platform', 480, 320), true);
  assert.equal(eng.state.platforms.length, basePlatforms + 1);
  assert.equal(eng.addSandboxItem('eraseItem', 480, 320), true);
  assert.equal(eng.state.platforms.length, basePlatforms);
});

test('SketchRenderer caches static drafting paper cleanly and avoids raw ctx.roundRect', () => {
  const ctxCalls = [];
  const fakePaperCtx = {
    setTransform() {},
    fillRect() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    closePath() {},
    fill() {},
    stroke() {},
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1
  };
  const fakeMainCtx = {
    ...fakePaperCtx,
    clip() {},
    arc() {},
    ellipse() {},
    rotate() {},
    setLineDash() {},
    fillText() {},
    drawImage() {
      ctxCalls.push('drawImage');
    },
    roundRect() {
      throw new Error('raw ctx.roundRect must not be called');
    }
  };

  let createdCanvasCount = 0;
  const origDoc = globalThis.document;
  const origWin = globalThis.window;
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, 'canvas');
      createdCanvasCount += 1;
      return {
        width: 0,
        height: 0,
        getContext: () => fakePaperCtx
      };
    }
  };
  globalThis.window = { devicePixelRatio: 2 };

  try {
    const fakeCanvas = {
      width: 960,
      height: 560,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 560 }),
      getContext: () => fakeMainCtx
    };
    const renderer = new SketchRenderer(fakeCanvas);
    const engine = new SketchEngine();
    engine.loadLevel(SKETCH_LEVELS[0]);
    renderer.resize();
    renderer.render(engine.state);
    renderer.render(engine.state);
    assert.equal(createdCanvasCount, 1, 'Paper background cache should be built once for same viewport');
    assert.equal(ctxCalls.length, 2, 'Each render should blit cached paper background');
  } finally {
    globalThis.document = origDoc;
    globalThis.window = origWin;
  }
});

test('SketchController suspends rAF when deactivated and restores cleanly', () => {
  const origDoc = globalThis.document;
  const origRaf = globalThis.requestAnimationFrame;
  const origCaf = globalThis.cancelAnimationFrame;
  let canceled = 0;
  let nextId = 1;
  globalThis.document = undefined;
  globalThis.requestAnimationFrame = () => nextId++;
  globalThis.cancelAnimationFrame = () => { canceled += 1; };
  try {
    const ctrl = new SketchController();
    ctrl.activate();
    ctrl.showScreen('sketch-game');
    assert.ok(ctrl._rafId !== null);
    ctrl.deactivate();
    assert.equal(ctrl.active, false);
    assert.equal(ctrl._rafId, null);
    assert.ok(canceled >= 1);
  } finally {
    globalThis.document = origDoc;
    globalThis.requestAnimationFrame = origRaf;
    globalThis.cancelAnimationFrame = origCaf;
  }
});

test('Sketch resumes the same board exactly once on every RestGuard exit', (t) => {
  const originalRequest = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  const frames = new Map();
  let nextId = 1;
  let wallTime = 1_700_000_000_000;
  t.mock.method(Date, 'now', () => wallTime);
  globalThis.requestAnimationFrame = (callback) => {
    const id = nextId++;
    frames.set(id, callback);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);
  const runFrame = (id, now) => {
    const callback = frames.get(id);
    assert.ok(callback, 'the requested frame must be pending');
    frames.delete(id);
    callback(now);
  };
  const exits = {
    expiry: (guard) => {
      wallTime += 61_000;
      assert.equal(guard.tick(1).status, 'rest_ended');
    },
    unlock: (guard) => assert.equal(guard.endRestEarly().status, 'playing'),
    reset: (guard) => assert.equal(guard.resetPlayTimer().status, 'playing'),
    disable: (guard) => assert.equal(guard.updateSettings({ enabled: false }).status, 'disabled')
  };

  try {
    for (const [name, exitRest] of Object.entries(exits)) {
      const ctrl = new SketchController();
      const guard = new RestGuard({
        storage: null,
        onUpdate: (snap) => ctrl.setRestPaused(snap.status === 'resting')
      });
      try {
        guard.updateSettings({ playLimitMin: 1, restDurationMin: 1 });
        ctrl.activate();
        ctrl.startLevel(1);
        runFrame(ctrl._resizeRafId, ctrl.lastTime);
        const state = ctrl.engine.state;
        const stroke = ctrl.engine.addCompleteStroke('wood', SKETCH_LEVELS[0].hintStrokes[0].points);
        assert.ok(stroke);
        assert.equal(ctrl.engine.startRun(), true);
        const inkUsed = state.inkUsed;
        const y = state.heroes[0].y;
        assert.equal(frames.size, 1, name);

        assert.equal(guard.tick(60).status, 'resting');
        assert.equal(ctrl._rafId, null, name);
        assert.equal(frames.size, 0, name);
        assert.equal(guard.tick(1).status, 'resting');
        assert.equal(frames.size, 0, name);

        exitRest(guard);
        assert.equal(frames.size, 1, name);
        const resumedFrame = ctrl._rafId;
        guard.tick(0);
        assert.equal(ctrl._rafId, resumedFrame, name);
        assert.equal(frames.size, 1, name);
        assert.equal(ctrl.engine.state, state, name);
        assert.equal(state.inkUsed, inkUsed, name);
        assert.ok(state.strokes.includes(stroke), name);
        assert.equal(state.heroes[0].y, y, name);
        runFrame(resumedFrame, ctrl.lastTime + 17);
        assert.ok(state.heroes[0].y > y, name);
        assert.equal(frames.size, 1, name);
      } finally {
        ctrl.deactivate();
      }
    }

    const ctrl = new SketchController();
    try {
      ctrl.setRestPaused(true);
      ctrl.activate();
      ctrl.startLevel(1);
      runFrame(ctrl._resizeRafId, 0);
      assert.equal(frames.size, 0, 'opening a board under a persisted lock must not start the game loop');
      ctrl.showScreen('sketch-home');
      ctrl.setRestPaused(false);
      assert.equal(frames.size, 0, 'rest ending on Sketch home must not start the game loop');
      ctrl.startLevel(1);
      runFrame(ctrl._resizeRafId, ctrl.lastTime);
      ctrl.setRestPaused(true);
      ctrl.deactivate();
      ctrl.setRestPaused(false);
      assert.equal(frames.size, 0, 'rest ending on another game must not restart Sketch');
    } finally {
      ctrl.deactivate();
    }
  } finally {
    globalThis.requestAnimationFrame = originalRequest;
    globalThis.cancelAnimationFrame = originalCancel;
  }
});

test('SketchEngine stall detection, tap-to-nudge recovery, 2-nudge cap, and stalled HUD rendering', () => {
  const events = [];
  const engine = new SketchEngine((t, p) => events.push({ t, p }));

  // Slightly arched/hump wood bridge on Level 1 where ball stalls just behind crest unless nudged
  engine.loadLevel({
    ...SKETCH_LEVELS[0],
    platforms: [
      { x: 190, y: 310, w: 260, h: 28, angle: 0.04 },
      { x: 750, y: 365, w: 280, h: 28, angle: 0.04 }
    ],
    hintStrokes: SKETCH_LEVELS[0].hintStrokes
  });
  // Draw flat wood bridge with slight arch bump + wood stopper block so hero comes to rest
  engine.addCompleteStroke('wood', [[280, 304], [460, 294], [640, 342]]);
  const stopper = engine.addCompleteStroke('wood', [[200, 286], [235, 286], [235, 254], [200, 254], [200, 286]]);
  assert.ok(stopper);

  engine.startRun();
  for (let i = 0; i < 360; i += 1) {
    engine.step(1 / 60);
    if (engine.state.isStalled) break;
  }
  assert.equal(engine.state.isStalled, true, 'Engine should detect stall after ~2.2s motionless');
  assert.ok(events.some((e) => e.t === 'stalled'), 'Should emit stalled event');
  assert.equal(engine.state.heroes[0].expression, 'puzzled');

  // Erase stopper mid-run and test unstalled + nudge mechanics
  const erased = engine.eraseStrokeAt(218, 270);
  assert.equal(erased, true);
  assert.equal(engine.state.isStalled, false);
  assert.ok(events.some((e) => e.t === 'unstalled'));

  // Nudge Youyou twice and verify 2-nudge cap
  const h = engine.state.heroes[0];
  assert.equal(engine.nudgeHeroAt(h.x + 8, h.y - 4), true);
  assert.equal(engine.state.nudgesLeft, 1);
  assert.equal(engine.state.floatingTexts.length, 1);
  assert.equal(engine.state.floatingTexts[0].text, '嘿咻!');
  assert.ok(events.some((e) => e.t === 'nudge'));

  // Wait > 0.55s cooldown and slow down or test second nudge when speed < 1.35
  for (let i = 0; i < 45; i += 1) engine.step(1 / 60);
  if (Math.hypot(h.vx, h.vy) < 1.35) {
    assert.equal(engine.nudgeHeroAt(h.x, h.y), true);
    assert.equal(engine.state.nudgesLeft, 0);
    for (let i = 0; i < 45; i += 1) engine.step(1 / 60);
    assert.equal(engine.nudgeHeroAt(h.x, h.y), false, 'Should enforce max 2 nudges per run');
  }

  // Render stalled + floatingText state cleanly without raw ctx.roundRect
  const noop = () => {};
  const fakeCtx = {
    setTransform: noop,
    fillRect: noop,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    closePath: noop,
    fill: noop,
    stroke: noop,
    clip: noop,
    arc: noop,
    ellipse: noop,
    setLineDash: noop,
    fillText: noop,
    strokeText: noop,
    drawImage: noop,
    measureText: (txt) => ({ width: (txt || '').length * 12 }),
    lineDashOffset: 0,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'center',
    textBaseline: 'middle',
    globalAlpha: 1,
    roundRect() {
      throw new Error('raw ctx.roundRect must not be called');
    }
  };
  const origDoc = globalThis.document;
  const origWin = globalThis.window;
  globalThis.document = undefined;
  globalThis.window = { devicePixelRatio: 1 };
  try {
    const renderer = new SketchRenderer({
      width: 960,
      height: 560,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 560 }),
      getContext: () => fakeCtx
    });
    engine.state.isStalled = true;
    engine.state.nudgesLeft = 1;
    engine.state.heroes[0].vx = 0;
    engine.state.heroes[0].vy = 0;
    engine.state.heroes[0].expression = 'puzzled';
    engine.state.floatingTexts.push({ x: 300, y: 260, text: '嘿咻!', life: 0.5, maxLife: 0.72 });
    renderer.resize();
    renderer.render(engine.state);
  } finally {
    globalThis.document = origDoc;
    globalThis.window = origWin;
  }
});
