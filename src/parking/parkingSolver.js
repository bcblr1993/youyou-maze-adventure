export const PARKING_GRID_SIZE = 6;
export const PARKING_EXIT_ROW = 2;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function validateParkingBoard(cars) {
  const errors = [];
  if (!Array.isArray(cars) || cars.length === 0) {
    return { ok: false, errors: ['Cars array must be non-empty'] };
  }

  const grid = Array.from({ length: PARKING_GRID_SIZE }, () => Array(PARKING_GRID_SIZE).fill(null));
  const seenIds = new Set();
  let hasHero = false;

  for (const car of cars) {
    if (!car || !car.id) {
      errors.push('Car missing id');
      continue;
    }
    if (seenIds.has(car.id)) errors.push(`Duplicate car id: ${car.id}`);
    seenIds.add(car.id);

    if (car.dir !== 'h' && car.dir !== 'v') {
      errors.push(`Car ${car.id} invalid dir: ${car.dir}`);
      continue;
    }
    if (car.len !== 2 && car.len !== 3) {
      errors.push(`Car ${car.id} invalid len: ${car.len}`);
      continue;
    }

    if (car.id === 'hero') {
      hasHero = true;
      if (car.dir !== 'h' || car.len !== 2 || car.r !== PARKING_EXIT_ROW) {
        errors.push(`Hero car must be dir='h', len=2, r=${PARKING_EXIT_ROW}`);
      }
    }

    for (let k = 0; k < car.len; k++) {
      const rr = car.dir === 'v' ? car.r + k : car.r;
      const cc = car.dir === 'h' ? car.c + k : car.c;
      if (rr < 0 || rr >= PARKING_GRID_SIZE || cc < 0 || cc >= PARKING_GRID_SIZE) {
        errors.push(`Car ${car.id} out of bounds at (${rr},${cc})`);
        break;
      }
      if (grid[rr][cc]) {
        errors.push(`Overlap at (${rr},${cc}) between ${grid[rr][cc]} and ${car.id}`);
      } else {
        grid[rr][cc] = car.id;
      }
    }
  }

  if (!hasHero) errors.push('Missing hero car');
  return { ok: errors.length === 0, errors };
}

function buildOccupancy(cars, coords) {
  const grid = new Int8Array(36).fill(-1);
  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    const pos = coords[i];
    if (car.dir === 'h') {
      const base = car.r * 6;
      for (let k = 0; k < car.len; k++) grid[base + pos + k] = i;
    } else {
      for (let k = 0; k < car.len; k++) grid[(pos + k) * 6 + car.c] = i;
    }
  }
  return grid;
}

export function getCarBounds(cars, carIndex) {
  const car = cars[carIndex];
  const grid = new Int8Array(36).fill(-1);
  for (let i = 0; i < cars.length; i++) {
    if (i === carIndex) continue;
    const o = cars[i];
    if (o.dir === 'h') {
      for (let k = 0; k < o.len; k++) grid[o.r * 6 + o.c + k] = i;
    } else {
      for (let k = 0; k < o.len; k++) grid[(o.r + k) * 6 + o.c] = i;
    }
  }

  const pos = car.dir === 'h' ? car.c : car.r;
  let minPos = pos;
  let maxPos = pos;
  if (car.dir === 'h') {
    while (minPos > 0 && grid[car.r * 6 + minPos - 1] === -1) minPos--;
    while (maxPos + car.len < 6 && grid[car.r * 6 + maxPos + car.len] === -1) maxPos++;
  } else {
    while (minPos > 0 && grid[(minPos - 1) * 6 + car.c] === -1) minPos--;
    while (maxPos + car.len < 6 && grid[(maxPos + car.len) * 6 + car.c] === -1) maxPos++;
  }
  return { minPos, maxPos };
}

