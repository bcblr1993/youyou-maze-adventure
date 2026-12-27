import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/levels.js';
import { CHAPTERS } from '../src/levels/chapters.js';
import { validateLevel } from '../src/levels/validator.js';
import { generateEndlessLevel } from '../src/levels/endlessGenerator.js';
import { GameEngine } from '../src/core/gameEngine.js';
import { findSmartHint } from '../src/core/hintFinder.js';

function findBestDirToGoal(state, actor, mode, clearForPartner = false) {
  const p = state[actor];
  const hasGun = p.hasGun;
  const hasDrill = p.hasDrill;
  const hasSuperDrill =
    (p.hasGun && p.hasDrill) ||
    (mode === '2p' &&
      (state.youyou.hasGun || state.baba.hasGun) &&
      (state.youyou.hasDrill || state.baba.hasDrill) &&
      (p.hasGun || p.hasDrill));
  const effStars =
    mode === '2p' ? Math.min(3, state.youyou.stars + state.baba.stars) : Math.min(3, p.stars);

  const atGoalReady =
    p.r === state.goal.r &&
    p.c === state.goal.c &&
    state.hasKey &&
    (mode === '2p' || state.dadRescued);

  const portalPartner = (r, c) => {
    for (let rr = 0; rr < state.rows; rr++) {
      for (let cc = 0; cc < state.cols; cc++) {
        if ((rr !== r || cc !== c) && state.grid[rr][cc] === 'T') return { r: rr, c: cc };
      }
    }
    return null;
  };

  const DIRS = [
    ['up', -1, 0],
    ['down', 1, 0],
    ['left', 0, -1],
    ['right', 0, 1]
  ];

  const visited = new Map();
  const keyOf = (r, c, w) => `${r},${c},${w}`;
  visited.set(keyOf(p.r, p.c, p.water), 0);
  const pq = [{ r: p.r, c: p.c, w: p.water, firstDir: null, cost: 0 }];
  const found = [];

  while (pq.length) {
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift();
    const { r, c, w, firstDir, cost } = cur;
    if (cost > (visited.get(keyOf(r, c, w)) ?? Infinity)) continue;

    if (firstDir) {
      const ch = state.grid[r][c];
      if (ch === 'B' && !state.redSpikesOff) found.push({ prio: 1, cost, dir: firstDir });
      else if (ch === 'b' && !state.blueSpikesOff) found.push({ prio: 1, cost, dir: firstDir });
      else if (state.gunPickups.some((g) => g.available && g.r === r && g.c === c) && !p.hasGun)
        found.push({ prio: 2, cost, dir: firstDir });
      else if ((state.drillPickups || []).some((d) => d.available && d.r === r && d.c === c) && !p.hasDrill)
        found.push({ prio: 2, cost, dir: firstDir });
      else if (state.stars.some((st) => !st.collected && st.r === r && st.c === c))
        found.push({ prio: 3, cost, dir: firstDir });
      else if (state.keyItem && !state.keyItem.collected && state.keyItem.r === r && state.keyItem.c === c)
        found.push({ prio: 4, cost, dir: firstDir });
      else if (mode === '1p' && !state.dadRescued && r === state.baba.r && c === state.baba.c)
        found.push({ prio: 4, cost, dir: firstDir });
      else if (r === state.goal.r && c === state.goal.c && state.hasKey && (mode === '2p' || state.dadRescued))
        found.push({ prio: clearForPartner ? 9 : 0, cost, dir: firstDir });
      else if (ch === 'W' && p.water === 0 && (!atGoalReady || clearForPartner))
        found.push({ prio: 5, cost, dir: firstDir });
    }

    for (const [dName, dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) continue;
      const ch = state.grid[nr][nc];
      if (ch === '#') continue;
      const dirToUse = firstDir || dName;

      if (ch === 'S' && !state.redSpikesOff) continue;
      if (ch === 's' && !state.blueSpikesOff) continue;

      let nw = w;
      let stepCost = 1;
      if (ch === 'W') {
        nw = p.maxWater;
      } else if (ch === 'V') {
        if (clearForPartner && p.water >= 1) found.push({ prio: 6, cost: cost + 1, dir: dirToUse });
        if (nw >= 1) {
          nw -= 1;
          stepCost = 2;
        } else continue;
      } else if (ch === 'C') {
        if (hasGun || hasSuperDrill) {
          if (clearForPartner) found.push({ prio: 6, cost: cost + 1, dir: dirToUse });
          stepCost = 2;
        } else continue;
      } else if (ch === 'K') {
        if (hasDrill || hasSuperDrill) {
          if (clearForPartner) found.push({ prio: 6, cost: cost + 1, dir: dirToUse });
          stepCost = 2;
        } else continue;
      } else if (ch === 'X') {
        if (hasSuperDrill) {
          if (clearForPartner) found.push({ prio: 6, cost: cost + 1, dir: dirToUse });
          stepCost = 2;
        } else continue;
      }

      const mon = state.monsters.find((m) => m.hp > 0 && m.r === nr && m.c === nc);
      if (mon) {
        if ((hasGun || hasSuperDrill) && (mon.type === 'm' || effStars >= 3)) {
          if (clearForPartner) found.push({ prio: 6, cost: cost + 1, dir: dirToUse });
          stepCost += 4;
        } else {
          continue;
        }
      }

      if (ch === 'T') {
        const partner = portalPartner(nr, nc);
        if (partner) {
          const pk = keyOf(partner.r, partner.c, nw);
          const nc2 = cost + 2;
          if (nc2 < (visited.get(pk) ?? Infinity)) {
            visited.set(pk, nc2);
            pq.push({ r: partner.r, c: partner.c, w: nw, firstDir: dirToUse, cost: nc2 });
          }
          continue;
        }
      }

      const nk = keyOf(nr, nc, nw);
      const nc2 = cost + stepCost;
      if (nc2 < (visited.get(nk) ?? Infinity)) {
        visited.set(nk, nc2);
        pq.push({ r: nr, c: nc, w: nw, firstDir: dirToUse, cost: nc2 });
      }
    }
  }

  found.sort((a, b) => a.prio - b.prio || a.cost - b.cost);
  return found[0] || null;
}

