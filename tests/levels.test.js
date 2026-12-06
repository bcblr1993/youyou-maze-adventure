import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/levels.js';
import { validateLevel } from '../src/levels/validator.js';
import { generateEndlessLevel } from '../src/levels/endlessGenerator.js';

test('all 32 handcrafted levels exist across 8 chapters and pass strict 1P/2P solvability validation', () => {
  assert.equal(LEVELS.length, 32);
  for (const level of LEVELS) {
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Level ${level.id} (${level.name}) failed validation: ${result.errors.join('; ')}`
    );
  }
});

test('every level has 1 purple magic potion W, 1 key E, 3 stars, <=1 spike trap, no bombs O, and new chapter mechanics', () => {
  for (const level of LEVELS) {
    const flat = level.grid.join('');
    assert.equal([...flat].filter((c) => c === 'W').length, 1, `Level ${level.id} W!=1`);
    assert.equal([...flat].filter((c) => c === 'E').length, 1, `Level ${level.id} E!=1`);
    assert.equal([...flat].filter((c) => c === '*').length, 3, `Level ${level.id} stars!=3`);
    assert.equal([...flat].filter((c) => c === 'O').length, 0, `Level ${level.id} should not have bombs O`);

    const spikeCount = [...flat].filter((c) => c === 'S' || c === 's').length;
    assert.ok(spikeCount <= 1, `Level ${level.id} spikeCount=${spikeCount} > 1`);

    const portalCount = [...flat].filter((c) => c === 'T').length;
    assert.ok(portalCount === 0 || portalCount === 2, `Level ${level.id} portalCount=${portalCount}`);
  }

  // Every level has a unique layout and progressive mechanics across chapters 2-8
  const uniqueLayouts = new Set(LEVELS.map((l) => l.grid.join('|')));
  assert.equal(uniqueLayouts.size, 32, 'All 32 levels should have distinct handcrafted layouts');
  for (const l of LEVELS.filter((x) => x.chapter === 2 || (x.id >= 11 && x.id <= 20))) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('C'), `Level ${l.id} in Ch.${l.chapter} should feature crumbly dirt walls C`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 3 && x.chapter <= 5)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('K'), `Level ${l.id} in Ch.${l.chapter} should feature cracked rocks K`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 4 && x.chapter <= 5)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('X'), `Level ${l.id} in Ch.${l.chapter} should feature diamond rocks X`);
  }
  for (const l of LEVELS.filter((x) => x.chapter === 6)) {
    assert.ok(l.grid.join('').includes('I'), `Level ${l.id} in Ch.6 should feature Ice slides I`);
  }
  for (const l of LEVELS.filter((x) => x.chapter === 7)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('J') || /[><^v]/.test(flat), `Level ${l.id} in Ch.7 should feature Spring J or Wind`);
  }
  for (const l of LEVELS.filter((x) => x.chapter === 8)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('I') && flat.includes('J') && /[><^v]/.test(flat), `Level ${l.id} in Ch.8 should combine I + J + Wind`);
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
