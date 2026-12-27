import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BRICK_CHAPTERS, BRICK_LEVELS, POWERUP_KEYS } from '../src/brick/brickConfig.js';
import { BrickEngine } from '../src/brick/brickEngine.js';

test('brick defines 6 chapters and 36 sequential levels with breakable bricks', () => {
  assert.equal(BRICK_CHAPTERS.length, 6);
  assert.equal(BRICK_LEVELS.length, 36);
  BRICK_LEVELS.forEach((lvl, idx) => {
    assert.equal(lvl.id, idx + 1);
    const breakable = lvl.bricks.filter((b) => b.kind !== 'gold').length;
    assert.ok(breakable >= 16, `L${lvl.id} has too few breakable bricks: ${breakable}`);
    assert.ok(BRICK_CHAPTERS.some((c) => c.id === lvl.chapter));
  });
});

test('brick handles multi-HP armor, gold shields, and TNT 3x3 chain blasts', () => {
  const engine = new BrickEngine();
  engine.loadLevel(BRICK_LEVELS[2]); // Level 3 has TNT
  const tnt = engine.state.bricks.find((b) => b.kind === 'tnt');
  assert.ok(tnt, 'Level 3 should include TNT');
  const aliveBefore = engine.state.bricks.filter((b) => b.alive).length;
  engine._hitBrick(tnt, 1, false);
  const aliveAfter = engine.state.bricks.filter((b) => b.alive).length;
  assert.ok(aliveBefore - aliveAfter >= 4, 'TNT must destroy multiple adjacent bricks');

  // Gold brick ignores normal hits
  const goldLevel = BRICK_LEVELS.find((l) => l.bricks.some((b) => b.kind === 'gold'));
  engine.loadLevel(goldLevel);
  const gold = engine.state.bricks.find((b) => b.kind === 'gold');
  engine._hitBrick(gold, 1, false);
  assert.equal(gold.alive, true);
  assert.equal(gold.hp, gold.maxHp);

  // Obsidian brick takes 3 hits
  const obsLevel = BRICK_LEVELS.find((l) => l.bricks.some((b) => b.kind === 'obsidian'));
  engine.loadLevel(obsLevel);
  const obs = engine.state.bricks.find((b) => b.kind === 'obsidian');
  assert.equal(obs.maxHp, 3);
  engine._hitBrick(obs, 1, false);
  assert.equal(obs.hp, 2);
  assert.equal(obs.alive, true);
});

test('brick supports all 7 power-ups, paddle clamping, launch, and win detection', () => {
  const engine = new BrickEngine();
  engine.loadLevel(BRICK_LEVELS[0]);
  engine.setPaddleX(-100);
  assert.ok(engine.state.paddle.x > 0);
  engine.setPaddleX(9999);
  assert.ok(engine.state.paddle.x < 840);

  for (const key of POWERUP_KEYS) {
    engine._applyPowerup(key);
  }
  assert.ok(engine.state.balls.length >= 3, 'multi power-up should split balls');
  assert.ok(engine.state.effects.fireTimer > 0);
  assert.ok(engine.state.effects.wideTimer > 0);
  assert.ok(engine.state.effects.magnetTimer > 0);
  assert.ok(engine.state.effects.laserTimer > 0);
  assert.equal(engine.state.effects.shieldActive, true);
  assert.ok(engine.state.lives >= 4);

  assert.equal(engine.launchBalls(), true);

  // Clearing all breakable bricks wins level
  for (const b of engine.state.bricks) {
    if (b.kind !== 'gold') b.alive = false;
  }
  engine.step(1 / 60);
  assert.equal(engine.state.phase, 'won');

  const src = fs.readFileSync(new URL('../src/brick/brickRenderer.js', import.meta.url), 'utf8');
  assert.equal(/\.roundRect\s*\(/.test(src), false, 'brickRenderer must not call raw ctx.roundRect');
});
