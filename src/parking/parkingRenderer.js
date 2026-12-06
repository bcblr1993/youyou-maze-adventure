import { roundRect, drawStarShape } from '../render/canvasUtils.js';
import { PARKING_GRID_SIZE, PARKING_EXIT_ROW } from './parkingSolver.js';
import { PARKING_THEMES } from './parkingLevels.js';

const CAR_PALETTES = {
  hero: { body: '#ef4444', roof: '#fca5a5', dark: '#b91c1c', label: '🚗 佑佑号' },
  police: { body: '#3b82f6', roof: '#ffffff', dark: '#1d4ed8', label: '🚓' },
  ambulance: { body: '#f8fafc', roof: '#fecaca', dark: '#94a3b8', label: '🚑' },
  taxi: { body: '#facc15', roof: '#fef08a', dark: '#ca8a04', label: '🚕' },
  icecream: { body: '#f472b6', roof: '#fbcfe8', dark: '#be185d', label: '🍦' },
  excavator: { body: '#f97316', roof: '#fed7aa', dark: '#c2410c', label: '🚧' },
  mint: { body: '#10b981', roof: '#a7f3d0', dark: '#047857', label: '' },
  purple: { body: '#8b5cf6', roof: '#ddd6fe', dark: '#6d28d9', label: '' },
  firetruck: { body: '#dc2626', roof: '#fee2e2', dark: '#991b1b', label: '🚒' },
  schoolbus: { body: '#eab308', roof: '#fef08a', dark: '#a16207', label: '🚌' },
  rainbowbus: { body: '#06b6d4', roof: '#a5f3fc', dark: '#0e7490', label: '🚍' },
  truck: { body: '#6366f1', roof: '#c7d2fe', dark: '#4338ca', label: '🚚' }
};

