export const BOTTLE_CAPACITY = 4;

export const POTION_COLORS = {
  pink: { hex: '#fb4f79', light: '#ffb3c7', deep: '#c81e53', foam: '#ffe4ec', name: '草莓粉', motif: 'heart' },
  gold: { hex: '#fbbf24', light: '#fef08a', deep: '#d97706', foam: '#fefce8', name: '柠檬黄', motif: 'sun' },
  sky: { hex: '#22b8f0', light: '#a5f3fc', deep: '#0369a1', foam: '#ecfeff', name: '天空蓝', motif: 'drop' },
  mint: { hex: '#18c98a', light: '#86efac', deep: '#047857', foam: '#ecfdf5', name: '薄荷绿', motif: 'clover' },
  grape: { hex: '#9b6bff', light: '#ddd6fe', deep: '#5b21b6', foam: '#f5f3ff', name: '葡萄紫', motif: 'moon' },
  tangerine: { hex: '#fb8524', light: '#fed7aa', deep: '#c2410c', foam: '#fff7ed', name: '蜜橙橘', motif: 'star' },
  cobalt: { hex: '#3b82f6', light: '#bfdbfe', deep: '#1d4ed8', foam: '#eff6ff', name: '宝石蓝', motif: 'diamond' },
  magenta: { hex: '#e855f7', light: '#f5d0fe', deep: '#9316a8', foam: '#fdf4ff', name: '火龙果粉', motif: 'flower' },
  lime: { hex: '#8ee024', light: '#e4fc9a', deep: '#4d7c0f', foam: '#f7fee7', name: '青苹果绿', motif: 'spark' },
  teal: { hex: '#14ccb8', light: '#99f6e4', deep: '#0f766e', foam: '#f0fdfa', name: '孔雀青', motif: 'berry' }
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function countTopRun(bottle) {
  if (!bottle || bottle.length === 0) return 0;
  const top = bottle[bottle.length - 1];
  let count = 1;
  for (let i = bottle.length - 2; i >= 0 && bottle[i] === top; i--) count++;
  return count;
}

export function isSingleColor(bottle) {
  if (!bottle || bottle.length === 0) return true;
  const first = bottle[0];
  return bottle.every((c) => c === first);
}

export function isBottleComplete(bottle) {
  return bottle && bottle.length === BOTTLE_CAPACITY && isSingleColor(bottle);
}

export function isWaterSortSolved(bottles) {
  return bottles.every((b) => b.length === 0 || isBottleComplete(b));
}

export function canPour(src, dst) {
  if (!src || !dst || src.length === 0 || dst.length >= BOTTLE_CAPACITY) return false;
  if (dst.length === 0) return true;
  return src[src.length - 1] === dst[dst.length - 1];
}

export function applyPour(bottles, fromIdx, toIdx) {
  const next = bottles.map((b) => b.slice());
  const src = next[fromIdx];
  const dst = next[toIdx];
  if (!canPour(src, dst)) return null;
  const color = src[src.length - 1];
  let moved = 0;
  while (src.length > 0 && dst.length < BOTTLE_CAPACITY && src[src.length - 1] === color) {
    dst.push(src.pop());
    moved++;
  }
  return { bottles: next, color, count: moved };
}

export function validateWaterSortPuzzle(bottles) {
  const errors = [];
  if (!Array.isArray(bottles) || bottles.length < 3) {
    return { ok: false, errors: ['Expected at least 3 bottles'] };
  }
  const counts = {};
  for (let i = 0; i < bottles.length; i++) {
    const b = bottles[i];
    if (!Array.isArray(b) || b.length > BOTTLE_CAPACITY) {
      errors.push(`Bottle ${i} invalid length ${b?.length}`);
      continue;
    }
    for (const c of b) {
      if (!POTION_COLORS[c]) errors.push(`Unknown color ${c}`);
      counts[c] = (counts[c] || 0) + 1;
    }
  }
  for (const [col, cnt] of Object.entries(counts)) {
    if (cnt !== BOTTLE_CAPACITY) {
      errors.push(`Color ${col} count=${cnt}, expected ${BOTTLE_CAPACITY}`);
    }
  }
  if (isWaterSortSolved(bottles)) errors.push('Puzzle is already solved');
  return { ok: errors.length === 0, errors };
}

function canonicalKey(bottles) {
  return bottles
    .map((b) => b.join(','))
    .sort()
    .join('|');
}

function scoreState(bottles) {
  // Higher is closer to solved: count uniform prefix run lengths & empty bottles
  let score = 0;
  for (const b of bottles) {
    if (b.length === 0) {
      score += 6;
      continue;
    }
    const base = b[0];
    let run = 0;
    while (run < b.length && b[run] === base) run++;
    score += run * run;
    if (run === BOTTLE_CAPACITY) score += 16;
  }
  return score;
}

export function solveWaterSort(bottles, maxNodes = 45000) {
  if (isWaterSortSolved(bottles)) {
    return { solvable: true, moves: [], firstMove: null };
  }

  const visited = new Set([canonicalKey(bottles)]);
  let bestResult = null;

  // Bounded greedy best-first search
  const pq = [{ bottles: bottles.map((b) => b.slice()), moves: [], score: scoreState(bottles) }];
  let expanded = 0;

  while (pq.length > 0 && expanded < maxNodes) {
    // Pick highest heuristic score (with slight preference for shorter move chains)
    let bestIdx = 0;
    let bestVal = pq[0].score - pq[0].moves.length * 0.6;
    for (let i = 1; i < pq.length; i++) {
      const val = pq[i].score - pq[i].moves.length * 0.6;
      if (val > bestVal) {
        bestVal = val;
        bestIdx = i;
      }
    }
    const cur = pq.splice(bestIdx, 1)[0];
    expanded++;

    const n = cur.bottles.length;
    for (let i = 0; i < n; i++) {
      const src = cur.bottles[i];
      if (src.length === 0 || isBottleComplete(src)) continue;
      const srcSingle = isSingleColor(src);
      let usedEmpty = false;

      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dst = cur.bottles[j];
        if (!canPour(src, dst)) continue;
        if (dst.length === 0) {
          if (srcSingle || usedEmpty) continue;
          usedEmpty = true;
        }
        // Only allow full group transfer (applyPour moves entire matching top run);
        // skip pointless pour if dst space < top run unless src still has room? Actually applyPour is valid if dst can fit >=1,
        // wait splitting across two matching partial bottles can be valid in hard puzzles so allow!

        const poured = applyPour(cur.bottles, i, j);
        if (!poured) continue;

        const nextMoves = cur.moves.concat({ from: i, to: j });
        if (isWaterSortSolved(poured.bottles)) {
          bestResult = {
            solvable: true,
            moves: nextMoves,
            firstMove: nextMoves[0]
          };
          return bestResult;
        }

        const key = canonicalKey(poured.bottles);
        if (!visited.has(key)) {
          visited.add(key);
          pq.push({
            bottles: poured.bottles,
            moves: nextMoves,
            score: scoreState(poured.bottles)
          });
        }
      }
    }

    if (pq.length > 4000) {
      pq.sort((a, b) => b.score - b.moves.length * 0.6 - (a.score - a.moves.length * 0.6));
      pq.length = 2000;
    }
  }

  return { solvable: false, moves: [], firstMove: null };
}

