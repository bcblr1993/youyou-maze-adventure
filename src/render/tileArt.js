import { roundRect, drawStarShape, cellNoise } from './canvasUtils.js';
import { getSprite } from './spriteLoader.js';

export const THEME_PALETTES = {
  volcano: {
    floorA: '#fff7e8',
    floorB: '#ffeed9',
    floorSpeck: '#f2c79d',
    wallTopA: '#ea8c66',
    wallTopB: '#c96240',
    wallSide: '#8c3b23',
    wallHighlight: '#ffd2ba',
    wallOutline: '#702b18'
  },
  garden: {
    floorA: '#f2fdeb',
    floorB: '#e3f9d6',
    floorSpeck: '#b2e3a1',
    wallTopA: '#70d47e',
    wallTopB: '#47a657',
    wallSide: '#2c783b',
    wallHighlight: '#bdf5c4',
    wallOutline: '#225e2e'
  },
  canyon: {
    floorA: '#fff5ea',
    floorB: '#fce5cf',
    floorSpeck: '#ebb891',
    wallTopA: '#e09d6e',
    wallTopB: '#ba7347',
    wallSide: '#824927',
    wallHighlight: '#ffd9bd',
    wallOutline: '#633419'
  },
  starlight: {
    floorA: '#f2f5ff',
    floorB: '#e5ecff',
    floorSpeck: '#becafa',
    wallTopA: '#8e84e6',
    wallTopB: '#665cc2',
    wallSide: '#423991',
    wallHighlight: '#cfc9ff',
    wallOutline: '#312973'
  },
  ocean: {
    floorA: '#effefb',
    floorB: '#def7f7',
    floorSpeck: '#99e6e6',
    wallTopA: '#38bdf8',
    wallTopB: '#0284c7',
    wallSide: '#075985',
    wallHighlight: '#bae6fd',
    wallOutline: '#0c4a6e'
  },
  rainbow: {
    floorA: '#fff5f8',
    floorB: '#fce7f3',
    floorSpeck: '#f9a8d4',
    wallTopA: '#f472b6',
    wallTopB: '#db2777',
    wallSide: '#9d174d',
    wallHighlight: '#fbcfe8',
    wallOutline: '#831843'
  },
  ice: {
    floorA: '#f0f9ff',
    floorB: '#e0f2fe',
    floorSpeck: '#bae6fd',
    wallTopA: '#60a5fa',
    wallTopB: '#2563eb',
    wallSide: '#1e3a8a',
    wallHighlight: '#dbeafe',
    wallOutline: '#172554'
  },
  royal: {
    floorA: '#fffbeb',
    floorB: '#fef3c7',
    floorSpeck: '#fde68a',
    wallTopA: '#f59e0b',
    wallTopB: '#d97706',
    wallSide: '#92400e',
    wallHighlight: '#fef08a',
    wallOutline: '#78350f'
  },
  candy: {
    floorA: '#fff5f9',
    floorB: '#ffe6f2',
    floorSpeck: '#f9a8d4',
    wallTopA: '#f472b6',
    wallTopB: '#ec4899',
    wallSide: '#be185d',
    wallHighlight: '#fce7f3',
    wallOutline: '#9d174d'
  },
  forest: {
    floorA: '#f0fdf4',
    floorB: '#dcfce7',
    floorSpeck: '#86efac',
    wallTopA: '#34d399',
    wallTopB: '#059669',
    wallSide: '#065f46',
    wallHighlight: '#a7f3d0',
    wallOutline: '#064e3b'
  },
  desert: {
    floorA: '#fffbeb',
    floorB: '#fef3c7',
    floorSpeck: '#fcd34d',
    wallTopA: '#fbbf24',
    wallTopB: '#d97706',
    wallSide: '#92400e',
    wallHighlight: '#fef9c3',
    wallOutline: '#78350f'
  },
  space: {
    floorA: '#eef2ff',
    floorB: '#e0e7ff',
    floorSpeck: '#a5b4fc',
    wallTopA: '#6366f1',
    wallTopB: '#4338ca',
    wallSide: '#312e81',
    wallHighlight: '#a5f3fc',
    wallOutline: '#1e1b4b'
  },
  pirate: {
    floorA: '#fffbeb',
    floorB: '#fef0c7',
    floorSpeck: '#7dd3fc',
    wallTopA: '#2dd4bf',
    wallTopB: '#0d9488',
    wallSide: '#115e59',
    wallHighlight: '#ccfbf1',
    wallOutline: '#134e4a'
  },
  sakura: {
    floorA: '#fff1f2',
    floorB: '#ffe4e6',
    floorSpeck: '#fda4af',
    wallTopA: '#fb7185',
    wallTopB: '#e11d48',
    wallSide: '#9f1239',
    wallHighlight: '#ffe4e6',
    wallOutline: '#881337'
  },
  carnival: {
    floorA: '#fff9f0',
    floorB: '#fef0dc',
    floorSpeck: '#fda4af',
    wallTopA: '#fb7185',
    wallTopB: '#e11d48',
    wallSide: '#9f1239',
    wallHighlight: '#fef08a',
    wallOutline: '#881337'
  },
  autumn: {
    floorA: '#fff8eb',
    floorB: '#feecd2',
    floorSpeck: '#fdba74',
    wallTopA: '#fb923c',
    wallTopB: '#ea580c',
    wallSide: '#9a3412',
    wallHighlight: '#ffedd5',
    wallOutline: '#7c2d12'
  },
  crystal: {
    floorA: '#f5f3ff',
    floorB: '#ede9fe',
    floorSpeck: '#c4b5fd',
    wallTopA: '#a855f7',
    wallTopB: '#7e22ce',
    wallSide: '#581c87',
    wallHighlight: '#e9d5ff',
    wallOutline: '#3b0764'
  }
};

