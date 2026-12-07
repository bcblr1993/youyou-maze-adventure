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
import { DinoRenderer } from '../src/dino/dinoRenderer.js';
import { DinoController } from '../src/dino/dinoController.js';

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

test('DinoEngine moveUnit 0.18s visual glide interpolation and elastic dropY landing bounce', () => {
  const engine = new DinoEngine();
  engine.loadLevel(DINO_LEVELS[0]);

  const origin = engine.cellCenter(2, 1);
  const target = engine.cellCenter(1, 3);
  assert.equal(engine.placeUnit('solar', 2, 1), true);
  const unit = engine.state.grid[2][1];
  assert.ok(unit.dropY < -20, 'Placed unit starts elevated above tile');

  // Step through drop & verify elastic bounce passes through 0 then rebounds slightly before settling
  let sawGroundImpact = false;
  let sawRebound = false;
  for (let i = 0; i < 30; i++) {
    engine.update(0.016);
    if (unit.dropT >= unit.dropDur * 0.62 && unit.dropT < unit.dropDur && unit.dropY < -0.5) {
      sawRebound = true;
    }
    if (Math.abs(unit.dropY) < 2) sawGroundImpact = true;
  }
  assert.ok(sawGroundImpact && sawRebound, 'Placed unit performs elastic dropY landing bounce');
  assert.equal(unit.dropY, 0);

  // Move tactically and verify 0.18s glide interpolation on visualX/visualY while canonical x/y update immediately
  assert.equal(engine.moveUnit(2, 1, 1, 3), true);
  assert.equal(unit.x, target.x);
  assert.equal(unit.y, target.y);
  assert.equal(unit.visualX, origin.x);
  assert.equal(unit.visualY, origin.y);

  // Halfway through 0.18s glide (0.09s)
  for (let i = 0; i < 6; i++) engine.update(0.015);
  assert.ok(unit.visualX > origin.x && unit.visualX < target.x, 'visualX glides smoothly mid-transition');
  assert.ok(unit.visualY < origin.y && unit.visualY > target.y, 'visualY glides smoothly mid-transition');

  // Finish glide (>= 0.18s) and drop bounce (>= 0.26s)
  for (let i = 0; i < 14; i++) engine.update(0.016);
  assert.equal(unit.visualX, target.x);
  assert.equal(unit.visualY, target.y);
  assert.equal(unit.dropY, 0);
});

test('DinoEngine emits particles at identical rates on 60Hz and 120Hz', () => {
  const runRateSim = (hz) => {
    const engine = new DinoEngine();
    engine.loadLevel(DINO_LEVELS[9], { unlockedUnits: Object.keys(DINO_UNITS) });
    engine.state.energy = 2500;
    engine.state.waveIndex = engine.state.level.waves.length;
    engine.state.spawnQueue = [];
    engine.state.skyOrbTimer = 999;

    let particleCount = 0;
    let smokeCount = 0;
    const origParticles = engine._spawnParticles.bind(engine);
    const origSmoke = engine._spawnSmoke.bind(engine);
    engine._spawnParticles = (x, y, color, count, speed) => {
      particleCount += count;
      return origParticles(x, y, color, count, speed);
    };
    engine._spawnSmoke = (x, y, count = 1, color, baseR) => {
      smokeCount += count;
      return origSmoke(x, y, count, color, baseR);
    };

    // Setup continuous beam + walking enemy + flying bomb + collecting orb
    assert.equal(engine.placeUnit('rex', 0, 0), true);
    engine._spawnEnemy('boss', 0);
    engine.state.enemies[0].x = 700;
    engine.state.enemies[0].hp = 999999;
    engine.state.projectiles.push({
      kind: 'bomb',
      lane: 2,
      startX: 200,
      startY: 260,
      x: 200,
      y: 260,
      targetX: 700,
      targetY: 260,
      t: 0,
      flightDur: 2.0,
      arcH: 100,
      rot: 0,
      dmg: 10,
      splashR: 80
    });
    engine.state.orbs.push({
      kind: 'reactor',
      x: 400,
      y: 300,
      targetY: 300,
      rot: 0,
      value: 50,
      life: 14,
      autoCollectTimer: 0,
      collecting: true,
      collectStartX: 400,
      collectStartY: 300,
      collectT: 0
    });

    particleCount = 0;
    smokeCount = 0;
    const dt = 1 / hz;
    for (let i = 0; i < hz; i++) engine.update(dt);
    return { particleCount, smokeCount };
  };

  const at60 = runRateSim(60);
  const at120 = runRateSim(120);
  assert.ok(
    Math.abs(at60.particleCount - at120.particleCount) <= 1,
    `60Hz=${at60.particleCount} vs 120Hz=${at120.particleCount}`
  );
  assert.equal(at60.smokeCount, at120.smokeCount, `60Hz=${at60.smokeCount} vs 120Hz=${at120.smokeCount}`);
  assert.ok(at60.particleCount > 80 && at60.smokeCount >= 4);
});

