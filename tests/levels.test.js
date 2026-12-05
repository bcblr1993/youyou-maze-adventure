import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/levels.js';
import { validateLevel } from '../src/levels/validator.js';
import { generateEndlessLevel } from '../src/levels/endlessGenerator.js';

test('all 20 v2.0 handcrafted levels exist and pass strict 1P/2P solvability validation', () => {
  assert.equal(LEVELS.length, 20);
  for (const level of LEVELS) {
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Level ${level.id} (${level.name}) failed validation: ${result.errors.join('; ')}`
    );
  }
});

test('every v2.0 level has 1 purple magic potion W, 1 key E, 3 stars, <=1 spike trap, and no bombs O', () => {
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

  // Every level has a unique layout and progressive mechanics across chapters 2-5
  const uniqueLayouts = new Set(LEVELS.map((l) => l.grid.join('|')));
  assert.equal(uniqueLayouts.size, 20, 'All 20 levels should have distinct handcrafted layouts');
  for (const l of LEVELS.filter((x) => x.chapter === 2 || x.id >= 11)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('C'), `Level ${l.id} in Ch.${l.chapter} should feature crumbly dirt walls C`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 3)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('K'), `Level ${l.id} in Ch.${l.chapter} should feature cracked rocks K`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 4)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('X'), `Level ${l.id} in Ch.${l.chapter} should feature diamond rocks X`);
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
