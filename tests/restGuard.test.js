import test from 'node:test';
import assert from 'node:assert/strict';
import { RestGuard, REST_GUARD_STORAGE_KEY } from '../src/core/restGuard.js';

function createMemStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v))
  };
}

test('RestGuard defaults to 20 min play -> 15 min mandatory rest and triggers early warning once', () => {
  const storage = createMemStorage();
  let warnings = 0;
  let restStarts = 0;
  let restEnds = 0;

  const guard = new RestGuard({
    storage,
    onEarlyWarning: () => { warnings += 1; },
    onRestStart: () => { restStarts += 1; },
    onRestEnd: () => { restEnds += 1; }
  });

  const t0 = 1_700_000_000_000;
  const init = guard.getSnapshot(t0);
  assert.equal(init.status, 'playing');
  assert.equal(init.playLimitMin, 20);
  assert.equal(init.restDurationMin, 15);
  assert.equal(init.remainingSec, 1200);

  // Tick 18 min + 1s (remaining <= 120s triggers warning once)
  guard.tick(1081, t0 + 1081_000, true);
  assert.equal(warnings, 1);
  guard.tick(10, t0 + 1091_000, true);
  assert.equal(warnings, 1);

  // Tick remaining time past 20 min (1091 + 115 = 1206s) -> enters mandatory rest
  const snapRest = guard.tick(115, t0 + 1206_000, true);
  assert.equal(snapRest.status, 'resting');
  assert.equal(restStarts, 1);
  assert.equal(guard.isResting(t0 + 1206_000), true);

  // Persists across reloads (new RestGuard instance reads same wall-clock lock!)
  const reloaded = new RestGuard({ storage });
  assert.equal(reloaded.isResting(t0 + 1206_000 + 60_000), true);
  const midRest = reloaded.getSnapshot(t0 + 1206_000 + 60_000);
  assert.equal(midRest.restRemainingSec, 840);

  // After 15 min rest elapses cleanly, next tick transitions via 'rest_ended' back to 'playing'
  const afterRest = guard.tick(1, t0 + 1206_000 + 901_000, true);
  assert.equal(afterRest.status, 'rest_ended');
  assert.equal(guard.getSnapshot(t0 + 1206_000 + 901_000).status, 'playing');
  assert.equal(restEnds, 1);
  assert.ok(storage.getItem(REST_GUARD_STORAGE_KEY));
});

test('RestGuard supports adult math verification challenge, custom durations, early unlock, and disable', () => {
  const storage = createMemStorage();
  const guard = new RestGuard({ storage });

  const ch = guard.generateParentChallenge(() => 0.5);
  assert.equal(typeof ch.prompt, 'string');
  assert.equal(typeof ch.answer, 'number');
  assert.ok(ch.answer >= 9 && ch.answer <= 81);

  guard.updateSettings({ enabled: true, playLimitMin: 10, restDurationMin: 5 });
  const t0 = 1_700_000_000_000;
  let snap = guard.getSnapshot(t0);
  assert.equal(snap.playLimitMin, 10);
  assert.equal(snap.restDurationMin, 5);
  assert.equal(snap.remainingSec, 600);

  // Hidden tabs do not advance play time
  snap = guard.tick(300, t0 + 300_000, false);
  assert.equal(snap.remainingSec, 600);

  // Visible play hits 600s -> enters 5-min rest
  snap = guard.tick(600, t0 + 900_000, true);
  assert.equal(snap.status, 'resting');
  assert.equal(snap.restRemainingSec, 300);

  // Parent unlocks rest early
  snap = guard.endRestEarly();
  assert.equal(snap.status, 'playing');
  assert.equal(snap.remainingSec, 600);

  // Disable guard
  snap = guard.updateSettings({ enabled: false, playLimitMin: 10, restDurationMin: 5 });
  assert.equal(snap.status, 'disabled');
  assert.equal(RestGuard.formatTime(125), '02:05');
});
