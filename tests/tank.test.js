import test from 'node:test';
import assert from 'node:assert/strict';
import { TankEngine } from '../src/tank/tankEngine.js';
import { TankRenderer } from '../src/tank/tankRenderer.js';
import { TANK_STAGES } from '../src/tank/tankLevels.js';
import { resolveVirtualJoystick, getDirectionKnobOffset } from '../src/tank/tankInput.js';

function createMockCtx() {
  return {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    globalAlpha: 1,
    font: '12px monospace',
    textAlign: 'left',
    textBaseline: 'top',
    imageSmoothingEnabled: true,
    save() {},
    restore() {},
    scale() {},
    setTransform() {},
    translate() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    arcTo() {},
    ellipse() {},
    rect() {},
    clip() {},
    fill() {},
    stroke() {},
    fillRect() {},
    strokeRect() {},
    fillText() {},
    setLineDash() {},
    drawImage() {}
  };
}

function createMockCanvas() {
  const ctx = createMockCtx();
  return {
    width: 600,
    height: 500,
    style: {},
    getContext() {
      return ctx;
    },
    closest() {
      return null;
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 600, height: 500 };
    }
  };
}

test('smooth corner-glide aligns gradually across 60fps steps instead of single-frame teleporting', () => {
  const engine = new TankEngine();
  const custom = {
    id: 901,
    name: 'Corner Glide Test',
    waves: [],
    grid: [
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.....B.......',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.....BBB.....',
      '.....BEB.....'
    ]
  };
  const s = engine.loadStage(custom, { mode: '1p' });
  s.youyou.x = 3.5;
  s.youyou.y = 4.24;
  s.youyou.dir = 'up';

  // Turn right on a 1/60s frame: should glide toward y=4.0 smoothly, not jump all 0.24 tiles at once
  const moved1 = engine.moveTank(s.youyou, 'right', 1 / 60);
  assert.equal(moved1, true);
  assert.ok(s.youyou.y < 4.24 && s.youyou.y > 4.0, `expected gradual glide, got y=${s.youyou.y}`);

  // A few more frames should finish settling onto y=4.0 while clearing the brick at (5,5)
  for (let i = 0; i < 4; i++) {
    engine.moveTank(s.youyou, 'right', 1 / 60);
  }
  assert.equal(s.youyou.y, 4.0);
  assert.ok(s.youyou.x > 3.5);
});

test('corner-clip glide slides past partial wall obstacle into open half-grid corridor', () => {
  const engine = new TankEngine();
  const custom = {
    id: 902,
    name: 'Corner Clip Test',
    waves: [],
    grid: [
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '....B........',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............',
      '.....BBB.....',
      '.....BEB.....'
    ]
  };
  const s = engine.loadStage(custom, { mode: '1p' });
  // Brick at grid (r=5, c=4) spans y=[5,6), x=[4,5). Tank at x=3.07, y=4.22 moving right clips brick corner
  s.youyou.x = 3.07;
  s.youyou.y = 4.22;
  s.youyou.dir = 'right';

  const moved = engine.moveTank(s.youyou, 'right', 1 / 60);
  assert.equal(moved, true);
  assert.ok(s.youyou.y < 4.22, 'should glide toward clear corridor y=4.0');
});

test('tread dust emission is framerate-invariant across 60Hz vs 120Hz and VFX timers decay cleanly', () => {
  const runDistance = (steps, dt) => {
    const engine = new TankEngine();
    const s = engine.loadStage(TANK_STAGES[0], { mode: '1p' });
    s.youyou.x = 4;
    s.youyou.y = 10;
    s.youyou.dir = 'up';
    for (let i = 0; i < steps; i++) {
      engine.moveTank(s.youyou, 'up', dt);
    }
    return s.particles.filter((p) => p.kind === 'dust').length;
  };

  const dust60 = runDistance(30, 1 / 60); // 0.5s
  const dust120 = runDistance(60, 1 / 120); // 0.5s
  assert.equal(dust60, dust120);
  assert.ok(dust60 > 0);

  const engine = new TankEngine();
  const s = engine.loadStage(TANK_STAGES[0], { mode: '1p' });
  engine.firePlayer('youyou');
  assert.equal(s.muzzleFlashes.length, 1);

  engine.spawnExplosion(5, 5, 'big');
  assert.ok(s.shockwaves.length >= 1);
  assert.ok(s.shake.amp > 0);

  const initialAmp = s.shake.amp;
  for (let i = 0; i < 30; i++) engine.updateVisualsOnly(1 / 60);
  assert.equal(s.muzzleFlashes.length, 0);
  assert.ok(s.shake.amp < initialAmp * 0.25);
});