export function drawFloorDetail(ctx, x, y, ts, r, c, theme, palette) {
  const n = cellNoise(r, c, 1);
  if (n > 0.65) {
    ctx.fillStyle = palette.floorSpeck;
    if (theme === 'garden' || theme === 'sakura') {
      ctx.beginPath();
      ctx.arc(x + ts * 0.28, y + ts * 0.72, ts * 0.04, 0, Math.PI * 2);
      ctx.arc(x + ts * 0.36, y + ts * 0.74, ts * 0.032, 0, Math.PI * 2);
      ctx.fill();
      if (n > 0.88) {
        ctx.fillStyle = theme === 'sakura' ? '#fb7185' : '#f472b6';
        ctx.beginPath();
        ctx.arc(x + ts * 0.32, y + ts * 0.68, ts * 0.032, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 'candy') {
      ctx.fillStyle = n > 0.84 ? '#38bdf8' : n > 0.75 ? '#fbbf24' : '#f472b6';
      ctx.fillRect(x + ts * 0.66, y + ts * 0.68, ts * 0.1, ts * 0.045);
    } else if (theme === 'starlight' || theme === 'space') {
      drawStarShape(ctx, x + ts * 0.72, y + ts * 0.3, ts * 0.058, ts * 0.025);
      ctx.fill();
    } else if (theme === 'forest') {
      ctx.fillStyle = '#4ade80';
      for (const [dx, dy] of [[-0.03, 0], [0.03, 0], [0, -0.04]]) {
        ctx.beginPath();
        ctx.arc(x + ts * (0.28 + dx), y + ts * (0.72 + dy), ts * 0.03, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 'pirate') {
      ctx.fillStyle = n > 0.84 ? '#f472b6' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(x + ts * 0.7, y + ts * 0.72, ts * 0.045, 0, Math.PI, true);
      ctx.fill();
    } else if (theme === 'carnival') {
      ctx.fillStyle = n > 0.85 ? '#fb7185' : n > 0.75 ? '#38bdf8' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(x + ts * 0.7, y + ts * 0.68, ts * 0.045, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === 'autumn') {
      ctx.fillStyle = n > 0.82 ? '#ea580c' : '#eab308';
      ctx.beginPath();
      ctx.ellipse(x + ts * 0.3, y + ts * 0.7, ts * 0.06, ts * 0.032, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === 'crystal') {
      ctx.fillStyle = n > 0.84 ? '#a855f7' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(x + ts * 0.7, y + ts * 0.62);
      ctx.lineTo(x + ts * 0.75, y + ts * 0.7);
      ctx.lineTo(x + ts * 0.7, y + ts * 0.78);
      ctx.lineTo(x + ts * 0.65, y + ts * 0.7);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(x + ts * 0.7, y + ts * 0.74, ts * 0.065, ts * 0.04, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * 绘本风 3D 自拼接地形墙 + 主题微型地标（火山群、花丛、晶石、星光）
 */
export function drawConnectedWall(ctx, state, r, c, x, y, ts, palette, theme, time = 0) {
  const isWall = (rr, cc) => {
    if (rr < 0 || rr >= state.rows || cc < 0 || cc >= state.cols) return true;
    return state.grid[rr][cc] === '#';
  };
  const n = isWall(r - 1, c);
  const s = isWall(r + 1, c);
  const w = isWall(r, c - 1);
  const e = isWall(r, c + 1);

  const margin = 1.5;
  const wx = w ? x : x + margin;
  const wy = n ? y : y + margin;
  const ww = ts - (w ? 0 : margin) - (e ? 0 : margin);
  const wh = ts - (n ? 0 : margin) - (s ? 0 : margin);

  // 投射到下方地面的柔和阴影
  if (!s) {
    ctx.fillStyle = 'rgba(48, 32, 52, 0.16)';
    roundRect(ctx, wx + 2, wy + wh - 3, ww - 2, 10, 6);
    ctx.fill();
  }

  // 侧面岩壁 / 树丛底座
  ctx.fillStyle = palette.wallSide;
  roundRect(ctx, wx, wy + 2, ww, wh - 2, ts * 0.2);
  ctx.fill();

  // 顶面渐变
  const topH = s ? wh : wh - 8;
  const grad = ctx.createLinearGradient(wx, wy, wx, wy + topH);
  grad.addColorStop(0, palette.wallTopA);
  grad.addColorStop(1, palette.wallTopB);
  ctx.fillStyle = grad;
  roundRect(ctx, wx, wy, ww, topH, ts * 0.2);
  ctx.fill();

  // 柔和高光描边
  if (!n) {
    ctx.strokeStyle = palette.wallHighlight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + ts * 0.18, wy + 3);
    ctx.lineTo(wx + ww - ts * 0.18, wy + 3);
    ctx.stroke();
  }

  // 主题生态细节
  const seed = cellNoise(r, c, 9);
  const cx = x + ts * 0.5;
  const cy = y + ts * 0.44;

  if (theme === 'volcano') {
    if (seed > 0.78) {
      // 迷宫墙上的景观小火山！
      ctx.fillStyle = '#6b2919';
      ctx.beginPath();
      ctx.moveTo(cx - ts * 0.28, cy + ts * 0.24);
      ctx.lineTo(cx - ts * 0.11, cy - ts * 0.14);
      ctx.lineTo(cx + ts * 0.11, cy - ts * 0.14);
      ctx.lineTo(cx + ts * 0.28, cy + ts * 0.24);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(cx, cy - ts * 0.14, ts * 0.11, ts * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();

      const puff = (time * 0.0012 + seed * 3) % 1;
      ctx.fillStyle = `rgba(255, 250, 240, ${0.65 * (1 - puff)})`;
      ctx.beginPath();
      ctx.arc(cx + Math.sin(puff * 5) * 3, cy - ts * (0.22 + puff * 0.2), ts * (0.06 + puff * 0.05), 0, Math.PI * 2);
      ctx.fill();
    } else if (seed < 0.24) {
      // 温暖火山小石块与苔藓
      ctx.fillStyle = '#8b422b';
      ctx.beginPath();
      ctx.ellipse(cx - ts * 0.12, cy + ts * 0.08, ts * 0.14, ts * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#92d36e';
      ctx.beginPath();
      ctx.arc(cx + ts * 0.14, cy - ts * 0.02, ts * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'garden') {
    if (seed > 0.62) {
      const petalCol = seed > 0.82 ? '#fbcfe8' : '#fef08a';
      ctx.fillStyle = petalCol;
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * ts * 0.07, cy + Math.sin(ang) * ts * 0.07, ts * 0.048, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.036, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'canyon') {
    if (seed > 0.72) {
      // 闪亮黄金晶石
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.16);
      ctx.lineTo(cx + ts * 0.11, cy + ts * 0.04);
      ctx.lineTo(cx, cy + ts * 0.16);
      ctx.lineTo(cx - ts * 0.11, cy + ts * 0.04);
      ctx.closePath();
      ctx.fill();
    }
  } else if (theme === 'starlight') {
    if (seed > 0.68) {
      ctx.fillStyle = seed > 0.85 ? '#fde047' : '#f472b6';
      drawStarShape(ctx, cx, cy, ts * 0.1, ts * 0.045);
      ctx.fill();
    }
  } else if (theme === 'ocean') {
    if (seed > 0.66) {
      ctx.fillStyle = seed > 0.84 ? '#fef08a' : '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.085, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(cx - ts * 0.025, cy - ts * 0.025, ts * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'rainbow') {
    if (seed > 0.66) {
      ctx.fillStyle = seed > 0.84 ? '#fde047' : '#fbcfe8';
      drawStarShape(ctx, cx, cy, ts * 0.095, ts * 0.042);
      ctx.fill();
    }
  } else if (theme === 'ice') {
    if (seed > 0.66) {
      ctx.fillStyle = seed > 0.84 ? '#ffffff' : '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.13);
      ctx.lineTo(cx + ts * 0.09, cy);
      ctx.lineTo(cx, cy + ts * 0.13);
      ctx.lineTo(cx - ts * 0.09, cy);
      ctx.closePath();
      ctx.fill();
    }
  } else if (theme === 'royal') {
    if (seed > 0.66) {
      ctx.fillStyle = seed > 0.84 ? '#fef08a' : '#fde68a';
      drawStarShape(ctx, cx, cy, ts * 0.1, ts * 0.044);
      ctx.fill();
    }
  } else if (theme === 'candy') {
    if (seed > 0.74) {
      // 棒棒糖小装饰
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, ts * 0.04);
      ctx.beginPath();
      ctx.moveTo(cx, cy + ts * 0.04);
      ctx.lineTo(cx, cy + ts * 0.22);
      ctx.stroke();
      ctx.fillStyle = seed > 0.88 ? '#38bdf8' : '#fef08a';
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.03, ts * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = Math.max(1.2, ts * 0.03);
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.03, ts * 0.07, 0, Math.PI * 1.4);
      ctx.stroke();
    } else if (seed < 0.24) {
      // 奶油糖霜彩珠
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - ts * 0.1, cy, ts * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx + ts * 0.1, cy + ts * 0.04, ts * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'forest') {
    if (seed > 0.72) {
      // 萌萌小松树冠
      ctx.fillStyle = '#065f46';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.18);
      ctx.lineTo(cx + ts * 0.16, cy + ts * 0.1);
      ctx.lineTo(cx - ts * 0.16, cy + ts * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx + ts * 0.14, cy - ts * 0.1, ts * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'desert') {
    if (seed > 0.76) {
      // 迷你黄金金字塔
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.18);
      ctx.lineTo(cx + ts * 0.19, cy + ts * 0.14);
      ctx.lineTo(cx - ts * 0.19, cy + ts * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(180, 83, 9, 0.35)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.18);
      ctx.lineTo(cx + ts * 0.19, cy + ts * 0.14);
      ctx.lineTo(cx, cy + ts * 0.14);
      ctx.closePath();
      ctx.fill();
    } else if (seed < 0.22) {
      // 翠绿沙漠小仙人掌
      ctx.fillStyle = '#16a34a';
      roundRect(ctx, cx - ts * 0.06, cy - ts * 0.12, ts * 0.12, ts * 0.26, ts * 0.05);
      ctx.fill();
    }
  } else if (theme === 'space') {
    if (seed > 0.72) {
      // 迷你带光环小行星
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(1.4, ts * 0.035);
      ctx.beginPath();
      ctx.ellipse(cx, cy, ts * 0.21, ts * 0.065, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    } else if (seed < 0.24) {
      ctx.fillStyle = '#fde047';
      drawStarShape(ctx, cx, cy, ts * 0.085, ts * 0.038);
      ctx.fill();
    }
  } else if (theme === 'pirate') {
    if (seed > 0.72) {
      // 闪亮海盗金币
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = Math.max(1.2, ts * 0.03);
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (seed < 0.22) {
      // 珊瑚海星
      ctx.fillStyle = '#fb7185';
      drawStarShape(ctx, cx, cy, ts * 0.11, ts * 0.048);
      ctx.fill();
    }
  } else if (theme === 'sakura') {
    if (seed > 0.66) {
      // 五瓣粉色小樱花
      ctx.fillStyle = '#ffe4e6';
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * ts * 0.075, cy + Math.sin(ang) * ts * 0.075, ts * 0.052, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.036, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'carnival') {
    if (seed > 0.74) {
      // 迷你马戏团条纹小帐篷
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.19);
      ctx.lineTo(cx + ts * 0.2, cy + ts * 0.14);
      ctx.lineTo(cx - ts * 0.2, cy + ts * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.19);
      ctx.lineTo(cx + ts * 0.08, cy + ts * 0.14);
      ctx.lineTo(cx - ts * 0.08, cy + ts * 0.14);
      ctx.closePath();
      ctx.fill();
    } else if (seed < 0.24) {
      // 彩色庆典小气球
      ctx.fillStyle = seed < 0.12 ? '#38bdf8' : '#fef08a';
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.04, ts * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, ts * 0.03);
      ctx.beginPath();
      ctx.moveTo(cx, cy + ts * 0.06);
      ctx.lineTo(cx, cy + ts * 0.2);
      ctx.stroke();
    }
  } else if (theme === 'autumn') {
    if (seed > 0.7) {
      // 暖色红枫叶剪影
      ctx.fillStyle = seed > 0.85 ? '#dc2626' : '#fef08a';
      drawStarShape(ctx, cx, cy, ts * 0.13, ts * 0.055);
      ctx.fill();
    } else if (seed < 0.22) {
      // 小灯笼/橡果装饰
      ctx.fillStyle = '#fde047';
      roundRect(ctx, cx - ts * 0.09, cy - ts * 0.08, ts * 0.18, ts * 0.18, ts * 0.07);
      ctx.fill();
    }
  } else if (theme === 'crystal') {
    if (seed > 0.68) {
      // 紫色奇幻晶簇
      ctx.fillStyle = seed > 0.84 ? '#f5d0fe' : '#67e8f9';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.18);
      ctx.lineTo(cx + ts * 0.12, cy);
      ctx.lineTo(cx, cy + ts * 0.16);
      ctx.lineTo(cx - ts * 0.12, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - ts * 0.15);
      ctx.lineTo(cx + ts * 0.04, cy - ts * 0.02);
      ctx.lineTo(cx, cy + ts * 0.02);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/**
 * 晶莹剔透的「紫色魔法药水」水晶瓶（发光紫魔药、气泡闪烁与金色瓶塞）
 */
export function drawWaterPool(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const bob = Math.sin(time * 0.0045) * (ts * 0.025);
  const pulse = (Math.sin(time * 0.006) + 1) * 0.5;

  // 1. 地面柔和紫水晶魔力光环
  const aura = ctx.createRadialGradient(cx, cy + ts * 0.04, ts * 0.06, cx, cy + ts * 0.04, ts * 0.44);
  aura.addColorStop(0, `rgba(168, 85, 247, ${0.3 + pulse * 0.16})`);
  aura.addColorStop(0.7, 'rgba(192, 132, 252, 0.16)');
  aura.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy + ts * 0.04, ts * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy + bob);

  // 2. 底部软阴影
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, ts * 0.28, ts * 0.22, ts * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. 瓶颈 + 木头小瓶塞 + 金色瓶颈环
  ctx.fillStyle = '#d97706';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = Math.max(1.2, ts * 0.024);
  roundRect(ctx, -ts * 0.075, -ts * 0.34, ts * 0.15, ts * 0.12, ts * 0.04);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f3e8ff';
  ctx.strokeStyle = '#6b21a8';
  roundRect(ctx, -ts * 0.09, -ts * 0.23, ts * 0.18, ts * 0.11, ts * 0.03);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#b45309';
  roundRect(ctx, -ts * 0.11, -ts * 0.24, ts * 0.22, ts * 0.055, ts * 0.025);
  ctx.fill();
  ctx.stroke();

  // 4. 紫水晶圆肚玻璃瓶
  const bottleY = ts * 0.05;
  const bottleR = ts * 0.26;
  const glassGrad = ctx.createRadialGradient(-ts * 0.08, bottleY - ts * 0.08, ts * 0.04, 0, bottleY, bottleR);
  glassGrad.addColorStop(0, '#faf5ff');
  glassGrad.addColorStop(0.45, '#e9d5ff');
  glassGrad.addColorStop(1, '#d8b4fe');
  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = '#6b21a8';
  ctx.lineWidth = Math.max(1.6, ts * 0.03);
  ctx.beginPath();
  ctx.arc(0, bottleY, bottleR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 5. 瓶内晃动发光的紫色魔法药水
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, bottleY, bottleR - ts * 0.022, 0, Math.PI * 2);
  ctx.clip();

  const liqGrad = ctx.createLinearGradient(0, bottleY - ts * 0.04, 0, bottleY + bottleR);
  liqGrad.addColorStop(0, '#c084fc');
  liqGrad.addColorStop(0.55, '#9333ea');
  liqGrad.addColorStop(1, '#581c87');
  ctx.fillStyle = liqGrad;
  const waveOffset = Math.sin(time * 0.005) * ts * 0.02;
  ctx.beginPath();
  ctx.moveTo(-bottleR, bottleY - ts * 0.02 + waveOffset);
  ctx.quadraticCurveTo(0, bottleY + ts * 0.04 - waveOffset, bottleR, bottleY - ts * 0.02 + waveOffset);
  ctx.lineTo(bottleR, bottleY + bottleR);
  ctx.lineTo(-bottleR, bottleY + bottleR);
  ctx.closePath();
  ctx.fill();

  // 上升紫色星光小气泡
  for (let b = 0; b < 3; b++) {
    const prog = (time * 0.001 + b * 0.34) % 1;
    const bx = (b - 1) * ts * 0.085;
    const by = bottleY + bottleR * 0.65 - prog * bottleR * 0.85;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.78 * (1 - prog)})`;
    ctx.beginPath();
    ctx.arc(bx, by, ts * 0.028, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. 玻璃瓶高光弯月
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = Math.max(1.8, ts * 0.042);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, bottleY, bottleR * 0.72, Math.PI * 1.12, Math.PI * 1.46);
  ctx.stroke();

  // 7. 瓶身旁两颗闪亮小星点
  ctx.fillStyle = `rgba(253, 224, 71, ${0.65 + pulse * 0.35})`;
  drawStarShape(ctx, -ts * 0.31, -ts * 0.14, ts * 0.065, ts * 0.028);
  ctx.fill();
  drawStarShape(ctx, ts * 0.3, -ts * 0.04, ts * 0.052, ts * 0.022);
  ctx.fill();

  ctx.restore();

  // 8. 底部精致“魔法药水”紫色铭牌
  const labelFontSize = Math.max(8, Math.round(ts * 0.145));
  ctx.font = `800 ${labelFontSize}px sans-serif`;
  const textW = ctx.measureText('魔法药水').width;
  const pillW = Math.min(ts * 0.94, Math.max(ts * 0.72, textW + 8));
  const pillH = Math.max(12, labelFontSize + 5);
  ctx.fillStyle = 'rgba(107, 33, 168, 0.92)';
  roundRect(ctx, cx - pillW / 2, cy + ts * 0.24, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('魔法药水', cx, cy + ts * 0.24 + pillH / 2 + 0.5);
}

/**
 * 立体卡通火山（优先使用手绘透明精灵 + 温暖地光与飘浮白烟）
 */
export function drawVolcano(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const pulse = Math.sin(time * 0.007) * 1.6;

  // 火山脚下温暖橙光
  const glow = ctx.createRadialGradient(cx, cy + ts * 0.08, ts * 0.08, cx, cy + ts * 0.08, ts * 0.48);
  glow.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
  glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy + ts * 0.08, ts * 0.48, 0, Math.PI * 2);
  ctx.fill();

  const sprite = getSprite('volcano');
  if (sprite) {
    const s = ts * 1.14;
    ctx.drawImage(sprite, cx - s / 2, cy - s * 0.54, s, s);
    // 飘升的动态火星与白烟
    for (let i = 0; i < 2; i++) {
      const phase = (time * 0.0012 + i * 0.5) % 1;
      ctx.fillStyle = `rgba(255, 250, 245, ${0.65 * (1 - phase)})`;
      ctx.beginPath();
      ctx.arc(
        cx + Math.sin(phase * 6 + i) * ts * 0.05,
        y + ts * (0.06 - phase * 0.18),
        ts * (0.045 + phase * 0.05),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = `rgba(253, 224, 71, ${0.55 + Math.sin(time * 0.01) * 0.35})`;
    ctx.beginPath();
    ctx.arc(cx - ts * 0.08, cy - ts * 0.14 + pulse * 0.3, ts * 0.035, 0, Math.PI * 2);
    ctx.arc(cx + ts * 0.1, cy - ts * 0.18 - pulse * 0.3, ts * 0.03, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // 两朵交替飘浮的卡通白烟
  for (let i = 0; i < 2; i++) {
    const phase = (time * 0.0012 + i * 0.5) % 1;
    ctx.fillStyle = `rgba(255, 250, 245, ${0.8 * (1 - phase)})`;
    ctx.beginPath();
    ctx.arc(
      cx + Math.sin(phase * 6 + i) * ts * 0.05,
      y + ts * (0.14 - phase * 0.22),
      ts * (0.06 + phase * 0.065),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // 山体渐变
  const coneGrad = ctx.createLinearGradient(x + ts * 0.2, y + ts * 0.3, x + ts * 0.85, y + ts * 0.88);
  coneGrad.addColorStop(0, '#9a3412');
  coneGrad.addColorStop(1, '#5c1d0c');
  ctx.fillStyle = coneGrad;
  ctx.strokeStyle = '#3b1005';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x + ts * 0.09, y + ts * 0.88);
  ctx.quadraticCurveTo(x + ts * 0.24, y + ts * 0.58, x + ts * 0.33, y + ts * 0.26);
  ctx.lineTo(x + ts * 0.67, y + ts * 0.26);
  ctx.quadraticCurveTo(x + ts * 0.76, y + ts * 0.58, x + ts * 0.91, y + ts * 0.88);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 滑落的卡通熔岩流
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(cx - ts * 0.14, y + ts * 0.28);
  ctx.quadraticCurveTo(cx - ts * 0.1, y + ts * 0.48, cx - ts * 0.03, y + ts * 0.44);
  ctx.quadraticCurveTo(cx + ts * 0.05, y + ts * 0.54, cx + ts * 0.11, y + ts * 0.4);
  ctx.lineTo(cx + ts * 0.16, y + ts * 0.28);
  ctx.closePath();
  ctx.fill();

  // 火山口与冒泡火焰
  ctx.fillStyle = '#fdba74';
  ctx.beginPath();
  ctx.ellipse(cx, y + ts * 0.26, ts * 0.19, ts * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(cx, y + ts * 0.19 + pulse * 0.35, ts * 0.115, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(cx, y + ts * 0.16 + pulse * 0.55, ts * 0.06, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 火山浇灭后：变成开满小花的青苔踏脚石
 */
export function drawCooledVolcano(ctx, x, y, ts) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  ctx.fillStyle = 'rgba(134, 239, 172, 0.38)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + ts * 0.06, ts * 0.34, ts * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + ts * 0.1);
  ctx.lineTo(cx, cy - ts * 0.05);
  ctx.stroke();

  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.ellipse(cx - ts * 0.075, cy - ts * 0.04, ts * 0.075, ts * 0.04, -0.45, 0, Math.PI * 2);
  ctx.ellipse(cx + ts * 0.075, cy - ts * 0.04, ts * 0.075, ts * 0.04, 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(cx, cy - ts * 0.08, ts * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(cx, cy - ts * 0.08, ts * 0.022, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPuddle(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const rx = ts * (0.37 + Math.sin(time * 0.003) * 0.02);
  const ry = ts * 0.23;

  const grad = ctx.createRadialGradient(cx - ts * 0.08, cy, ts * 0.05, cx, cy + ts * 0.05, rx);
  grad.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
  grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.62)');
  grad.addColorStop(1, 'rgba(14, 165, 233, 0.72)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + ts * 0.06, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.65)';
  ctx.lineWidth = Math.max(1.4, ts * 0.028);
  ctx.stroke();

  // 动画扩散水波纹
  const rip = (time * 0.0009 + cx * 0.01) % 1;
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 * (1 - rip)})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx - ts * 0.05, cy + ts * 0.06, rx * (0.28 + rip * 0.45), ry * (0.28 + rip * 0.45), 0, 0, Math.PI * 2);
  ctx.stroke();

  // 漂浮绿色小荷叶
  ctx.fillStyle = '#4ade80';
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = Math.max(1, ts * 0.02);
  ctx.beginPath();
  ctx.moveTo(cx + ts * 0.14, cy + ts * 0.04);
  ctx.arc(cx + ts * 0.14, cy + ts * 0.04, ts * 0.1, 0.35, Math.PI * 1.92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 水面高光
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(cx - ts * 0.13, cy + ts * 0.01, ts * 0.075, ts * 0.028, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSwitchConduitLines(ctx, state, ts, pad, time) {
  const findAll = (ch) => {
    const out = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        if (state.grid[r][c] === ch) out.push({ r, c });
      }
    }
    return out;
  };

  const pairs = [
    { sw: 'B', sp: 'S', off: state.redSpikesOff, color: 'rgba(239, 68, 68, 0.35)' },
    { sw: 'b', sp: 's', off: state.blueSpikesOff, color: 'rgba(59, 130, 246, 0.35)' }
  ];

  for (const p of pairs) {
    if (p.off) continue;
    const switches = findAll(p.sw);
    const spikes = findAll(p.sp);
    if (!switches.length || !spikes.length) continue;

    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -(time * 0.02);
    for (const sw of switches) {
      for (const sp of spikes) {
        ctx.beginPath();
        ctx.moveTo(pad + (sw.c + 0.5) * ts, pad + (sw.r + 0.5) * ts);
        ctx.lineTo(pad + (sp.c + 0.5) * ts, pad + (sp.r + 0.5) * ts);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function drawSpikes(ctx, x, y, ts, isRed, disabled, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const color = isRed ? '#ef4444' : '#3b82f6';
  const dark = isRed ? '#b91c1c' : '#1d4ed8';

  if (disabled) {
    // 安全收起后的薄荷绿踏板（无文字，纯粹直观的凹槽+嫩芽安全图示）
    ctx.fillStyle = '#dcfce7';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = Math.max(1.4, ts * 0.032);
    roundRect(ctx, x + ts * 0.14, y + ts * 0.14, ts * 0.72, ts * 0.72, ts * 0.18);
    ctx.fill();
    ctx.stroke();

    // 四个小铆钉
    ctx.fillStyle = '#64748b';
    for (const [rx, ry] of [
      [-0.24, -0.24],
      [0.24, -0.24],
      [-0.24, 0.24],
      [0.24, 0.24]
    ]) {
      ctx.beginPath();
      ctx.arc(cx + rx * ts, cy + ry * ts, ts * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }

    // 三条尖刺缩回地下的平齐凹槽
    for (const ox of [-ts * 0.18, 0, ts * 0.18]) {
      ctx.fillStyle = '#94a3b8';
      roundRect(ctx, cx + ox - ts * 0.06, cy - ts * 0.07, ts * 0.12, ts * 0.16, ts * 0.05);
      ctx.fill();

      ctx.fillStyle = isRed ? 'rgba(239, 68, 68, 0.28)' : 'rgba(59, 130, 246, 0.28)';
      ctx.beginPath();
      ctx.arc(cx + ox, cy + ts * 0.01, ts * 0.036, 0, Math.PI * 2);
      ctx.fill();
    }

    // 右上角一颗小小的安全嫩绿星点
    ctx.fillStyle = '#22c55e';
    drawStarShape(ctx, cx + ts * 0.18, cy - ts * 0.18, ts * 0.068, ts * 0.03);
    ctx.fill();
    return;
  }

  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1.4, ts * 0.028);
  roundRect(ctx, x + ts * 0.13, y + ts * 0.14, ts * 0.74, ts * 0.73, ts * 0.17);
  ctx.fill();
  ctx.stroke();

  // 底座四角铆钉
  ctx.fillStyle = '#64748b';
  for (const [rx, ry] of [
    [-0.25, -0.24],
    [0.25, -0.24],
    [-0.25, 0.24],
    [0.25, 0.24]
  ]) {
    ctx.beginPath();
    ctx.arc(cx + rx * ts, cy + ry * ts, ts * 0.028, 0, Math.PI * 2);
    ctx.fill();
  }

  const bob = Math.sin(time * 0.008) * (ts * 0.04);
  ctx.fillStyle = color;
  ctx.strokeStyle = dark;
  ctx.lineWidth = Math.max(1.5, ts * 0.03);
  for (const ox of [-ts * 0.2, 0, ts * 0.2]) {
    ctx.beginPath();
    ctx.moveTo(cx + ox - ts * 0.1, y + ts * 0.72);
    ctx.lineTo(cx + ox, y + ts * 0.19 + bob);
    ctx.lineTo(cx + ox + ts * 0.1, y + ts * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 尖刺左侧亮面高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(cx + ox - ts * 0.055, y + ts * 0.68);
    ctx.lineTo(cx + ox, y + ts * 0.23 + bob);
    ctx.lineTo(cx + ox, y + ts * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
  }

  const blink = (time + cx * 3) % 3600 < 120;
  if (blink) {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.4, ts * 0.028);
    for (const ex of [-ts * 0.08, ts * 0.08]) {
      ctx.beginPath();
      ctx.moveTo(cx + ex - ts * 0.045, cy + ts * 0.08 + bob * 0.5);
      ctx.lineTo(cx + ex + ts * 0.045, cy + ts * 0.08 + bob * 0.5);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - ts * 0.08, cy + ts * 0.08 + bob * 0.5, ts * 0.068, 0, Math.PI * 2);
    ctx.arc(cx + ts * 0.08, cy + ts * 0.08 + bob * 0.5, ts * 0.068, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(cx - ts * 0.075, cy + ts * 0.08 + bob * 0.5, ts * 0.032, 0, Math.PI * 2);
    ctx.arc(cx + ts * 0.085, cy + ts * 0.08 + bob * 0.5, ts * 0.032, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSwitch(ctx, x, y, ts, isRed, pressed, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const baseColor = isRed ? '#fca5a5' : '#93c5fd';
  const btnTop = isRed ? '#f87171' : '#60a5fa';
  const btnBot = isRed ? '#dc2626' : '#2563eb';
  const rimCol = isRed ? '#991b1b' : '#1e40af';
  const glow = pressed ? 0 : (Math.sin(time * 0.006) + 1) * 0.5;

  if (!pressed) {
    ctx.strokeStyle = isRed ? `rgba(239, 68, 68, ${0.28 + glow * 0.35})` : `rgba(59, 130, 246, ${0.28 + glow * 0.35})`;
    ctx.lineWidth = Math.max(2, ts * 0.04);
    ctx.beginPath();
    ctx.arc(cx, cy + ts * 0.02, ts * (0.37 + glow * 0.04), 0, Math.PI * 2);
    ctx.stroke();
  }

  // 外金属底座
  ctx.fillStyle = baseColor;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = Math.max(1.4, ts * 0.028);
  ctx.beginPath();
  ctx.arc(cx, cy + ts * 0.06, ts * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const btnY = cy + (pressed ? ts * 0.06 : -ts * 0.02);
  if (pressed) {
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#15803d';
  } else {
    const grad = ctx.createRadialGradient(cx - ts * 0.08, btnY - ts * 0.08, ts * 0.04, cx, btnY, ts * 0.27);
    grad.addColorStop(0, btnTop);
    grad.addColorStop(1, btnBot);
    ctx.fillStyle = grad;
    ctx.strokeStyle = rimCol;
  }
  ctx.beginPath();
  ctx.arc(cx, btnY, ts * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 球形按钮顶部糖果反光
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(cx - ts * 0.06, btnY - ts * 0.12, ts * 0.11, ts * 0.045, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.round(ts * 0.19)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pressed ? '✓' : '开关', cx, btnY + 0.5);
}

/**
 * 松软草皮土块墙 C：手枪砰砰一枪即可打碎！
 */
export function drawDirtWall(ctx, x, y, ts, time = 0) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const pulse = (Math.sin(time * 0.005 + cx) + 1) * 0.5;

  // 地面软阴影
  ctx.fillStyle = 'rgba(69, 26, 3, 0.16)';
  roundRect(ctx, x + 4, y + ts * 0.14, ts - 8, ts - 6, ts * 0.22);
  ctx.fill();

  // 温暖烘焙泥土块主体
  const dirtGrad = ctx.createLinearGradient(x, y + 4, x, y + ts - 4);
  dirtGrad.addColorStop(0, '#d97706');
  dirtGrad.addColorStop(0.5, '#b45309');
  dirtGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = dirtGrad;
  ctx.strokeStyle = '#5c2808';
  ctx.lineWidth = Math.max(1.6, ts * 0.032);
  roundRect(ctx, x + 3, y + 4, ts - 6, ts - 8, ts * 0.22);
  ctx.fill();
  ctx.stroke();

  // 嵌入式圆润小鹅卵石
  ctx.fillStyle = '#fde68a';
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(x + ts * 0.28, y + ts * 0.55, ts * 0.08, ts * 0.052, 0.2, 0, Math.PI * 2);
  ctx.ellipse(x + ts * 0.7, y + ts * 0.68, ts * 0.095, ts * 0.058, -0.25, 0, Math.PI * 2);
  ctx.ellipse(x + ts * 0.45, y + ts * 0.77, ts * 0.065, ts * 0.042, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 松软十字碎土裂纹
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
  ctx.lineWidth = Math.max(1.5, ts * 0.032);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - ts * 0.16, cy - ts * 0.02);
  ctx.lineTo(cx, cy + ts * 0.12);
  ctx.lineTo(cx + ts * 0.18, cy + ts * 0.02);
  ctx.moveTo(cx, cy + ts * 0.12);
  ctx.lineTo(cx - ts * 0.06, cy + ts * 0.28);
  ctx.stroke();

  // 顶部毛茸茸青草帽
  const grassGrad = ctx.createLinearGradient(x, y + 3, x, y + ts * 0.38);
  grassGrad.addColorStop(0, '#86efac');
  grassGrad.addColorStop(1, '#22c55e');
  ctx.fillStyle = grassGrad;
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = Math.max(1.3, ts * 0.025);
  ctx.beginPath();
  ctx.moveTo(x + 4, y + ts * 0.24);
  ctx.quadraticCurveTo(x + 4, y + 4, x + ts * 0.24, y + 4);
  ctx.lineTo(x + ts * 0.76, y + 4);
  ctx.quadraticCurveTo(x + ts - 4, y + 4, x + ts - 4, y + ts * 0.24);
  ctx.quadraticCurveTo(x + ts * 0.82, y + ts * 0.37, x + ts * 0.67, y + ts * 0.28);
  ctx.quadraticCurveTo(x + ts * 0.5, y + ts * 0.39, x + ts * 0.33, y + ts * 0.28);
  ctx.quadraticCurveTo(x + ts * 0.18, y + ts * 0.37, x + 4, y + ts * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 草帽上一朵摇曳的卡通小黄花 + 柔光准星闪点
  const sway = Math.sin(time * 0.004 + x) * ts * 0.02;
  ctx.fillStyle = '#fde047';
  drawStarShape(ctx, cx + ts * 0.18 + sway, y + ts * 0.16, ts * 0.065, ts * 0.03);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(cx + ts * 0.18 + sway, y + ts * 0.16, ts * 0.024, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(253, 224, 71, ${0.4 + pulse * 0.5})`;
  drawStarShape(ctx, cx - ts * 0.22, cy + ts * 0.14, ts * 0.055, ts * 0.024, 4, time * 0.004);
  ctx.fill();
}

export function drawCrackedRock(ctx, x, y, ts, time = 0) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const glow = (Math.sin(time * 0.005 + cx) + 1) * 0.5;

  // 底部阴影
  ctx.fillStyle = 'rgba(30, 41, 59, 0.2)';
  roundRect(ctx, x + 4, y + 6, ts - 8, ts - 7, ts * 0.24);
  ctx.fill();

  // 立体花岗岩主块
  const grad = ctx.createLinearGradient(x, y, x + ts, y + ts);
  grad.addColorStop(0, '#e2e8f0');
  grad.addColorStop(0.5, '#94a3b8');
  grad.addColorStop(1, '#475569');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 3, y + 3, ts - 6, ts - 7, ts * 0.24);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = Math.max(1.7, ts * 0.034);
  ctx.stroke();

  // 顶部亮面斜角高光
  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  roundRect(ctx, x + ts * 0.14, y + ts * 0.1, ts * 0.58, ts * 0.14, ts * 0.06);
  ctx.fill();

  // 发光金色能量裂纹
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.75 + glow * 0.25})`;
  ctx.lineWidth = Math.max(2, ts * 0.045);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + ts * 0.28, y + ts * 0.24);
  ctx.lineTo(x + ts * 0.52, y + ts * 0.48);
  ctx.lineTo(x + ts * 0.36, y + ts * 0.74);
  ctx.moveTo(x + ts * 0.52, y + ts * 0.48);
  ctx.lineTo(x + ts * 0.74, y + ts * 0.62);
  ctx.stroke();

  // 左下角小小苔藓点缀
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(x + ts * 0.22, y + ts * 0.76, ts * 0.068, 0, Math.PI * 2);
  ctx.arc(x + ts * 0.3, y + ts * 0.79, ts * 0.048, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 童话星光城堡终点门地标（支持上锁状态 🔒找钥匙 与解锁状态 终点门）
 */
export function drawFinishGate(ctx, x, y, ts, time, locked = false) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;

  // 发光地毯光环
  ctx.fillStyle = locked ? 'rgba(148, 163, 184, 0.25)' : 'rgba(251, 191, 36, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + ts * 0.28, ts * 0.44, ts * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  const sprite = getSprite('gate');
  if (sprite) {
    const s = ts * 1.18;
    ctx.save();
    if (locked) ctx.globalAlpha = 0.72;
    ctx.drawImage(sprite, cx - s / 2, cy - s * 0.56, s, s);
    ctx.restore();

    if (locked) {
      // 大金锁挂在城堡门中央
      ctx.save();
      ctx.translate(cx, cy + ts * 0.02);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = Math.max(2, ts * 0.055);
      ctx.beginPath();
      ctx.arc(0, -ts * 0.08, ts * 0.095, Math.PI, 0);
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      roundRect(ctx, -ts * 0.14, -ts * 0.06, ts * 0.28, ts * 0.22, ts * 0.05);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.arc(0, ts * 0.03, ts * 0.032, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // 环绕闪烁星星
      for (let i = 0; i < 2; i++) {
        const a = time * 0.003 + i * Math.PI;
        const sx = cx + Math.cos(a) * ts * 0.34;
        const sy = cy - ts * 0.2 + Math.sin(a) * ts * 0.12;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
        drawStarShape(ctx, sx, sy, ts * 0.065, ts * 0.028);
        ctx.fill();
      }
    }

    ctx.fillStyle = locked ? '#b45309' : '#6d28d9';
    roundRect(ctx, cx - ts * 0.28, cy + ts * 0.21, ts * 0.56, ts * 0.21, ts * 0.1);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.max(9, Math.round(ts * 0.15))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(locked ? '🔒找钥匙' : '终点门', cx, cy + ts * 0.32);
    return;
  }

  const wave = Math.sin(time * 0.006) * 2.5;

  ctx.fillStyle = '#fb7185';
  roundRect(ctx, cx - ts * 0.18, cy + ts * 0.16, ts * 0.36, ts * 0.22, ts * 0.06);
  ctx.fill();

  // 彩虹魔法光门
  const rainbow = ['#ff6b6b', '#fbbf24', '#34d399', '#60a5fa'];
  rainbow.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1.8, ts * 0.055);
    ctx.beginPath();
    ctx.arc(cx, cy + ts * 0.16, ts * (0.31 - i * 0.052), Math.PI, 0);
    ctx.stroke();
  });

  // 左右奶油色城堡塔楼 + 尖屋顶 + 飘扬小旗
  for (const side of [-1, 1]) {
    const tx = cx + side * ts * 0.31;
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.4;
    roundRect(ctx, tx - ts * 0.11, cy - ts * 0.12, ts * 0.22, ts * 0.34, ts * 0.04);
    ctx.fill();
    ctx.stroke();

    // 尖顶
    ctx.fillStyle = side === -1 ? '#ff6b4a' : '#3b82f6';
    ctx.beginPath();
    ctx.moveTo(tx - ts * 0.13, cy - ts * 0.12);
    ctx.lineTo(tx, cy - ts * 0.35);
    ctx.lineTo(tx + ts * 0.13, cy - ts * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 小彩旗
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(tx, cy - ts * 0.35);
    ctx.lineTo(tx + ts * 0.13, cy - ts * 0.3 + wave * 0.4);
    ctx.lineTo(tx, cy - ts * 0.25);
    ctx.closePath();
    ctx.fill();
  }

  // 门顶金色大星星徽章
  const starScale = 1 + Math.sin(time * 0.005) * 0.08;
  ctx.save();
  ctx.translate(cx, cy - ts * 0.28);
  ctx.scale(starScale, starScale);
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.5;
  drawStarShape(ctx, 0, 0, ts * 0.14, ts * 0.065);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // “终点” 精致丝带标牌
  ctx.fillStyle = '#6d28d9';
  roundRect(ctx, cx - ts * 0.25, cy + ts * 0.18, ts * 0.5, ts * 0.22, ts * 0.11);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.max(9, Math.round(ts * 0.16))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('终点门', cx, cy + ts * 0.295);
}

export function drawStarItem(ctx, cx, cy, ts, time) {
  const bob = Math.sin(time * 0.005 + cx) * (ts * 0.05);
  const rot = Math.sin(time * 0.003) * 0.2;
  const glow = (Math.sin(time * 0.006 + cx) + 1) * 0.5;
  ctx.save();
  ctx.translate(cx, cy + bob);

  const aura = ctx.createRadialGradient(0, 0, ts * 0.05, 0, 0, ts * 0.4);
  aura.addColorStop(0, `rgba(253, 224, 71, ${0.42 + glow * 0.2})`);
  aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.4, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -ts * 0.3, 0, ts * 0.3);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.55, '#fbbf24');
  grad.addColorStop(1, '#d97706');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = Math.max(1.7, ts * 0.036);
  drawStarShape(ctx, 0, 0, ts * 0.31, ts * 0.145, 5, rot);
  ctx.fill();
  ctx.stroke();

  // 内层亮星高光
  ctx.fillStyle = '#fffbeb';
  drawStarShape(ctx, -ts * 0.02, -ts * 0.03, ts * 0.13, ts * 0.06, 5, rot);
  ctx.fill();
  ctx.restore();
}

/**
 * 闪亮金钥匙道具（王冠心形手柄 + 红紫宝石）
 */
export function drawKeyItem(ctx, cx, cy, ts, time) {
  const bob = Math.sin(time * 0.0055) * (ts * 0.05);
  const rot = Math.sin(time * 0.0035) * 0.14 - 0.32;
  ctx.save();
  ctx.translate(cx, cy + bob);

  const glow = (Math.sin(time * 0.006) + 1) * 0.5;
  const aura = ctx.createRadialGradient(0, 0, ts * 0.06, 0, 0, ts * 0.42);
  aura.addColorStop(0, `rgba(250, 204, 21, ${0.38 + glow * 0.2})`);
  aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(rot);
  const goldGrad = ctx.createLinearGradient(-ts * 0.25, -ts * 0.15, ts * 0.25, ts * 0.15);
  goldGrad.addColorStop(0, '#fef08a');
  goldGrad.addColorStop(0.5, '#fbbf24');
  goldGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = goldGrad;
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = Math.max(1.8, ts * 0.04);

  // 钥匙圆环手柄 + 王冠紫宝石
  ctx.beginPath();
  ctx.arc(-ts * 0.14, 0, ts * 0.145, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.arc(-ts * 0.14, 0, ts * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-ts * 0.16, -ts * 0.02, ts * 0.022, 0, Math.PI * 2);
  ctx.fill();

  // 钥匙杆与精致双齿
  ctx.fillStyle = goldGrad;
  roundRect(ctx, -ts * 0.01, -ts * 0.042, ts * 0.32, ts * 0.084, ts * 0.032);
  ctx.fill();
  ctx.stroke();

  roundRect(ctx, ts * 0.14, ts * 0.035, ts * 0.058, ts * 0.105, ts * 0.02);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, ts * 0.23, ts * 0.035, ts * 0.058, ts * 0.13, ts * 0.02);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawGunPickup(ctx, cx, cy, ts, time) {
  const bob = Math.sin(time * 0.006) * (ts * 0.05);
  const pulse = (Math.sin(time * 0.008) + 1) * 0.5;
  ctx.save();
  ctx.translate(cx, cy + bob);

  // 旋转魔法底座光环
  const aura = ctx.createRadialGradient(0, 0, ts * 0.06, 0, 0, ts * 0.44);
  aura.addColorStop(0, `rgba(192, 132, 252, ${0.46 + pulse * 0.2})`);
  aura.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(216, 180, 254, 0.72)';
  ctx.lineWidth = Math.max(1.3, ts * 0.026);
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.36, time * 0.002, time * 0.002 + Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 糖果条纹手柄
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.4, ts * 0.03);
  ctx.save();
  ctx.translate(-ts * 0.1, ts * 0.07);
  ctx.rotate(0.22);
  roundRect(ctx, -ts * 0.058, -ts * 0.02, ts * 0.115, ts * 0.165, ts * 0.045);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 糖果渐变枪身
  const grad = ctx.createLinearGradient(0, -ts * 0.14, 0, ts * 0.06);
  grad.addColorStop(0, '#e879f9');
  grad.addColorStop(0.5, '#a855f7');
  grad.addColorStop(1, '#581c87');
  ctx.fillStyle = grad;
  roundRect(ctx, -ts * 0.21, -ts * 0.125, ts * 0.39, ts * 0.18, ts * 0.075);
  ctx.fill();
  ctx.stroke();

  // 金色喇叭枪口环
  ctx.fillStyle = '#fde047';
  roundRect(ctx, ts * 0.14, -ts * 0.11, ts * 0.078, ts * 0.15, ts * 0.035);
  ctx.fill();
  ctx.stroke();

  // 糖衣反光与星星能量核心
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  roundRect(ctx, -ts * 0.17, -ts * 0.1, ts * 0.26, ts * 0.042, ts * 0.02);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  drawStarShape(ctx, -ts * 0.01, -ts * 0.032, ts * 0.082, ts * 0.036, 5, time * 0.002);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  drawStarShape(ctx, ts * 0.27, -ts * 0.04, ts * (0.048 + pulse * 0.02), ts * 0.02, 4, time * 0.006);
  ctx.fill();
  ctx.restore();
}

/**
 * 闪耀多面晶体金刚岩石 X：只有超级电钻能击碎！
 */
export function drawDiamondRock(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const pulse = (Math.sin(time * 0.006 + cx) + 1) * 0.5;

  ctx.fillStyle = 'rgba(30, 27, 75, 0.24)';
  roundRect(ctx, x + 4, y + 6, ts - 8, ts - 7, ts * 0.24);
  ctx.fill();

  const grad = ctx.createLinearGradient(x, y, x + ts, y + ts);
  grad.addColorStop(0, '#4f46e5');
  grad.addColorStop(0.55, '#312e81');
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 3, y + 3, ts - 6, ts - 7, ts * 0.24);
  ctx.fill();
  ctx.strokeStyle = '#a5b4fc';
  ctx.lineWidth = Math.max(1.8, ts * 0.036);
  ctx.stroke();

  // 左侧紫粉晶柱
  ctx.fillStyle = '#e879f9';
  ctx.strokeStyle = '#701a75';
  ctx.lineWidth = Math.max(1.2, ts * 0.024);
  ctx.beginPath();
  ctx.moveTo(cx - ts * 0.27, cy + ts * 0.16);
  ctx.lineTo(cx - ts * 0.2, cy - ts * 0.16);
  ctx.lineTo(cx - ts * 0.06, cy + ts * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 右侧金黄晶柱
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#92400e';
  ctx.beginPath();
  ctx.moveTo(cx + ts * 0.06, cy + ts * 0.14);
  ctx.lineTo(cx + ts * 0.21, cy - ts * 0.14);
  ctx.lineTo(cx + ts * 0.28, cy + ts * 0.17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 中央主青蓝金刚巨晶 + 白光棱面
  const gemGrad = ctx.createLinearGradient(cx, cy - ts * 0.3, cx, cy + ts * 0.24);
  gemGrad.addColorStop(0, '#cffafe');
  gemGrad.addColorStop(0.45, '#22d3ee');
  gemGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = gemGrad;
  ctx.strokeStyle = '#075985';
  ctx.beginPath();
  ctx.moveTo(cx, cy - ts * 0.3);
  ctx.lineTo(cx + ts * 0.17, cy - ts * 0.02);
  ctx.lineTo(cx, cy + ts * 0.24);
  ctx.lineTo(cx - ts * 0.17, cy - ts * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.moveTo(cx, cy - ts * 0.28);
  ctx.lineTo(cx - ts * 0.12, cy - ts * 0.02);
  ctx.lineTo(cx, cy - ts * 0.04);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = `rgba(254, 240, 138, ${0.65 + pulse * 0.35})`;
  drawStarShape(ctx, cx + ts * 0.22, cy - ts * 0.22, ts * 0.08, ts * 0.032, 4, time * 0.004);
  ctx.fill();
  drawStarShape(ctx, cx - ts * 0.22, cy + ts * 0.18, ts * 0.06, ts * 0.025, 4, -time * 0.004);
  ctx.fill();
}

export function drawDrillPickup(ctx, cx, cy, ts, time) {
  const bob = Math.sin(time * 0.006) * (ts * 0.05);
  const pulse = (Math.sin(time * 0.008) + 1) * 0.5;
  ctx.save();
  ctx.translate(cx, cy + bob);

  const aura = ctx.createRadialGradient(0, 0, ts * 0.06, 0, 0, ts * 0.44);
  aura.addColorStop(0, `rgba(251, 191, 36, ${0.46 + pulse * 0.2})`);
  aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
  ctx.lineWidth = Math.max(1.3, ts * 0.026);
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.36, -time * 0.002, -time * 0.002 + Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 握柄
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.4, ts * 0.03);
  roundRect(ctx, -ts * 0.18, ts * 0.04, ts * 0.11, ts * 0.165, ts * 0.04);
  ctx.fill();
  ctx.stroke();

  // 亮黄橙机身
  const grad = ctx.createLinearGradient(0, -ts * 0.14, 0, ts * 0.06);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.5, '#fbbf24');
  grad.addColorStop(1, '#ea580c');
  ctx.fillStyle = grad;
  roundRect(ctx, -ts * 0.22, -ts * 0.125, ts * 0.28, ts * 0.18, ts * 0.06);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  roundRect(ctx, -ts * 0.18, -ts * 0.095, ts * 0.19, ts * 0.04, ts * 0.02);
  ctx.fill();

  // 闪亮螺旋钻头
  const drillGrad = ctx.createLinearGradient(ts * 0.06, -ts * 0.1, ts * 0.31, ts * 0.03);
  drillGrad.addColorStop(0, '#f8fafc');
  drillGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = drillGrad;
  ctx.beginPath();
  ctx.moveTo(ts * 0.06, -ts * 0.095);
  ctx.lineTo(ts * 0.31, -ts * 0.035);
  ctx.lineTo(ts * 0.06, ts * 0.025);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const spin = Math.sin(time * 0.022) * ts * 0.02;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ts * 0.12, -ts * 0.075 + spin * 0.4);
  ctx.lineTo(ts * 0.16, -ts * 0.005);
  ctx.moveTo(ts * 0.2, -ts * 0.055 - spin * 0.4);
  ctx.lineTo(ts * 0.23, -ts * 0.015);
  ctx.stroke();

  ctx.fillStyle = `rgba(103, 232, 249, ${0.55 + pulse * 0.45})`;
  drawStarShape(ctx, ts * 0.32, -ts * 0.035, ts * 0.055, ts * 0.022, 4, time * 0.008);
  ctx.fill();
  ctx.restore();
}

export function drawMonster(ctx, cx, cy, ts, mon, time) {
  const isBig = mon.type === 'M';
  const r = ts * (isBig ? 0.34 : 0.26);
  const phase = time * 0.008 + mon.seed;
  const bob = Math.sin(phase) * (ts * 0.042);
  const squashX = 1 - Math.sin(phase) * 0.045;
  const squashY = 1 + Math.sin(phase) * 0.045;
  const blink = (time + mon.seed * 700) % 3400 < 130;

  ctx.save();
  ctx.translate(cx, cy);

  // 脚下软阴影
  ctx.fillStyle = 'rgba(30, 27, 75, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.96, r * 0.88, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);
  ctx.scale(squashX, squashY);

  // 小短脚
  const footSwing = Math.sin(phase * 1.3) * r * 0.12;
  ctx.fillStyle = isBig ? '#9d174d' : '#5b21b6';
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = Math.max(1.3, ts * 0.026);
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, r * 0.84 + footSwing, r * 0.24, r * 0.14, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.36, r * 0.84 - footSwing, r * 0.24, r * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isBig) {
    // 金属肩甲（大怪兽）
    ctx.fillStyle = '#fbbf24';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * r * 0.86, r * 0.15, r * 0.26, r * 0.18, side * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 圆润光泽糖果怪兽身体
  const bodyGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.12, 0, 0, r);
  if (isBig) {
    bodyGrad.addColorStop(0, '#fbcfe8');
    bodyGrad.addColorStop(0.5, '#ec4899');
    bodyGrad.addColorStop(1, '#9d174d');
  } else {
    bodyGrad.addColorStop(0, '#ddd6fe');
    bodyGrad.addColorStop(0.5, '#8b5cf6');
    bodyGrad.addColorStop(1, '#5b21b6');
  }
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#2c2a3a';
  ctx.lineWidth = Math.max(1.6, ts * 0.032);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 糖衣反光与红扑扑脸蛋
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.42, r * 0.28, r * 0.13, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.52, r * 0.14, r * 0.17, r * 0.1, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.52, r * 0.14, r * 0.17, r * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // 小触角 / 大怪兽金色皇冠角盔
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = isBig ? '#92400e' : '#2c2a3a';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.34, -r * 0.78);
    ctx.lineTo(side * r * 0.62, -r * 1.18);
    ctx.lineTo(side * r * 0.74, -r * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (isBig) {
    // 大怪兽王冠护额 + 紫色魔力宝石（直观提醒需集齐3颗星才能破甲！）
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, -r * 0.76);
    ctx.lineTo(-r * 0.24, -r * 1.12);
    ctx.lineTo(0, -r * 0.9);
    ctx.lineTo(r * 0.24, -r * 1.12);
    ctx.lineTo(r * 0.52, -r * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a855f7';
    drawStarShape(ctx, 0, -r * 0.76, r * 0.18, r * 0.08);
    ctx.fill();

    // 环绕皇冠的 3 颗护盾小金星（暗示 3 星满级可击倒）
    for (let s = 0; s < 3; s++) {
      const a = time * 0.0028 + (s * Math.PI * 2) / 3;
      const sx = Math.cos(a) * r * 1.15;
      const sy = -r * 0.52 + Math.sin(a) * r * 0.28;
      ctx.fillStyle = '#fde047';
      drawStarShape(ctx, sx, sy, ts * 0.068, ts * 0.03);
      ctx.fill();
    }
  }

  // 会眨眼的大眼睛
  if (blink) {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.8, ts * 0.032);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * r * 0.34, -r * 0.06, r * 0.18, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.34, -r * 0.08, r * 0.26, 0, Math.PI * 2);
    ctx.arc(r * 0.34, -r * 0.08, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.06, r * 0.125, 0, Math.PI * 2);
    ctx.arc(r * 0.3, -r * 0.06, r * 0.125, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.11, r * 0.045, 0, Math.PI * 2);
    ctx.arc(r * 0.25, -r * 0.11, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isBig) {
    // 大怪兽俏皮八字眉
    ctx.strokeStyle = '#4c0519';
    ctx.lineWidth = Math.max(1.8, ts * 0.035);
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, -r * 0.36);
    ctx.lineTo(-r * 0.14, -r * 0.26);
    ctx.moveTo(r * 0.52, -r * 0.36);
    ctx.lineTo(r * 0.14, -r * 0.26);
    ctx.stroke();
  }

  // 咧嘴笑与小虎牙
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.6, ts * 0.03);
  ctx.beginPath();
  ctx.arc(0, r * 0.22, r * 0.34, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  const fangs = isBig ? [-r * 0.16, r * 0.16] : [r * 0.12];
  for (const fx of fangs) {
    ctx.beginPath();
    ctx.moveTo(fx - r * 0.07, r * 0.31);
    ctx.lineTo(fx, r * 0.45);
    ctx.lineTo(fx + r * 0.07, r * 0.31);
    ctx.closePath();
    ctx.fill();
  }

  if (mon.maxHp > 1) {
    const startX = -((mon.maxHp - 1) * ts * 0.14) / 2;
    for (let i = 0; i < mon.maxHp; i++) {
      const px = startX + i * ts * 0.14;
      const py = -r * 1.38;
      ctx.fillStyle = i < mon.hp ? '#ef4444' : '#e2e8f0';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, ts * 0.056, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawProjectile(ctx, px, py, ts, shot, time) {
  ctx.save();
  ctx.translate(px, py);

  // 彗星拖尾光影
  const ang = Math.atan2(shot.vy || 0, shot.vx || 1);
  ctx.save();
  ctx.rotate(ang);
  const trailLen = ts * (0.28 + shot.level * 0.06);
  const trailCol =
    shot.level === 1
      ? 'rgba(56, 189, 248, 0.55)'
      : shot.level === 2
        ? 'rgba(251, 191, 36, 0.58)'
        : shot.level === 3
          ? 'rgba(236, 72, 153, 0.62)'
          : 'rgba(139, 92, 246, 0.68)';
  const trailGrad = ctx.createLinearGradient(-trailLen, 0, 0, 0);
  trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  trailGrad.addColorStop(1, trailCol);
  ctx.fillStyle = trailGrad;
  ctx.beginPath();
  ctx.moveTo(-trailLen, 0);
  ctx.lineTo(0, -ts * 0.12);
  ctx.lineTo(0, ts * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (shot.level === 1) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 0, ts * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    drawStarShape(ctx, 0, 0, ts * 0.11, ts * 0.048, 4, time * 0.014);
    ctx.fill();
  } else if (shot.level === 2) {
    ctx.fillStyle = '#fbbf24';
    drawStarShape(ctx, 0, 0, ts * 0.2, ts * 0.09, 5, time * 0.015);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    drawStarShape(ctx, 0, 0, ts * 0.1, ts * 0.045, 5, time * 0.015);
    ctx.fill();
  } else if (shot.level === 3) {
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(0, 0, ts * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, 0, 0, ts * 0.16, ts * 0.075, 5, time * 0.02);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8b5cf6';
    ctx.beginPath();
    ctx.arc(0, 0, ts * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, 0, 0, ts * 0.22, ts * 0.1, 6, time * 0.025);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 站上传送门后显示的动态“点到点”能量连线 + 倒计时进度环
 */
export function drawActivePortalBeams(ctx, state, ts, pad, time) {
  const transfers = Object.values(state.portalTransfers || {});
  if (!transfers.length) return;

  for (const tr of transfers) {
    const x1 = pad + (tr.fromC + 0.5) * ts;
    const y1 = pad + (tr.fromR + 0.5) * ts;
    const x2 = pad + (tr.toC + 0.5) * ts;
    const y2 = pad + (tr.toR + 0.5) * ts;
    const progress = Math.max(0, Math.min(1, 1 - tr.timer / (tr.duration || 2)));
    const pulse = (Math.sin(time * 0.014) + 1) * 0.5;

    ctx.save();

    // 1. 外层柔光点到点通道
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.36)';
    ctx.lineWidth = Math.max(7, ts * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // 2. 内层高亮点到点动态能量线
    const beamGrad = ctx.createLinearGradient(x1, y1, x2, y2);
    beamGrad.addColorStop(0, '#c084fc');
    beamGrad.addColorStop(0.5, '#38bdf8');
    beamGrad.addColorStop(1, '#fde047');
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = Math.max(3, ts * 0.068);
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -(time * 0.06);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. 两颗从起点流向终点的亮光球
    for (let k = 0; k < 2; k++) {
      const t = ((time * 0.0012 + k * 0.5) % 1);
      const bx = x1 + (x2 - x1) * t;
      const by = y1 + (y2 - y1) * t;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx, by, ts * 0.085, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.beginPath();
      ctx.arc(bx, by, ts * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. 终点方向小箭头 + 目标脉冲光圈
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const tipX = x2 - Math.cos(ang) * ts * 0.32;
    const tipY = y2 - Math.sin(ang) * ts * 0.32;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - Math.cos(ang - 0.5) * ts * 0.2, tipY - Math.sin(ang - 0.5) * ts * 0.2);
    ctx.lineTo(tipX - Math.cos(ang + 0.5) * ts * 0.2, tipY - Math.sin(ang + 0.5) * ts * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(250, 204, 21, ${0.55 + pulse * 0.4})`;
    ctx.lineWidth = Math.max(2.5, ts * 0.055);
    ctx.beginPath();
    ctx.arc(x2, y2, ts * (0.4 + pulse * 0.08), 0, Math.PI * 2);
    ctx.stroke();

    // 5. 起点脚下蓄力倒计时进度环 + 秒数提示
    const ringR = ts * 0.45;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = Math.max(3, ts * 0.075);
    ctx.beginPath();
    ctx.arc(x1, y1, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x1, y1, ringR, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    ctx.stroke();

    const secLeft = Math.max(1, Math.ceil(tr.timer));
    ctx.fillStyle = '#4c1d95';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x1 + ringR * 0.72, y1 - ringR * 0.72, ts * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.max(10, Math.round(ts * 0.2))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(secLeft), x1 + ringR * 0.72, y1 - ringR * 0.72 + 0.5);

    ctx.restore();
  }
}

/**
 * 双向魔法传送门地砖
 */
export function drawPortal(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const pulse = (Math.sin(time * 0.006) + 1) * 0.5;
  const rot = time * 0.003;
  const r = ts * 0.38;

  ctx.save();
  const aura = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.15);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  aura.addColorStop(0.6, 'rgba(168, 85, 247, 0.38)');
  aura.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
  grad.addColorStop(0, '#a5f3fc');
  grad.addColorStop(0.55, '#8b5cf6');
  grad.addColorStop(1, '#4c1d95');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r * (0.9 + pulse * 0.06), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ddd6fe';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 旋转魔法漩涡光弧
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = Math.max(1.6, ts * 0.045);
  for (let i = 0; i < 2; i++) {
    const startA = rot + i * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, startA, startA + Math.PI * 0.65);
    ctx.stroke();
  }

  // 两颗环绕小星点
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 2; i++) {
    const a = -rot * 1.3 + i * Math.PI;
    drawStarShape(ctx, cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85, ts * 0.065, ts * 0.028);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.max(9, Math.round(ts * 0.19))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('传送', cx, cy + ts * 0.01);
  ctx.restore();
}
