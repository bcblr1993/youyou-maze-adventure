import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/levels.js';
import { validateLevel } from '../src/levels/validator.js';
import { generateEndlessLevel } from '../src/levels/endlessGenerator.js';

test('all 36 handcrafted levels exist across 9 chapters and pass strict 1P/2P solvability validation', () => {
  assert.equal(LEVELS.length, 36);
  for (const level of LEVELS) {
    const result = validateLevel(level);
    assert.equal(
      result.ok,
      true,
      `Level ${level.id} (${level.name}) failed validation: ${result.errors.join('; ')}`
    );
  }
});

test('every level uses pure core mechanics (no ice/spring/wind/bombs) and covers all 6 new storybook themes', () => {
  const newThemes = new Set();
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
    if (level.id >= 21 && level.theme) newThemes.add(level.theme);
  }

  for (const expectedTheme of ['candy', 'forest', 'desert', 'space', 'pirate', 'sakura']) {
    assert.ok(newThemes.has(expectedTheme), `Expected new theme '${expectedTheme}' in levels 21-36`);
  }

  const uniqueLayouts = new Set(LEVELS.map((l) => l.grid.join('|')));
  assert.equal(uniqueLayouts.size, 36, 'All 36 levels should have distinct handcrafted layouts');
  for (const l of LEVELS.filter((x) => x.chapter === 2 || x.id >= 11)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('C'), `Level ${l.id} in Ch.${l.chapter} should feature crumbly dirt walls C`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 3)) {
    const flat = l.grid.join('');
    assert.ok(flat.includes('K'), `Level ${l.id} in Ch.${l.chapter} should feature cracked rocks K`);
  }
  for (const l of LEVELS.filter((x) => x.chapter >= 4 && x.id !== 21)) {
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
