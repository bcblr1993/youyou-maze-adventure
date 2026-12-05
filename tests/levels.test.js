import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/levels.js';
import { validateLevel } from '../src/levels/validator.js';
import { generateEndlessLevel } from '../src/levels/endlessGenerator.js';

test('all 16 handcrafted levels exist and pass strict 1P/2P solvability validation', () => {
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

test('every level has 1 water pool, at most 1 spike trap, 1..3 stars, valid portals, and keys on levels 5..16', () => {
  for (const level of LEVELS) {
    const flat = level.grid.join('');
    const wCount = [...flat].filter((c) => c === 'W').length;
    assert.equal(wCount, 1, `Level ${level.id} must have strictly 1 water pool W, got ${wCount}`);

    const spikeCount = [...flat].filter((c) => c === 'S' || c === 's').length;
    assert.ok(spikeCount <= 1, `Level ${level.id} must have at most 1 spike trap, got ${spikeCount}`);

    const portalCount = [...flat].filter((c) => c === 'T').length;
    assert.ok(
      portalCount === 0 || portalCount === 2,
      `Level ${level.id} must have 0 or 2 portals, got ${portalCount}`
    );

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

test('endless generator produces 10 valid solvable mazes with 1 pool, at most 1 spike, and 1 key', () => {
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
    const spikes = [...flat].filter((c) => c === 'S' || c === 's').length;
    assert.ok(spikes <= 1, `Endless round ${round} spikeCount=${spikes} > 1`);
  }
});
