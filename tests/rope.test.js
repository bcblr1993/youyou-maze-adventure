import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ROPE_CHAPTERS, ROPE_LEVELS } from '../src/rope/ropeConfig.js';
import { RopeEngine } from '../src/rope/ropeEngine.js';

test('rope defines 6 chapters and 36 sequential levels with 3 stars each', () => {
  assert.equal(ROPE_CHAPTERS.length, 6);
  assert.equal(ROPE_LEVELS.length, 36);
  ROPE_LEVELS.forEach((lvl, idx) => {
    assert.equal(lvl.id, idx + 1);
    assert.equal(lvl.stars.length, 3, `L${lvl.id} should have 3 stars`);
    assert.ok(lvl.ropes.length >= 1, `L${lvl.id} should have >= 1 rope`);
    assert.ok(lvl.hintActions.length >= 1, `L${lvl.id} should have hintActions`);
    assert.ok(ROPE_CHAPTERS.some((c) => c.id === lvl.chapter), `L${lvl.id} chapter valid`);
  });
});

test('rope: zero actions never auto-win any of the 36 levels', () => {
  for (const lvl of ROPE_LEVELS) {
    const engine = new RopeEngine();
    engine.loadLevel(lvl);
    for (let i = 0; i < 60 * 5; i += 1) {
      engine.step(1 / 60);
      if (engine.state.phase !== 'playing') break;
    }
    assert.notEqual(engine.state.phase, 'won', `L${lvl.id} must not auto-win without player action`);
  }
});

test('rope: all 36 levels are deterministically winnable via hintActions', () => {
  let totalStars = 0;
  for (const lvl of ROPE_LEVELS) {
    const engine = new RopeEngine();
    engine.loadLevel(lvl);
    const executed = new Set();
    for (let i = 0; i < 60 * 7; i += 1) {
      const t = engine.state.elapsed;
      lvl.hintActions.forEach((act, idx) => {
        if (!executed.has(idx) && t >= act.t) {
          executed.add(idx);
          if (act.type === 'cut') engine.cutRopeById(act.id);
          else if (act.type === 'puff') engine.triggerCushion(act.id);
          else if (act.type === 'pop') engine.popBubble();
          else if (act.type === 'gravity') engine.toggleGravity();
        }
      });
      engine.step(1 / 60);
      if (engine.state.phase !== 'playing') break;
    }
    assert.equal(engine.state.phase, 'won', `L${lvl.id} (${lvl.title}) failed to win via hintActions`);
    totalStars += engine.state.starsCollected;
  }
  assert.ok(totalStars >= 90, `Expected high star total across 36 levels, got ${totalStars}/108`);
});

test('rope slashSegment cuts crossed rope and renderer avoids raw ctx.roundRect', () => {
  const engine = new RopeEngine();
  engine.loadLevel(ROPE_LEVELS[0]);
  const cuts = engine.slashSegment(350, 120, 550, 120);
  assert.equal(cuts, 1);
  assert.equal(engine.state.ropes[0].cut, true);

  const rendererSrc = fs.readFileSync(new URL('../src/rope/ropeRenderer.js', import.meta.url), 'utf8');
  assert.equal(/\.roundRect\s*\(/.test(rendererSrc), false, 'ropeRenderer must not call raw ctx.roundRect');
});
