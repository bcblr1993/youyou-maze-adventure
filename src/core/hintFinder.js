import { DIRS } from './constants.js';

function _findPortalPartner(state, r, c) {
  for (let rr = 0; rr < state.rows; rr++) {
    for (let cc = 0; cc < state.cols; cc++) {
      if ((rr !== r || cc !== c) && state.grid[rr][cc] === 'T') {
        return { r: rr, c: cc };
      }
    }
  }
  return null;
}

function _isBlockingMonster(state, r, c, hasGun, effStars) {
  const mon = state.monsters?.find((m) => m.hp > 0 && m.r === r && m.c === c);
  if (!mon) return false;
  if (hasGun && (mon.type === 'm' || effStars >= 3)) return false;
  return true;
}

export function bfsPath(
  state,
  startR,
  startC,
  isTarget,
  allowMonsters = false,
  allowTargetTile = false,
  playerWater = null,
  options = {}
) {
  const water = playerWater !== null ? playerWater : state.youyou.water;
  const hasGun = !!options.hasGun;
  const hasDrill = !!options.hasDrill;
  const hasSuperDrill = !!options.hasSuperDrill;
  const effStars = options.effStars ?? 0;
  const allowKillableMonsters = !!options.allowKillableMonsters;

  const visited = Array.from({ length: state.rows }, () => Array(state.cols).fill(false));
  const parent = Array.from({ length: state.rows }, () => Array(state.cols).fill(null));
  const q = [[startR, startC]];
  visited[startR][startC] = true;

  while (q.length) {
    const [r, c] = q.shift();
    if (!(r === startR && c === startC) && isTarget(r, c)) {
      const path = [];
      let curR = r;
      let curC = c;
      while (!(curR === startR && curC === startC)) {
        const node = parent[curR][curC];
        if (!node) break;
        path.unshift({ r: node.stepR, c: node.stepC });
        curR = node.r;
        curC = node.c;
      }
      return path;
    }

    for (const d of Object.values(DIRS)) {
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) continue;
      const ch = state.grid[nr][nc];
      const goalHere = allowTargetTile && isTarget(nr, nc);
      if (ch === '#') continue;

      if (ch === 'T' && !goalHere) {
        const partner = _findPortalPartner(state, nr, nc);
        if (partner && !visited[partner.r][partner.c]) {
          visited[partner.r][partner.c] = true;
          parent[partner.r][partner.c] = { r, c, stepR: nr, stepC: nc };
          q.push([partner.r, partner.c]);
        }
        continue;
      }

      if (visited[nr][nc]) continue;
      if (!goalHere) {
        if (ch === 'C' && !hasGun && !hasSuperDrill) continue;
        if (ch === 'K' && !hasDrill && !hasSuperDrill) continue;
        if (ch === 'X' && !hasSuperDrill) continue;
        if (ch === 'V' && water < 1 && !isTarget(nr, nc)) continue;
        if (ch === 'S' && !state.redSpikesOff) continue;
        if (ch === 's' && !state.blueSpikesOff) continue;
        if (!allowMonsters) {
          if (allowKillableMonsters) {
            if (_isBlockingMonster(state, nr, nc, hasGun, effStars)) continue;
          } else if (state.monsters.some((m) => m.hp > 0 && m.r === nr && m.c === nc)) {
            continue;
          }
        }
      }

      visited[nr][nc] = true;
      parent[nr][nc] = { r, c, stepR: nr, stepC: nc };
      q.push([nr, nc]);
    }
  }
  return null;
}

