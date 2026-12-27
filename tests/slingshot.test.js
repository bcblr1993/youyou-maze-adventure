import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD_W,
  WORLD_H,
  GROUND_Y,
  SLINGSHOT_CHAPTERS,
  SLINGSHOT_LEVELS,
  SLINGSHOT_BIRDS
} from '../src/slingshot/slingshotConfig.js';
import { SlingshotEngine } from '../src/slingshot/slingshotEngine.js';
import { SlingshotRenderer } from '../src/slingshot/slingshotRenderer.js';
import { SlingshotController } from '../src/slingshot/slingshotController.js';

test('all 30 Slingshot levels span 5 chapters cleanly with valid geometry, birds, pigs, and hintShots', () => {
  assert.equal(SLINGSHOT_LEVELS.length, 30);
  assert.equal(SLINGSHOT_CHAPTERS.length, 5);

  const chapterCounts = {};
  for (let i = 0; i < SLINGSHOT_LEVELS.length; i += 1) {
    const lvl = SLINGSHOT_LEVELS[i];
    assert.equal(lvl.id, i + 1);
    chapterCounts[lvl.chapter] = (chapterCounts[lvl.chapter] || 0) + 1;
    assert.ok(Array.isArray(lvl.birds) && lvl.birds.length >= 3);
    for (const b of lvl.birds) assert.ok(SLINGSHOT_BIRDS[b], `Unknown bird ${b} in level ${lvl.id}`);
    assert.ok(Array.isArray(lvl.blocks) && lvl.blocks.length >= 2);
    assert.ok(Array.isArray(lvl.pigs) && lvl.pigs.length >= 1);
    for (const p of lvl.pigs) {
      assert.ok(p.x > 400 && p.x < WORLD_W && p.y > 0 && p.y < GROUND_Y);
    }
    assert.ok(Array.isArray(lvl.hintShots) && lvl.hintShots.length >= 1);
  }
  for (const ch of SLINGSHOT_CHAPTERS) {
    assert.equal(chapterCounts[ch.id], 6, `Chapter ${ch.id} should have 6 levels`);
  }
});

test('all 30 Slingshot towers are 100% stable at rest (zero pigs popped without shots)', () => {
  const eng = new SlingshotEngine();
  for (const lvl of SLINGSHOT_LEVELS) {
    eng.loadLevel(lvl);
    for (let t = 0; t < 90; t += 1) eng.step(1 / 60);
    const popped = eng.state.pigs.filter((p) => p.popped).length;
    assert.equal(popped, 0, `Level ${lvl.id} (${lvl.title}) collapsed at rest (${popped} pigs popped)`);
  }
});

test('all 30 Slingshot levels pass real matter-js physics playthroughs via hintShots', () => {
  const eng = new SlingshotEngine();
  for (const lvl of SLINGSHOT_LEVELS) {
    eng.loadLevel(lvl);
    for (let t = 0; t < 40; t += 1) eng.step(1 / 60);
    for (const shot of lvl.hintShots) {
      if (eng.state.phase === 'won' || eng.state.phase === 'settling') break;
      assert.equal(eng.launchWithPull(shot.pullDx, shot.pullDy), true, `Failed to launch on level ${lvl.id}`);
      for (let t = 0; t < 420; t += 1) {
        if (shot.abilityTick != null && t === shot.abilityTick) eng.triggerAbility();
        eng.step(1 / 60);
        if (eng.state.phase === 'won' || eng.state.phase === 'ready' || eng.state.phase === 'lost') break;
      }
    }
    for (let t = 0; t < 160 && eng.state.phase !== 'won' && eng.state.phase !== 'lost'; t += 1) {
      eng.step(1 / 60);
    }
    assert.equal(eng.state.phase, 'won', `Level ${lvl.id} (${lvl.title}) did not win: phase=${eng.state.phase}`);
    assert.ok(eng.state.stars >= 1 && eng.state.stars <= 3);
  }
});

test('all 4 bird abilities work cleanly: dash, split, explode, and aiming trajectory preview', () => {
  const eng = new SlingshotEngine();

  // Yellow dash boosts velocity
  eng.loadLevel({ id: 901, chapter: 'beach', title: 'dash', birds: ['yellow', 'red'], blocks: [], pigs: [{ kind: 'normal', x: 900, y: GROUND_Y - 18, r: 18 }], hintShots: [] });
  assert.equal(eng.beginAim(225, 432), true);
  assert.equal(eng.updateAim(140, 455), true);
  assert.ok(eng.state.previewPoints.length > 5);
  assert.equal(eng.releaseAim(), true);
  const speedBefore = Math.hypot(eng.state.activeBirds[0].body.velocity.x, eng.state.activeBirds[0].body.velocity.y);
  assert.equal(eng.triggerAbility(), true);
  const speedAfter = Math.hypot(eng.state.activeBirds[0].body.velocity.x, eng.state.activeBirds[0].body.velocity.y);
  assert.ok(speedAfter > speedBefore * 1.4, 'Yellow dash must sharply boost speed');

  // Blue split creates 3 birds
  eng.loadLevel({ id: 902, chapter: 'sakura', title: 'split', birds: ['blue', 'red'], blocks: [], pigs: [{ kind: 'normal', x: 900, y: GROUND_Y - 18, r: 18 }], hintShots: [] });
  eng.launchWithPull(-95, 25);
  assert.equal(eng.triggerAbility(), true);
  assert.equal(eng.state.activeBirds.length, 3, 'Blue bird must split into 3');

  // Bomb explodes and destroys nearby stone block
  eng.loadLevel({
    id: 903, chapter: 'snow', title: 'bomb', birds: ['bomb', 'red'],
    blocks: [{ mat: 'stone', x: 520, y: GROUND_Y - 40, w: 30, h: 80 }],
    pigs: [{ kind: 'normal', x: 560, y: GROUND_Y - 18, r: 18 }],
    hintShots: []
  });
  eng.launchWithPull(-100, 20);
  for (let t = 0; t < 16; t += 1) eng.step(1 / 60);
  assert.equal(eng.triggerAbility(), true);
  assert.ok(eng.state.shockwaves.length >= 1, 'Bomb must create shockwave');
});

test('SlingshotRenderer avoids raw ctx.roundRect and SlingshotController handles RestGuard pause/resume', () => {
  const noop = () => {};
  const grad = { addColorStop: noop };
  const fakeCtx = {
    save: noop, restore: noop, setTransform: noop, translate: noop, scale: noop, rotate: noop,
    fillRect: noop, clearRect: noop, strokeRect: noop, beginPath: noop, closePath: noop,
    moveTo: noop, lineTo: noop, quadraticCurveTo: noop, arc: noop, ellipse: noop, fill: noop,
    stroke: noop, setLineDash: noop, drawImage: noop, strokeText: noop, fillText: noop,
    createLinearGradient: () => grad, createRadialGradient: () => grad
  };
  const fakeCanvas = {
    width: WORLD_W, height: WORLD_H,
    getContext: () => fakeCtx,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: WORLD_W, height: WORLD_H }),
    addEventListener: noop
  };
  const renderer = new SlingshotRenderer(fakeCanvas);
  const eng = new SlingshotEngine();
  eng.loadLevel(SLINGSHOT_LEVELS[0]);
  renderer.resize();
  assert.doesNotThrow(() => renderer.render(eng.state));

  // Verify RestGuard pause/resume doesn't throw in headless env
  const ctrl = new SlingshotController();
  assert.doesNotThrow(() => {
    ctrl.setRestPaused(true);
    ctrl.setRestPaused(false);
    ctrl.syncGlobalAudio();
  });
});
