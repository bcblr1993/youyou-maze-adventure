import { DIRS } from './constants.js';

export function bfsPath(state, startR, startC, isTarget, allowMonsters = false, allowTargetTile = false) {
  const visited = Array.from({ length: state.rows }, () => Array(state.cols).fill(false));
  const parent = Array.from({ length: state.rows }, () => Array(state.cols).fill(null));
  const q = [[startR, startC]];
  visited[startR][startC] = true;

  while (q.length) {
    const [r, c] = q.shift();
    if (!(r === startR && c === startC) && isTarget(r, c)) {
      const path = [];
      let cur = [r, c];
      while (cur && !(cur[0] === startR && cur[1] === startC)) {
        path.unshift({ r: cur[0], c: cur[1] });
        cur = parent[cur[0]][cur[1]];
      }
      return path;
    }

    for (const d of Object.values(DIRS)) {
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols || visited[nr][nc]) continue;
      const ch = state.grid[nr][nc];
      const goalHere = allowTargetTile && isTarget(nr, nc);
      if (ch === '#') continue;
      if (!goalHere) {
        if (ch === 'K') continue;
        if (ch === 'V' && state.youyou.water < 1 && !isTarget(nr, nc)) continue;
        if (ch === 'S' && !state.redSpikesOff) continue;
        if (ch === 's' && !state.blueSpikesOff) continue;
        if (!allowMonsters && state.monsters.some((m) => m.hp > 0 && m.r === nr && m.c === nc)) continue;
      }

      visited[nr][nc] = true;
      parent[nr][nc] = [r, c];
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
    if (path) message = '跟着小脚印先去蓝色的水池装满水！';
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
