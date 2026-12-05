const VALID_CHARS = new Set([
  '#', '.', 'W', 'V', '*', 'S', 'B', 's', 'b', '~', 'O', 'K', 'P', 'm', 'M', 'Y', 'D', 'G', 'E', 'T'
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
  let countS = 0;
  let countB = 0;
  let countSmallS = 0;
  let countSmallB = 0;
  let countK = 0;
  let countT = 0;
  let countStars = 0;
  let startY = null;
  let startD = null;
  let goal = null;
  let keyPos = null;
  const portalPositions = [];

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
      } else if (ch === 'S') {
        countS++;
      } else if (ch === 'B') {
        countB++;
      } else if (ch === 's') {
        countSmallS++;
      } else if (ch === 'b') {
        countSmallB++;
      } else if (ch === 'K') {
        countK++;
      } else if (ch === 'T') {
        countT++;
        portalPositions.push([r, c]);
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
  if (countS + countSmallS > 1) {
    errors.push(`Expected at most 1 spike trap (S/s), got ${countS + countSmallS}`);
  }
  if (countS > 0 && countB < 1) errors.push('Red spike S requires red switch B');
  if (countB > 0 && countS < 1) errors.push('Red switch B has no matching red spike S');
  if (countSmallS > 0 && countSmallB < 1) errors.push('Blue spike s requires blue switch b');
  if (countSmallB > 0 && countSmallS < 1) errors.push('Blue switch b has no matching blue spike s');
  if (countT !== 0 && countT !== 2) errors.push(`Expected 0 or 2 portals (T), got ${countT}`);
  if (countStars < 1 || countStars > 3) errors.push(`Expected 1..3 stars, got ${countStars}`);
  if (errors.length) return { ok: false, errors };

  const grid = level.grid.map((row) => row.split(''));

  const portalPartner = (r, c) => {
    for (const [pr, pc] of portalPositions) {
      if (pr !== r || pc !== c) return [pr, pc];
    }
    return null;
  };

  const canBombLandOn = (ch, r, c, unlocked) => {
    if (ch === '.' || ch === '~' || ch === '*' || ch === 'Y' || ch === 'D' || ch === 'E' || ch === 'T') {
      return true;
    }
    if (ch === 'V' && unlocked.water) return true;
    if (ch === 'S' && unlocked.redOff) return true;
    if (ch === 's' && unlocked.blueOff) return true;
    if (ch === 'K' && unlocked.brokenK.has(`${r},${c}`)) return true;
    return false;
  };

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
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const ch = grid[nr][nc];
        if (ch === '#') continue;

        if (ch === 'T') {
          if (!seen[nr][nc]) {
            seen[nr][nc] = true;
            queue.push([nr, nc]);
          }
          const partner = portalPartner(nr, nc);
          if (partner && !seen[partner[0]][partner[1]]) {
            seen[partner[0]][partner[1]] = true;
            queue.push([partner[0], partner[1]]);
          }
          continue;
        }

        if (seen[nr][nc]) continue;
        if (ch === 'V' && !unlocked.water) continue;
        if (ch === 'S' && !unlocked.redOff) continue;
        if (ch === 's' && !unlocked.blueOff) continue;
        if ((ch === 'm' || ch === 'M') && !unlocked.gun) continue;
        if (ch === 'K' && !unlocked.brokenK.has(`${nr},${nc}`)) continue;
        if (ch === 'O' && !unlocked.pushedO.has(`${nr},${nc}`)) continue;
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
    brokenK: new Set(),
    pushedO: new Set()
  };

  let changed = true;
  let seenY = null;
  while (changed) {
    changed = false;
    seenY = computeReachableFrom([startY], unlocked);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = grid[r][c];
        if (ch === 'O') {
          for (const [dr, dc] of DIRS) {
            const ar = r - dr;
            const ac = c - dc;
            if (ar < 0 || ar >= rows || ac < 0 || ac >= cols || !seenY[ar][ac]) continue;

            // 1. 炸弹原本就紧挨着裂纹石头：玩家贴近点亮即可炸开
            for (const [kdr, kdc] of DIRS) {
              const kr = r + kdr;
              const kc = c + kdc;
              if (kr >= 0 && kr < rows && kc >= 0 && kc < cols && grid[kr][kc] === 'K') {
                const key = `${kr},${kc}`;
                if (!unlocked.brokenK.has(key)) {
                  unlocked.brokenK.add(key);
                  changed = true;
                }
                if (!unlocked.pushedO.has(`${r},${c}`)) {
                  unlocked.pushedO.add(`${r},${c}`);
                  changed = true;
                }
              }
            }

            // 2. 玩家站在 (r-dr, c-dc) 沿 (dr, dc) 方向推动炸弹并沿途引爆裂纹石头
            let br = r;
            let bc = c;
            for (let step = 1; step <= 6; step++) {
              const nbr = br + dr;
              const nbc = bc + dc;
              if (nbr < 0 || nbr >= rows || nbc < 0 || nbc >= cols) break;
              if (!canBombLandOn(grid[nbr][nbc], nbr, nbc, unlocked)) break;
              br = nbr;
              bc = nbc;
              if (!unlocked.pushedO.has(`${r},${c}`)) {
                unlocked.pushedO.add(`${r},${c}`);
                changed = true;
              }
              for (const [kdr, kdc] of DIRS) {
                const kr = br + kdr;
                const kc = bc + kdc;
                if (kr >= 0 && kr < rows && kc >= 0 && kc < cols && grid[kr][kc] === 'K') {
                  const key = `${kr},${kc}`;
                  if (!unlocked.brokenK.has(key)) {
                    unlocked.brokenK.add(key);
                    changed = true;
                  }
                }
              }
            }
          }
          continue;
        }

        if (!seenY[r][c]) continue;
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
      }
    }
  }

  if (countS > 0 && !unlocked.redOff) errors.push('Red switch B is unreachable (red spike S stuck)');
  if (countSmallS > 0 && !unlocked.blueOff) errors.push('Blue switch b is unreachable (blue spike s stuck)');
  if (unlocked.brokenK.size < countK) {
    errors.push(`Not all cracked rocks K can be broken (${unlocked.brokenK.size}/${countK})`);
  }

  const unreachable = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== '#' && !seenY[r][c]) {
        unreachable.push(`${grid[r][c]}(${r},${c})`);
      }
    }
  }
  if (unreachable.length) {
    errors.push(`Unreachable non-wall cells: ${unreachable.join(', ')}`);
  }

  if (!seenY[startD[0]][startD[1]]) errors.push('1P: Youyou cannot reach Dad (D)');
  if (!seenY[goal[0]][goal[1]]) errors.push('1P: Youyou cannot reach Goal (G)');
  if (keyPos && !seenY[keyPos[0]][keyPos[1]]) errors.push('1P: Youyou cannot reach Key (E)');

  const seenD = computeReachableFrom([startD], unlocked);
  if (!seenD[goal[0]][goal[1]]) errors.push('2P: Dad cannot reach Goal (G)');

  return { ok: errors.length === 0, errors };
}
