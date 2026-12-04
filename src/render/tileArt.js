import { roundRect, drawStarShape, cellNoise, drawMiniDrop } from './canvasUtils.js';

export const THEME_PALETTES = {
  volcano: {
    floorA: '#fff6e8',
    floorB: '#ffebd4',
    floorSpeck: '#f6cfa9',
    wallTop: '#d97757',
    wallSide: '#a84f32',
    wallHighlight: '#f7b297',
    wallDecor: '#fde68a'
  },
  garden: {
    floorA: '#f1fde9',
    floorB: '#e3f9d8',
    floorSpeck: '#b8e8a8',
    wallTop: '#5ec270',
    wallSide: '#3a944c',
    wallHighlight: '#9ee8ac',
    wallDecor: '#fbcfe8'
  },
  canyon: {
    floorA: '#fff3e6',
    floorB: '#fde4ce',
    floorSpeck: '#efc09b',
    wallTop: '#c98862',
    wallSide: '#965d3b',
    wallHighlight: '#ebba9a',
    wallDecor: '#fef08a'
  },
  starlight: {
    floorA: '#f0f4ff',
    floorB: '#e4ebff',
    floorSpeck: '#c2cffc',
    wallTop: '#786fd8',
    wallSide: '#534ba8',
    wallHighlight: '#b7b0f7',
    wallDecor: '#fde047'
  }
};

