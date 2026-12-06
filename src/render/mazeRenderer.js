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
  drawActivePortalBeams,
  drawPortal,
  drawSpikes,
  drawSwitch,
  drawDirtWall,
  drawCrackedRock,
  drawDiamondRock,
  drawIceTile,
  drawSpringPad,
  drawWindTile,
  drawFinishGate,
  drawStarItem,
  drawKeyItem,
  drawGunPickup,
  drawDrillPickup,
  drawMonster,
  drawProjectile
} from './tileArt.js';

export class MazeRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tileSize = 54;
    this.padding = 6;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.zoomFollow = false;
    this.camX = 0;
    this.camY = 0;
    this._snapCamNextFrame = false;
    this.confetti = [];
    this._lastRenderTime = 0;
    preloadSprites();
  }

  triggerConfetti() {
    const w = this.canvas.width / this.dpr || 360;
    const h = this.canvas.height / this.dpr || 360;
    const colors = ['#ff6b4a', '#fbbf24', '#34d399', '#38bdf8', '#a855f7', '#f472b6'];
    this.confetti = [];
    for (let i = 0; i < 68; i++) {
      const side = i % 2 === 0 ? 0.25 : 0.75;
      this.confetti.push({
        x: w * side + (Math.random() - 0.5) * 40,
        y: h * 0.42 + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 290,
        vy: -140 - Math.random() * 230,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        color: colors[i % colors.length],
        life: 2.6 + Math.random() * 0.9,
        maxLife: 3.5
      });
    }
  }

  clearConfetti() {
    this.confetti = [];
  }

  setZoomFollow(enabled) {
    this.zoomFollow = !!enabled;
    if (this.zoomFollow) {
      this._snapCamNextFrame = true;
    } else {
      this.camX = 0;
      this.camY = 0;
      this._snapCamNextFrame = false;
    }
  }

  snapCamera() {
    this._snapCamNextFrame = true;
  }

  resizeForGrid(rows, cols) {
    const stageRect = this.canvas.closest('.play-stage')?.getBoundingClientRect();
    const availW = stageRect && stageRect.width > 100 ? stageRect.width : window.innerWidth - 8;
    const availH = stageRect && stageRect.height > 100 ? stageRect.height : window.innerHeight - 68;
    const maxW = Math.max(280, Math.floor(availW - 4));
    const maxH = Math.max(260, Math.floor(availH - 4));

    const fitTile = Math.floor(
      Math.min((maxW - this.padding * 2) / cols, (maxH - this.padding * 2) / rows)
    );

    if (this.zoomFollow) {
      const isTallPortrait = maxH > maxW * 1.35;
      const divisor = isTallPortrait ? 5.3 : 6.2;
      const targetTile = Math.floor(Math.min(maxW, maxH) / divisor);
      this.tileSize = Math.max(fitTile, Math.min(76, Math.max(52, targetTile)));
    } else {
      this.tileSize = Math.max(22, Math.min(112, fitTile));
    }

    const fullW = cols * this.tileSize + this.padding * 2;
    const fullH = rows * this.tileSize + this.padding * 2;
    const cssW = this.zoomFollow ? Math.min(maxW, fullW) : fullW;
    const cssH = this.zoomFollow ? Math.min(maxH, fullH) : fullH;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
  }

  screenToTile(clientX, clientY) {
    const pt = this.screenToPoint(clientX, clientY);
    return { c: pt.c, r: pt.r };
  }

  screenToPoint(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left + (this.camX || 0) - this.padding;
    const y = clientY - rect.top + (this.camY || 0) - this.padding;
    const gx = x / this.tileSize;
    const gy = y / this.tileSize;
    const c = Math.floor(gx);
    const r = Math.floor(gy);
    return { c, r, fx: gx - c, fy: gy - r };
  }

  render(state, time, walkTarget = null, walkQueue = [], activeActor = 'youyou') {
    const ctx = this.ctx;
    const ts = this.tileSize;
    const pad = this.padding;
    const palette = THEME_PALETTES[state.theme] || THEME_PALETTES.volcano;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;
    const worldW = state.cols * ts + pad * 2;
    const worldH = state.rows * ts + pad * 2;

    if (this.zoomFollow) {
      const actor = state[activeActor] || state.youyou;
      const targetCamX =
        worldW > w ? Math.max(0, Math.min(worldW - w, pad + (actor.vx + 0.5) * ts - w / 2)) : -(w - worldW) / 2;
      const targetCamY =
        worldH > h ? Math.max(0, Math.min(worldH - h, pad + (actor.vy + 0.5) * ts - h / 2)) : -(h - worldH) / 2;
      if (this._snapCamNextFrame) {
        this.camX = targetCamX;
        this.camY = targetCamY;
        this._snapCamNextFrame = false;
      } else {
        this.camX += (targetCamX - this.camX) * 0.28;
        this.camY += (targetCamY - this.camY) * 0.28;
      }
    } else {
      this.camX = 0;
      this.camY = 0;
      this._snapCamNextFrame = false;
    }

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#fff9ef';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-this.camX, -this.camY);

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

    // 2. 点击自动行走流光虚线路径与目标光圈
    if (walkQueue && walkQueue.length > 0) {
      const actorPos = state[activeActor] || state.youyou;
      ctx.save();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
      ctx.lineWidth = Math.max(2.5, ts * 0.065);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = -(time * 0.03);
      ctx.beginPath();
      let prevR = actorPos.r;
      let prevC = actorPos.c;
      ctx.moveTo(pad + (prevC + 0.5) * ts, pad + (prevR + 0.5) * ts);
      for (const step of walkQueue) {
        const sx = pad + (step.c + 0.5) * ts;
        const sy = pad + (step.r + 0.5) * ts;
        if (Math.abs(step.r - prevR) + Math.abs(step.c - prevC) > 2) {
          ctx.moveTo(sx, sy);
        } else if (Math.abs(step.r - prevR) + Math.abs(step.c - prevC) === 2 && (step.r === prevR || step.c === prevC)) {
          const mx = (pad + (prevC + 0.5) * ts + sx) / 2;
          const my = (pad + (prevR + 0.5) * ts + sy) / 2 - ts * 0.45;
          ctx.quadraticCurveTo(mx, my, sx, sy);
        } else {
          ctx.lineTo(sx, sy);
        }
        prevR = step.r;
        prevC = step.c;
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(147, 51, 234, 0.45)';
      for (const step of walkQueue) {
        ctx.beginPath();
        ctx.arc(pad + (step.c + 0.5) * ts, pad + (step.r + 0.5) * ts, ts * 0.075, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (walkTarget) {
      const pulse = (Math.sin(time * 0.01) + 1) * 0.5;
      const tx = pad + (walkTarget.c + 0.5) * ts;
      const ty = pad + (walkTarget.r + 0.5) * ts;
      ctx.save();
      ctx.fillStyle = `rgba(168, 85, 247, ${0.18 + pulse * 0.14})`;
      ctx.beginPath();
      ctx.arc(tx, ty, ts * (0.34 + pulse * 0.06), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(147, 51, 234, ${0.55 + pulse * 0.4})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tx, ty, ts * (0.26 + pulse * 0.06), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. 开关导引虚线
    drawSwitchConduitLines(ctx, state, ts, pad, time);

    // 4. 墙体与各类机关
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
        } else if (ch === 'T') {
          drawPortal(ctx, x, y, ts, time);
        } else if (ch === 'S' || ch === 's') {
          const isRed = ch === 'S';
          const disabled = isRed ? state.redSpikesOff : state.blueSpikesOff;
          drawSpikes(ctx, x, y, ts, isRed, disabled, time);
        } else if (ch === 'B' || ch === 'b') {
          const isRed = ch === 'B';
          const pressed = isRed ? state.redSpikesOff : state.blueSpikesOff;
          drawSwitch(ctx, x, y, ts, isRed, pressed, time);
        } else if (ch === 'C') {
          drawDirtWall(ctx, x, y, ts, time);
        } else if (ch === 'K') {
          drawCrackedRock(ctx, x, y, ts, time);
        } else if (ch === 'X') {
          drawDiamondRock(ctx, x, y, ts, time);
        } else if (ch === 'I') {
          drawIceTile(ctx, x, y, ts, time);
        } else if (ch === 'J') {
          drawSpringPad(ctx, x, y, ts, time);
        } else if (ch === '>' || ch === '<' || ch === '^' || ch === 'v') {
          drawWindTile(ctx, x, y, ts, ch, time);
        } else if (ch === 'G') {
          drawFinishGate(ctx, x, y, ts, time, !state.hasKey);
        }
      }
    }

    // 5. 发光小脚印提示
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

    // 6. 星星、金钥匙、玩具手枪、电钻、怪兽
    for (const star of state.stars) {
      if (!star.collected) {
        drawStarItem(ctx, pad + (star.c + 0.5) * ts, pad + (star.r + 0.5) * ts, ts, time);
      }
    }

    if (state.keyItem && !state.keyItem.collected) {
      drawKeyItem(ctx, pad + (state.keyItem.c + 0.5) * ts, pad + (state.keyItem.r + 0.5) * ts, ts, time);
    }

    for (const pickup of state.gunPickups) {
      if (pickup.available) {
        drawGunPickup(ctx, pad + (pickup.c + 0.5) * ts, pad + (pickup.r + 0.5) * ts, ts, time);
      }
    }

    for (const drill of state.drillPickups || []) {
      if (drill.available) {
        drawDrillPickup(ctx, pad + (drill.c + 0.5) * ts, pad + (drill.r + 0.5) * ts, ts, time);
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

    // 7. 爸爸和佑佑
    const coopFused =
      state.mode === '2p' &&
      (state.youyou.hasGun || state.baba.hasGun) &&
      (state.youyou.hasDrill || state.baba.hasDrill);
    const teamGunStars =
      state.mode === '2p' ? Math.min(3, (state.youyou.stars || 0) + (state.baba.stars || 0)) : 0;

    if (state.mode === '2p' && state[activeActor]) {
      const sel = state[activeActor];
      const pulse = (Math.sin(time * 0.008) + 1) * 0.5;
      ctx.save();
      ctx.strokeStyle = activeActor === 'baba' ? '#3b82f6' : '#ff6b4a';
      ctx.lineWidth = Math.max(2.2, ts * 0.055);
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -(time * 0.025);
      ctx.beginPath();
      ctx.ellipse(
        pad + (sel.vx + 0.5) * ts,
        pad + (sel.vy + 0.8) * ts,
        ts * (0.38 + pulse * 0.04),
        ts * (0.14 + pulse * 0.02),
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }

    for (const p of [state.baba, state.youyou]) {
      const fused = (p.hasGun && p.hasDrill) || (coopFused && (p.hasGun || p.hasDrill));
      const effStars = state.mode === '2p' ? teamGunStars : p.stars;
      drawCharacterSprite(ctx, pad + (p.vx + 0.5) * ts, pad + (p.vy + 0.5) * ts, ts * 0.92, {
        who: p.id,
        costume: p.costume,
        dir: p.dir,
        time,
        water: p.water,
        maxWater: p.maxWater,
        hasGun: p.hasGun,
        hasDrill: p.hasDrill,
        hasSuperDrill: fused,
        gunLevel: 1 + effStars,
        trappedInBubble: state.mode === '1p' && p.id === 'baba' && !state.dadRescued,
        bounceScale: p.bounceScale || 1,
        hopTimer: p.hopTimer || 0
      });
    }

    // 7.5 正在激活的魔法传送门点到点光束与倒计时
    drawActivePortalBeams(ctx, state, ts, pad, time);

    // 8. 爆发粒子特效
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

    // 9. 卡通对话弹出泡泡
    if (state.floatingAlerts && state.floatingAlerts.length > 0) {
      this._drawFloatingAlerts(ctx, state.floatingAlerts, ts, pad, w);
    }

    ctx.restore(); // end world camera translation

    // 10. 主题环境漂浮粒子 & 过关彩带礼花
    this._drawAmbientMotes(ctx, w, h, state.theme, time);
    this._updateAndDrawConfetti(ctx, time);

    ctx.restore();
  }

  _updateAndDrawConfetti(ctx, time) {
    const dt = this._lastRenderTime ? Math.min(0.05, (time - this._lastRenderTime) / 1000) : 0.016;
    this._lastRenderTime = time;
    if (!this.confetti || this.confetti.length === 0) return;

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.vy += 380 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0) {
        this.confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, c.life / 0.8));
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
      ctx.restore();
    }
  }

  _drawFloatingAlerts(ctx, alerts, ts, pad, canvasW) {
    const fontSize = Math.max(12, Math.min(18, Math.round(ts * 0.28)));
    ctx.font = `900 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const alert of alerts) {
      const progress = 1 - Math.max(0, alert.life / alert.maxLife);
      const alpha = alert.life < 0.35 ? alert.life / 0.35 : 1;
      const liftY = progress * Math.min(34, ts * 0.65);

      const textW = ctx.measureText(alert.text).width;
      const pillW = textW + 20;
      const pillH = fontSize + 14;

      let cx = pad + (alert.c + 0.5) * ts;
      const minX = this.camX + pillW / 2 + 6;
      const maxX = this.camX + canvasW - pillW / 2 - 6;
      cx = Math.max(minX, Math.min(maxX, cx));
      const cy = Math.max(this.camY + pillH / 2 + 6, pad + alert.r * ts - 10 - liftY);

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      roundRect(ctx, cx - pillW / 2, cy - pillH / 2 + 3, pillW, pillH, pillH / 2);
      ctx.fill();

      ctx.fillStyle = alert.bgColor || '#ef4444';
      roundRect(ctx, cx - pillW / 2, cy - pillH / 2, pillW, pillH, pillH / 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillText(alert.text, cx, cy + 0.5);
      ctx.restore();
    }
  }

  _drawAmbientMotes(ctx, w, h, theme, time) {
    const colors = {
      volcano: 'rgba(251, 146, 60, 0.35)',
      garden: 'rgba(244, 114, 182, 0.35)',
      canyon: 'rgba(250, 204, 21, 0.35)',
      starlight: 'rgba(192, 132, 252, 0.45)',
      ocean: 'rgba(103, 232, 249, 0.4)',
      royal: 'rgba(253, 224, 71, 0.4)'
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
    hasDrill: false,
    hasSuperDrill: false,
    trappedInBubble: false
  });
}