test('TankRenderer caches 26x26 static terrain, pre-indexes W/G lists, and invalidates only on tile/map changes', () => {
  const engine = new TankEngine();
  const s = engine.loadStage(TANK_STAGES[0], { mode: '1p' });
  const canvas = createMockCanvas();
  const renderer = new TankRenderer(canvas);

  let expectedW = 0;
  let expectedG = 0;
  for (let sr = 0; sr < 26; sr++) {
    for (let sc = 0; sc < 26; sc++) {
      if (s.subGrid[sr][sc] === 'W') expectedW++;
      else if (s.subGrid[sr][sc] === 'G') expectedG++;
    }
  }

  renderer.render(s, 100);
  assert.equal(renderer._terrainBuildCount, 1);
  assert.equal(renderer._waterCells.length, expectedW);
  assert.equal(renderer._bushCells.length, expectedG);

  // Moving tanks or advancing time should NOT rebuild static terrain cache
  s.youyou.y -= 0.2;
  renderer.render(s, 116);
  renderer.render(s, 550);
  assert.equal(renderer._terrainBuildCount, 1);

  // Snapshot with identical subGrid preserves terrainVersion & cache
  const mirror = new TankEngine();
  const snap = engine.serializeState();
  mirror.applySnapshot(snap);
  mirror.applySnapshot(snap);
  assert.equal(mirror.state.terrainVersion, 1);

  // Breaking a brick increments terrainVersion and rebuilds terrain cache once
  s.subGrid[23][12] = '.';
  s.terrainVersion += 1;
  renderer.render(s, 600);
  assert.equal(renderer._terrainBuildCount, 2);

  // Shovel fortify/unfortify updates terrainVersion
  engine._setBaseFortress('S');
  renderer.render(s, 650);
  assert.equal(renderer._terrainBuildCount, 3);

  // Base destruction invalidates cache
  s.base.alive = false;
  renderer.render(s, 700);
  assert.equal(renderer._terrainBuildCount, 4);
});

test('resolveVirtualJoystick handles deadzone, circular clamp, cardinals, and diagonal hysteresis', () => {
  // Deadzone keeps dir null while allowing smooth micro knob motion
  const inner = resolveVirtualJoystick(4, -6, 36, null);
  assert.equal(inner.dir, null);
  assert.equal(inner.knobX, 4);
  assert.equal(inner.knobY, -6);

  // Cardinal directions + circular clamp at radius 36
  const up = resolveVirtualJoystick(0, -80, 36, null);
  assert.equal(up.dir, 'up');
  assert.ok(Math.hypot(up.knobX, up.knobY) <= 36 + 1e-6);
  assert.equal(resolveVirtualJoystick(0, 40, 36, null).dir, 'down');
  assert.equal(resolveVirtualJoystick(-40, 0, 36, null).dir, 'left');
  assert.equal(resolveVirtualJoystick(50, 0, 36, null).dir, 'right');

  // Diagonal hysteresis: moving right with slight vertical drift stays right
  const stayRight = resolveVirtualJoystick(24, 26, 36, 'right');
  assert.equal(stayRight.dir, 'right');

  // Steep vertical move past hysteresis switches cleanly to down
  const switchDown = resolveVirtualJoystick(20, 30, 36, 'right');
  assert.equal(switchDown.dir, 'down');

  // Fixed visual offset helper for keyboard & swipe feedback
  assert.deepEqual(getDirectionKnobOffset('up', 22), { x: 0, y: -22 });
  assert.deepEqual(getDirectionKnobOffset('down', 22), { x: 0, y: 22 });
  assert.deepEqual(getDirectionKnobOffset('left', 22), { x: -22, y: 0 });
  assert.deepEqual(getDirectionKnobOffset('right', 22), { x: 22, y: 0 });
  assert.deepEqual(getDirectionKnobOffset(null, 22), { x: 0, y: 0 });
});