function simulatePlaythrough(level, mode) {
  const eng = new GameEngine();
  eng.loadLevel(level, { mode });
  for (let i = 0; i < 20; i++) eng.update(0.25);

  for (let step = 0; step < 800; step++) {
    if (eng.state.won) return { ok: true, step };

    const s = eng.state;
    let actor = 'youyou';
    let act = null;

    if (mode === '1p') {
      act = findBestDirToGoal(s, 'youyou', mode);
    } else {
      const yDone = s.youyou.r === s.goal.r && s.youyou.c === s.goal.c && s.hasKey;
      const bDone = s.baba.r === s.goal.r && s.baba.c === s.goal.c && s.hasKey;
      const bReachableAct = bDone ? null : findBestDirToGoal(s, 'baba', mode);
      const yAct = yDone ? null : findBestDirToGoal(s, 'youyou', mode, !bDone && !bReachableAct);

      if (yAct && bReachableAct) {
        if (bReachableAct.prio < yAct.prio) {
          actor = 'baba';
          act = bReachableAct;
        } else {
          actor = 'youyou';
          act = yAct;
        }
      } else if (yAct) {
        actor = 'youyou';
        act = yAct;
      } else if (bReachableAct) {
        actor = 'baba';
        act = bReachableAct;
      } else if (!bDone) {
        actor = 'youyou';
        act = findBestDirToGoal(s, 'youyou', mode, true);
      }
    }

    if (!act) {
      return {
        ok: false,
        reason: `No action at step ${step}, key=${s.hasKey}, dad=${s.dadRescued}`
      };
    }

    const p = s[actor];
    const DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
    const [dr, dc] = DIRS[act.dir];
    const nr = p.r + dr;
    const nc = p.c + dc;
    const mon = s.monsters.find((m) => m.hp > 0 && m.r === nr && m.c === nc);
    if (mon) {
      for (let shot = 0; shot < 4 && mon.hp > 0; shot++) {
        eng.fireBlaster(actor, { id: mon.id, r: mon.r, c: mon.c });
        for (let t = 0; t < 4; t++) eng.update(0.1);
      }
    } else {
      eng.tryMovePlayer(actor, act.dir);
      if (s.portalTransfers[actor]) {
        for (let t = 0; t < 22; t++) eng.update(0.1);
      }
      eng.update(0.1);
    }
  }
  return { ok: false, reason: 'Max steps exceeded' };
}