export function getBlockingCarId(cars, carIndex, dirSign = 1) {
  if (!Array.isArray(cars) || carIndex < 0 || carIndex >= cars.length) return null;
  const car = cars[carIndex];
  const grid = Array.from({ length: PARKING_GRID_SIZE }, () => Array(PARKING_GRID_SIZE).fill(null));
  for (let i = 0; i < cars.length; i++) {
    if (i === carIndex) continue;
    const o = cars[i];
    for (let k = 0; k < o.len; k++) {
      const rr = o.dir === 'v' ? o.r + k : o.r;
      const cc = o.dir === 'h' ? o.c + k : o.c;
      if (rr >= 0 && rr < PARKING_GRID_SIZE && cc >= 0 && cc < PARKING_GRID_SIZE) {
        grid[rr][cc] = o.id;
      }
    }
  }

  if (car.dir === 'h') {
    const checkCol = dirSign < 0 ? car.c - 1 : car.c + car.len;
    if (checkCol < 0 || checkCol >= PARKING_GRID_SIZE) return null;
    return grid[car.r]?.[checkCol] || null;
  }

  const checkRow = dirSign < 0 ? car.r - 1 : car.r + car.len;
  if (checkRow < 0 || checkRow >= PARKING_GRID_SIZE) return null;
  return grid[checkRow]?.[car.c] || null;
}

export function isHeroExitClear(cars) {
  if (!Array.isArray(cars)) return false;
  const heroIdx = cars.findIndex((c) => c.id === 'hero');
  if (heroIdx < 0) return false;
  const bounds = getCarBounds(cars, heroIdx);
  return bounds.maxPos === 4;
}

export function solveParking(cars, maxStates = 60000) {
  const heroIdx = cars.findIndex((c) => c.id === 'hero');
  if (heroIdx < 0) return { solvable: false, minMoves: -1, firstMove: null, solution: [] };

  const startCoords = cars.map((c) => (c.dir === 'h' ? c.c : c.r));
  if (startCoords[heroIdx] === 4) {
    return { solvable: true, minMoves: 0, firstMove: null, solution: [] };
  }

  const encode = (coords) => coords.join(',');
  const startKey = encode(startCoords);
  const visited = new Set([startKey]);

  const queue = [{ coords: startCoords, firstMove: null, depth: 0, prevIdx: -1, move: null }];
  let head = 0;

  while (head < queue.length && visited.size <= maxStates) {
    const node = queue[head];
    const { coords, depth } = node;
    const grid = buildOccupancy(cars, coords);

    for (let i = 0; i < cars.length; i++) {
      const car = cars[i];
      const pos = coords[i];

      if (car.dir === 'h') {
        const base = car.r * 6;
        // Slide left
        for (let np = pos - 1; np >= 0 && grid[base + np] === -1; np--) {
          const nextCoords = coords.slice();
          nextCoords[i] = np;
          const key = encode(nextCoords);
          if (!visited.has(key)) {
            visited.add(key);
            const mv = { id: car.id, delta: np - pos, target: np };
            const firstMove = node.firstMove || mv;
            queue.push({ coords: nextCoords, firstMove, depth: depth + 1, prevIdx: head, move: mv });
          }
        }
        // Slide right
        for (let np = pos + 1; np + car.len <= 6 && grid[base + np + car.len - 1] === -1; np++) {
          const nextCoords = coords.slice();
          nextCoords[i] = np;
          const mv = { id: car.id, delta: np - pos, target: np };
          const firstMove = node.firstMove || mv;
          if (i === heroIdx && np === 4) {
            const solution = [mv];
            let cur = head;
            while (cur > 0) {
              solution.unshift(queue[cur].move);
              cur = queue[cur].prevIdx;
            }
            return {
              solvable: true,
              minMoves: depth + 1,
              firstMove,
              solution
            };
          }
          const key = encode(nextCoords);
          if (!visited.has(key)) {
            visited.add(key);
            queue.push({ coords: nextCoords, firstMove, depth: depth + 1, prevIdx: head, move: mv });
          }
        }
      } else {
        // Vertical slide up
        for (let np = pos - 1; np >= 0 && grid[np * 6 + car.c] === -1; np--) {
          const nextCoords = coords.slice();
          nextCoords[i] = np;
          const key = encode(nextCoords);
          if (!visited.has(key)) {
            visited.add(key);
            const mv = { id: car.id, delta: np - pos, target: np };
            queue.push({
              coords: nextCoords,
              firstMove: node.firstMove || mv,
              depth: depth + 1,
              prevIdx: head,
              move: mv
            });
          }
        }
        // Vertical slide down
        for (let np = pos + 1; np + car.len <= 6 && grid[(np + car.len - 1) * 6 + car.c] === -1; np++) {
          const nextCoords = coords.slice();
          nextCoords[i] = np;
          const key = encode(nextCoords);
          if (!visited.has(key)) {
            visited.add(key);
            const mv = { id: car.id, delta: np - pos, target: np };
            queue.push({
              coords: nextCoords,
              firstMove: node.firstMove || mv,
              depth: depth + 1,
              prevIdx: head,
              move: mv
            });
          }
        }
      }
    }

    head++;
  }

  return { solvable: false, minMoves: -1, firstMove: null, solution: [] };
}