export function findWalkPath(state, startR, startC, targetR, targetC, playerWater = 0, options = {}) {
  if (!state || (startR === targetR && startC === targetC)) {
    return { path: [], exact: true, dest: { r: targetR, c: targetC } };
  }

  const hasGun = !!options.hasGun;
  const hasDrill = !!options.hasDrill;
  const hasSuperDrill = !!options.hasSuperDrill;
  const effStars = options.effStars ?? 0;
  const startW = Math.max(0, Math.min(4, playerWater || 0));
  const startKey = `${startR},${startC},${startW}`;
  const bestCost = new Map([[startKey, 0]]);
  const parent = new Map();
  const nodes = [{ r: startR, c: startC, w: startW, cost: 0, key: startKey }];

  const reconstruct = (endKey) => {
    const path = [];
    let cur = endKey;
    while (cur && cur !== startKey) {
      const link = parent.get(cur);
      if (!link) break;
      path.unshift({ r: link.stepR, c: link.stepC });
      cur = link.prevKey;
    }
    return path;
  };

  while (nodes.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < nodes.length; i++) {
      if (nodes[i].cost < nodes[bestIdx].cost) bestIdx = i;
    }
    const cur = nodes.splice(bestIdx, 1)[0];
    if (cur.cost > (bestCost.get(cur.key) ?? Infinity)) continue;

    if (cur.key !== startKey && cur.r === targetR && cur.c === targetC) {
      return {
        path: reconstruct(cur.key),
        exact: true,
        dest: { r: targetR, c: targetC }
      };
    }

    for (const d of Object.values(DIRS)) {
      const nr = cur.r + d.dr;
      const nc = cur.c + d.dc;
      if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) continue;

      const ch = state.grid[nr][nc];
      if (ch === '#') continue;

      const isGoalTile = nr === targetR && nc === targetC;

      if (ch === 'T' && !isGoalTile) {
        const partner = _findPortalPartner(state, nr, nc);
        if (partner) {
          const nextCost = cur.cost + 2;
          const pKey = `${partner.r},${partner.c},${cur.w}`;
          if (nextCost < (bestCost.get(pKey) ?? Infinity)) {
            bestCost.set(pKey, nextCost);
            parent.set(pKey, { prevKey: cur.key, stepR: nr, stepC: nc });
            nodes.push({ r: partner.r, c: partner.c, w: cur.w, cost: nextCost, key: pKey });
          }
          continue;
        }
      }

      let nw = cur.w;
      let stepCost = 1;
      if (ch === 'V') {
        if (cur.w >= 1) {
          nw = cur.w - 1;
          stepCost = 20;
        } else if (isGoalTile && cur.key === startKey) {
          stepCost = 20;
        } else {
          continue;
        }
      }

      if (ch === 'C') {
        if (hasGun || hasSuperDrill) {
          stepCost = 2;
        } else if (!isGoalTile) {
          continue;
        }
      }

      if (ch === 'K') {
        if (hasDrill || hasSuperDrill) {
          stepCost = 2;
        } else if (!isGoalTile) {
          continue;
        }
      }

      if (ch === 'X') {
        if (hasSuperDrill) {
          stepCost = 2;
        } else if (!isGoalTile) {
          continue;
        }
      }

      if (!isGoalTile) {
        if (ch === 'S' && !state.redSpikesOff) continue;
        if (ch === 's' && !state.blueSpikesOff) continue;
        if (_isBlockingMonster(state, nr, nc, hasGun, effStars)) continue;
        if (state.monsters?.some((m) => m.hp > 0 && m.r === nr && m.c === nc)) {
          stepCost += 3;
        }
      }

      const nextCost = cur.cost + stepCost;
      const nKey = `${nr},${nc},${nw}`;
      if (nextCost < (bestCost.get(nKey) ?? Infinity)) {
        bestCost.set(nKey, nextCost);
        parent.set(nKey, { prevKey: cur.key, stepR: nr, stepC: nc });
        nodes.push({ r: nr, c: nc, w: nw, cost: nextCost, key: nKey });
      }
    }
  }

  const startDist = Math.abs(startR - targetR) + Math.abs(startC - targetC);
  let fallbackKey = null;
  let fallbackDest = null;
  let fallbackScore = null;

  for (const [key, cost] of bestCost.entries()) {
    if (key === startKey) continue;
    const [rStr, cStr] = key.split(',');
    const r = Number(rStr);
    const c = Number(cStr);
    if (r === startR && c === startC) continue;
    const ch = state.grid[r][c];
    if (ch === '#' || ch === 'V') continue;
    if (ch === 'C' && !hasGun && !hasSuperDrill) continue;
    if (ch === 'K' && !hasDrill && !hasSuperDrill) continue;
    if (ch === 'X' && !hasSuperDrill) continue;
    if ((ch === 'S' && !state.redSpikesOff) || (ch === 's' && !state.blueSpikesOff)) continue;

    const manhattan = Math.abs(r - targetR) + Math.abs(c - targetC);
    if (manhattan >= startDist) continue;
    const euclid = (r - targetR) ** 2 + (c - targetC) ** 2;
    const score = [manhattan, euclid, cost];
    if (
      !fallbackScore ||
      score[0] < fallbackScore[0] ||
      (score[0] === fallbackScore[0] && score[1] < fallbackScore[1]) ||
      (score[0] === fallbackScore[0] && score[1] === fallbackScore[1] && score[2] < fallbackScore[2])
    ) {
      fallbackScore = score;
      fallbackKey = key;
      fallbackDest = { r, c };
    }
  }

  if (fallbackKey) {
    return {
      path: reconstruct(fallbackKey),
      exact: false,
      dest: fallbackDest
    };
  }
  return { path: [], exact: false, dest: null };
}

