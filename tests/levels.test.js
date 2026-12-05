import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/levels.js';
import { validateLevel } from '../src/levels/validator.js';
import { generateEndlessLevel } from '../src/levels/endlessGenerator.js';

test('all 16 handcrafted levels exist and pass 1P/2P solvability validation', () => {
  assert.equal(LEVELS.length, 16);
  for (const level of LEVELS) {
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Level ${level.id} (${level.name}) failed validation: ${result.errors.join('; ')}`
    );
  }
});

test('every level has strictly 1 water pool, 1..3 stars, and levels 5..16 have a golden key E', () => {
  for (const level of LEVELS) {
    const flat = level.grid.join('');
    const wCount = [...flat].filter((c) => c === 'W').length;
    assert.equal(wCount, 1, `Level ${level.id} must have strictly 1 water pool W, got ${wCount}`);
    const starCount = [...flat].filter((c) => c === '*').length;
    assert.ok(starCount >= 1 && starCount <= 3, `Level ${level.id} starCount=${starCount} out of range`);
    const keyCount = [...flat].filter((c) => c === 'E').length;
    if (level.id >= 5) {
      assert.equal(keyCount, 1, `Level ${level.id} must have 1 golden key E, got ${keyCount}`);
    } else {
      assert.equal(keyCount, 0, `Level ${level.id} should not require key E`);
    }
  }
});

test('endless generator produces 10 valid solvable mazes with 1 pool and 1 key', () => {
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
  }
});
