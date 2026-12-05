const VALID_CHARS = new Set([
  '#', '.', 'W', 'V', '*', 'S', 'B', 's', 'b', '~', 'O', 'K', 'P', 'm', 'M', 'Y', 'D', 'G', 'E'
]);

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1]
];

export function validateLevel(level) {
  const errors = [];
  const rows = level.grid.length;
  const cols = level.grid[0].length;

  let countY = 0;
  let countD = 0;
  let countG = 0;
  let countW = 0;
  let countE = 0;
  let countStars = 0;
  let startY = null;
  let startD = null;
  let goal = null;
  let keyPos = null;

  for (let r = 0; r < rows; r++) {
    if (level.grid[r].length !== cols) {
      errors.push(`Row ${r} length mismatch`);
    }
    for (let c = 0; c < level.grid[r].length; c++) {
      const ch = level.grid[r][c];
      if (!VALID_CHARS.has(ch)) errors.push(`Invalid char '${ch}' at (${r},${c})`);
      if (ch === 'Y') {
        countY++;
        startY = [r, c];
      } else if (ch === 'D') {
        countD++;
        startD = [r, c];
      } else if (ch === 'G') {
        countG++;
        goal = [r, c];
      } else if (ch === 'W') {
        countW++;
      } else if (ch === 'E') {
        countE++;
        keyPos = [r, c];
      } else if (ch === '*') {
        countStars++;
      }
    }
  }

  if (countY !== 1) errors.push(`Expected 1 Y, got ${countY}`);
  if (countD !== 1) errors.push(`Expected 1 D, got ${countD}`);
  if (countG !== 1) errors.push(`Expected 1 G, got ${countG}`);
  if (countW !== 1) errors.push(`Expected exactly 1 W, got ${countW}`);
  if (countE > 1) errors.push(`Expected 0 or 1 E, got ${countE}`);
  if (countStars < 1 || countStars > 3) errors.push(`Expected 1..3 stars, got ${countStars}`);
  if (errors.length) return { ok: false, errors };

  const grid = level.grid.map((row) => row.split(''));

  function computeReachableFrom(seeds, unlocked) {
    const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
    const queue = [];
    for (const [sr, sc] of seeds) {
      seen[sr][sc] = true;
      queue.push([sr, sc]);
    }
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || seen[nr][nc]) continue;
        const ch = grid[nr][nc];
        if (ch === '#') continue;
        if (ch === 'V' && !unlocked.water) continue;
        if (ch === 'S' && !unlocked.redOff) continue;
        if (ch === 's' && !unlocked.blueOff) continue;
        if ((ch === 'm' || ch === 'M') && !unlocked.gun) continue;
        if (ch === 'K' && !unlocked.brokenK.has(`${nr},${nc}`)) continue;
        seen[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
    return seen;
  }

  const unlocked = {
    water: false,
    redOff: false,
    blueOff: false,
    gun: false,
    brokenK: new Set()
  };

  let changed = true;
  let seenY = null;
  while (changed) {
    changed = false;
    seenY = computeReachableFrom([startY], unlocked);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!seenY[r][c]) continue;
        const ch = grid[r][c];
        if (ch === 'W' && !unlocked.water) {
          unlocked.water = true;
          changed = true;
        }
        if (ch === 'B' && !unlocked.redOff) {
          unlocked.redOff = true;
          changed = true;
        }
        if (ch === 'b' && !unlocked.blueOff) {
          unlocked.blueOff = true;
          changed = true;
        }
        if (ch === 'P' && !unlocked.gun) {
          unlocked.gun = true;
          changed = true;
        }
        if (ch === 'O') {
          for (const [dr, dc] of DIRS) {
            for (let step = 1; step <= 4; step++) {
              const kr = r + dr * step;
              const kc = c + dc * step;
              if (kr < 0 || kr >= rows || kc < 0 || kc >= cols) break;
              const t = grid[kr][kc];
              if (t === 'K') {
                const key = `${kr},${kc}`;
                if (!unlocked.brokenK.has(key)) {
                  unlocked.brokenK.add(key);
                  changed = true;
                }
                break;
              }
              if (t !== '.' && t !== '~' && t !== '*' && t !== 'O' && t !== 'Y' && t !== 'D' && t !== 'E') break;
            }
          }
        }
      }
    }
  }

  if (!seenY[startD[0]][startD[1]]) errors.push('1P: Youyou cannot reach Dad (D)');
  if (!seenY[goal[0]][goal[1]]) errors.push('1P: Youyou cannot reach Goal (G)');
  if (keyPos && !seenY[keyPos[0]][keyPos[1]]) errors.push('1P: Youyou cannot reach Key (E)');

  const seenD = computeReachableFrom([startD], unlocked);
  if (!seenD[goal[0]][goal[1]]) errors.push('2P: Dad cannot reach Goal (G)');

  return { ok: errors.length === 0, errors };
}