test('all 64 handcrafted levels exist across 16 chapters and pass strict 1P/2P solvability validation', () => {
  assert.equal(CHAPTERS.length, 16);
  assert.equal(LEVELS.length, 64);
  for (const level of LEVELS) {
    assert.ok(level.grid[0].length <= 13, `Level ${level.id} cols=${level.grid[0].length} > 13`);
    assert.ok(level.grid.length <= 15, `Level ${level.id} rows=${level.grid.length} > 15`);
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Level ${level.id} (${level.name}) failed validation: ${result.errors.join('; ')}`
    );
  }
});

test('every level uses pure core mechanics, covers all 9 expanded themes, and has diverse Y/D/G spawns', () => {
  const newThemes = new Set();
  const spawnSignatures = new Set();

  for (const level of LEVELS) {
    const flat = level.grid.join('');
    assert.equal([...flat].filter((c) => c === 'W').length, 1, `Level ${level.id} W!=1`);
    assert.equal([...flat].filter((c) => c === 'E').length, 1, `Level ${level.id} E!=1`);
    assert.equal([...flat].filter((c) => c === '*').length, 3, `Level ${level.id} stars!=3`);
    assert.equal(/[IJ><^vO]/.test(flat), false, `Level ${level.id} should not contain I/J/wind/O`);

    const spikeCount = [...flat].filter((c) => c === 'S' || c === 's').length;
    assert.ok(spikeCount <= 1, `Level ${level.id} spikeCount=${spikeCount} > 1`);

    const portalCount = [...flat].filter((c) => c === 'T').length;
    assert.ok(portalCount === 0 || portalCount === 2, `Level ${level.id} portalCount=${portalCount}`);

    if (level.id >= 21) {
      if (level.theme) newThemes.add(level.theme);
      const findChar = (ch) => {
        for (let r = 0; r < level.grid.length; r++) {
          const c = level.grid[r].indexOf(ch);
          if (c >= 0) return `${r},${c}`;
        }
        return '';
      };
      spawnSignatures.add(`${findChar('Y')}|${findChar('D')}|${findChar('G')}`);
    }
  }

  for (const expectedTheme of [
    'candy',
    'forest',
    'desert',
    'space',
    'pirate',
    'sakura',
    'carnival',
    'autumn',
    'crystal',
    'ice',
    'bamboo',
    'cloud',
    'aurora'
  ]) {
    assert.ok(newThemes.has(expectedTheme), `Expected theme '${expectedTheme}' in levels 21-64`);
  }

  assert.ok(
    spawnSignatures.size >= 6,
    `Expected diverse spawn placements in levels 21-64, got ${spawnSignatures.size}`
  );

  const uniqueLayouts = new Set(LEVELS.map((l) => l.grid.join('|')));
  assert.equal(uniqueLayouts.size, 64, 'All 64 levels should have distinct handcrafted layouts');

  for (const l of LEVELS.filter((x) => x.chapter === 2 || x.id >= 11)) {
    assert.ok(l.grid.join('').includes('C'), `Level ${l.id} in Ch.${l.chapter} should feature dirt walls C`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 3)) {
    assert.ok(l.grid.join('').includes('K'), `Level ${l.id} in Ch.${l.chapter} should feature cracked rocks K`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 4 && x.id !== 21)) {
    assert.ok(l.grid.join('').includes('X'), `Level ${l.id} in Ch.${l.chapter} should feature diamond rocks X`);
  }
});

test('all 64 levels complete real-engine 1P & 2P playthroughs with active monster patrol and initial smart hint', () => {
  for (const level of LEVELS) {
    const hintEngine = new GameEngine();
    hintEngine.loadLevel(level, { mode: '1p' });
    const initialHint = findSmartHint(hintEngine.state);
    assert.ok(
      initialHint.path.length > 0,
      `Level ${level.id} (${level.name}) should produce a non-empty initial smart hint`
    );

    const sim1p = simulatePlaythrough(level, '1p');
    assert.equal(sim1p.ok, true, `Level ${level.id} (${level.name}) 1P failed: ${sim1p.reason}`);

    const sim2p = simulatePlaythrough(level, '2p');
    assert.equal(sim2p.ok, true, `Level ${level.id} (${level.name}) 2P failed: ${sim2p.reason}`);
  }
});

test('endless generator produces 10 valid solvable v2.0 mazes', () => {
  for (let round = 1; round <= 10; round++) {
    const level = generateEndlessLevel(round);
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Endless round ${round} failed validation: ${result.errors.join('; ')}`
    );
    const flat = level.grid.join('');
    assert.equal([...flat].filter((c) => c === 'W').length, 1);
    assert.equal([...flat].filter((c) => c === 'E').length, 1);
    assert.equal([...flat].filter((c) => c === '*').length, 3);
    assert.equal([...flat].filter((c) => c === 'O').length, 0);
  }
});
