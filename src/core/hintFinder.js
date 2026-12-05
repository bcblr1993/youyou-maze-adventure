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

export function bfsPath(
  state,
  startR,
  startC,
  isTarget,
  allowMonsters = false,
  allowTargetTile = false,
  playerWater = null
) {
  const water = playerWater !== null ? playerWater : state.youyou.water;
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
        if (ch === 'K') continue;
        if (ch === 'V' && water < 1 && !isTarget(nr, nc)) continue;
        if (ch === 'S' && !state.redSpikesOff) continue;
        if (ch === 's' && !state.blueSpikesOff) continue;
        if (!allowMonsters && state.monsters.some((m) => m.hp > 0 && m.r === nr && m.c === nc)) continue;
      }

      visited[nr][nc] = true;
      parent[nr][nc] = { r, c, stepR: nr, stepC: nc };
      q.push([nr, nc]);
    }
  }
  return null;
}

export function findSmartHint(state) {
  const y = state.youyou;
  let path = null;
  let message = '';

  if (!state.redSpikesOff) {
    path = bfsPath(state, y.r, y.c, (r, c) => state.grid[r][c] === 'B');
    if (path) message = '跟着黄色小脚印走，先去踩红色大开关关掉尖刺！';
  }
  if (!path && !state.blueSpikesOff) {
    path = bfsPath(state, y.r, y.c, (r, c) => state.grid[r][c] === 'b');
    if (path) message = '跟着黄色小脚印走，先去踩蓝色大开关！';
  }
  if (!path && !y.hasGun && state.monsters.some((m) => m.hp > 0)) {
    path = bfsPath(state, y.r, y.c, (r, c) =>
      state.gunPickups.some((g) => g.available && g.r === r && g.c === c)
    );
    if (path) message = '跟着小脚印先去捡起星星玩具手枪吧！';
  }
  if (!path && y.water === 0) {
    path = bfsPath(state, y.r, y.c, (r, c) => state.grid[r][c] === 'W');
    if (path) message = '跟着小脚印先去装满蓝色魔法药水吧！';
  }
  if (!path && state.bombs.some((b) => b.active)) {
    path = bfsPath(state, y.r, y.c, (r, c) =>
      state.bombs.some((b) => b.active && b.r === r && b.c === c)
    );
    if (path) message = '跟着小脚印去推小炸弹，把裂纹石头炸开吧！';
  }
  if (!path && !state.hasKey && state.keyItem && !state.keyItem.collected) {
    path = bfsPath(state, y.r, y.c, (r, c) => r === state.keyItem.r && c === state.keyItem.c);
    if (path) message = '跟着发光小脚印，先去拿到金钥匙打开终点大门吧！';
  }
  if (!path && state.mode === '1p' && !state.dadRescued) {
    path = bfsPath(state, y.r, y.c, (r, c) => r === state.baba.r && c === state.baba.c);
    if (path) message = '跟着发光小脚印，去救泡泡里的爸爸吧！';
  }
  if (!path) {
    path = bfsPath(state, y.r, y.c, (r, c) => r === state.goal.r && c === state.goal.c);
    if (path) message = '跟着发光小脚印，一起冲向彩虹终点门吧！';
  }

  return { path: path || [], message };
}
