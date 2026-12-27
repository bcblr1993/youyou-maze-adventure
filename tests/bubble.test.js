import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BUBBLE_CHAPTERS, BUBBLE_LEVELS, GRID_LEFT, GRID_RIGHT } from '../src/bubble/bubbleConfig.js';
import { BubbleEngine, hexNeighbors, hexToXY } from '../src/bubble/bubbleEngine.js';

test('bubble defines 6 chapters and 36 sequential levels with non-empty breakable bubbles', () => {
  assert.equal(BUBBLE_CHAPTERS.length, 6);
  assert.equal(BUBBLE_LEVELS.length, 36);
  BUBBLE_LEVELS.forEach((lvl, idx) => {
    assert.equal(lvl.id, idx + 1);
    assert.ok(lvl.shots >= 18, `L${lvl.id} shots too low`);
    const breakable = lvl.cells.filter((c) => c.kind !== 'stone').length;
    assert.ok(breakable >= 12, `L${lvl.id} has too few breakable bubbles: ${breakable}`);
    assert.ok(BUBBLE_CHAPTERS.some((c) => c.id === lvl.chapter));
  });
});

test('bubble hex adjacency is symmetric and aim path stays inside walls', () => {
  const nbs = hexNeighbors(2, 5);
  assert.equal(nbs.length, 6);
  for (const [nr, nc] of nbs) {
    const back = hexNeighbors(nr, nc);
    assert.ok(back.some(([br, bc]) => br === 2 && bc === 5), 'adjacency must be symmetric');
  }

  const engine = new BubbleEngine();
  engine.loadLevel(BUBBLE_LEVELS[0]);
  engine.setAimPoint(GRID_LEFT - 10, 500);
  const path = engine.computeAimPath(2);
  assert.ok(path.length > 5);
  for (const pt of path) {
    assert.ok(pt.x >= GRID_LEFT && pt.x <= GRID_RIGHT, `aim x out of bounds: ${pt.x}`);
  }
});

test('bubble match-3 pops cluster, drops floating island, and bomb explodes neighbors', () => {
  const engine = new BubbleEngine();
  engine.loadLevel({
    id: 99,
    chapter: 'garden',
    title: 'test',
    tip: '',
    shots: 10,
    specials: [],
    cells: [
      { row: 0, col: 4, kind: 'normal', color: 'red', ice: false },
      { row: 0, col: 5, kind: 'normal', color: 'red', ice: false },
      { row: 1, col: 4, kind: 'normal', color: 'blue', ice: false } // hanging below reds
    ]
  });
  engine.state.grid.set('0,6', { row: 0, col: 6, kind: 'normal', color: 'red', ice: false });
  const popped = engine._resolveMatch(0, 6);
  assert.equal(popped, 3);
  const dropped = engine._dropFloating();
  assert.equal(dropped, 1);
  assert.equal(engine.state.grid.size, 0);

  // Bomb clears ice & stone in blast radius
  engine.state.grid.set('0,5', { row: 0, col: 5, kind: 'bomb', color: null, ice: false });
  engine.state.grid.set('0,4', { row: 0, col: 4, kind: 'stone', color: null, ice: false });
  engine.state.grid.set('0,6', { row: 0, col: 6, kind: 'normal', color: 'green', ice: true });
  const blasted = engine._explodeBomb(0, 5);
  assert.equal(blasted, 3);
  assert.equal(engine.state.grid.size, 0);
});

test('bubble renderer avoids raw ctx.roundRect and swap/shoot update state cleanly', () => {
  const engine = new BubbleEngine();
  engine.loadLevel(BUBBLE_LEVELS[0]);
  const a = engine.state.current;
  const b = engine.state.next;
  assert.equal(engine.swapBubbles(), true);
  assert.equal(engine.state.current, b);
  assert.equal(engine.state.next, a);

  const before = engine.state.shotsLeft;
  assert.equal(engine.shoot(), true);
  assert.equal(engine.state.shotsLeft, before - 1);
  assert.ok(engine.state.projectile);

  const pos = hexToXY(0, 0);
  assert.ok(pos.x > GRID_LEFT);

  const src = fs.readFileSync(new URL('../src/bubble/bubbleRenderer.js', import.meta.url), 'utf8');
  assert.equal(/\.roundRect\s*\(/.test(src), false, 'bubbleRenderer must not call raw ctx.roundRect');
});