export function findSmartHint(state) {
  const y = state.youyou;
  const effStars =
    state.mode === '2p'
      ? Math.min(3, (state.youyou?.stars || 0) + (state.baba?.stars || 0))
      : Math.min(3, y.stars || 0);
  const hasSuperDrill =
    (y.hasGun && y.hasDrill) ||
    (state.mode === '2p' &&
      (y.hasGun || state.baba?.hasGun) &&
      (y.hasDrill || state.baba?.hasDrill) &&
      (y.hasGun || y.hasDrill));
  const opts = {
    hasGun: y.hasGun,
    hasDrill: y.hasDrill,
    hasSuperDrill,
    effStars,
    allowKillableMonsters: true
  };
  let path = null;
  let message = '';

  if (!state.redSpikesOff) {
    path = bfsPath(state, y.r, y.c, (r, c) => state.grid[r][c] === 'B', false, false, null, opts);
    if (path) message = '跟着发光小脚印走，先去踩红色大开关关掉尖刺！';
  }
  if (!path && !state.blueSpikesOff) {
    path = bfsPath(state, y.r, y.c, (r, c) => state.grid[r][c] === 'b', false, false, null, opts);
    if (path) message = '跟着发光小脚印走，先去踩蓝色大开关！';
  }
  if (!path && !y.hasDrill && (state.drillPickups || []).some((d) => d.available)) {
    path = bfsPath(
      state,
      y.r,
      y.c,
      (r, c) => state.drillPickups.some((d) => d.available && d.r === r && d.c === c),
      false,
      false,
      null,
      opts
    );
    if (path) message = '跟着小脚印先去拿到黄色咔哒电钻吧！';
  }
  if (!path && !y.hasGun && state.gunPickups.some((g) => g.available)) {
    path = bfsPath(
      state,
      y.r,
      y.c,
      (r, c) => state.gunPickups.some((g) => g.available && g.r === r && g.c === c),
      false,
      false,
      null,
      opts
    );
    if (path) message = '跟着小脚印先去捡起玩具星星手枪吧！';
  }
  if (!path && y.water === 0) {
    path = bfsPath(state, y.r, y.c, (r, c) => state.grid[r][c] === 'W', false, false, null, opts);
    if (path) message = '跟着小脚印先去装满紫色魔法药水吧！';
  }
  if (!path && y.stars < 3 && state.stars.some((st) => !st.collected)) {
    path = bfsPath(
      state,
      y.r,
      y.c,
      (r, c) => state.stars.some((st) => !st.collected && st.r === r && st.c === c),
      false,
      false,
      null,
      opts
    );
    if (path) message = '跟着小脚印去收集闪烁小星星吧，能多装魔药还能升级手枪！';
  }
  if (!path && !state.hasKey && state.keyItem && !state.keyItem.collected) {
    path = bfsPath(
      state,
      y.r,
      y.c,
      (r, c) => r === state.keyItem.r && c === state.keyItem.c,
      false,
      false,
      null,
      opts
    );
    if (path) message = '跟着发光小脚印，先去拿到金钥匙打开终点大门吧！';
  }
  if (!path && state.mode === '1p' && !state.dadRescued) {
    path = bfsPath(
      state,
      y.r,
      y.c,
      (r, c) => r === state.baba.r && c === state.baba.c,
      false,
      false,
      null,
      opts
    );
    if (path) message = '跟着发光小脚印，去救泡泡里的爸爸吧！';
  }
  if (!path) {
    path = bfsPath(
      state,
      y.r,
      y.c,
      (r, c) => r === state.goal.r && c === state.goal.c,
      false,
      false,
      null,
      opts
    );
    if (path) message = '跟着发光小脚印，一起冲向彩虹终点门吧！';
  }
  if (!path && y.water < y.maxWater) {
    path = bfsPath(state, y.r, y.c, (r, c) => state.grid[r][c] === 'W', false, false, null, opts);
    if (path) message = '跟着小脚印先去补充紫色魔法药水，才能浇灭前方的火山哦！';
  }

  return { path: path || [], message };
}
