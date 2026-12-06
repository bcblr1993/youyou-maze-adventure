import { LEVELS } from './levels.js';
import { validateLevel } from './validator.js';

export function generateEndlessLevel(roundIndex = 1) {
  const cols = 11;
  const rows = 9;

  for (let attempt = 0; attempt < 24; attempt++) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill('#'));

    function carve(r, c) {
      grid[r][c] = '.';
      const dirs = [
        [-2, 0],
        [2, 0],
        [0, -2],
        [0, 2]
      ];
      for (let i = dirs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
      }
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && grid[nr][nc] === '#') {
          grid[r + dr / 2][c + dc / 2] = '.';
          carve(nr, nc);
        }
      }
    }

    carve(1, 1);

    for (let k = 0; k < 6; k++) {
      const rr = 1 + Math.floor(Math.random() * (rows - 2));
      const cc = 1 + Math.floor(Math.random() * (cols - 2));
      if (grid[rr][cc] === '#') {
        const horiz = grid[rr][cc - 1] === '.' && grid[rr][cc + 1] === '.';
        const vert = grid[rr - 1][cc] === '.' && grid[rr + 1][cc] === '.';
        if (horiz || vert) grid[rr][cc] = '.';
      }
    }

    const dist = Array.from({ length: rows }, () => Array(cols).fill(-1));
    const q = [[1, 1]];
    dist[1][1] = 0;
    const cells = [];
    while (q.length) {
      const [r, c] = q.shift();
      cells.push({ r, c, d: dist[r][c] });
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && grid[nr][nc] === '.' && dist[nr][nc] === -1) {
          dist[nr][nc] = dist[r][c] + 1;
          q.push([nr, nc]);
        }
      }
    }

    cells.sort((a, b) => a.d - b.d);

    grid[1][1] = 'Y';
    const poolCell = cells.find((p) => p.d >= 1 && p.d <= 3) || cells[1];
    grid[poolCell.r][poolCell.c] = 'W';

    const goalCell = cells[cells.length - 1];
    grid[goalCell.r][goalCell.c] = 'G';

    const dadCell = cells[Math.floor(cells.length * 0.65)];
    grid[dadCell.r][dadCell.c] = 'D';

    const freeCells = () => cells.filter((p) => grid[p.r][p.c] === '.' && !(p.r === 1 && p.c === 1));
    const pickFree = (minDist = 1, maxDist = 999) => {
      const list = freeCells().filter((p) => p.d >= minDist && p.d <= maxDist);
      if (!list.length) return null;
      return list[Math.floor(Math.random() * list.length)];
    };

    for (let s = 0; s < 3; s++) {
      const cell = pickFree(2, 999);
      if (cell) grid[cell.r][cell.c] = '*';
    }

    const keyCell = pickFree(Math.max(3, Math.floor(goalCell.d * 0.45)), 999);
    if (keyCell) grid[keyCell.r][keyCell.c] = 'E';

    // 仅在死胡同凹槽(deg=1)处生成双向魔法传送门 T <-> T
    const alcoves = freeCells().filter((p) => {
      let deg = 0;
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ]) {
        if (grid[p.r + dr]?.[p.c + dc] !== '#') deg++;
      }
      return deg === 1 && p.d >= 2;
    });
    if (alcoves.length >= 2) {
      grid[alcoves[0].r][alcoves[0].c] = 'T';
      grid[alcoves[alcoves.length - 1].r][alcoves[alcoves.length - 1].c] = 'T';
    }

    const gunCell = pickFree(2, Math.max(4, Math.floor(goalCell.d * 0.45)));
    if (gunCell) grid[gunCell.r][gunCell.c] = 'P';

    const drillCell = pickFree(2, Math.max(5, Math.floor(goalCell.d * 0.5)));
    if (drillCell) grid[drillCell.r][drillCell.c] = 'L';

    const swCell = pickFree(2, Math.max(5, Math.floor(goalCell.d * 0.55)));
    const spikeCell = pickFree(Math.max(4, Math.floor(goalCell.d * 0.5)), 999);
    if (swCell && spikeCell && (swCell.r !== spikeCell.r || swCell.c !== spikeCell.c)) {
      grid[swCell.r][swCell.c] = 'B';
      grid[spikeCell.r][spikeCell.c] = 'S';
    }

    for (let v = 0; v < 2; v++) {
      const vCell = pickFree(3, 999);
      if (vCell) grid[vCell.r][vCell.c] = 'V';
    }

    const rockCell = pickFree(3, 999);
    if (rockCell) grid[rockCell.r][rockCell.c] = 'K';

    if (gunCell) {
      const dirtCount = roundIndex >= 2 ? 2 : 1;
      for (let d = 0; d < dirtCount; d++) {
        const dirtCell = pickFree(3, 999);
        if (dirtCell) grid[dirtCell.r][dirtCell.c] = 'C';
      }
    }

    const themePool = [
      'volcano',
      'garden',
      'starlight',
      'canyon',
      'ocean',
      'rainbow',
      'ice',
      'royal',
      'candy',
      'forest',
      'desert',
      'space',
      'pirate',
      'sakura',
      'carnival',
      'autumn',
      'crystal'
    ];
    if (roundIndex >= 2) {
      const diamondCell = pickFree(Math.max(4, Math.floor(goalCell.d * 0.5)), 999);
      if (diamondCell) grid[diamondCell.r][diamondCell.c] = 'X';
    }

    const monsterCount = roundIndex >= 2 ? 2 : 1;
    for (let m = 0; m < monsterCount; m++) {
      const mCell = pickFree(Math.max(4, Math.floor(goalCell.d * 0.45)), 999);
      if (mCell) grid[mCell.r][mCell.c] = m === 1 && roundIndex >= 3 ? 'M' : 'm';
    }

    const pudCell = pickFree(2, 999);
    if (pudCell) grid[pudCell.r][pudCell.c] = '~';

    const level = {
      id: `endless-${roundIndex}`,
      chapter: ((roundIndex - 1) % 12) + 1,
      theme: themePool[(roundIndex - 1) % themePool.length],
      name: `无限迷宫 #${roundIndex}`,
      introVoice: `随机冒险第${roundIndex}关！拿紫色魔法药水、电钻和手枪，找金钥匙过关哦！`,
      grid: grid.map((r) => r.join('')),
      isEndless: true
    };

    if (validateLevel(level).ok) {
      return level;
    }
  }

  return {
    ...LEVELS[LEVELS.length - 1],
    id: `endless-${roundIndex}`,
    name: `无限迷宫 #${roundIndex}`,
    isEndless: true
  };
}
