import { roundRect, drawStarShape, cellNoise } from '../render/canvasUtils.js';
import { ENEMY_SPECS, POWERUP_META, TANK_THEMES } from './tankConstants.js';

export class TankRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tileSize = 44;
    this.padding = 4;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }

  resizeForGrid(size = 13) {
    const stage = this.canvas.closest('.tank-stage');
    const rect = stage?.getBoundingClientRect();
    const availW = rect && rect.width > 120 ? rect.width : window.innerWidth - 10;
    const availH = rect && rect.height > 120 ? rect.height : window.innerHeight - 160;
    const maxSide = Math.max(240, Math.floor(Math.min(availW - 6, availH - 6)));
    this.tileSize = Math.max(18, Math.floor((maxSide - this.padding * 2) / size));
    const cssSize = size * this.tileSize + this.padding * 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${cssSize}px`;
    this.canvas.style.height = `${cssSize}px`;
    this.canvas.width = Math.round(cssSize * this.dpr);
    this.canvas.height = Math.round(cssSize * this.dpr);
  }

  screenToPoint(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      gx: (clientX - rect.left - this.padding) / this.tileSize,
      gy: (clientY - rect.top - this.padding) / this.tileSize
    };
  }

  render(state, time) {
    const ctx = this.ctx;
    const ts = this.tileSize;
    const pad = this.padding;
    const pal = TANK_THEMES[state.theme] || TANK_THEMES.meadow;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#fff9ef';
    ctx.fillRect(0, 0, w, h);

    // 1. 地面与水域 / 冰道
    for (let r = 0; r < state.size; r++) {
      for (let c = 0; c < state.size; c++) {
        const x = pad + c * ts;
        const y = pad + r * ts;
        const ch = state.grid[r][c];
        ctx.fillStyle = (r + c) % 2 === 0 ? pal.bgA : pal.bgB;
        roundRect(ctx, x + 0.4, y + 0.4, ts - 0.8, ts - 0.8, ts * 0.12);
        ctx.fill();

        if (ch === '.' && cellNoise(r, c, 3) > 0.72) {
          ctx.fillStyle = pal.speck;
          ctx.beginPath();
          ctx.arc(x + ts * 0.7, y + ts * 0.72, ts * 0.055, 0, Math.PI * 2);
          ctx.fill();
        } else if (ch === 'W') {
          this._drawWater(ctx, x, y, ts, time);
        } else if (ch === 'I') {
          this._drawIce(ctx, x, y, ts, time);
        }
      }
    }

    // 2. 砖墙、钢板墙、星鹰大本营
    for (let r = 0; r < state.size; r++) {
      for (let c = 0; c < state.size; c++) {
        const x = pad + c * ts;
        const y = pad + r * ts;
        const ch = state.grid[r][c];
        if (ch === 'B') this._drawBrick(ctx, x, y, ts, pal);
        else if (ch === 'S') this._drawSteel(ctx, x, y, ts, pal, state.shovelTimer > 0, time);
        else if (ch === 'E') this._drawBase(ctx, x, y, ts, state.base.alive, time);
      }
    }

    // 3. 敌我坦克
    for (const e of state.enemies) {
      if (!e.alive) continue;
      const spec = ENEMY_SPECS[e.type] || ENEMY_SPECS.basic;
      const flashGold = e.bonusDrop && Math.floor(time / 180) % 2 === 0;
      this._drawTank(ctx, pad + (e.x + 0.5) * ts, pad + (e.y + 0.5) * ts, ts * 0.9, {
        dir: e.dir,
        bodyTop: flashGold ? '#fde047' : spec.accent,
        bodyBot: spec.color,
        level: e.type === 'armor' ? 3 : e.type === 'power' ? 2 : 1,
        hp: e.hp,
        maxHp: e.maxHp,
        frozen: state.freezeTimer > 0,
        shield: false,
        isPlayer: false
      }, time);
    }

    for (const p of [state.baba, state.youyou]) {
      if (!p.alive) continue;
      const isYou = p.id === 'youyou';
      this._drawTank(ctx, pad + (p.x + 0.5) * ts, pad + (p.y + 0.5) * ts, ts * 0.92, {
        dir: p.dir,
        bodyTop: isYou ? '#fdba74' : '#7dd3fc',
        bodyBot: isYou ? '#ea580c' : '#2563eb',
        level: p.level,
        shield: p.shieldTimer > 0,
        frozen: false,
        isPlayer: true,
        label: isYou ? '佑' : '爸'
      }, time);
    }

    // 4. 炮弹（有彗星拖尾）
    for (const b of state.bullets) {
      const bx = pad + b.x * ts;
      const by = pad + b.y * ts;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = b.isPlayer
        ? b.level >= 3
          ? '#a855f7'
          : '#fbbf24'
        : '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, ts * (b.level >= 3 ? 0.16 : 0.12), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-ts * 0.03, -ts * 0.03, ts * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. 绿草丛（经典《坦克大战》坦克可潜行于草丛下方）
    for (let r = 0; r < state.size; r++) {
      for (let c = 0; c < state.size; c++) {
        if (state.grid[r][c] === 'G') {
          this._drawBush(ctx, pad + c * ts, pad + r * ts, ts, time);
        }
      }
    }

    // 6. 闪烁道具箱
    for (const item of state.powerups) {
      this._drawPowerup(ctx, pad + (item.x + 0.5) * ts, pad + (item.y + 0.5) * ts, ts, item, time);
    }

    // 7. 粒子 & 飘字提示
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'star') {
        drawStarShape(ctx, pad + pt.x * ts, pad + pt.y * ts, pt.size, pt.size * 0.45);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pad + pt.x * ts, pad + pt.y * ts, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (state.floatingAlerts?.length) {
      const fontSize = Math.max(11, Math.min(16, Math.round(ts * 0.34)));
      ctx.font = `900 ${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const al of state.floatingAlerts) {
        const prog = 1 - Math.max(0, al.life / al.maxLife);
        const alpha = al.life < 0.3 ? al.life / 0.3 : 1;
        const textW = ctx.measureText(al.text).width;
        const pw = textW + 16;
        const ph = fontSize + 10;
        const cx = Math.max(pw / 2 + 4, Math.min(w - pw / 2 - 4, pad + (al.x + 0.5) * ts));
        const cy = Math.max(ph / 2 + 4, pad + al.y * ts - prog * ts * 0.65);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = al.bgColor || '#f59e0b';
        roundRect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(al.text, cx, cy + 0.5);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  _drawBrick(ctx, x, y, ts, pal) {
    ctx.fillStyle = pal.brickSide;
    roundRect(ctx, x + 1, y + 1, ts - 2, ts - 2, ts * 0.14);
    ctx.fill();

    ctx.fillStyle = pal.brickTop;
    roundRect(ctx, x + 1, y + 1, ts - 2, ts - 4, ts * 0.14);
    ctx.fill();

    ctx.strokeStyle = pal.mortar;
    ctx.lineWidth = Math.max(1, ts * 0.045);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + ts * 0.48);
    ctx.lineTo(x + ts - 2, y + ts * 0.48);
    ctx.moveTo(x + ts * 0.5, y + 2);
    ctx.lineTo(x + ts * 0.5, y + ts * 0.48);
    ctx.moveTo(x + ts * 0.25, y + ts * 0.48);
    ctx.lineTo(x + ts * 0.25, y + ts - 4);
    ctx.moveTo(x + ts * 0.75, y + ts * 0.48);
    ctx.lineTo(x + ts * 0.75, y + ts - 4);
    ctx.stroke();
  }

  _drawSteel(ctx, x, y, ts, pal, reinforced, time) {
    const grad = ctx.createLinearGradient(x, y, x + ts, y + ts);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.5, pal.steelTop);
    grad.addColorStop(1, pal.steelSide);
    ctx.fillStyle = grad;
    roundRect(ctx, x + 1, y + 1, ts - 2, ts - 2, ts * 0.16);
    ctx.fill();
    ctx.strokeStyle = reinforced ? '#fbbf24' : '#334155';
    ctx.lineWidth = Math.max(1.4, ts * 0.045);
    ctx.stroke();

    // 金属斜光与四角铆钉
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    roundRect(ctx, x + ts * 0.2, y + ts * 0.2, ts * 0.6, ts * 0.6, ts * 0.08);
    ctx.fill();
    ctx.fillStyle = '#475569';
    for (const [rx, ry] of [
      [0.24, 0.24],
      [0.76, 0.24],
      [0.24, 0.76],
      [0.76, 0.76]
    ]) {
      ctx.beginPath();
      ctx.arc(x + ts * rx, y + ts * ry, ts * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
    if (reinforced) {
      const glow = (Math.sin(time * 0.01) + 1) * 0.5;
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.4 + glow * 0.5})`;
      ctx.strokeRect(x + 2, y + 2, ts - 4, ts - 4);
    }
  }

  _drawWater(ctx, x, y, ts, time) {
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, x + 0.5, y + 0.5, ts - 1, ts - 1, ts * 0.1);
    ctx.fill();
    const wave = Math.sin(time * 0.005 + x * 0.1) * ts * 0.05;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = Math.max(1.2, ts * 0.05);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + ts * 0.2, y + ts * 0.4 + wave);
    ctx.quadraticCurveTo(x + ts * 0.5, y + ts * 0.3 - wave, x + ts * 0.8, y + ts * 0.4 + wave);
    ctx.moveTo(x + ts * 0.22, y + ts * 0.7 - wave);
    ctx.quadraticCurveTo(x + ts * 0.5, y + ts * 0.6 + wave, x + ts * 0.78, y + ts * 0.7 - wave);
    ctx.stroke();
  }

  _drawIce(ctx, x, y, ts) {
    ctx.fillStyle = '#bae6fd';
    roundRect(ctx, x + 0.5, y + 0.5, ts - 1, ts - 1, ts * 0.1);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = Math.max(1.2, ts * 0.045);
    ctx.beginPath();
    ctx.moveTo(x + ts * 0.2, y + ts * 0.35);
    ctx.lineTo(x + ts * 0.45, y + ts * 0.15);
    ctx.moveTo(x + ts * 0.5, y + ts * 0.82);
    ctx.lineTo(x + ts * 0.82, y + ts * 0.48);
    ctx.stroke();
  }

  _drawBush(ctx, x, y, ts, time) {
    const sway = Math.sin(time * 0.004 + x * 0.05) * ts * 0.02;
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = '#22c55e';
    for (const [bx, by, br] of [
      [0.32, 0.38, 0.25],
      [0.68, 0.36, 0.24],
      [0.34, 0.68, 0.25],
      [0.66, 0.68, 0.24],
      [0.5, 0.5, 0.28]
    ]) {
      ctx.beginPath();
      ctx.arc(x + ts * bx + sway, y + ts * by, ts * br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(x + ts * 0.42 + sway, y + ts * 0.38, ts * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawBase(ctx, x, y, ts, alive, time) {
    const cx = x + ts / 2;
    const cy = y + ts / 2;
    ctx.fillStyle = alive ? '#fef3c7' : '#e2e8f0';
    ctx.strokeStyle = alive ? '#d97706' : '#64748b';
    ctx.lineWidth = Math.max(1.6, ts * 0.05);
    roundRect(ctx, x + 2, y + 2, ts - 4, ts - 4, ts * 0.2);
    ctx.fill();
    ctx.stroke();

    if (alive) {
      const pulse = 1 + Math.sin(time * 0.006) * 0.07;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = Math.max(1.2, ts * 0.035);
      drawStarShape(ctx, 0, 0, ts * 0.34, ts * 0.16);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(2, ts * 0.08);
      ctx.beginPath();
      ctx.moveTo(x + ts * 0.25, y + ts * 0.25);
      ctx.lineTo(x + ts * 0.75, y + ts * 0.75);
      ctx.moveTo(x + ts * 0.75, y + ts * 0.25);
      ctx.lineTo(x + ts * 0.25, y + ts * 0.75);
      ctx.stroke();
    }
  }

  _drawTank(ctx, cx, cy, s, opt, time) {
    ctx.save();
    ctx.translate(cx, cy);

    const rotMap = { up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 };
    ctx.save();
    ctx.rotate(rotMap[opt.dir] || 0);

    // 左右履带
    ctx.fillStyle = '#334155';
    roundRect(ctx, -s * 0.44, -s * 0.42, s * 0.2, s * 0.84, s * 0.07);
    ctx.fill();
    roundRect(ctx, s * 0.24, -s * 0.42, s * 0.2, s * 0.84, s * 0.07);
    ctx.fill();

    // 立体圆润装甲车身
    const grad = ctx.createLinearGradient(0, -s * 0.34, 0, s * 0.34);
    grad.addColorStop(0, opt.bodyTop);
    grad.addColorStop(1, opt.bodyBot);
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.4, s * 0.045);
    roundRect(ctx, -s * 0.31, -s * 0.34, s * 0.62, s * 0.68, s * 0.14);
    ctx.fill();
    ctx.stroke();

    // 炮管（3星双管/紫金炮管）
    if (opt.level >= 3) {
      ctx.fillStyle = '#a855f7';
      roundRect(ctx, -s * 0.12, -s * 0.56, s * 0.09, s * 0.34, s * 0.04);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, s * 0.03, -s * 0.56, s * 0.09, s * 0.34, s * 0.04);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = opt.level >= 2 ? '#fde047' : '#e2e8f0';
      roundRect(ctx, -s * 0.07, -s * 0.54, s * 0.14, s * 0.34, s * 0.05);
      ctx.fill();
      ctx.stroke();
    }

    // 炮塔圆形顶盖
    ctx.fillStyle = opt.bodyTop;
    ctx.beginPath();
    ctx.arc(0, s * 0.03, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 卡通小眼睛（向前看）
    if (!opt.isPlayer) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-s * 0.08, -s * 0.03, s * 0.065, 0, Math.PI * 2);
      ctx.arc(s * 0.08, -s * 0.03, s * 0.065, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-s * 0.08, -s * 0.05, s * 0.03, 0, Math.PI * 2);
      ctx.arc(s * 0.08, -s * 0.05, s * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 玩家头顶名字小徽标 / 重装红坦克血点
    if (opt.isPlayer && opt.label) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(9, Math.round(s * 0.28))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.4;
      ctx.strokeText(opt.label, 0, s * 0.03);
      ctx.fillText(opt.label, 0, s * 0.03);
    } else if (!opt.isPlayer && opt.maxHp > 1) {
      const startX = -((opt.maxHp - 1) * s * 0.16) / 2;
      for (let i = 0; i < opt.maxHp; i++) {
        ctx.fillStyle = i < opt.hp ? '#ef4444' : '#e2e8f0';
        ctx.beginPath();
        ctx.arc(startX + i * s * 0.16, -s * 0.56, s * 0.065, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 彩虹护盾光圈
    if (opt.shield) {
      const pulse = (Math.sin(time * 0.012) + 1) * 0.5;
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.55 + pulse * 0.4})`;
      ctx.lineWidth = Math.max(2.2, s * 0.065);
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -(time * 0.03);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 时钟定身冰花
    if (opt.frozen) {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawPowerup(ctx, cx, cy, ts, item, time) {
    const meta = POWERUP_META[item.type] || POWERUP_META.star;
    const bob = Math.sin(time * 0.008 + item.id) * ts * 0.06;
    const blink = item.life < 4 && Math.floor(time / 160) % 2 === 0;
    if (blink) return;

    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.fillStyle = meta.bg;
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = Math.max(1.8, ts * 0.055);
    roundRect(ctx, -ts * 0.36, -ts * 0.36, ts * 0.72, ts * 0.72, ts * 0.2);
    ctx.fill();
    ctx.stroke();

    ctx.font = `${Math.max(12, Math.round(ts * 0.46))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.icon, 0, ts * 0.03);
    ctx.restore();
  }
}
