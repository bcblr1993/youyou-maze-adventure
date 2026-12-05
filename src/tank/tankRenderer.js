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

const BASE_RING_KEY = new Set([
  '23,11',
  '23,12',
  '23,13',
  '23,14',
  '24,11',
  '24,14',
  '25,11',
  '25,14'
]);

export class TankRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tileSize = 36;
    this.pad = 8;
    this.sidebarWidth = 68;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }

  resizeForGrid(size = 13) {
    const stage = this.canvas.closest('.tank-stage');
    const rect = stage?.getBoundingClientRect();
    const availW = rect && rect.width > 120 ? rect.width : window.innerWidth - 10;
    const availH = rect && rect.height > 120 ? rect.height : window.innerHeight - 160;

    // 为右侧经典 FC 状态栏预留 ~2.1 个格宽 + 边框，保证手机和 iPad 一屏全收
    const tileByW = Math.floor((availW - 12) / (size + 2.35));
    const tileByH = Math.floor((availH - 12) / (size + 0.55));
    this.tileSize = Math.max(18, Math.min(tileByW, tileByH));

    this.pad = Math.max(4, Math.round(this.tileSize * 0.25));
    this.sidebarWidth = Math.max(36, Math.round(this.tileSize * 1.95));

    const gridPx = size * this.tileSize;
    const cssW = this.pad + gridPx + this.sidebarWidth + this.pad;
    const cssH = this.pad + gridPx + this.pad;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
  }

  screenToPoint(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      gx: (clientX - rect.left - this.pad) / this.tileSize,
      gy: (clientY - rect.top - this.pad) / this.tileSize
    };
  }

  _drawSprite(ctx, sprite, x, y, w, h) {
    if (!sprite) return;
    ctx.drawImage(sprite, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  render(state, time) {
    const ctx = this.ctx;
    const ts = this.tileSize;
    const subTs = ts / 2;
    const pad = this.pad;
    const size = state.size || 13;
    const subSize = state.subSize || 26;
    const gridPx = size * ts;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.imageSmoothingEnabled = false;

    // 1. 经典 FC NES 复古灰外框
    ctx.fillStyle = '#636363';
    ctx.fillRect(0, 0, w, h);

    // 2. 纯黑战区底色
    ctx.fillStyle = '#000000';
    ctx.fillRect(pad, pad, gridPx, gridPx);

    // 3. 26×26 子格底层地形：水面(W) 与 冰道(I)
    const waterFrame = Math.floor(time / 420) % 2;
    const waterSprite = getSubTileSprite('water', waterFrame);
    const iceSprite = getSubTileSprite('ice');
    const brickSprite = getSubTileSprite('brick');
    const steelSprite = getSubTileSprite('steel');
    const bushSprite = getSubTileSprite('bush');

    const shovelBlinkToBrick =
      state.shovelTimer > 0 && state.shovelTimer <= 3.0 && Math.floor(time / 180) % 2 === 1;

    for (let sr = 0; sr < subSize; sr++) {
      for (let sc = 0; sc < subSize; sc++) {
        const ch = state.subGrid[sr]?.[sc];
        if (ch !== 'W' && ch !== 'I') continue;
        const sx = pad + sc * subTs;
        const sy = pad + sr * subTs;
        this._drawSprite(ctx, ch === 'W' ? waterSprite : iceSprite, sx, sy, subTs + 0.4, subTs + 0.4);
      }
    }

    // 4. 26×26 子格砖墙(B) 与 钢墙(S)
    for (let sr = 0; sr < subSize; sr++) {
      for (let sc = 0; sc < subSize; sc++) {
        const ch = state.subGrid[sr]?.[sc];
        if (ch !== 'B' && ch !== 'S') continue;
        const sx = pad + sc * subTs;
        const sy = pad + sr * subTs;
        let spr = ch === 'B' ? brickSprite : steelSprite;
        if (ch === 'S' && shovelBlinkToBrick && BASE_RING_KEY.has(`${sr},${sc}`)) {
          spr = brickSprite;
        }
        this._drawSprite(ctx, spr, sx, sy, subTs + 0.4, subTs + 0.4);
      }
    }

    // 5. 底部中央老鹰基地
    this._drawSprite(
      ctx,
      getEagleSprite(state.base.alive),
      pad + 6 * ts,
      pad + 12 * ts,
      ts,
      ts
    );

    // 6. 敌军出生闪烁星
    if (state.pendingSpawns?.length) {
      const spFrame = Math.floor(time / 95) % 3;
      const spSpr = getSpawnSprite(spFrame);
      for (const ps of state.pendingSpawns) {
        this._drawSprite(ctx, spSpr, pad + ps.x * ts, pad + ps.y * ts, ts, ts);
      }
    }

    // 7. 敌军坦克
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
      this._drawSprite(ctx, spr, tx, ty, ts, ts);

      if (state.freezeTimer > 0 && Math.floor(time / 200) % 2 === 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = Math.max(1, ts * 0.05);
        ctx.strokeRect(tx + 1, ty + 1, ts - 2, ts - 2);
      }
    }

    // 8. 我方坦克（佑佑金坦 & 爸爸绿坦 + 轮船浮桥 + 无敌钢盔保护框）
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
      this._drawSprite(ctx, spr, tx, ty, ts, ts);

      if (p.hasBoat) {
        this._drawSprite(ctx, getBoatSprite(p.dir), tx, ty, ts, ts);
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

    // 9. 像素炮弹
    for (const b of state.bullets) {
      const bx = pad + b.x * ts;
      const by = pad + b.y * ts;
      const bw = Math.max(3, Math.round(ts * (Math.abs(b.vx) > Math.abs(b.vy) ? 0.18 : 0.13)));
      const bh = Math.max(3, Math.round(ts * (Math.abs(b.vy) > Math.abs(b.vx) ? 0.18 : 0.13)));
      ctx.fillStyle = b.isPlayer && b.level >= 4 ? '#FFD84B' : '#FFFFFF';
      ctx.fillRect(Math.round(bx - bw / 2), Math.round(by - bh / 2), bw, bh);
    }

    // 10. 绿树林(G) 覆于坦克与炮弹上方（经典潜行遮蔽效果）
    for (let sr = 0; sr < subSize; sr++) {
      for (let sc = 0; sc < subSize; sc++) {
        if (state.subGrid[sr]?.[sc] !== 'G') continue;
        this._drawSprite(ctx, bushSprite, pad + sc * subTs, pad + sr * subTs, subTs + 0.4, subTs + 0.4);
      }
    }

    // 11. 经典闪烁 8 大道具卡
    for (const item of state.powerups) {
      const urgent = item.life < 4 && Math.floor(time / 120) % 2 === 0;
      const idleBlink = Math.floor(time / 220) % 6 === 0;
      if (urgent || idleBlink) continue;
      this._drawSprite(ctx, getPowerupSprite(item.type), pad + item.x * ts, pad + item.y * ts, ts, ts);
    }

    // 12. 像素爆炸特效
    if (state.explosions?.length) {
      for (const ex of state.explosions) {
        const prog = 1 - Math.max(0, ex.life / ex.maxLife);
        const frame = prog < 0.34 ? 0 : prog < 0.68 ? 1 : 2;
        const sizeScale = ex.size === 'big' ? 1.35 : 0.72;
        const ew = ts * sizeScale;
        const eh = ts * sizeScale;
        this._drawSprite(
          ctx,
          getBoomSprite(frame),
          pad + ex.x * ts - ew / 2,
          pad + ex.y * ts - eh / 2,
          ew,
          eh
        );
      }
    }

    // 13. 复古白字得分弹窗（100 / 200 / 300 / 400 / 500）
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

    // 14. 轻微道具飘字提示（保持复古清晰）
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

    // 15. 右侧经典 FC NES 状态信息栏（敌军剩余图标矩阵 + 1P/2P生命 + 阶段旗帜）
    this._drawSidebar(ctx, state, pad + gridPx + Math.max(4, Math.round(ts * 0.16)), pad, this.sidebarWidth - 4, gridPx, ts);

    // 16. 开场经典灰色幕布动画（STAGE X）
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
      this._drawSprite(ctx, iconSpr, ix, iy, cell, cell);
    }

    // B. 1P / 2P 生命与徽标
    const fSize = Math.max(9, Math.min(16, Math.round(ts * 0.38)));
    ctx.font = `900 ${fSize}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const p1Y = sy + sh * 0.56;
    ctx.fillStyle = '#000000';
    ctx.fillText('1P', gridX, p1Y);
    this._drawSprite(ctx, p1Spr, gridX, p1Y + fSize + 2, cell, cell);
    ctx.fillText(String(Math.max(0, state.youyou?.lives ?? 0)), gridX + cell + 4, p1Y + fSize);

    if (state.mode === '2p') {
      const p2Y = sy + sh * 0.7;
      ctx.fillText('2P', gridX, p2Y);
      this._drawSprite(ctx, p2Spr, gridX, p2Y + fSize + 2, cell, cell);
      ctx.fillText(String(Math.max(0, state.baba?.lives ?? 0)), gridX + cell + 4, p2Y + fSize);
    }

    // C. 底部黄色旗帜 + 关卡编号
    const flagSize = Math.max(14, Math.min(28, Math.round(ts * 0.72)));
    const flagY = sy + sh - flagSize - fSize - 8;
    this._drawSprite(ctx, flagSpr, gridX, flagY, flagSize, flagSize);
    const stNum = state.stage?.isEndless ? 'EX' : String(state.stage?.id || 1).padStart(2, '0');
    ctx.fillStyle = '#000000';
    ctx.fillText(stNum, gridX + 2, flagY + flagSize + 2);
  }
}
