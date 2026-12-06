import { roundRect, drawStarShape } from '../render/canvasUtils.js';
import { PARKING_GRID_SIZE, PARKING_EXIT_ROW, getCarBounds } from './parkingSolver.js';
import { PARKING_THEMES } from './parkingLevels.js';

const CAR_PALETTES = {
  hero: { top: '#fb7185', body: '#ef4444', dark: '#991b1b', trim: '#ffffff' },
  police: { top: '#f8fafc', body: '#1e293b', dark: '#0f172a', trim: '#38bdf8' },
  ambulance: { top: '#ffffff', body: '#f1f5f9', dark: '#94a3b8', trim: '#ef4444' },
  taxi: { top: '#fde047', body: '#facc15', dark: '#a16207', trim: '#1e293b' },
  icecream: { top: '#fbcfe8', body: '#f472b6', dark: '#9d174d', trim: '#99f6e4' },
  excavator: { top: '#fdba74', body: '#f97316', dark: '#9a3412', trim: '#fef08a' },
  mint: { top: '#6ee7b7', body: '#10b981', dark: '#065f46', trim: '#ffffff' },
  purple: { top: '#c4b5fd', body: '#8b5cf6', dark: '#5b21b6', trim: '#ffffff' },
  firetruck: { top: '#f87171', body: '#dc2626', dark: '#7f1d1d', trim: '#cbd5e1' },
  schoolbus: { top: '#fef08a', body: '#eab308', dark: '#854d0e', trim: '#1e293b' },
  rainbowbus: { top: '#67e8f9', body: '#06b6d4', dark: '#155e75', trim: '#fde047' },
  truck: { top: '#a5b4fc', body: '#6366f1', dark: '#3730a3', trim: '#e2e8f0' }
};