export class ParkingRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cellSize = 54;
    this.boardLeft = 18;
    this.boardTop = 18;
    this.dpr = 1;
    this.dragCarId = null;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const maxW = Math.max(260, rect.width - 8);
    const maxH = Math.max(260, rect.height - 8);

    // Total logical ratio: 6 cells + 0.9 margin on right for exit gate + 0.45 outer curb
    const cellW = Math.floor((maxW - 36) / (PARKING_GRID_SIZE + 0.85));
    const cellH = Math.floor((maxH - 36) / (PARKING_GRID_SIZE + 0.4));
    this.cellSize = Math.max(36, Math.min(82, Math.min(cellW, cellH)));

    const padSide = Math.round(this.cellSize * 0.36);
    const exitExtra = Math.round(this.cellSize * 0.72);
    this.boardLeft = padSide;
    this.boardTop = padSide;

    const cssW = this.boardLeft + PARKING_GRID_SIZE * this.cellSize + exitExtra + padSide * 0.4;
    const cssH = this.boardTop * 2 + PARKING_GRID_SIZE * this.cellSize;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
  }

  screenToCell(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left - this.boardLeft;
    const y = clientY - rect.top - this.boardTop;
    return {
      col: x / this.cellSize,
      row: y / this.cellSize,
      c: Math.floor(x / this.cellSize),
      r: Math.floor(y / this.cellSize)
    };
  }

  hitTestCar(state, clientX, clientY) {
    if (!state) return null;
    const pt = this.screenToCell(clientX, clientY);
    for (const car of state.cars) {
      const x0 = car.c;
      const y0 = car.r;
      const w = car.dir === 'h' ? car.len : 1;
      const h = car.dir === 'v' ? car.len : 1;
      if (pt.col >= x0 - 0.08 && pt.col <= x0 + w + 0.08 && pt.row >= y0 - 0.08 && pt.row <= y0 + h + 0.08) {
        return car;
      }
    }
    return null;
  }

  render(state, time = 0) {
    if (!state) return;
    const ctx = this.ctx;
    const cs = this.cellSize;
    const bx = this.boardLeft;
    const by = this.boardTop;
    const bw = PARKING_GRID_SIZE * cs;
    const bh = PARKING_GRID_SIZE * cs;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;
    const theme = PARKING_THEMES[state.theme] || PARKING_THEMES.sunny;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Background curb / meadow apron
    ctx.fillStyle = theme.bg;
    roundRect(ctx, 0, 0, w, h, 22);
    ctx.fill();

    // Outer raised curb around 6x6 lot (leaving row 2 right open as EXIT!)
    ctx.fillStyle = theme.curb;
    roundRect(ctx, bx - 8, by - 8, bw + 16, bh + 16, 20);
    ctx.fill();

    // 2. Asphalt parking lot surface
    ctx.fillStyle = theme.road;
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();

    // Exit apron on the right of row 2
    const exitY = by + PARKING_EXIT_ROW * cs;
    ctx.fillStyle = theme.road;
    roundRect(ctx, bx + bw - 6, exitY + 4, cs * 0.85, cs - 8, 10);
    ctx.fill();

    // Glowing green exit chevrons
    const pulse = (Math.sin(time * 0.005) + 1) * 0.5;
    ctx.fillStyle = `rgba(34, 197, 94, ${0.22 + pulse * 0.16})`;
    roundRect(ctx, bx + bw - 2, exitY + 6, cs * 0.72, cs - 12, 8);
    ctx.fill();

    // Green EXIT badge & arrows
    ctx.fillStyle = '#4ade80';
    ctx.font = `900 ${Math.max(11, Math.round(cs * 0.22))}px "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('出口', bx + bw + cs * 0.36, exitY + cs * 0.35);
    ctx.font = `900 ${Math.max(13, Math.round(cs * 0.28))}px sans-serif`;
    ctx.fillText('➔', bx + bw + cs * 0.36 + pulse * 3, exitY + cs * 0.68);

    // Exit striped boom barrier (rotates up when hero exits!)
    const liftAngle = -(state.exitProgress || 0) * (Math.PI * 0.45);
    ctx.save();
    ctx.translate(bx + bw + 4, exitY + 6);
    ctx.rotate(liftAngle);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -3, 0, 6, cs - 12, 3);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    for (let k = 0; k < 3; k++) {
      ctx.fillRect(-3, 5 + k * ((cs - 18) / 3), 6, (cs - 22) / 6);
    }
    ctx.restore();

    // 3. Parking bay grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < PARKING_GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(bx + i * cs, by + 6);
      ctx.lineTo(bx + i * cs, by + bh - 6);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bx + 6, by + i * cs);
      ctx.lineTo(bx + bw - 6, by + i * cs);
      ctx.stroke();
    }

    // Highlight escape corridor on row 2
    ctx.fillStyle = 'rgba(74, 222, 128, 0.08)';
    ctx.fillRect(bx + 2, exitY + 2, bw - 4, cs - 4);

    // 4. Vehicles
    for (const car of state.cars) {
      this._drawCar(ctx, car, bx, by, cs, state, time);
    }

    // 5. Animated Hint Arrow
    if (state.hint) {
      const hintCar = state.cars.find((c) => c.id === state.hint.id);
      if (hintCar) {
        this._drawHintArrow(ctx, hintCar, state.hint, bx, by, cs, time);
      }
    }

    // 6. Victory Confetti Particles
    for (const pt of state.particles || []) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
      ctx.fillStyle = pt.color;
      drawStarShape(ctx, bx + pt.x * cs, by + pt.y * cs, pt.size, pt.size * 0.45);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  _drawCar(ctx, car, bx, by, cs, state, time) {
    const pad = cs * 0.1;
    let x = bx + car.vx * cs + pad;
    let y = by + car.vy * cs + pad;
    const w = (car.dir === 'h' ? car.len : 1) * cs - pad * 2;
    const h = (car.dir === 'v' ? car.len : 1) * cs - pad * 2;
    const pal = CAR_PALETTES[car.type] || CAR_PALETTES.mint;
    const isSelected = this.dragCarId === car.id;
    const isHinted = state.hint && state.hint.id === car.id;

    // Gentle honk wobble if bumped
    if (state.honkCarId === car.id && state.honkTimer > 0) {
      const shake = Math.sin(time * 0.07) * 3.5;
      if (car.dir === 'h') x += shake;
      else y += shake;
    }

    ctx.save();
    // Drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    roundRect(ctx, x + 2, y + 4, w, h, cs * 0.22);
    ctx.fill();

    // Drag / Hint aura
    if (isSelected || isHinted) {
      ctx.strokeStyle = isSelected ? '#ffffff' : '#fde047';
      ctx.lineWidth = 3.5;
      roundRect(ctx, x - 3, y - 3, w + 6, h + 6, cs * 0.25);
      ctx.stroke();
    }

    // Chassis lower rim (3D thickness)
    ctx.fillStyle = pal.dark;
    roundRect(ctx, x, y + 2, w, h - 1, cs * 0.22);
    ctx.fill();

    // Main car body
    ctx.fillStyle = pal.body;
    roundRect(ctx, x, y, w, h - 3, cs * 0.22);
    ctx.fill();

    // Cute wheels protruding subtly on sides
    ctx.fillStyle = '#1e293b';
    const wr = Math.max(3, cs * 0.08);
    if (car.dir === 'h') {
      for (const rx of [x + w * 0.22, x + w * 0.78]) {
        roundRect(ctx, rx - wr, y - 2, wr * 2, 4, 2);
        ctx.fill();
        roundRect(ctx, rx - wr, y + h - 4, wr * 2, 4, 2);
        ctx.fill();
      }
    } else {
      for (const ry of [y + h * 0.22, y + h * 0.78]) {
        roundRect(ctx, x - 2, ry - wr, 4, wr * 2, 2);
        ctx.fill();
        roundRect(ctx, x + w - 2, ry - wr, 4, wr * 2, 2);
        ctx.fill();
      }
    }

    // Roof cabin + windshield
    const inset = cs * 0.14;
    if (car.dir === 'h') {
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, x + w * 0.56, y + inset * 0.75, w * 0.24, h - inset * 1.5 - 3, cs * 0.08);
      ctx.fill();
      ctx.fillStyle = pal.roof;
      roundRect(ctx, x + w * 0.16, y + inset, w * 0.44, h - inset * 2 - 3, cs * 0.12);
      ctx.fill();
      // Headlights facing right
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x + w - 4, y + h * 0.26, cs * 0.055, 0, Math.PI * 2);
      ctx.arc(x + w - 4, y + h * 0.7, cs * 0.055, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, x + inset * 0.75, y + h * 0.58, w - inset * 1.5, h * 0.24, cs * 0.08);
      ctx.fill();
      ctx.fillStyle = pal.roof;
      roundRect(ctx, x + inset, y + h * 0.15, w - inset * 2, h * 0.45, cs * 0.12);
      ctx.fill();
      // Headlights facing down
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x + w * 0.26, y + h - 6, cs * 0.055, 0, Math.PI * 2);
      ctx.arc(x + w * 0.74, y + h - 6, cs * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }

    // Special vehicle details
    if (car.id === 'hero') {
      ctx.fillStyle = '#fbbf24';
      drawStarShape(ctx, x + w * 0.36, y + (h - 3) * 0.5, cs * 0.16, cs * 0.07);
      ctx.fill();
    } else if (car.type === 'police') {
      const flash = Math.floor(time / 220) % 2 === 0;
      ctx.fillStyle = flash ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(x + w * 0.5 - 4, y + (h - 3) * 0.5, cs * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#38bdf8' : '#ef4444';
      ctx.beginPath();
      ctx.arc(x + w * 0.5 + 4, y + (h - 3) * 0.5, cs * 0.075, 0, Math.PI * 2);
      ctx.fill();
    } else if (car.type === 'ambulance') {
      ctx.fillStyle = '#ef4444';
      const cx = x + w * 0.38;
      const cy = y + (h - 3) * 0.5;
      ctx.fillRect(cx - cs * 0.11, cy - cs * 0.035, cs * 0.22, cs * 0.07);
      ctx.fillRect(cx - cs * 0.035, cy - cs * 0.11, cs * 0.07, cs * 0.22);
    } else if (car.type === 'firetruck') {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.2;
      if (car.dir === 'h') {
        ctx.strokeRect(x + w * 0.14, y + h * 0.32, w * 0.52, h * 0.32);
      } else {
        ctx.strokeRect(x + w * 0.32, y + h * 0.14, w * 0.36, h * 0.52);
      }
    }

    // Honk speech bubble
    if (state.honkCarId === car.id && state.honkTimer > 0) {
      ctx.fillStyle = '#fef08a';
      roundRect(ctx, x + w / 2 - 22, y - 22, 44, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.font = '900 11px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('嘀嘀!', x + w / 2, y - 13);
    }

    ctx.restore();
  }

  _drawHintArrow(ctx, car, hint, bx, by, cs, time) {
    const cx = bx + (car.vx + (car.dir === 'h' ? car.len * 0.5 : 0.5)) * cs;
    const cy = by + (car.vy + (car.dir === 'v' ? car.len * 0.5 : 0.5)) * cs;
    const bob = Math.sin(time * 0.008) * 6;
    const sign = hint.delta > 0 ? 1 : -1;
    const dist = Math.abs(hint.delta) * cs;

    ctx.save();
    ctx.strokeStyle = '#fde047';
    ctx.fillStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const tx = car.dir === 'h' ? cx + sign * (dist * 0.72 + bob) : cx;
    const ty = car.dir === 'v' ? cy + sign * (dist * 0.72 + bob) : cy;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    const ang = Math.atan2(ty - cy, tx - cx);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - 12 * Math.cos(ang - 0.5), ty - 12 * Math.sin(ang - 0.5));
    ctx.lineTo(tx - 12 * Math.cos(ang + 0.5), ty - 12 * Math.sin(ang + 0.5));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