test('DinoRenderer caches static arena and pre-bakes glow atlases with zero per-frame gradients or shadowBlur', () => {
  let gradientAllocations = 0;
  let shadowBlurWrites = 0;
  let rawRoundRectCalls = 0;

  const makeMockCtx = () => {
    let _shadowBlur = 0;
    const ctx = {
      save() {},
      restore() {},
      scale() {},
      translate() {},
      rotate() {},
      beginPath() {},
      closePath() {},
      moveTo() {},
      lineTo() {},
      arc() {},
      arcTo() {},
      ellipse() {},
      quadraticCurveTo() {},
      fill() {},
      stroke() {},
      fillRect() {},
      fillText() {},
      strokeText() {},
      drawImage() {},
      setLineDash() {},
      createLinearGradient() {
        gradientAllocations += 1;
        return { addColorStop() {} };
      },
      createRadialGradient() {
        gradientAllocations += 1;
        return { addColorStop() {} };
      },
      roundRect() {
        rawRoundRectCalls += 1;
      }
    };
    Object.defineProperty(ctx, 'shadowBlur', {
      get: () => _shadowBlur,
      set: (v) => {
        _shadowBlur = v;
        if (v !== 0) shadowBlurWrites += 1;
      }
    });
    return ctx;
  };

  const makeCanvas = (w = 960, h = 540) => {
    const ctx = makeMockCtx();
    return {
      width: w,
      height: h,
      style: {},
      parentElement: { getBoundingClientRect: () => ({ width: 960, height: 540 }) },
      getContext: () => ctx
    };
  };

  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  globalThis.document = {
    createElement: (tag) => (tag === 'canvas' ? makeCanvas(64, 64) : {})
  };
  globalThis.window = { devicePixelRatio: 1 };

  try {
    const mainCanvas = makeCanvas(960, 540);
    const renderer = new DinoRenderer(mainCanvas);
    const engine = new DinoEngine();
    engine.loadLevel(DINO_LEVELS[9], { unlockedUnits: Object.keys(DINO_UNITS) });
    engine.state.energy = 2500;
    engine.placeUnit('rex', 0, 0);
    engine.placeUnit('ankylo', 1, 0);
    engine.placeUnit('ptero', 2, 0);
    engine._spawnEnemy('shield', 0);
    engine.state.enemies[0].x = 500;
    engine.state.enemies[0].freezeTimer = 2;
    engine.state.orbs.push({ kind: 'drop', x: 300, y: 100, targetY: 250, value: 50, rot: 0, collecting: false });
    engine.state.meteors.push({ x: 400, y: 200, curX: 450, curY: 80, timer: 0.2, detonated: false });
    engine.update(0.05);

    // Frame 1: builds offscreen static cache + glow atlas once
    renderer.render(engine.state);
    const cacheAfterFrame1 = renderer._arenaCache;
    const keyAfterFrame1 = renderer._arenaCacheKey;
    assert.ok(cacheAfterFrame1, 'Offscreen static arena cache is created');

    // Frame 2 & 3 on same theme/size: ZERO gradient allocations and reuses static cache
    gradientAllocations = 0;
    renderer.render(engine.state);
    renderer.render(engine.state);
    assert.equal(gradientAllocations, 0, 'Zero per-frame gradient allocations after atlas & arena cache warm-up');
    assert.equal(renderer._arenaCache, cacheAfterFrame1);
    assert.equal(shadowBlurWrites, 0, 'Zero ctx.shadowBlur usage');
    assert.equal(rawRoundRectCalls, 0, 'Zero raw ctx.roundRect calls');

    // Theme change invalidates static arena cache
    engine.state.theme = 'glacier';
    renderer.render(engine.state);
    assert.notEqual(renderer._arenaCacheKey, keyAfterFrame1);
  } finally {
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
  }
});