export class ParkingRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cellSize = 54;
    this.boardLeft = 28;
    this.boardTop = 28;
    this.dpr = 1;
    this.dragCarId = null;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const maxW = Math.max(260, rect.width - 6);
    const maxH = Math.max(260, rect.height - 6);

    const cellW = Math.floor((maxW - 36) / (PARKING_GRID_SIZE + 1.5));
    const cellH = Math.floor((maxH - 36) / (PARKING_GRID_SIZE + 0.95));
    this.cellSize = Math.max(36, Math.min(82, Math.min(cellW, cellH)));

    const padSide = Math.round(this.cellSize * 0.46);
    const exitExtra = Math.round(this.cellSize * 1.05);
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
      if (pt.col >= x0 - 0.12 && pt.col <= x0 + w + 0.12 && pt.row >= y0 - 0.12 && pt.row <= y0 + h + 0.12) {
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

    // 1. Lush sunlit park / neighborhood grass lawn backdrop
    const lawnGrad = ctx.createLinearGradient(0, 0, w, h);
    lawnGrad.addColorStop(0, theme.lawnA || '#86efac');
    lawnGrad.addColorStop(1, theme.lawnB || '#4ade80');
    ctx.fillStyle = lawnGrad;
    roundRect(ctx, 0, 0, w, h, 24);
    ctx.fill();

    // Decorative park trees & flower bushes in outer margins
    this._drawSceneryTree(ctx, bx * 0.42, by * 0.48, cs * 0.28);
    this._drawSceneryTree(ctx, bx * 0.42, h - by * 0.46, cs * 0.28);
    this._drawSceneryTree(ctx, bx + bw + cs * 0.78, by * 0.5, cs * 0.26);
    this._drawSceneryTree(ctx, bx + bw + cs * 0.78, h - by * 0.48, cs * 0.26);

    // 2. 3D beveled stone sidewalk apron around parking lot (with curb edge depth)
    const curbPad = Math.max(8, cs * 0.17);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    roundRect(ctx, bx - curbPad, by - curbPad + 5, bw + curbPad * 2, bh + curbPad * 2, 22);
    ctx.fill();

    ctx.fillStyle = theme.curbEdge || '#d97706';
    roundRect(ctx, bx - curbPad, by - curbPad + 3, bw + curbPad * 2, bh + curbPad * 2, 22);
    ctx.fill();

    ctx.fillStyle = theme.curbTop || '#fef3c7';
    roundRect(ctx, bx - curbPad, by - curbPad, bw + curbPad * 2, bh + curbPad * 2, 22);
    ctx.fill();

    // Subtle stone curb tile joints along top & bottom border
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(bx + i * cs, by - curbPad);
      ctx.lineTo(bx + i * cs, by);
      ctx.moveTo(bx + i * cs, by + bh);
      ctx.lineTo(bx + i * cs, by + bh + curbPad);
      ctx.stroke();
    }

    // 3. Asphalt lot surface + exit roadway leading off right side
    const exitY = by + PARKING_EXIT_ROW * cs;
    ctx.fillStyle = theme.road || '#475569';
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();

    // Exit roadway + crosswalk zebra stripes
    ctx.fillStyle = theme.road || '#475569';
    roundRect(ctx, bx + bw - 8, exitY + 3, cs * 1.35, cs - 6, 10);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let z = 0; z < 3; z++) {
      roundRect(ctx, bx + bw + cs * 0.48, exitY + 8 + z * ((cs - 16) / 3), cs * 0.36, (cs - 24) / 4, 2);
      ctx.fill();
    }

    // Glowing emerald escape corridor chevrons on row 2
    const pulse = (Math.sin(time * 0.005) + 1) * 0.5;
    ctx.fillStyle = `rgba(34, 197, 94, ${0.09 + pulse * 0.06})`;
    ctx.fillRect(bx + 4, exitY + 3, bw - 8, cs - 6);

    ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
    ctx.font = `900 ${Math.max(12, Math.round(cs * 0.28))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let col = 0; col < 6; col++) {
      ctx.fillText('»', bx + (col + 0.5) * cs + pulse * 2, exitY + cs * 0.5);
    }

    // Dashed parking bay grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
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
    ctx.setLineDash([]);

    // Active drag slide-track rail preview
    if (this.dragCarId) {
      const dragCar = state.cars.find((c) => c.id === this.dragCarId);
      const dragIdx = state.cars.findIndex((c) => c.id === this.dragCarId);
      if (dragCar && dragIdx >= 0) {
        const b = getCarBounds(state.cars, dragIdx);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 2;
        if (dragCar.dir === 'h') {
          const rx = bx + b.minPos * cs + 4;
          const rw = (b.maxPos - b.minPos + dragCar.len) * cs - 8;
          roundRect(ctx, rx, by + dragCar.r * cs + 5, rw, cs - 10, cs * 0.25);
        } else {
          const ry = by + b.minPos * cs + 4;
          const rh = (b.maxPos - b.minPos + dragCar.len) * cs - 8;
          roundRect(ctx, bx + dragCar.c * cs + 5, ry, cs - 10, rh, cs * 0.25);
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Mini toll booth + safety orange traffic cones flanking exit
    this._drawTrafficCone(ctx, bx + bw + 4, exitY - cs * 0.22, cs * 0.16);
    this._drawTollBooth(ctx, bx + bw + 6, exitY + cs + 4, cs * 0.56);

    // Animated exit gate arm & green glowing EXIT canopy badge
    const liftAngle = -(state.exitProgress || 0) * (Math.PI * 0.46);
    ctx.save();
    ctx.translate(bx + bw + 5, exitY + 5);
    ctx.rotate(liftAngle);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -3.5, 0, 7, cs - 10, 3.5);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    for (let k = 0; k < 3; k++) {
      ctx.fillRect(-3.5, 6 + k * ((cs - 16) / 3), 7, (cs - 20) / 6);
    }
    ctx.restore();

    ctx.fillStyle = '#15803d';
    roundRect(ctx, bx + bw + cs * 0.34, exitY + cs * 0.16, cs * 0.62, cs * 0.68, 10);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.font = `900 ${Math.max(10, Math.round(cs * 0.21))}px "PingFang SC", sans-serif`;
    ctx.fillText('出口', bx + bw + cs * 0.65, exitY + cs * 0.38);
    ctx.font = `900 ${Math.max(12, Math.round(cs * 0.26))}px sans-serif`;
    ctx.fillText('➔', bx + bw + cs * 0.65 + pulse * 2.5, exitY + cs * 0.66);

    // 4. Draw detailed 3D toy vehicles
    for (const car of state.cars) {
      this._drawCar(ctx, car, bx, by, cs, state, time);
    }

    // 5. Animated glowing hint chevron arrow
    if (state.hint) {
      const hintCar = state.cars.find((c) => c.id === state.hint.id);
      if (hintCar) {
        this._drawHintArrow(ctx, hintCar, state.hint, bx, by, cs, time);
      }
    }

    // 6. Dust puffs & exit confetti particles
    for (const pt of state.particles || []) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * (pt.isDust ? 1.8 : 1)));
      ctx.fillStyle = pt.color;
      if (pt.isDust) {
        ctx.beginPath();
        ctx.arc(bx + pt.x * cs, by + pt.y * cs, pt.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawStarShape(ctx, bx + pt.x * cs, by + pt.y * cs, pt.size, pt.size * 0.45);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  _drawSceneryTree(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.beginPath();
    ctx.arc(x + 2, y + 4, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(x - r * 0.14, y - r * 0.14, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawTrafficCone(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawTollBooth(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    roundRect(ctx, x + 2, y + 3, s, s * 0.68, 6);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    roundRect(ctx, x, y, s, s * 0.68, 6);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    roundRect(ctx, x + 2, y + 2, s - 4, s * 0.22, 4);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, x + s * 0.2, y + s * 0.3, s * 0.6, s * 0.28, 3);
    ctx.fill();
    ctx.restore();
  }

  _drawCar(ctx, car, bx, by, cs, state, time) {
    const pad = cs * 0.085;
    let x = bx + car.vx * cs + pad;
    let y = by + car.vy * cs + pad;
    const w = (car.dir === 'h' ? car.len : 1) * cs - pad * 2;
    const h = (car.dir === 'v' ? car.len : 1) * cs - pad * 2;
    const pal = CAR_PALETTES[car.type] || CAR_PALETTES.mint;
    const isSelected = this.dragCarId === car.id;
    const isHinted = state.hint && state.hint.id === car.id;

    if (state.honkCarId === car.id && state.honkTimer > 0) {
      const shake = Math.sin(time * 0.075) * 4;
      if (car.dir === 'h') x += shake;
      else y += shake;
    }

    ctx.save();

    // Soft ambient shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    roundRect(ctx, x + 2, y + 5, w, h, cs * 0.22);
    ctx.fill();

    // Active drag / hint luminous ring
    if (isSelected || isHinted) {
      ctx.strokeStyle = isSelected ? '#ffffff' : '#fde047';
      ctx.lineWidth = 3.5;
      roundRect(ctx, x - 3, y - 3, w + 6, h + 6, cs * 0.25);
      ctx.stroke();
    }

    // Protruding rubber wheels + side mirrors
    ctx.fillStyle = '#0f172a';
    const wr = Math.max(3.5, cs * 0.09);
    if (car.dir === 'h') {
      for (const rx of [x + w * 0.22, x + w * 0.78]) {
        roundRect(ctx, rx - wr, y - 2.5, wr * 2, 5, 2);
        ctx.fill();
        roundRect(ctx, rx - wr, y + h - 3.5, wr * 2, 5, 2);
        ctx.fill();
      }
      // Side mirrors near front windshield
      ctx.fillStyle = pal.dark;
      roundRect(ctx, x + w * 0.62, y - 3.5, 5, 5, 2);
      ctx.fill();
      roundRect(ctx, x + w * 0.62, y + h - 2.5, 5, 5, 2);
      ctx.fill();
    } else {
      for (const ry of [y + h * 0.22, y + h * 0.78]) {
        roundRect(ctx, x - 2.5, ry - wr, 5, wr * 2, 2);
        ctx.fill();
        roundRect(ctx, x + w - 2.5, ry - wr, 5, wr * 2, 2);
        ctx.fill();
      }
      ctx.fillStyle = pal.dark;
      roundRect(ctx, x - 3.5, y + h * 0.62, 5, 5, 2);
      ctx.fill();
      roundRect(ctx, x + w - 1.5, y + h * 0.62, 5, 5, 2);
      ctx.fill();
    }

    // Metallic 3D lower chassis
    ctx.fillStyle = pal.dark;
    roundRect(ctx, x, y + 2, w, h, cs * 0.22);
    ctx.fill();

    // Gradient painted upper body
    const bodyGrad = car.dir === 'h'
      ? ctx.createLinearGradient(x, y, x, y + h)
      : ctx.createLinearGradient(x, y, x + w, y);
    bodyGrad.addColorStop(0, pal.top);
    bodyGrad.addColorStop(0.55, pal.body);
    bodyGrad.addColorStop(1, pal.dark);
    ctx.fillStyle = bodyGrad;
    roundRect(ctx, x, y - 1, w, h - 2, cs * 0.21);
    ctx.fill();

    // Metallic bumpers + headlights/taillights
    if (car.dir === 'h') {
      // Racing stripes / special beltline
      if (car.id === 'hero') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
        ctx.fillRect(x + 4, y + h * 0.38, w - 8, 3);
        ctx.fillRect(x + 4, y + h * 0.56, w - 8, 3);
      } else if (car.type === 'police') {
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, x + w * 0.26, y + 2, w * 0.44, h - 6, cs * 0.12);
        ctx.fill();
      }

      // Glossy dark windshield + sky gleam
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, x + w * 0.54, y + cs * 0.12, w * 0.24, h - cs * 0.26, cs * 0.08);
      ctx.fill();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
      roundRect(ctx, x + w * 0.56, y + cs * 0.15, w * 0.09, h - cs * 0.34, cs * 0.04);
      ctx.fill();

      // Rear glass window
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, x + w * 0.14, y + cs * 0.16, w * 0.1, h - cs * 0.34, cs * 0.05);
      ctx.fill();

      // Sculpted roof panel
      ctx.fillStyle = pal.top;
      roundRect(ctx, x + w * 0.26, y + cs * 0.13, w * 0.28, h - cs * 0.28, cs * 0.1);
      ctx.fill();

      // Headlights & Taillights
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x + w - 4, y + h * 0.24, cs * 0.055, 0, Math.PI * 2);
      ctx.arc(x + w - 4, y + h * 0.72, cs * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(x + 2, y + h * 0.2, 3, h * 0.18);
      ctx.fillRect(x + 2, y + h * 0.62, 3, h * 0.18);
    } else {
      if (car.type === 'police') {
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, x + 2, y + h * 0.26, w - 6, h * 0.44, cs * 0.12);
        ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, x + cs * 0.12, y + h * 0.56, w - cs * 0.24, h * 0.24, cs * 0.08);
      ctx.fill();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
      roundRect(ctx, x + cs * 0.15, y + h * 0.58, w - cs * 0.34, h * 0.09, cs * 0.04);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      roundRect(ctx, x + cs * 0.16, y + h * 0.12, w - cs * 0.32, h * 0.1, cs * 0.05);
      ctx.fill();

      ctx.fillStyle = pal.top;
      roundRect(ctx, x + cs * 0.13, y + h * 0.25, w - cs * 0.26, h * 0.3, cs * 0.1);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x + w * 0.25, y + h - 6, cs * 0.055, 0, Math.PI * 2);
      ctx.arc(x + w * 0.75, y + h - 6, cs * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bespoke vehicle roof toppers & details
    if (car.id === 'hero') {
      ctx.fillStyle = '#fbbf24';
      drawStarShape(ctx, x + w * 0.4, y + h * 0.48, cs * 0.16, cs * 0.075);
      ctx.fill();
      if (state.exiting) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
        ctx.beginPath();
        ctx.moveTo(x + w - 2, y + h * 0.25);
        ctx.lineTo(x + w + cs * 0.7, y);
        ctx.lineTo(x + w + cs * 0.7, y + h);
        ctx.lineTo(x + w - 2, y + h * 0.75);
        ctx.closePath();
        ctx.fill();
      }
    } else if (car.type === 'police') {
      const flash = Math.floor(time / 180) % 2 === 0;
      const sx = x + w * 0.5;
      const sy = y + h * 0.48;
      ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.arc(sx, sy, cs * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(sx - 4, sy, cs * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#38bdf8' : '#ef4444';
      ctx.beginPath();
      ctx.arc(sx + 4, sy, cs * 0.075, 0, Math.PI * 2);
      ctx.fill();
    } else if (car.type === 'ambulance') {
      ctx.fillStyle = '#ef4444';
      const cx = x + w * 0.44;
      const cy = y + h * 0.46;
      ctx.fillRect(cx - cs * 0.11, cy - cs * 0.035, cs * 0.22, cs * 0.07);
      ctx.fillRect(cx - cs * 0.035, cy - cs * 0.11, cs * 0.07, cs * 0.22);
    } else if (car.type === 'firetruck') {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.2;
      if (car.dir === 'h') {
        ctx.strokeRect(x + w * 0.14, y + h * 0.3, w * 0.48, h * 0.36);
        for (let r = 0.22; r <= 0.54; r += 0.08) {
          ctx.beginPath();
          ctx.moveTo(x + w * r, y + h * 0.3);
          ctx.lineTo(x + w * r, y + h * 0.66);
          ctx.stroke();
        }
      } else {
        ctx.strokeRect(x + w * 0.32, y + h * 0.14, w * 0.36, h * 0.48);
        for (let r = 0.22; r <= 0.54; r += 0.08) {
          ctx.beginPath();
          ctx.moveTo(x + w * 0.32, y + h * r);
          ctx.lineTo(x + w * 0.68, y + h * r);
          ctx.stroke();
        }
      }
    } else if (car.type === 'taxi') {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x + w * 0.34, y + h * 0.36, w * 0.16, h * 0.24, 3);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + w * 0.37, y + h * 0.42, w * 0.1, h * 0.12);
    }

    // Comic honk bubble
    if (state.honkCarId === car.id && state.honkTimer > 0) {
      ctx.fillStyle = '#fef08a';
      roundRect(ctx, x + w / 2 - 24, y - 24, 48, 19, 9.5);
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.font = '900 11px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('嘀嘀!', x + w / 2, y - 14);
    }

    ctx.restore();
  }

  _drawHintArrow(ctx, car, hint, bx, by, cs, time) {
    const cx = bx + (car.vx + (car.dir === 'h' ? car.len * 0.5 : 0.5)) * cs;
    const cy = by + (car.vy + (car.dir === 'v' ? car.len * 0.5 : 0.5)) * cs;
    const bob = Math.sin(time * 0.009) * 6;
    const sign = hint.delta > 0 ? 1 : -1;
    const dist = Math.abs(hint.delta) * cs;

    ctx.save();
    ctx.strokeStyle = '#fde047';
    ctx.fillStyle = '#fde047';
    ctx.lineWidth = 4.5;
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
    ctx.lineTo(tx - 13 * Math.cos(ang - 0.5), ty - 13 * Math.sin(ang - 0.5));
    ctx.lineTo(tx - 13 * Math.cos(ang + 0.5), ty - 13 * Math.sin(ang + 0.5));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