export function drawFloorDetail(ctx, x, y, ts, r, c, theme, palette) {
  const n = cellNoise(r, c, 1);
  if (n > 0.78) {
    ctx.fillStyle = palette.floorSpeck;
    if (theme === 'garden') {
      // 小草叶
      ctx.beginPath();
      ctx.arc(x + ts * 0.28, y + ts * 0.72, ts * 0.04, 0, Math.PI * 2);
      ctx.arc(x + ts * 0.36, y + ts * 0.74, ts * 0.035, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === 'starlight') {
      drawStarShape(ctx, x + ts * 0.74, y + ts * 0.28, ts * 0.055, ts * 0.025);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(x + ts * 0.72, y + ts * 0.74, ts * 0.055, ts * 0.035, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * 自动拼接 3D 绘本迷宫墙
 */
export function drawConnectedWall(ctx, state, r, c, x, y, ts, palette, theme) {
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

  // 底部地面阴影
  if (!s) {
    ctx.fillStyle = 'rgba(45, 35, 65, 0.14)';
    roundRect(ctx, wx + 1, wy + wh - 4, ww - 2, 9, 5);
    ctx.fill();
  }

  // 侧面立面
  ctx.fillStyle = palette.wallSide;
  roundRect(ctx, wx, wy + 2, ww, wh - 2, ts * 0.18);
  ctx.fill();

  // 顶面
  const topH = s ? wh : wh - 7;
  ctx.fillStyle = palette.wallTop;
  roundRect(ctx, wx, wy, ww, topH, ts * 0.18);
  ctx.fill();

  // 顶部柔和亮边
  ctx.strokeStyle = palette.wallHighlight;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(wx + ts * 0.15, wy + 3);
  ctx.lineTo(wx + ww - ts * 0.15, wy + 3);
  ctx.stroke();

  // 随机墙顶小装饰（小花 / 星星晶石 / 石子）
  const decorNoise = cellNoise(r, c, 9);
  if (decorNoise > 0.72) {
    ctx.fillStyle = palette.wallDecor;
    const dx = x + ts * (0.35 + cellNoise(r, c, 3) * 0.3);
    const dy = y + ts * (0.3 + cellNoise(r, c, 4) * 0.22);
    if (theme === 'garden') {
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(dx + Math.cos(ang) * ts * 0.055, dy + Math.sin(ang) * ts * 0.055, ts * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(dx, dy, ts * 0.032, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === 'starlight') {
      drawStarShape(ctx, dx, dy, ts * 0.08, ts * 0.035);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(dx, dy, ts * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawWaterPool(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;

  // 浅沙鹅卵石岸边
  ctx.fillStyle = '#bae6fd';
  roundRect(ctx, x + 3, y + 3, ts - 6, ts - 6, ts * 0.28);
  ctx.fill();

  const grad = ctx.createRadialGradient(cx - ts * 0.1, cy - ts * 0.1, ts * 0.05, cx, cy, ts * 0.42);
  grad.addColorStop(0, '#7dd3fc');
  grad.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 6, y + 6, ts - 12, ts - 12, ts * 0.24);
  ctx.fill();

  // 水波纹
  const wave = (Math.sin(time * 0.004) + 1) * 0.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy + ts * 0.05, ts * (0.16 + wave * 0.12), ts * (0.09 + wave * 0.05), 0, 0, Math.PI * 2);
  ctx.stroke();

  // 漂浮的小黄鸭
  const duckBob = Math.sin(time * 0.005) * (ts * 0.03);
  ctx.save();
  ctx.translate(cx - ts * 0.02, cy + duckBob);
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, ts * 0.04, ts * 0.15, ts * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ts * 0.08, -ts * 0.05, ts * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(ts * 0.15, -ts * 0.06);
  ctx.lineTo(ts * 0.23, -ts * 0.03);
  ctx.lineTo(ts * 0.15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(ts * 0.1, -ts * 0.07, ts * 0.018, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawVolcano(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const pulse = Math.sin(time * 0.007) * 1.6;

  // 飘浮小烟圈
  const smokePhase = (time * 0.0014) % 1;
  ctx.fillStyle = `rgba(226, 232, 240, ${0.75 * (1 - smokePhase)})`;
  ctx.beginPath();
  ctx.arc(cx + Math.sin(smokePhase * 6) * ts * 0.05, y + ts * (0.14 - smokePhase * 0.18), ts * (0.06 + smokePhase * 0.06), 0, Math.PI * 2);
  ctx.fill();

  // 火山山体
  ctx.fillStyle = '#7c2d12';
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x + ts * 0.1, y + ts * 0.88);
  ctx.lineTo(x + ts * 0.34, y + ts * 0.28);
  ctx.lineTo(x + ts * 0.66, y + ts * 0.28);
  ctx.lineTo(x + ts * 0.9, y + ts * 0.88);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 熔岩流
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.ellipse(cx, y + ts * 0.28, ts * 0.18, ts * 0.075, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(cx, y + ts * 0.2 + pulse * 0.4, ts * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(cx, y + ts * 0.17 + pulse * 0.6, ts * 0.065, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCooledVolcano(ctx, x, y, ts) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  ctx.fillStyle = 'rgba(148, 163, 184, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + ts * 0.08, ts * 0.3, ts * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();

  // 浇灭后长出小嫩芽
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + ts * 0.1);
  ctx.lineTo(cx, cy - ts * 0.06);
  ctx.stroke();
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.ellipse(cx - ts * 0.07, cy - ts * 0.06, ts * 0.07, ts * 0.04, -0.5, 0, Math.PI * 2);
  ctx.ellipse(cx + ts * 0.07, cy - ts * 0.06, ts * 0.07, ts * 0.04, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPuddle(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const w = ts * (0.34 + Math.sin(time * 0.003) * 0.02);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + ts * 0.06, w, ts * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(cx - ts * 0.1, cy + ts * 0.01, ts * 0.08, ts * 0.035, -0.2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 开关与尖刺之间的地面导引虚线
 */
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

  ctx.fillStyle = '#cbd5e1';
  roundRect(ctx, x + ts * 0.14, y + ts * 0.14, ts * 0.72, ts * 0.72, ts * 0.16);
  ctx.fill();

  if (disabled) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = `800 ${Math.round(ts * 0.2)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('已关', cx, cy);
    return;
  }

  const bob = Math.sin(time * 0.008) * (ts * 0.04);
  ctx.fillStyle = color;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.6;
  for (const ox of [-ts * 0.2, 0, ts * 0.2]) {
    ctx.beginPath();
    ctx.moveTo(cx + ox - ts * 0.1, y + ts * 0.72);
    ctx.lineTo(cx + ox, y + ts * 0.2 + bob);
    ctx.lineTo(cx + ox + ts * 0.1, y + ts * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - ts * 0.08, cy + ts * 0.08 + bob * 0.5, ts * 0.068, 0, Math.PI * 2);
  ctx.arc(cx + ts * 0.08, cy + ts * 0.08 + bob * 0.5, ts * 0.068, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx - ts * 0.08, cy + ts * 0.08 + bob * 0.5, ts * 0.032, 0, Math.PI * 2);
  ctx.arc(cx + ts * 0.08, cy + ts * 0.08 + bob * 0.5, ts * 0.032, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSwitch(ctx, x, y, ts, isRed, pressed, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const baseColor = isRed ? '#fca5a5' : '#93c5fd';
  const btnColor = isRed ? '#ef4444' : '#3b82f6';
  const glow = pressed ? 0 : (Math.sin(time * 0.006) + 1) * 0.5;

  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.arc(cx, cy + ts * 0.06, ts * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pressed ? '#94a3b8' : btnColor;
  ctx.beginPath();
  ctx.arc(cx, cy + (pressed ? ts * 0.06 : -ts * 0.02), ts * 0.26, 0, Math.PI * 2);
  ctx.fill();

  if (!pressed) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 + glow * 0.45})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.round(ts * 0.2)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pressed ? '✓' : '开关', cx, cy + (pressed ? ts * 0.06 : -ts * 0.02));
}

export function drawCrackedRock(ctx, x, y, ts) {
  ctx.fillStyle = '#94a3b8';
  roundRect(ctx, x + 3, y + 3, ts - 6, ts - 6, ts * 0.22);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + ts * 0.26, y + ts * 0.22);
  ctx.lineTo(x + ts * 0.5, y + ts * 0.48);
  ctx.lineTo(x + ts * 0.36, y + ts * 0.74);
  ctx.moveTo(x + ts * 0.5, y + ts * 0.48);
  ctx.lineTo(x + ts * 0.74, y + ts * 0.62);
  ctx.stroke();
}

export function drawFinishGate(ctx, x, y, ts, time) {
  const cx = x + ts / 2;
  const cy = y + ts / 2;
  const colors = ['#ff6b6b', '#fbbf24', '#34d399', '#60a5fa'];
  colors.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, ts * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy + ts * 0.2, ts * (0.38 - i * 0.068), Math.PI, 0);
    ctx.stroke();
  });

  // 彩虹两边的小云朵
  ctx.fillStyle = '#ffffff';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + side * ts * 0.34, cy + ts * 0.2, ts * 0.09, 0, Math.PI * 2);
    ctx.arc(cx + side * ts * 0.27, cy + ts * 0.22, ts * 0.075, 0, Math.PI * 2);
    ctx.fill();
  }

  const bounce = Math.sin(time * 0.005) * 2;
  ctx.fillStyle = '#6d28d9';
  ctx.font = `800 ${Math.round(ts * 0.22)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('终点', cx, cy + ts * 0.24 + bounce * 0.25);
}

export function drawStarItem(ctx, cx, cy, ts, time) {
  const bob = Math.sin(time * 0.005 + cx) * (ts * 0.05);
  const rot = Math.sin(time * 0.003) * 0.2;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  drawStarShape(ctx, 0, 0, ts * 0.3, ts * 0.14, 5, rot);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawGunPickup(ctx, cx, cy, ts, time) {
  const bob = Math.sin(time * 0.006) * (ts * 0.05);
  ctx.save();
  ctx.translate(cx, cy + bob);

  // 魔法紫底座光圈
  ctx.fillStyle = 'rgba(167, 139, 250, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, ts * 0.38, 0, Math.PI * 2);
  ctx.fill();

  // 矢量玩具星星枪
  ctx.fillStyle = '#8b5cf6';
  ctx.strokeStyle = '#2c2a3a';
  ctx.lineWidth = 1.8;
  roundRect(ctx, -ts * 0.2, -ts * 0.1, ts * 0.36, ts * 0.14, ts * 0.05);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, -ts * 0.16, ts * 0.02, ts * 0.11, ts * 0.15, ts * 0.04);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  drawStarShape(ctx, 0, -ts * 0.03, ts * 0.075, ts * 0.035);
  ctx.fill();
  ctx.restore();
}

export function drawBomb(ctx, cx, cy, ts, bomb, time) {
  ctx.save();
  const shake = bomb.lit ? Math.sin(time * 0.04) * 2.5 : 0;
  ctx.translate(cx + shake, cy);
  ctx.fillStyle = bomb.lit ? '#dc2626' : '#334155';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, ts * 0.06, ts * 0.27, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 调皮眼睛
  if (!bomb.lit) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-ts * 0.07, ts * 0.03, ts * 0.055, 0, Math.PI * 2);
    ctx.arc(ts * 0.07, ts * 0.03, ts * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-ts * 0.07, ts * 0.03, ts * 0.025, 0, Math.PI * 2);
    ctx.arc(ts * 0.07, ts * 0.03, ts * 0.025, 0, Math.PI * 2);
    ctx.fill();
  }

  // 引信与火花
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -ts * 0.2);
  ctx.quadraticCurveTo(ts * 0.1, -ts * 0.34, ts * 0.18, -ts * 0.28);
  ctx.stroke();

  ctx.fillStyle = bomb.lit ? '#fde047' : '#fb923c';
  ctx.beginPath();
  ctx.arc(ts * 0.18, -ts * 0.28, ts * (bomb.lit ? 0.085 : 0.05), 0, Math.PI * 2);
  ctx.fill();

  if (bomb.lit) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(ts * 0.24)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.ceil(bomb.timer).toString(), 0, ts * 0.06);
  }
  ctx.restore();
}

export function drawMonster(ctx, cx, cy, ts, mon, time) {
  const isBig = mon.type === 'M';
  const r = ts * (isBig ? 0.34 : 0.25);
  const bob = Math.sin(time * 0.008 + mon.seed) * (ts * 0.04);

  ctx.save();
  ctx.translate(cx, cy + bob);

  ctx.fillStyle = isBig ? '#ec4899' : '#8b5cf6';
  ctx.strokeStyle = '#2c2a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.35, -r * 0.78);
    ctx.lineTo(side * r * 0.58, -r * 1.15);
    ctx.lineTo(side * r * 0.72, -r * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.34, -r * 0.1, r * 0.26, 0, Math.PI * 2);
  ctx.arc(r * 0.34, -r * 0.1, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.08, r * 0.12, 0, Math.PI * 2);
  ctx.arc(r * 0.3, -r * 0.08, r * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, r * 0.22, r * 0.34, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  if (mon.maxHp > 1) {
    const startX = -((mon.maxHp - 1) * ts * 0.13) / 2;
    for (let i = 0; i < mon.maxHp; i++) {
      ctx.fillStyle = i < mon.hp ? '#ef4444' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(startX + i * ts * 0.13, -r * 1.32, ts * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawProjectile(ctx, px, py, ts, shot, time) {
  ctx.save();
  ctx.translate(px, py);
  if (shot.level === 1) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 0, ts * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-ts * 0.04, -ts * 0.04, ts * 0.04, 0, Math.PI * 2);
    ctx.fill();
  } else if (shot.level === 2) {
    ctx.fillStyle = '#fbbf24';
    drawStarShape(ctx, 0, 0, ts * 0.19, ts * 0.085, 5, time * 0.015);
    ctx.fill();
  } else if (shot.level === 3) {
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(0, 0, ts * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    drawStarShape(ctx, 0, 0, ts * 0.15, ts * 0.07, 5, time * 0.02);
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

export { drawMiniDrop };
