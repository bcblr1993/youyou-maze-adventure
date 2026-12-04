import { roundRect, drawStarShape } from './canvasUtils.js';
import { drawCharacterSprite } from './characterArt.js';
import { preloadSprites } from './spriteLoader.js';
import {
  THEME_PALETTES,
  drawFloorDetail,
  drawConnectedWall,
  drawWaterPool,
  drawVolcano,
  drawCooledVolcano,
  drawPuddle,
  drawSwitchConduitLines,
  drawSpikes,
  drawSwitch,
  drawCrackedRock,
  drawFinishGate,
  drawStarItem,
  drawGunPickup,
  drawBomb,
  drawMonster,
  drawProjectile
} from './tileArt.js';

export class MazeRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tileSize = 54;
    this.padding = 14;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    preloadSprites();
  }

  resizeForGrid(rows, cols) {
    const stage = this.canvas.parentElement;
    const maxW = Math.min(680, Math.max(300, (stage ? stage.clientWidth : window.innerWidth) - 16));
    const maxH = Math.min(540, Math.max(280, window.innerHeight - 280));
    const t = Math.floor(Math.min((maxW - this.padding * 2) / cols, (maxH - this.padding * 2) / rows));
    this.tileSize = Math.max(32, Math.min(64, t));

    const cssW = cols * this.tileSize + this.padding * 2;
    const cssH = rows * this.tileSize + this.padding * 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
  }

  screenToTile(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left - this.padding;
    const y = clientY - rect.top - this.padding;
    return {
      c: Math.floor(x / this.tileSize),
      r: Math.floor(y / this.tileSize)
    };
  }

  render(state, time) {
    const ctx = this.ctx;
    const ts = this.tileSize;
    const pad = this.padding;
    const palette = THEME_PALETTES[state.theme] || THEME_PALETTES.volcano;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#fff9ef';
    ctx.fillRect(0, 0, w, h);

    // 1. 地板
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const x = pad + c * ts;
        const y = pad + r * ts;
        const ch = state.grid[r][c];

        ctx.fillStyle = (r + c) % 2 === 0 ? palette.floorA : palette.floorB;
        roundRect(ctx, x + 0.5, y + 0.5, ts - 1, ts - 1, ts * 0.14);
        ctx.fill();

        if (ch === '.') {
          drawFloorDetail(ctx, x, y, ts, r, c, state.theme, palette);
        }
      }
    }

    // 2. 开关导引虚线
    drawSwitchConduitLines(ctx, state, ts, pad, time);

    // 3. 墙体与各类机关
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const x = pad + c * ts;
        const y = pad + r * ts;
        const ch = state.grid[r][c];

        if (ch === '#') {
          drawConnectedWall(ctx, state, r, c, x, y, ts, palette, state.theme, time);
        } else if (ch === 'W') {
          drawWaterPool(ctx, x, y, ts, time);
        } else if (ch === 'V') {
          drawVolcano(ctx, x, y, ts, time);
        } else if (state.extinguishedVolcanoes.has(`${r},${c}`)) {
          drawCooledVolcano(ctx, x, y, ts);
        } else if (ch === '~') {
          drawPuddle(ctx, x, y, ts, time);
        } else if (ch === 'S' || ch === 's') {
          const isRed = ch === 'S';
          const disabled = isRed ? state.redSpikesOff : state.blueSpikesOff;
          drawSpikes(ctx, x, y, ts, isRed, disabled, time);
        } else if (ch === 'B' || ch === 'b') {
          const isRed = ch === 'B';
          const pressed = isRed ? state.redSpikesOff : state.blueSpikesOff;
          drawSwitch(ctx, x, y, ts, isRed, pressed, time);
        } else if (ch === 'K') {
          drawCrackedRock(ctx, x, y, ts);
        } else if (ch === 'G') {
          drawFinishGate(ctx, x, y, ts, time);
        }
      }
    }

    // 4. 发光小脚印提示
    if (state.hintPath && state.hintPath.length > 0) {
      for (let i = 0; i < state.hintPath.length; i++) {
        const pt = state.hintPath[i];
        const pulse = (Math.sin(time * 0.008 - i * 0.7) + 1) * 0.5;
        ctx.fillStyle = `rgba(250, 204, 21, ${0.42 + pulse * 0.5})`;
        ctx.beginPath();
        ctx.arc(pad + (pt.c + 0.5) * ts, pad + (pt.r + 0.5) * ts, ts * (0.12 + pulse * 0.06), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. 星星、玩具手枪、炸弹、怪兽
    for (const star of state.stars) {
      if (!star.collected) {
        drawStarItem(ctx, pad + (star.c + 0.5) * ts, pad + (star.r + 0.5) * ts, ts, time);
      }
    }

    for (const pickup of state.gunPickups) {
      if (pickup.available) {
        drawGunPickup(ctx, pad + (pickup.c + 0.5) * ts, pad + (pickup.r + 0.5) * ts, ts, time);
      }
    }

    for (const bomb of state.bombs) {
      if (bomb.active) {
        drawBomb(ctx, pad + (bomb.c + 0.5) * ts, pad + (bomb.r + 0.5) * ts, ts, bomb, time);
      }
    }

    for (const mon of state.monsters) {
      if (mon.hp > 0) {
        drawMonster(ctx, pad + (mon.vx + 0.5) * ts, pad + (mon.vy + 0.5) * ts, ts, mon, time);
      }
    }

    for (const shot of state.projectiles) {
      drawProjectile(ctx, pad + shot.x * ts, pad + shot.y * ts, ts, shot, time);
    }

    // 6. 爸爸和佑佑
    for (const p of [state.baba, state.youyou]) {
      drawCharacterSprite(ctx, pad + (p.vx + 0.5) * ts, pad + (p.vy + 0.5) * ts, ts * 0.92, {
        who: p.id,
        costume: p.costume,
        dir: p.dir,
        time,
        water: p.water,
        maxWater: p.maxWater,
        hasGun: p.hasGun,
        gunLevel: 1 + p.stars,
        trappedInBubble: state.mode === '1p' && p.id === 'baba' && !state.dadRescued,
        bounceScale: p.bounceScale || 1,
        hopTimer: p.hopTimer || 0
      });
    }

    // 7. 爆发粒子特效
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'star') {
        drawStarShape(ctx, pad + pt.x * ts, pad + pt.y * ts, pt.size, pt.size * 0.45, 5, pt.rot || 0);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pad + pt.x * ts, pad + pt.y * ts, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 8. 主题环境漂浮粒子（火山火星 / 花瓣 / 金粉 / 萤火虫）
    this._drawAmbientMotes(ctx, w, h, state.theme, time);

    ctx.restore();
  }

  _drawAmbientMotes(ctx, w, h, theme, time) {
    const colors = {
      volcano: 'rgba(251, 146, 60, 0.35)',
      garden: 'rgba(244, 114, 182, 0.35)',
      canyon: 'rgba(250, 204, 21, 0.35)',
      starlight: 'rgba(192, 132, 252, 0.45)'
    };
    ctx.fillStyle = colors[theme] || colors.volcano;
    for (let i = 0; i < 8; i++) {
      const mx = ((Math.sin(time * 0.0004 + i * 2.1) + 1) * 0.5) * w;
      const my = ((h - ((time * 0.025 + i * 95) % (h + 20))) + h) % h;
      ctx.beginPath();
      ctx.arc(mx, my, 2.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawCharacterPreview(canvas, who, costume, time) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCharacterSprite(ctx, canvas.width / 2, canvas.height * 0.57, canvas.width * 0.72, {
    who,
    costume,
    time,
    dir: 'down',
    water: 0,
    maxWater: 0,
    hasGun: false,
    trappedInBubble: false
  });
}
