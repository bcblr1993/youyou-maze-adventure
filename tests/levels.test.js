import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/levels.js';
import { validateLevel } from '../src/levels/validator.js';
import { generateEndlessLevel } from '../src/levels/endlessGenerator.js';

test('all 12 handcrafted levels exist and pass 1P/2P solvability validation', () => {
  assert.equal(LEVELS.length, 12);
  for (const level of LEVELS) {
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Level ${level.id} (${level.name}) failed validation: ${result.errors.join('; ')}`
    );
  }
});

test('every level has at least one water pool and 1..3 stars', () => {
  for (const level of LEVELS) {
    const flat = level.grid.join('');
    assert.ok(flat.includes('W'), `Level ${level.id} must include a water pool W`);
    const starCount = [...flat].filter((c) => c === '*').length;
    assert.ok(starCount >= 1 && starCount <= 3, `Level ${level.id} starCount=${starCount} out of range`);
  }
});

test('endless generator produces 10 valid solvable mazes', () => {
  for (let round = 1; round <= 10; round++) {
    const level = generateEndlessLevel(round);
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Endless round ${round} failed validation: ${result.errors.join('; ')}`
    );
  }
});
