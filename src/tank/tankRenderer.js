import {
  getSubTileSprite,
  getEagleSprite,
  getTankSprite,
  getBoatSprite,
  getPowerupSprite,
  getSpawnSprite,
  getBoomSprite,
  getHudMiniIcon
} from './tankPixelSprites.js';
import { roundRect } from '../render/canvasUtils.js';

const BASE_RING_COORDS = [
  [23, 11],
  [23, 12],
  [23, 13],
  [23, 14],
  [24, 11],
  [24, 14],
  [25, 11],
  [25, 14]
];

export class TankRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tileSize = 36;
    this.pad = 8;
    this.sidebarWidth = 68;
    this.dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);

    this._terrainCanvas = null;
    this._terrainCtx = null;
    this._terrainMeta = null;
    this._terrainBuildCount = 0;
    this._waterCells = [];
    this._bushCells = [];
  }

  invalidateTerrainCache() {
    this._terrainMeta = null;
  }

  resizeForGrid(size = 13) {
    const stage = this.canvas.closest('.tank-stage');
    const rect = stage?.getBoundingClientRect();
    const availW = rect && rect.width > 120 ? rect.width : ((typeof window !== 'undefined' ? window.innerWidth : 800) - 10);
    const availH = rect && rect.height > 120 ? rect.height : ((typeof window !== 'undefined' ? window.innerHeight : 700) - 160);

    // 为右侧经典 FC 状态栏预留 ~2.1 个格宽 + 边框，保证手机和 iPad 一屏全收
    const tileByW = Math.floor((availW - 12) / (size + 2.35));
    const tileByH = Math.floor((availH - 12) / (size + 0.55));
    this.tileSize = Math.max(18, Math.min(tileByW, tileByH));

    this.pad = Math.max(4, Math.round(this.tileSize * 0.25));
    this.sidebarWidth = Math.max(36, Math.round(this.tileSize * 1.95));

    const gridPx = size * this.tileSize;
    const cssW = this.pad + gridPx + this.sidebarWidth + this.pad;
    const cssH = this.pad + gridPx + this.pad;

    this.dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.invalidateTerrainCache();
  }

  screenToPoint(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      gx: (clientX - rect.left - this.pad) / this.tileSize,
      gy: (clientY - rect.top - this.pad) / this.tileSize
    };
  }

  _drawSmoothSprite(ctx, sprite, x, y, w, h) {
    if (!sprite) return;
    ctx.drawImage(sprite, x, y, w, h);
  }

  _drawPixelAlignedSprite(ctx, sprite, x, y, w, h) {
    if (!sprite) return;
    const dpr = this.dpr;
    const px = Math.round(x * dpr) / dpr;
    const py = Math.round(y * dpr) / dpr;
    const pw = (Math.round((x + w) * dpr) - Math.round(x * dpr)) / dpr;
    const ph = (Math.round((y + h) * dpr) - Math.round(y * dpr)) / dpr;
    ctx.drawImage(sprite, px, py, pw, ph);
  }

  _computeFallbackChecksum(subGrid) {
    if (!subGrid) return '';
    let acc = 0;
    for (let r = 0; r < subGrid.length; r++) {
      const row = subGrid[r];
      for (let c = 0; c < row.length; c++) {
        acc = (acc * 31 + row[c].charCodeAt(0)) | 0;
      }
    }
    return acc;
  }

  _ensureTerrainCache(state) {
    const size = state.size || 13;
    const subSize = state.subSize || 26;
    const ts = this.tileSize;
    const subTs = ts / 2;
    const dpr = this.dpr;
    const gridPx = size * ts;
    const baseAlive = !!state.base?.alive;
    const hasVersion = state.terrainVersion !== undefined;
    const checksum = hasVersion ? null : this._computeFallbackChecksum(state.subGrid);

    const meta = this._terrainMeta;
    if (
      meta &&
      meta.stageRef === state.stage &&
      meta.subGridRef === state.subGrid &&
      meta.terrainVersion === state.terrainVersion &&
      meta.checksum === checksum &&
      meta.baseAlive === baseAlive &&
      meta.size === size &&
      meta.subSize === subSize &&
      meta.tileSize === ts &&
      meta.dpr === dpr
    ) {
      return;
    }

    this._terrainMeta = {
      stageRef: state.stage,
      subGridRef: state.subGrid,
      terrainVersion: state.terrainVersion,
      checksum,
      baseAlive,
      size,
      subSize,
      tileSize: ts,
      dpr
    };

    const targetW = Math.max(1, Math.round(gridPx * dpr));
    const targetH = Math.max(1, Math.round(gridPx * dpr));
    if (!this._terrainCanvas && typeof document !== 'undefined') {
      this._terrainCanvas = document.createElement('canvas');
      this._terrainCtx = this._terrainCanvas.getContext('2d');
    }
    if (this._terrainCanvas) {
      if (this._terrainCanvas.width !== targetW) this._terrainCanvas.width = targetW;
      if (this._terrainCanvas.height !== targetH) this._terrainCanvas.height = targetH;
    }

    const tCtx = this._terrainCtx;
    if (tCtx) {
      tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tCtx.imageSmoothingEnabled = false;
      tCtx.fillStyle = '#000000';
      tCtx.fillRect(0, 0, gridPx, gridPx);
    }

    const iceSprite = getSubTileSprite('ice');
    const brickSprite = getSubTileSprite('brick');
    const steelSprite = getSubTileSprite('steel');

    const waterCells = [];
    const bushCells = [];

    for (let sr = 0; sr < subSize; sr++) {
      const row = state.subGrid[sr];
      if (!row) continue;
      const py0 = Math.round(sr * subTs * dpr);
      const py1 = Math.round((sr + 1) * subTs * dpr);
      const sy = py0 / dpr;
      const sh = (py1 - py0) / dpr;

      for (let sc = 0; sc < subSize; sc++) {
        const ch = row[sc];
        if (ch === '.' || ch === 'E') continue;

        const px0 = Math.round(sc * subTs * dpr);
        const px1 = Math.round((sc + 1) * subTs * dpr);
        const sx = px0 / dpr;
        const sw = (px1 - px0) / dpr;

        if (ch === 'W') {
          waterCells.push({ x: sx, y: sy, w: sw, h: sh });
        } else if (ch === 'G') {
          bushCells.push({ x: sx, y: sy, w: sw, h: sh });
        } else if (tCtx) {
          const spr = ch === 'I' ? iceSprite : ch === 'B' ? brickSprite : ch === 'S' ? steelSprite : null;
          if (spr) tCtx.drawImage(spr, sx, sy, sw, sh);
        }
      }
    }

    if (tCtx) {
      this._drawPixelAlignedSprite(tCtx, getEagleSprite(baseAlive), 6 * ts, 12 * ts, ts, ts);
    }

    this._waterCells = waterCells;
    this._bushCells = bushCells;
    this._terrainBuildCount += 1;
  }

  render(state, time) {
    const ctx = this.ctx;
    const ts = this.tileSize;
    const subTs = ts / 2;
    const pad = this.pad;
    const size = state.size || 13;
    const gridPx = size * ts;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;

    this._ensureTerrainCache(state);

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // 1. 经典 FC NES 复古灰外框
    ctx.fillStyle = '#636363';
    ctx.fillRect(0, 0, w, h);

    // 2. 战区裁剪与微幅阻尼震屏（保持外框与侧边栏绝对稳固）
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, gridPx, gridPx);
    ctx.clip();

    if (state.shake && state.shake.amp > 0) {
      const ampPx = state.shake.amp * ts;
      const st = state.shake.time || 0;
      const shakeX = (Math.sin(st * 73) * 0.7 + Math.cos(st * 119) * 0.3) * ampPx;
      const shakeY = (Math.cos(st * 83) * 0.7 + Math.sin(st * 107) * 0.3) * ampPx;
      ctx.translate(shakeX, shakeY);
    }

    // 3. 离屏静态 26×26 地形缓存（底色 + 冰道 I + 砖墙 B + 钢墙 S + 老鹰基地 E）
    if (this._terrainCanvas) {
      ctx.drawImage(this._terrainCanvas, pad, pad, gridPx, gridPx);
    } else {
      ctx.fillStyle = '#000000';
      ctx.fillRect(pad, pad, gridPx, gridPx);
    }

    // 4. 紧凑索引动态水面(W) 列表（仅遍历实际水面格子，不再全盘扫 26×26）
    if (this._waterCells.length) {
      const waterFrame = Math.floor(time / 420) % 2;
      const waterSprite = getSubTileSprite('water', waterFrame);
      if (waterSprite) {
        for (let i = 0; i < this._waterCells.length; i++) {
          const c = this._waterCells[i];
          ctx.drawImage(waterSprite, pad + c.x, pad + c.y, c.w, c.h);
        }
      }
    }

    // 5. 铁锹最后 3 秒基地围墙闪烁提示（仅重绘基地环 8 个子格，不重建离屏缓存）
    const shovelBlinkToBrick =
      state.shovelTimer > 0 && state.shovelTimer <= 3.0 && Math.floor(time / 180) % 2 === 1;
    if (shovelBlinkToBrick) {
      const brickSprite = getSubTileSprite('brick');
      if (brickSprite) {
        for (let i = 0; i < BASE_RING_COORDS.length; i++) {
          const [sr, sc] = BASE_RING_COORDS[i];
          if (state.subGrid[sr]?.[sc] === 'S') {
            this._drawPixelAlignedSprite(ctx, brickSprite, pad + sc * subTs, pad + sr * subTs, subTs, subTs);
          }
        }
      }
    }

    // 6. 履带尘烟与水面尾迹粒子（位于坦克底部）
    if (state.particles?.length) {
      for (let i = 0; i < state.particles.length; i++) {
        const pt = state.particles[i];
        if (pt.kind !== 'dust' && pt.kind !== 'wake') continue;
        const ratio = Math.max(0, pt.life / pt.maxLife);
        const r = Math.max(1.5, pt.size * ts * (0.65 + (1 - ratio) * 0.6));
        ctx.save();
        ctx.globalAlpha = ratio * (pt.kind === 'wake' ? 0.55 : 0.42);
        ctx.fillStyle = pt.color;
        roundRect(ctx, pad + pt.x * ts - r, pad + pt.y * ts - r, r * 2, r * 2, r * 0.55);
        ctx.fill();
        ctx.restore();
      }
    }

    // 7. 敌军出生闪烁星
    if (state.pendingSpawns?.length) {
      const spFrame = Math.floor(time / 95) % 3;
      const spSpr = getSpawnSprite(spFrame);
      for (const ps of state.pendingSpawns) {
        this._drawSmoothSprite(ctx, spSpr, pad + ps.x * ts, pad + ps.y * ts, ts, ts);
      }
    }

    // 8. 敌军坦克（Retina 子像素平滑绘制）
    for (const e of state.enemies) {
      if (!e.alive) continue;
      const bonusFlash = e.bonusDrop && Math.floor(time / 140) % 2 === 0;
      const treadFrame = Math.floor((e.animDist || 0) * 6) % 2;
      const spr = getTankSprite({
        isPlayer: false,
        type: e.type,
        hp: e.hp,
        bonusFlash,
        dir: e.dir,
        frame: treadFrame
      });
      const tx = pad + e.x * ts;
      const ty = pad + e.y * ts;
      this._drawSmoothSprite(ctx, spr, tx, ty, ts, ts);

      if (state.freezeTimer > 0 && Math.floor(time / 200) % 2 === 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = Math.max(1, ts * 0.05);
        ctx.strokeRect(tx + 1, ty + 1, ts - 2, ts - 2);
      }
    }

    // 9. 我方坦克（佑佑金坦 & 爸爸绿坦 + 轮船浮桥 + 无敌钢盔保护框）
    for (const p of [state.baba, state.youyou]) {
      if (!p.alive) continue;
      const treadFrame = Math.floor((p.animDist || 0) * 6) % 2;
      const spr = getTankSprite({
        isPlayer: true,
        role: p.id,
        level: p.level,
        dir: p.dir,
        frame: treadFrame
      });
      const tx = pad + p.x * ts;
      const ty = pad + p.y * ts;
      this._drawSmoothSprite(ctx, spr, tx, ty, ts, ts);

      if (p.hasBoat) {
        this._drawSmoothSprite(ctx, getBoatSprite(p.dir), tx, ty, ts, ts);
      }

      if (p.shieldTimer > 0) {
        const sTick = Math.floor(time / 70) % 2;
        ctx.strokeStyle = sTick === 0 ? '#FFFFFF' : '#3CBCFC';
        ctx.lineWidth = Math.max(1.5, ts * 0.06);
        ctx.setLineDash([Math.max(3, ts * 0.14), Math.max(2, ts * 0.1)]);
        ctx.strokeRect(tx + 0.5, ty + 0.5, ts - 1, ts - 1);
        ctx.setLineDash([]);
      }
    }

    // 10. 像素炮弹（子像素平滑 + 柔和胶囊光晕）
    for (const b of state.bullets) {
      const bx = pad + b.x * ts;
      const by = pad + b.y * ts;
      const isHoriz = Math.abs(b.vx) > Math.abs(b.vy);
      const bw = Math.max(3, ts * (isHoriz ? 0.19 : 0.13));
      const bh = Math.max(3, ts * (!isHoriz ? 0.19 : 0.13));
      const haloPad = Math.max(1.5, ts * 0.06);

      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = b.isPlayer && b.level >= 4 ? '#FACC15' : '#FB923C';
      roundRect(
        ctx,
        bx - bw / 2 - haloPad,
        by - bh / 2 - haloPad,
        bw + haloPad * 2,
        bh + haloPad * 2,
        (Math.min(bw, bh) + haloPad * 2) * 0.45
      );
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = b.isPlayer && b.level >= 4 ? '#FFD84B' : '#FFFFFF';
      roundRect(ctx, bx - bw / 2, by - bh / 2, bw, bh, Math.min(bw, bh) * 0.35);
      ctx.fill();
      ctx.restore();
    }

    // 11. 炮口焰 (Muzzle Flash)
    if (state.muzzleFlashes?.length) {
      for (let i = 0; i < state.muzzleFlashes.length; i++) {
        const mf = state.muzzleFlashes[i];
        const ratio = Math.max(0, mf.life / mf.maxLife);
        const cx = pad + mf.x * ts;
        const cy = pad + mf.y * ts;
        const rad = mf.size * ts * (0.55 + 0.45 * ratio);

        ctx.save();
        ctx.globalAlpha = Math.min(1, ratio * 1.15);
        ctx.fillStyle = mf.color;
        ctx.beginPath();
        ctx.ellipse(
          cx + mf.dx * rad * 0.25,
          cy + mf.dy * rad * 0.25,
          mf.dx !== 0 ? rad * 1.25 : rad * 0.72,
          mf.dy !== 0 ? rad * 1.25 : rad * 0.72,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 12. 紧凑索引绿树林(G) 覆于坦克与炮弹上方（经典潜行遮蔽效果）
    if (this._bushCells.length) {
      const bushSprite = getSubTileSprite('bush');
      if (bushSprite) {
        for (let i = 0; i < this._bushCells.length; i++) {
          const c = this._bushCells[i];
          ctx.drawImage(bushSprite, pad + c.x, pad + c.y, c.w, c.h);
        }
      }
    }

    // 13. 经典闪烁 8 大道具卡（加柔和圆角呼吸脉冲底框）
    for (const item of state.powerups) {
      const urgent = item.life < 4 && Math.floor(time / 120) % 2 === 0;
      const idleBlink = Math.floor(time / 220) % 6 === 0;
      if (urgent || idleBlink) continue;
      const ix = pad + item.x * ts;
      const iy = pad + item.y * ts;
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);
      ctx.save();
      ctx.globalAlpha = 0.18 + pulse * 0.14;
      ctx.fillStyle = '#FFD84B';
      roundRect(ctx, ix - 2, iy - 2, ts + 4, ts + 4, ts * 0.22);
      ctx.fill();
      ctx.restore();
      this._drawSmoothSprite(ctx, getPowerupSprite(item.type), ix, iy, ts, ts);
    }

    // 14. 冲击波圆环 (Shockwaves)
    if (state.shockwaves?.length) {
      for (let i = 0; i < state.shockwaves.length; i++) {
        const sw = state.shockwaves[i];
        const prog = 1 - Math.max(0, sw.life / sw.maxLife);
        const eased = 1 - Math.pow(1 - prog, 3);
        const r = (sw.radius + (sw.maxRadius - sw.radius) * eased) * ts;
        const cx = pad + sw.x * ts;
        const cy = pad + sw.y * ts;

        ctx.save();
        ctx.globalAlpha = (1 - prog) * 0.72;
        ctx.strokeStyle = sw.color || '#FFD84B';
        ctx.lineWidth = Math.max(1.2, ts * 0.09 * (1 - prog * 0.7));
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 15. 飞溅火花粒子 (Impact Sparks)
    if (state.particles?.length) {
      ctx.lineCap = 'round';
      for (let i = 0; i < state.particles.length; i++) {
        const pt = state.particles[i];
        if (pt.kind !== 'spark') continue;
        const ratio = Math.max(0, pt.life / pt.maxLife);
        const px = pad + pt.x * ts;
        const py = pad + pt.y * ts;
        const tailX = px - pt.vx * ts * 0.025;
        const tailY = py - pt.vy * ts * 0.025;

        ctx.save();
        ctx.globalAlpha = ratio;
        ctx.strokeStyle = pt.color || '#FFD84B';
        ctx.lineWidth = Math.max(1.2, pt.size * ts);
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 16. 像素爆炸特效
    if (state.explosions?.length) {
      for (const ex of state.explosions) {
        const prog = 1 - Math.max(0, ex.life / ex.maxLife);
        const frame = prog < 0.34 ? 0 : prog < 0.68 ? 1 : 2;
        const sizeScale = ex.size === 'big' ? 1.35 : 0.72;
        const ew = ts * sizeScale;
        const eh = ts * sizeScale;
        this._drawSmoothSprite(
          ctx,
          getBoomSprite(frame),
          pad + ex.x * ts - ew / 2,
          pad + ex.y * ts - eh / 2,
          ew,
          eh
        );
      }
    }

    // 17. 复古白字得分弹窗（100 / 200 / 300 / 400 / 500）
    if (state.scorePopups?.length) {
      const fSize = Math.max(9, Math.round(ts * 0.34));
      ctx.font = `900 ${fSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const sp of state.scorePopups) {
        const sx = Math.max(pad + 16, Math.min(pad + gridPx - 16, pad + sp.x * ts));
        const sy = Math.max(pad + 12, pad + sp.y * ts);
        ctx.fillStyle = '#000000';
        ctx.fillText(sp.text, sx + 1, sy + 1);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(sp.text, sx, sy);
      }
    }

    // 18. 轻微道具飘字提示（保持复古清晰）
    if (state.floatingAlerts?.length) {
      const fontSize = Math.max(10, Math.round(ts * 0.32));
      ctx.font = `900 ${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const al of state.floatingAlerts) {
        const prog = 1 - Math.max(0, al.life / al.maxLife);
        const cx = Math.max(pad + 48, Math.min(pad + gridPx - 48, pad + (al.x + 0.5) * ts));
        const cy = Math.max(pad + 14, pad + al.y * ts - prog * ts * 0.5);
        ctx.fillStyle = '#000000';
        ctx.fillText(al.text, cx + 1, cy + 1);
        ctx.fillStyle = al.bgColor || '#FFD84B';
        ctx.fillText(al.text, cx, cy);
      }
    }

    // 19. 开场经典灰色幕布动画（STAGE X）
    if (state.introTimer > 0) {
      const ratio = Math.min(1, state.introTimer / 0.95);
      const halfH = (gridPx / 2) * ratio;
      ctx.fillStyle = '#636363';
      ctx.fillRect(pad, pad, gridPx, halfH);
      ctx.fillRect(pad, pad + gridPx - halfH, gridPx, halfH);
      if (ratio > 0.45) {
        const sFont = Math.max(13, Math.round(ts * 0.55));
        ctx.font = `900 ${sFont}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000000';
        const label = state.stage?.isEndless
          ? `WAVE ${state.stage.name.match(/\d+/)?.[0] || 1}`
          : `STAGE ${state.stage?.id || 1}`;
        ctx.fillText(label, pad + gridPx / 2, pad + gridPx / 2);
      }
    }

    ctx.restore(); // 结束战区裁剪与震屏变换

    // 20. 右侧经典 FC NES 状态信息栏（敌军剩余图标矩阵 + 1P/2P生命 + 阶段旗帜）
    this._drawSidebar(ctx, state, pad + gridPx + Math.max(4, Math.round(ts * 0.16)), pad, this.sidebarWidth - 4, gridPx, ts);

    ctx.restore();
  }

  _drawSidebar(ctx, state, sx, sy, sw, sh, ts) {
    const iconSpr = getHudMiniIcon('enemy');
    const p1Spr = getHudMiniIcon('p1');
    const p2Spr = getHudMiniIcon('p2');
    const flagSpr = getHudMiniIcon('flag');

    // A. 剩余敌军队列图标（2列 × 最多10行）
    const remaining = (state.enemyQueue?.length || 0) + (state.pendingSpawns?.length || 0);
    const visualCount = Math.min(20, remaining);
    const cell = Math.max(7, Math.min(16, Math.round(ts * 0.36)));
    const gap = Math.max(2, Math.round(cell * 0.25));
    const gridX = sx + Math.max(2, Math.round((sw - (cell * 2 + gap)) / 2));
    for (let i = 0; i < visualCount; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ix = gridX + col * (cell + gap);
      const iy = sy + Math.round(ts * 0.15) + row * (cell + gap);
      this._drawPixelAlignedSprite(ctx, iconSpr, ix, iy, cell, cell);
    }

    // B. 1P / 2P 生命与徽标
    const fSize = Math.max(9, Math.min(16, Math.round(ts * 0.38)));
    ctx.font = `900 ${fSize}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const p1Y = sy + sh * 0.56;
    ctx.fillStyle = '#000000';
    ctx.fillText('1P', gridX, p1Y);
    this._drawPixelAlignedSprite(ctx, p1Spr, gridX, p1Y + fSize + 2, cell, cell);
    ctx.fillText(String(Math.max(0, state.youyou?.lives ?? 0)), gridX + cell + 4, p1Y + fSize);

    if (state.mode === '2p') {
      const p2Y = sy + sh * 0.7;
      ctx.fillText('2P', gridX, p2Y);
      this._drawPixelAlignedSprite(ctx, p2Spr, gridX, p2Y + fSize + 2, cell, cell);
      ctx.fillText(String(Math.max(0, state.baba?.lives ?? 0)), gridX + cell + 4, p2Y + fSize);
    }

    // C. 底部黄色旗帜 + 关卡编号
    const flagSize = Math.max(14, Math.min(28, Math.round(ts * 0.72)));
    const flagY = sy + sh - flagSize - fSize - 8;
    this._drawPixelAlignedSprite(ctx, flagSpr, gridX, flagY, flagSize, flagSize);
    const stNum = state.stage?.isEndless ? 'EX' : String(state.stage?.id || 1).padStart(2, '0');
    ctx.fillStyle = '#000000';
    ctx.fillText(stNum, gridX + 2, flagY + flagSize + 2);
  }
}