test('DinoController suspends RAF when inactive, uses scaleY cooldowns, and offsets touch drag by -44px', () => {
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const prevRaf = globalThis.requestAnimationFrame;
  const prevCancelRaf = globalThis.cancelAnimationFrame;

  const listeners = new Map();
  let nextRafId = 1;
  const activeRafs = new Map();
  let lastClientToWorldArgs = null;

  const makeEl = (id = '') => {
    const elListeners = new Map();
    const classes = new Set();
    const children = [];
    const el = {
      id,
      dataset: {},
      style: {},
      disabled: false,
      textContent: '',
      innerHTML: '',
      className: '',
      classList: {
        add: (...c) => c.forEach((k) => classes.add(k)),
        remove: (...c) => c.forEach((k) => classes.delete(k)),
        toggle: (k, force) => (force === undefined ? (classes.has(k) ? classes.delete(k) : classes.add(k)) : (force ? classes.add(k) : classes.delete(k))),
        contains: (k) => classes.has(k)
      },
      addEventListener: (ev, fn) => elListeners.set(ev, fn),
      emit: (ev, payload) => elListeners.get(ev)?.(payload),
      querySelector: (sel) => {
        if (sel === '.dino-card-cd') return el._cdEl || (el._cdEl = makeEl('cd'));
        if (sel === 'strong' || sel === 'small') return makeEl(sel);
        return null;
      },
      appendChild: (child) => {
        children.push(child);
        if (child.dataset?.unitId) child._cdEl = makeEl('cd');
      },
      setPointerCapture() {},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
      getContext: () => ({
        save() {}, restore() {}, scale() {}, fillRect() {}, clearRect() {},
        beginPath() {}, arc() {}, fill() {}, stroke() {}, drawImage() {},
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} })
      }),
      parentElement: { getBoundingClientRect: () => ({ width: 960, height: 540 }) },
      _children: children
    };
    return el;
  };

  const deckEl = makeEl('dino-card-deck');
  const canvasEl = makeEl('dino-canvas');
  const elements = new Map([
    ['dino-card-deck', deckEl],
    ['dino-canvas', canvasEl]
  ]);

  globalThis.requestAnimationFrame = (cb) => {
    const id = nextRafId++;
    activeRafs.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    activeRafs.delete(id);
  };
  globalThis.document = {
    getElementById: (id) => elements.get(id) || null,
    querySelectorAll: (sel) => (sel === '#dino-card-deck .dino-card' ? deckEl._children : []),
    querySelector: () => null,
    createElement: (tag) => makeEl(tag)
  };
  globalThis.window = {
    devicePixelRatio: 1,
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    }
  };

  let ctrl = null;
  try {
    ctrl = new DinoController();
    assert.equal(activeRafs.size, 0, 'RAF loop does not run on boot while inactive');

    ctrl.activate();
    ctrl.startLevel(0);
    assert.ok(activeRafs.size >= 1, 'RAF loop runs when active on dino-game');

    // Verify cooldown overlay uses transform scaleY with transformOrigin bottom (not height)
    const solarCard = deckEl._children.find((c) => c.dataset.unitId === 'solar');
    assert.ok(solarCard);
    const cdEl = solarCard.querySelector('.dino-card-cd');
    assert.equal(cdEl.style.transformOrigin, 'bottom');
    assert.equal(cdEl.style.transform, 'scaleY(0)');

    // Place solar unit via engine and check HUD updates scaleY(1)
    ctrl.engine.placeUnit('solar', 2, 1);
    assert.equal(cdEl.style.transform, 'scaleY(1)');

    // Verify -44px touch drag offset
    const origClientToWorld = ctrl.renderer.clientToWorld.bind(ctrl.renderer);
    ctrl.renderer.clientToWorld = (cx, cy) => {
      lastClientToWorldArgs = { cx, cy };
      return origClientToWorld(cx, cy);
    };
    solarCard.emit('pointerdown', { button: 0, clientX: 250, clientY: 500, pointerId: 7, pointerType: 'touch' });
    for (const fn of listeners.get('pointermove') || []) {
      fn({ clientX: 300, clientY: 300, pointerId: 7, pointerType: 'touch' });
    }
    assert.deepEqual(lastClientToWorldArgs, { cx: 300, cy: 256 });

    for (const fn of listeners.get('pointerup') || []) {
      fn({ type: 'pointerup', clientX: 300, clientY: 300, pointerId: 7, pointerType: 'touch' });
    }

    // Verify deactivate() cancels RAF loop completely
    ctrl.deactivate();
    assert.equal(activeRafs.size, 0, 'RAF loop is completely suspended on deactivate()');
  } finally {
    ctrl?.deactivate();
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
    globalThis.requestAnimationFrame = prevRaf;
    globalThis.cancelAnimationFrame = prevCancelRaf;
  }
});