const COLOR_KEYS = Object.keys(POTION_COLORS);

export function generateWaterSortPuzzle({
  numColors = 4,
  emptyBottles = 2,
  seed = 1,
  tier = 1,
  minMoves = null,
  maxMoves = null,
  attempts = 240
} = {}) {
  const rand = mulberry32(seed);
  const colors = COLOR_KEYS.slice(0, Math.min(COLOR_KEYS.length, numColors));
  const targetMin = minMoves ?? (tier === 1 ? 2 : numColors);
  const targetMax = maxMoves ?? 99;

  for (let attempt = 0; attempt < attempts; attempt++) {
    let pool;
    if (tier === 1 && numColors <= 3) {
      // Gentle chunked pairs for youngest 3-4yo kids
      const chunks = [];
      for (const c of colors) {
        chunks.push([c, c], [c, c]);
      }
      for (let i = chunks.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [chunks[i], chunks[j]] = [chunks[j], chunks[i]];
      }
      pool = [];
      for (let i = 0; i < numColors; i++) {
        pool.push([...chunks[i * 2], ...chunks[i * 2 + 1]]);
      }
    } else {
      const flat = [];
      for (const c of colors) {
        for (let k = 0; k < BOTTLE_CAPACITY; k++) flat.push(c);
      }
      for (let i = flat.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [flat[i], flat[j]] = [flat[j], flat[i]];
      }
      pool = [];
      for (let i = 0; i < numColors; i++) {
        pool.push(flat.slice(i * BOTTLE_CAPACITY, (i + 1) * BOTTLE_CAPACITY));
      }
    }

    for (let e = 0; e < emptyBottles; e++) pool.push([]);

    if (isWaterSortSolved(pool)) continue;
    if (pool.some((b) => isBottleComplete(b))) continue;

    const res = solveWaterSort(pool, 20000);
    if (res.solvable && res.moves.length >= targetMin && res.moves.length <= targetMax) {
      return { bottles: pool, par: res.moves.length };
    }
  }

  return null;
}
