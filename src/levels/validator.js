const VALID_CHARS = new Set([
  '#', '.', 'W', 'V', '*', 'S', 'B', 's', 'b', '~', 'C', 'K', 'X', 'L', 'P', 'm', 'M', 'Y', 'D', 'G', 'E', 'T',
  'I', 'J', '>', '<', '^', 'v'
]);

const isWindAllowed = (ch, dr, dc) => {
  if (ch === '>') return dr === 0 && dc === 1;
  if (ch === '<') return dr === 0 && dc === -1;
  if (ch === '^') return dr === -1 && dc === 0;
  if (ch === 'v') return dr === 1 && dc === 0;
  return true;
};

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
  if (countW !== 1) errors.push(`Expected strictly 1 W (purple potion), got ${countW}`);
  if (countE !== 1) errors.push(`Expected strictly 1 golden key E, got ${countE}`);
  if (countS + countSmallS > 1) {
    errors.push(`Expected at most 1 spike trap (S/s), got ${countS + countSmallS}`);
  }
  if (countS > 0 && countB < 1) errors.push('Red spike S requires red switch B');
  if (countB > 0 && countS < 1) errors.push('Red switch B has no matching red spike S');
  if (countSmallS > 0 && countSmallB < 1) errors.push('Blue spike s requires blue switch b');
  if (countSmallB > 0 && countSmallS < 1) errors.push('Blue switch b has no matching blue spike s');
  if (countT !== 0 && countT !== 2) errors.push(`Expected 0 or 2 portals (T), got ${countT}`);
  if (countStars !== 3) errors.push(`Expected 3 stars for 3-star progression, got ${countStars}`);
  if (errors.length) return { ok: false, errors };

  const grid = level.grid.map((row) => row.split(''));

  for (const [tr, tc] of portalPositions) {
    let deg = 0;
    for (const [dr, dc] of DIRS) {
      const nr = tr + dr;
      const nc = tc + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== '#') deg++;
    }
    if (deg !== 1) {
      errors.push(`Portal T at (${tr},${tc}) should sit in a clean alcove (deg=${deg})`);
    }
  }
  if (errors.length) return { ok: false, errors };

  const portalPartner = (r, c) => {
    for (const [pr, pc] of portalPositions) {
      if (pr !== r || pc !== c) return [pr, pc];
    }
    return null;
  };

  function computeReachableFrom(seeds, unlocked) {
    const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
    const queue = [];
    for (const [sr, sc] of seeds) {
      seen[sr][sc] = true;
      queue.push([sr, sc]);
    }
    const isBlockedCell = (ch) =>
      ch === '#' ||
      (ch === 'V' && !unlocked.water) ||
      (ch === 'S' && !unlocked.redOff) ||
      (ch === 's' && !unlocked.blueOff) ||
      (ch === 'm' && !unlocked.gun) ||
      (ch === 'M' && !(unlocked.gun && unlocked.stars.size >= 3)) ||
      (ch === 'C' && !unlocked.gun) ||
      (ch === 'K' && !unlocked.drill) ||
      (ch === 'X' && !(unlocked.gun && unlocked.drill));

    const isSpringObstacle = (ch) =>
      ch === '#' ||
      ch === 'V' ||
      ch === 'C' ||
      ch === 'K' ||
      ch === 'X' ||
      (ch === 'S' && !unlocked.redOff) ||
      (ch === 's' && !unlocked.blueOff) ||
      ch === 'm' ||
      ch === 'M';

    const canSlideStep = (r, c, dr, dc) => {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
      const ch = grid[r][c];
      if (
        ch === '#' ||
        ch === 'V' ||
        ch === 'C' ||
        ch === 'K' ||
        ch === 'X' ||
        (ch === 'S' && !unlocked.redOff) ||
        (ch === 's' && !unlocked.blueOff) ||
        ch === 'm' ||
        ch === 'M'
      ) {
        return false;
      }
      return isWindAllowed(ch, dr, dc);
    };

    const enqueueDest = (destR, destC, dr, dc) => {
      let cr = destR;
      let cc = destC;
      const passed = [[cr, cc]];
      if (grid[cr][cc] === 'I') {
        let steps = 0;
        while (grid[cr][cc] === 'I' && steps < rows * cols) {
          const sr = cr + dr;
          const sc = cc + dc;
          if (!canSlideStep(sr, sc, dr, dc)) break;
          cr = sr;
          cc = sc;
          steps++;
          passed.push([cr, cc]);
          if (grid[cr][cc] === 'T') break;
        }
      }
      const needPush = !seen[cr][cc];
      for (const [pr, pc] of passed) seen[pr][pc] = true;
      if (grid[cr][cc] === 'T') {
        const partner = portalPartner(cr, cc);
        if (partner && !seen[partner[0]][partner[1]]) {
          seen[partner[0]][partner[1]] = true;
          queue.push([partner[0], partner[1]]);
        }
        return;
      }
      if (needPush) queue.push([cr, cc]);
    };

    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const ch = grid[nr][nc];

        // 弹簧蘑菇跳板 J
        if (grid[r][c] === 'J' && isSpringObstacle(ch)) {
          const lr = r + dr * 2;
          const lc = c + dc * 2;
          if (canSlideStep(lr, lc, dr, dc)) {
            enqueueDest(lr, lc, dr, dc);
          }
          continue;
        }

        if (ch === '#') continue;
        if (!isWindAllowed(ch, dr, dc)) continue;

        if (ch === 'I') {
          enqueueDest(nr, nc, dr, dc);
          continue;
        }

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
        if (isBlockedCell(ch)) continue;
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
    drill: false,
    stars: new Set()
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
        if (ch === 'L' && !unlocked.drill) {
          unlocked.drill = true;
          changed = true;
        }
        if (ch === '*' && !unlocked.stars.has(`${r},${c}`)) {
          unlocked.stars.add(`${r},${c}`);
          changed = true;
        }
      }
    }
  }

  if (countS > 0 && !unlocked.redOff) errors.push('Red switch B is unreachable (red spike S stuck)');
  if (countSmallS > 0 && !unlocked.blueOff) errors.push('Blue switch b is unreachable (blue spike s stuck)');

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