const SHORT_TYPES = ['police', 'ambulance', 'taxi', 'icecream', 'excavator', 'mint', 'purple'];
const LONG_TYPES = ['firetruck', 'schoolbus', 'rainbowbus', 'truck'];

export function generateParkingPuzzle({
  seed = 1,
  minCars = 6,
  maxCars = 10,
  minMoves = 5,
  maxMoves = 14,
  attempts = 260
} = {}) {
  const rand = mulberry32(seed);

  for (let a = 0; a < attempts; a++) {
    const grid = new Int8Array(36).fill(0);
    const heroC = Math.floor(rand() * 3); // 0..2
    grid[PARKING_EXIT_ROW * 6 + heroC] = 1;
    grid[PARKING_EXIT_ROW * 6 + heroC + 1] = 1;

    const cars = [{ id: 'hero', type: 'hero', dir: 'h', r: PARKING_EXIT_ROW, c: heroC, len: 2 }];
    const targetCount = minCars + Math.floor(rand() * (maxCars - minCars + 1));

    for (let tries = 0; tries < 90 && cars.length < targetCount; tries++) {
      const dir = rand() < 0.5 ? 'h' : 'v';
      const len = rand() < 0.34 ? 3 : 2;
      // Avoid placing another horizontal car on exit row blocking hero permanently
      let r, c;
      if (dir === 'h') {
        r = Math.floor(rand() * 6);
        if (r === PARKING_EXIT_ROW) continue;
        c = Math.floor(rand() * (7 - len));
      } else {
        r = Math.floor(rand() * (7 - len));
        c = Math.floor(rand() * 6);
      }

      let free = true;
      for (let k = 0; k < len; k++) {
        const rr = dir === 'v' ? r + k : r;
        const cc = dir === 'h' ? c + k : c;
        if (grid[rr * 6 + cc]) {
          free = false;
          break;
        }
      }
      if (!free) continue;

      for (let k = 0; k < len; k++) {
        const rr = dir === 'v' ? r + k : r;
        const cc = dir === 'h' ? c + k : c;
        grid[rr * 6 + cc] = 1;
      }

      const pool = len === 3 ? LONG_TYPES : SHORT_TYPES;
      const type = pool[Math.floor(rand() * pool.length)];
      cars.push({
        id: `c${cars.length}`,
        type,
        dir,
        r,
        c,
        len
      });
    }

    if (cars.length < minCars) continue;
    const solved = solveParking(cars, 15000);
    if (solved.solvable && solved.minMoves >= minMoves && solved.minMoves <= maxMoves) {
      return { cars, par: solved.minMoves };
    }
  }

  return null;
}
