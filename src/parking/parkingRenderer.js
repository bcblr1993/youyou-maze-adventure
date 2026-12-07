import { roundRect, drawStarShape, cellNoise } from '../render/canvasUtils.js';
import { PARKING_GRID_SIZE, PARKING_EXIT_ROW, getCarBounds } from './parkingSolver.js';
import { PARKING_THEMES } from './parkingLevels.js';
import { getHeroSkin } from './parkingSkins.js';

const CAR_PALETTES = {
  hero: { top: '#fb7185', body: '#ef4444', dark: '#991b1b', trim: '#ffffff' },
  police: { top: '#f8fafc', body: '#1e293b', dark: '#0f172a', trim: '#38bdf8' },
  ambulance: { top: '#ffffff', body: '#e2e8f0', dark: '#64748b', trim: '#ef4444' },
  taxi: { top: '#fde047', body: '#eab308', dark: '#854d0e', trim: '#1e293b' },
  icecream: { top: '#fbcfe8', body: '#f472b6', dark: '#9d174d', trim: '#99f6e4' },
  excavator: { top: '#fdba74', body: '#f97316', dark: '#9a3412', trim: '#fef08a' },
  mint: { top: '#6ee7b7', body: '#10b981', dark: '#065f46', trim: '#ffffff' },
  purple: { top: '#c4b5fd', body: '#8b5cf6', dark: '#5b21b6', trim: '#ffffff' },
  firetruck: { top: '#f87171', body: '#dc2626', dark: '#7f1d1d', trim: '#cbd5e1' },
  schoolbus: { top: '#fef08a', body: '#eab308', dark: '#854d0e', trim: '#1e293b' },
  rainbowbus: { top: '#67e8f9', body: '#06b6d4', dark: '#155e75', trim: '#fde047' },
  truck: { top: '#a5b4fc', body: '#6366f1', dark: '#312e81', trim: '#e2e8f0' }
};

const BAY_PREFIX = {
  sunny: 'P',
  firestation: 'F',
  carnival: 'C',
  construction: 'B'
};

export class ParkingRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cellSize = 58;
    this.boardLeft = 40;
    this.boardTop = 36;
    this.cssWidth = 480;
    this.cssHeight = 400;
    this.dpr = 1;
    this.dragCarId = null;
    this.dragSnapPos = null;
    this._asphaltPatterns = new Map();
    this._dioramaCanvas = null;
    this._dioramaCacheKey = null;
  }

  resize() {
    const parent = this.canvas?.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;

    const w = Math.max(300, Math.floor(rect.width - 8));
    const h = Math.max(280, Math.floor(rect.height - 8));

    const maxCellW = Math.floor((w - 28) / (PARKING_GRID_SIZE + 2.35));
    const maxCellH = Math.floor((h - 28) / (PARKING_GRID_SIZE + 1.25));
    this.cellSize = Math.max(36, Math.min(86, Math.min(maxCellW, maxCellH)));

    const bw = PARKING_GRID_SIZE * this.cellSize;
    const bh = PARKING_GRID_SIZE * this.cellSize;
    const exitApron = Math.max(this.cellSize * 1.75, 96);
    const totalBoardPlusExit = bw + exitApron;

    this.boardLeft = Math.max(Math.round(this.cellSize * 0.58), Math.round((w - totalBoardPlusExit) * 0.5));
    this.boardTop = Math.max(Math.round(this.cellSize * 0.58), Math.round((h - bh) * 0.5));

    this.cssWidth = w;
    this.cssHeight = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this._dioramaCacheKey = null;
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
      if (pt.col >= x0 - 0.14 && pt.col <= x0 + w + 0.14 && pt.row >= y0 - 0.14 && pt.row <= y0 + h + 0.14) {
        return car;
      }
    }
    return null;
  }

  _getAsphaltPattern(ctx, roadColor) {
    if (this._asphaltPatterns.has(roadColor)) {
      return this._asphaltPatterns.get(roadColor);
    }
    if (typeof document === 'undefined') return null;
    const tile = document.createElement('canvas');
    tile.width = 64;
    tile.height = 64;
    const tctx = tile.getContext('2d');
    tctx.fillStyle = roadColor;
    tctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 2) {
      for (let x = 0; x < 64; x += 2) {
        const n = cellNoise(x, y, 7);
        if (n > 0.72) {
          tctx.fillStyle = 'rgba(255,255,255,0.045)';
          tctx.fillRect(x, y, 2, 2);
        } else if (n < 0.25) {
          tctx.fillStyle = 'rgba(0,0,0,0.08)';
          tctx.fillRect(x, y, 2, 2);
        }
      }
    }
    const pattern = ctx.createPattern(tile, 'repeat');
    this._asphaltPatterns.set(roadColor, pattern);
    return pattern;
  }

  _ensureDioramaCache(w, h, bx, by, bw, bh, cs, themeKey, theme, levelKey) {
    if (typeof document === 'undefined') return null;
    const key = `${themeKey}|${levelKey}|${w}x${h}@${this.dpr}|${bx},${by},${cs}`;
    if (this._dioramaCacheKey === key && this._dioramaCanvas) {
      return this._dioramaCanvas;
    }
    if (!this._dioramaCanvas) {
      this._dioramaCanvas = document.createElement('canvas');
    }
    const cache = this._dioramaCanvas;
    cache.width = Math.round(w * this.dpr);
    cache.height = Math.round(h * this.dpr);
    const dctx = cache.getContext('2d');
    if (!dctx) return null;

    dctx.save();
    dctx.scale(this.dpr, this.dpr);
    this._drawStaticDiorama(dctx, w, h, bx, by, bw, bh, cs, themeKey, theme);
    dctx.restore();
    this._dioramaCacheKey = key;
    return cache;
  }

  _drawStaticDiorama(ctx, w, h, bx, by, bw, bh, cs, themeKey, theme) {
    const exitY = by + PARKING_EXIT_ROW * cs;
    const curbPad = Math.max(10, cs * 0.19);

    // 1. Static themed backdrop gradient & ground textures
    const lawnGrad = ctx.createLinearGradient(0, 0, w, h);
    lawnGrad.addColorStop(0, theme.lawnA || '#4ade80');
    lawnGrad.addColorStop(1, theme.lawnB || '#16a34a');
    ctx.fillStyle = lawnGrad;
    roundRect(ctx, 0, 0, w, h, 24);
    ctx.fill();

    if (themeKey === 'sunny') {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (let sx = -h; sx < w + h; sx += 56) {
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + 26, 0);
        ctx.lineTo(sx + 26 - h * 0.45, h);
        ctx.lineTo(sx - h * 0.45, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      for (const [fx, fy, fc] of [
        [bx * 0.35, by + bh * 0.35, '#fef08a'],
        [bx * 0.55, by + bh * 0.65, '#fbcfe8'],
        [bx + bw * 0.3, by * 0.38, '#ffffff'],
        [bx + bw * 0.7, h - by * 0.38, '#fde047']
      ]) {
        ctx.fillStyle = fc;
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (themeKey === 'firestation') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      for (let yy = 0; yy < h; yy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }
      for (let xx = 0; xx < w; xx += 44) {
        ctx.beginPath();
        ctx.moveTo(xx, 0);
        ctx.lineTo(xx, h);
        ctx.stroke();
      }
      this._drawFireHydrant(ctx, bx * 0.42, by * 0.52, cs * 0.2);
      this._drawFireHydrant(ctx, bx * 0.42, h - by * 0.52, cs * 0.2);
    } else if (themeKey === 'carnival') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      for (let yy = 16; yy < h; yy += 44) {
        for (let xx = 16; xx < w; xx += 44) {
          ctx.beginPath();
          ctx.arc(xx, yy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.fillStyle = 'rgba(120, 53, 15, 0.12)';
      for (let i = 0; i < 18; i++) {
        const rx = cellNoise(i, 1, 3) * w;
        const ry = cellNoise(i, 2, 9) * h;
        ctx.beginPath();
        ctx.arc(rx, ry, 5 + cellNoise(i, 3, 5) * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      this._drawTrafficCone(ctx, bx * 0.44, by * 0.55, cs * 0.17);
      this._drawTrafficCone(ctx, bx * 0.44, h - by * 0.55, cs * 0.17);
    }

    // 2. 3D beveled stone sidewalk apron around parking lot
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    roundRect(ctx, bx - curbPad, by - curbPad + 6, bw + curbPad * 2, bh + curbPad * 2, 22);
    ctx.fill();

    ctx.fillStyle = theme.curbEdge || '#94a3b8';
    roundRect(ctx, bx - curbPad, by - curbPad + 3, bw + curbPad * 2, bh + curbPad * 2, 22);
    ctx.fill();

    ctx.fillStyle = theme.curbTop || '#f8fafc';
    roundRect(ctx, bx - curbPad, by - curbPad, bw + curbPad * 2, bh + curbPad * 2, 22);
    ctx.fill();

    if (themeKey === 'construction') {
      ctx.save();
      ctx.fillStyle = '#1e293b';
      for (let x = bx; x < bx + bw; x += 26) {
        ctx.fillRect(x, by - curbPad + 2, 12, curbPad - 4);
        ctx.fillRect(x + 12, by + bh + 2, 12, curbPad - 4);
      }
      ctx.restore();
    } else if (themeKey !== 'carnival') {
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
    }

    // 3. Asphalt surface + recessed curb shadow + right exit highway
    const roadPattern = this._getAsphaltPattern(ctx, theme.road || '#334155');
    ctx.fillStyle = roadPattern || theme.road || '#334155';
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();

    const exitRoadW = Math.max(cs * 1.85, w - (bx + bw) + 12);
    ctx.fillStyle = roadPattern || theme.road || '#334155';
    roundRect(ctx, bx + bw - 10, exitY + 2, exitRoadW, cs - 4, 10);
    ctx.fill();

    ctx.fillStyle = theme.curbTop || '#f1f5f9';
    roundRect(ctx, bx + bw - 2, exitY - 6, exitRoadW - 4, 8, 4);
    ctx.fill();
    roundRect(ctx, bx + bw - 2, exitY + cs - 2, exitRoadW - 4, 8, 4);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.lineWidth = 3;
    roundRect(ctx, bx + 1.5, by + 1.5, bw - 3, bh - 3, 13);
    ctx.stroke();

    // Subtle bay labels
    const prefix = BAY_PREFIX[themeKey] || 'P';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.font = `800 ${Math.max(9, Math.round(cs * 0.17))}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    for (let r = 0; r < PARKING_GRID_SIZE; r++) {
      if (r !== PARKING_EXIT_ROW) {
        ctx.fillText(`${prefix}${r + 1}`, bx + 6, by + r * cs + 5);
      }
    }

    // Dashed parking bay grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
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

    // Zebra crosswalk & yellow dashed exit highway centerline
    const crosswalkX = bx + bw + cs * 0.42;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let z = 0; z < 4; z++) {
      const zy = exitY + 7 + z * ((cs - 14) / 4);
      roundRect(ctx, crosswalkX, zy, cs * 0.4, Math.max(4, (cs - 26) / 5), 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
    for (let dx = crosswalkX + cs * 0.56; dx < w - 12; dx += cs * 0.34) {
      roundRect(ctx, dx, exitY + cs * 0.5 - 2, cs * 0.18, 4, 2);
      ctx.fill();
    }

    // Static exit props
    this._drawTrafficCone(ctx, bx + bw + cs * 0.14, exitY - cs * 0.18, cs * 0.14);
    this._drawTollBooth(ctx, bx + bw + cs * 0.18, exitY + cs + cs * 0.16, cs * 0.62, theme);
  }

  _drawAnimatedBackdropAccents(ctx, w, h, bx, by, bw, bh, cs, themeKey, time) {
    const curbPad = Math.max(10, cs * 0.19);
    if (themeKey === 'sunny') {
      const sway = Math.sin(time * 0.002) * 2;
      this._drawSceneryTree(ctx, bx * 0.44 + sway * 0.4, by * 0.55, cs * 0.27);
      this._drawSceneryTree(ctx, bx * 0.44 - sway * 0.3, h - by * 0.55, cs * 0.29);
      this._drawSceneryTree(ctx, bx + bw + cs * 1.1, by * 0.52, cs * 0.25);
      this._drawSceneryTree(ctx, bx + bw + cs * 1.2, h - by * 0.5, cs * 0.28);
    } else if (themeKey === 'firestation') {
      const beacon = (Math.sin(time * 0.008) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${0.25 + beacon * 0.45})`;
      ctx.beginPath();
      ctx.arc(bx + bw + cs * 0.9, by * 0.46, 8 + beacon * 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (themeKey === 'carnival') {
      const flagColors = ['#f43f5e', '#fbbf24', '#38bdf8', '#a855f7', '#34d399'];
      for (let i = 0; i < 12; i++) {
        const fx = 24 + (i * (w - 48)) / 11;
        const fy = 6 + Math.sin(time * 0.004 + i) * 2;
        ctx.fillStyle = flagColors[i % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(fx - 8, 2);
        ctx.lineTo(fx + 8, 2);
        ctx.lineTo(fx, fy + 14);
        ctx.closePath();
        ctx.fill();
      }
      for (const [blx, bly, bc] of [
        [bx * 0.42, by * 0.65, '#fb7185'],
        [bx * 0.44, h - by * 0.65, '#38bdf8'],
        [bx + bw + cs * 1.18, h - by * 0.55, '#fbbf24']
      ]) {
        const bob = Math.sin(time * 0.003 + blx) * 3;
        ctx.fillStyle = bc;
        ctx.beginPath();
        ctx.arc(blx, bly + bob, cs * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      const phase = Math.floor(time / 240) % 2;
      for (let i = 0; i <= 6; i++) {
        const lx = bx + (bw * i) / 6;
        const lit = (i + phase) % 2 === 0;
        ctx.fillStyle = lit ? '#fde047' : '#f472b6';
        ctx.beginPath();
        ctx.arc(lx, by - curbPad * 0.5, 3.2, 0, Math.PI * 2);
        ctx.arc(lx, by + bh + curbPad * 0.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (themeKey === 'construction') {
      const blink = Math.floor(time / 380) % 2 === 0;
      ctx.fillStyle = blink ? '#fef08a' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(bx + bw + cs * 1.15, h - by * 0.5, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  render(state, time = 0) {
    if (!state) return;
    const ctx = this.ctx;
    const cs = this.cellSize;
    const bx = this.boardLeft;
    const by = this.boardTop;
    const bw = PARKING_GRID_SIZE * cs;
    const bh = PARKING_GRID_SIZE * cs;
    const w = this.cssWidth || this.canvas.width / this.dpr;
    const h = this.cssHeight || this.canvas.height / this.dpr;
    const themeKey = state.theme || 'sunny';
    const theme = PARKING_THEMES[themeKey] || PARKING_THEMES.sunny;
    const levelKey = state.level?.id ?? state.level?.name ?? '';

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Pre-baked offscreen static diorama (backdrop, curbs, tarmac, grid, crosswalk, toll booth)
    const cachedDiorama = this._ensureDioramaCache(w, h, bx, by, bw, bh, cs, themeKey, theme, levelKey);
    if (cachedDiorama) {
      ctx.drawImage(cachedDiorama, 0, 0, w, h);
    } else {
      this._drawStaticDiorama(ctx, w, h, bx, by, bw, bh, cs, themeKey, theme);
    }

    // 2. Lightweight animated stage accents
    this._drawAnimatedBackdropAccents(ctx, w, h, bx, by, bw, bh, cs, themeKey, time);

    // 3. Escape corridor (row 2): glowing emerald when clear, warm amber when blocked
    const exitY = by + PARKING_EXIT_ROW * cs;
    const pulse = (Math.sin(time * 0.006) + 1) * 0.5;
    const isClear = !!state.exitClear || !!state.exiting;
    ctx.fillStyle = isClear
      ? `rgba(34, 197, 94, ${0.14 + pulse * 0.1})`
      : `rgba(251, 191, 36, ${0.06 + pulse * 0.04})`;
    ctx.fillRect(bx + 4, exitY + 3, bw - 8, cs - 6);

    // Crisp vector double chevrons along escape lane
    const flowShift = isClear ? ((time * 0.02) % 14) - 4 : pulse * 2;
    const chevW = cs * 0.095;
    const chevH = cs * 0.135;
    const chevGap = cs * 0.115;
    const chevY = exitY + cs * 0.5;
    ctx.save();
    ctx.strokeStyle = isClear ? 'rgba(74, 222, 128, 0.72)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = Math.max(2, cs * 0.052);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let col = 0; col < 6; col++) {
      const cx = bx + (col + 0.5) * cs + flowShift * 0.5;
      for (const off of [-chevGap * 0.5, chevGap * 0.5]) {
        const x0 = cx + off - chevW * 0.5;
        const x1 = cx + off + chevW * 0.5;
        ctx.moveTo(x0, chevY - chevH);
        ctx.lineTo(x1, chevY);
        ctx.lineTo(x0, chevY + chevH);
      }
    }
    ctx.stroke();
    ctx.restore();

    // Fading tyre skid marks
    for (const skid of state.skidMarks || []) {
      const alpha = Math.max(0, Math.min(1, skid.life / skid.maxLife)) * 0.32;
      ctx.save();
      ctx.strokeStyle = `rgba(15, 23, 42, ${alpha})`;
      ctx.lineWidth = Math.max(2.5, cs * 0.06);
      ctx.lineCap = 'round';
      const off = cs * 0.22;
      if (skid.dir === 'h') {
        for (const dy of [-off, off]) {
          ctx.beginPath();
          ctx.moveTo(bx + skid.x1 * cs, by + skid.y1 * cs + dy);
          ctx.lineTo(bx + skid.x2 * cs, by + skid.y2 * cs + dy);
          ctx.stroke();
        }
      } else {
        for (const dx of [-off, off]) {
          ctx.beginPath();
          ctx.moveTo(bx + skid.x1 * cs + dx, by + skid.y1 * cs);
          ctx.lineTo(bx + skid.x2 * cs + dx, by + skid.y2 * cs);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Active drag slide-track rail + per-cell ticks + ghost snap box
    if (this.dragCarId) {
      const dragCar = state.cars.find((c) => c.id === this.dragCarId);
      const dragIdx = state.cars.findIndex((c) => c.id === this.dragCarId);
      if (dragCar && dragIdx >= 0) {
        const b = getCarBounds(state.cars, dragIdx);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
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

        // Snap ghost preview
        if (this.dragSnapPos !== null) {
          const sx = bx + (dragCar.dir === 'h' ? this.dragSnapPos : dragCar.c) * cs + 5;
          const sy = by + (dragCar.dir === 'v' ? this.dragSnapPos : dragCar.r) * cs + 5;
          const sw = (dragCar.dir === 'h' ? dragCar.len : 1) * cs - 10;
          const sh = (dragCar.dir === 'v' ? dragCar.len : 1) * cs - 10;
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
          ctx.lineWidth = 2.2;
          roundRect(ctx, sx, sy, sw, sh, cs * 0.2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
    }

    // Non-overlapping exit props: Traffic signal + overhead EXIT sign ABOVE lane (cone & toll booth are cached)
    const sigX = bx + bw + cs * 0.22;
    this._drawTrafficSignal(ctx, sigX, exitY - cs * 0.72, cs * 0.44, isClear, time);
    this._drawExitBadge(ctx, bx + bw + cs * 0.78, exitY - cs * 0.56, cs, isClear, pulse);

    // Animated pivoting red-white exit gate barrier arm
    const gateLift = state.exiting ? (state.exitProgress || 0) : (isClear ? 0.36 : 0);
    const liftAngle = -gateLift * (Math.PI * 0.46);
    ctx.save();
    ctx.translate(bx + bw + 5, exitY + 5);
    ctx.rotate(liftAngle);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -4, 0, 8, cs - 10, 4);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    for (let k = 0; k < 3; k++) {
      ctx.fillRect(-4, 6 + k * ((cs - 16) / 3), 8, (cs - 20) / 6);
    }
    ctx.restore();
    // Gate hinge post
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(bx + bw + 5, exitY + 5, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // 4. Draw detailed 2.5D toy vehicles
    for (const car of state.cars) {
      this._drawCar(ctx, car, bx, by, cs, state, time);
    }

    // 5. Animated ghost landing outline + glowing hint arrow
    if (state.hint) {
      const hintCar = state.cars.find((c) => c.id === state.hint.id);
      if (hintCar) {
        this._drawHintOverlay(ctx, hintCar, state.hint, bx, by, cs, time);
      }
    }

    // 6. Helicopter Airlift animation
    if (state.airliftAnim) {
      this._drawAirliftHelicopter(ctx, state.airliftAnim, bx, by, cs, state, time);
    }

    // 7. Dust puffs & confetti particles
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

    // 8. Floating comic callout popups
    for (const pop of state.popups || []) {
      this._drawFloatingPopup(ctx, pop, bx, by, cs);
    }

    ctx.restore();
  }

  _drawFireHydrant(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.arc(x + 2, y + 3, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(x - r * 0.22, y - r * 0.22, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawTrafficSignal(ctx, x, y, s, isClear, time) {
    ctx.save();
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, x, y, s * 0.65, s * 1.15, 7);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const r = s * 0.19;
    const cx = x + s * 0.325;
    // Red lamp
    ctx.fillStyle = !isClear ? '#ef4444' : '#450a0a';
    ctx.beginPath();
    ctx.arc(cx, y + s * 0.34, r, 0, Math.PI * 2);
    ctx.fill();
    // Green lamp with glow when clear
    const gPulse = isClear ? 0.55 + Math.sin(time * 0.01) * 0.25 : 0;
    if (isClear) {
      ctx.fillStyle = `rgba(74, 222, 128, ${gPulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(cx, y + s * 0.8, r * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isClear ? '#22c55e' : '#052e16';
    ctx.beginPath();
    ctx.arc(cx, y + s * 0.8, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawExitBadge(ctx, x, y, cs, isClear, pulse) {
    const bw = Math.max(46, cs * 0.88);
    const bh = Math.max(24, cs * 0.44);
    ctx.save();
    ctx.fillStyle = isClear ? '#15803d' : '#1e293b';
    roundRect(ctx, x, y, bw, bh, 9);
    ctx.fill();
    ctx.strokeStyle = isClear ? '#86efac' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isClear ? '#bbf7d0' : '#e2e8f0';
    ctx.font = `900 ${Math.max(11, Math.round(cs * 0.21))}px "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shift = isClear ? pulse * 2.5 : 0;
    ctx.fillText('出口 ➔', x + bw * 0.5 + shift * 0.4, y + bh * 0.52);
    ctx.restore();
  }

  _drawSceneryTree(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.beginPath();
    ctx.arc(x + 3, y + 5, r, 0, Math.PI * 2);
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
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.arc(x + 1.5, y + 2, r, 0, Math.PI * 2);
    ctx.fill();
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

  _drawTollBooth(ctx, x, y, s, theme) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    roundRect(ctx, x + 2, y + 3, s, s * 0.68, 7);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    roundRect(ctx, x, y, s, s * 0.68, 7);
    ctx.fill();
    ctx.fillStyle = theme.accent || '#ef4444';
    roundRect(ctx, x + 2, y + 2, s - 4, s * 0.22, 4);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, x + s * 0.2, y + s * 0.3, s * 0.6, s * 0.28, 3);
    ctx.fill();
    ctx.restore();
  }

  _drawCar(ctx, car, bx, by, cs, state, time, overridePos = null) {
    const pad = cs * 0.085;
    let vx = overridePos ? overridePos.x : car.vx;
    let vy = overridePos ? overridePos.y : car.vy;
    if (car.bumpShift) {
      if (car.dir === 'h') vx += car.bumpShift;
      else vy += car.bumpShift;
    }

    let x = bx + vx * cs + pad;
    let y = by + vy * cs + pad;
    const worldW = (car.dir === 'h' ? car.len : 1) * cs - pad * 2;
    const worldH = (car.dir === 'v' ? car.len : 1) * cs - pad * 2;

    if (state.honkCarId === car.id && state.honkTimer > 0) {
      const shake = Math.sin(time * 0.08) * 3.8;
      if (car.dir === 'h') x += shake;
      else y += shake;
    }

    const isSelected = this.dragCarId === car.id;
    const isHinted = state.hint && state.hint.id === car.id;
    const isAirliftTarget = !!state.airliftMode && car.id !== 'hero';
    const cx = x + worldW * 0.5;
    const cy = y + worldH * 0.5;
    const scale = isSelected ? 1.04 : 1;

    // World-space drop shadow (keeps lighting direction consistent)
    ctx.save();
    ctx.fillStyle = isSelected ? 'rgba(15, 23, 42, 0.42)' : 'rgba(15, 23, 42, 0.34)';
    const shadowOff = isSelected ? 8 : 5;
    roundRect(ctx, x + 2, y + shadowOff, worldW, worldH, cs * 0.22);
    ctx.fill();
    ctx.restore();

    // Canonical horizontal space (length = L, height = H, front facing +x)
    const L = car.len * cs - pad * 2;
    const H = cs - pad * 2;

    ctx.save();
    ctx.translate(cx, cy - (isSelected ? 2 : 0));
    if (car.dir === 'v') ctx.rotate(Math.PI / 2);
    ctx.scale(scale, scale);

    this._drawCanonicalVehicle(ctx, car, L, H, cs, state, time);

    // Selection / Hint / Airlift target outline
    if (isSelected || isHinted || isAirliftTarget) {
      const pulse = (Math.sin(time * 0.01) + 1) * 0.5;
      ctx.strokeStyle = isAirliftTarget
        ? `rgba(56, 189, 248, ${0.65 + pulse * 0.35})`
        : isSelected
          ? '#ffffff'
          : '#fde047';
      ctx.lineWidth = isAirliftTarget ? 3.5 : 3.2;
      roundRect(ctx, -L * 0.5 - 3, -H * 0.5 - 3, L + 6, H + 6, cs * 0.24);
      ctx.stroke();
    }

    // Bump flash overlay
    if (car.flashTimer > 0) {
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.65, car.flashTimer * 1.4)})`;
      roundRect(ctx, -L * 0.5, -H * 0.5, L, H, cs * 0.21);
      ctx.fill();
    }

    ctx.restore();

    // Comic honk bubble in world space above vehicle
    if (state.honkCarId === car.id && state.honkTimer > 0) {
      ctx.save();
      ctx.fillStyle = '#fef08a';
      roundRect(ctx, cx - 25, y - 24, 50, 19, 9.5);
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.font = '900 11px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('嘀嘀!', cx, y - 14.5);
      ctx.restore();
    }
  }

  _drawCanonicalVehicle(ctx, car, L, H, cs, state, time) {
    const x = -L * 0.5;
    const y = -H * 0.5;
    const isHero = car.id === 'hero';
    const heroSkin = isHero ? getHeroSkin(state?.heroSkin) : null;
    const pal = heroSkin || CAR_PALETTES[car.type] || CAR_PALETTES.mint;

    // 1. Wheels / treads
    if (car.type === 'excavator') {
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, x + L * 0.08, y - 2.5, L * 0.66, 6, 3);
      ctx.fill();
      roundRect(ctx, x + L * 0.08, y + H - 3.5, L * 0.66, 6, 3);
      ctx.fill();
    } else {
      ctx.fillStyle = '#0f172a';
      const wr = Math.max(3.5, cs * 0.09);
      const wheelXs = car.len === 3 ? [x + L * 0.16, x + L * 0.5, x + L * 0.82] : [x + L * 0.22, x + L * 0.78];
      for (const rx of wheelXs) {
        roundRect(ctx, rx - wr, y - 2.8, wr * 2, 5.5, 2.2);
        ctx.fill();
        roundRect(ctx, rx - wr, y + H - 2.8, wr * 2, 5.5, 2.2);
        ctx.fill();
      }
      // Side mirrors
      ctx.fillStyle = pal.dark;
      roundRect(ctx, x + L * 0.62, y - 3.5, 5, 5, 2);
      ctx.fill();
      roundRect(ctx, x + L * 0.62, y + H - 1.5, 5, 5, 2);
      ctx.fill();
    }

    // 2. Chassis + sculpted body
    ctx.fillStyle = pal.dark;
    roundRect(ctx, x, y + 2, L, H, cs * 0.21);
    ctx.fill();

    const bodyGrad = ctx.createLinearGradient(x, y, x, y + H);
    bodyGrad.addColorStop(0, pal.top);
    bodyGrad.addColorStop(0.55, pal.body);
    bodyGrad.addColorStop(1, pal.dark);
    ctx.fillStyle = bodyGrad;
    roundRect(ctx, x, y - 1, L, H - 2, cs * 0.21);
    ctx.fill();

    // 3. Vehicle-specific artwork
    if (car.type === 'truck') {
      // Ribbed cargo box + separate cab
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, x + 3, y + 3, L * 0.62, H - 8, cs * 0.11);
      ctx.fill();
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = 1.6;
      for (let gx = 0.12; gx <= 0.56; gx += 0.11) {
        ctx.beginPath();
        ctx.moveTo(x + L * gx, y + 5);
        ctx.lineTo(x + L * gx, y + H - 7);
        ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, x + L * 0.72, y + cs * 0.11, L * 0.18, H - cs * 0.24, cs * 0.06);
      ctx.fill();
    } else if (car.type === 'excavator') {
      // Turret + hydraulic boom + bucket facing front
      ctx.fillStyle = '#ea580c';
      roundRect(ctx, x + L * 0.08, y + cs * 0.08, L * 0.48, H - cs * 0.18, cs * 0.14);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, x + L * 0.22, y + cs * 0.16, L * 0.24, H - cs * 0.34, cs * 0.06);
      ctx.fill();
      // Boom arm + steel bucket
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, x + L * 0.52, y + H * 0.36, L * 0.3, H * 0.26, 4);
      ctx.fill();
      ctx.fillStyle = '#475569';
      roundRect(ctx, x + L * 0.8, y + H * 0.22, L * 0.16, H * 0.54, 4);
      ctx.fill();
    } else {
      // Standard & specialty vehicles: stripes, windows, roof
      if (isHero) {
        this._drawHeroSkinArt(ctx, heroSkin, x, y, L, H, cs, state, time);
      } else if (car.type === 'police') {
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, x + L * 0.26, y + 2, L * 0.44, H - 6, cs * 0.12);
        ctx.fill();
      } else if (car.type === 'taxi') {
        ctx.fillStyle = '#1e293b';
        for (let k = 0; k < 4; k++) {
          ctx.fillRect(x + L * (0.28 + k * 0.07), y + 2, L * 0.035, 3);
          ctx.fillRect(x + L * (0.28 + k * 0.07), y + H - 7, L * 0.035, 3);
        }
      } else if (car.type === 'schoolbus') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 4, y + 3, L - 10, 2.5);
        ctx.fillRect(x + 4, y + H - 7.5, L - 10, 2.5);
      } else if (car.type === 'rainbowbus') {
        const rb = ['#f43f5e', '#fbbf24', '#34d399', '#38bdf8'];
        rb.forEach((col, i) => {
          ctx.fillStyle = col;
          ctx.fillRect(x + L * 0.15, y + H * (0.22 + i * 0.14), L * 0.45, H * 0.11);
        });
      }

      // Glossy front windshield + sky gleam
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, x + L * 0.56, y + cs * 0.12, L * 0.22, H - cs * 0.26, cs * 0.08);
      ctx.fill();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
      roundRect(ctx, x + L * 0.58, y + cs * 0.15, L * 0.08, H - cs * 0.34, cs * 0.04);
      ctx.fill();

      // Rear glass
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, x + L * 0.13, y + cs * 0.16, L * 0.1, H - cs * 0.34, cs * 0.05);
      ctx.fill();

      // Sculpted roof panel (skip for convertible berry hero)
      if (!(isHero && heroSkin?.id === 'berry')) {
        ctx.fillStyle = pal.top;
        roundRect(ctx, x + L * 0.25, y + cs * 0.13, L * 0.29, H - cs * 0.28, cs * 0.1);
        ctx.fill();
      }
    }

    // 4. Headlights & taillights
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x + L - 4.5, y + H * 0.24, cs * 0.055, 0, Math.PI * 2);
    ctx.arc(x + L - 4.5, y + H * 0.72, cs * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(x + 2, y + H * 0.2, 3, H * 0.18);
    ctx.fillRect(x + 2, y + H * 0.62, 3, H * 0.18);

    // 5. Roof toppers (police lights, ambulance cross, fire ladder, icecream cone, taxi sign, hero crest)
    if (isHero) {
      this._drawHeroTopper(ctx, heroSkin, x, y, L, H, cs, state, time);
    } else if (car.type === 'police') {
      const flash = Math.floor(time / 180) % 2 === 0;
      const sx = x + L * 0.45;
      const sy = y + H * 0.48;
      ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.34)' : 'rgba(56, 189, 248, 0.34)';
      ctx.beginPath();
      ctx.arc(sx, sy, cs * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(sx, sy - 4, cs * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#38bdf8' : '#ef4444';
      ctx.beginPath();
      ctx.arc(sx, sy + 4, cs * 0.075, 0, Math.PI * 2);
      ctx.fill();
    } else if (car.type === 'ambulance') {
      ctx.fillStyle = '#ef4444';
      const cx = x + L * 0.4;
      const cy = y + H * 0.48;
      ctx.fillRect(cx - cs * 0.11, cy - cs * 0.035, cs * 0.22, cs * 0.07);
      ctx.fillRect(cx - cs * 0.035, cy - cs * 0.11, cs * 0.07, cs * 0.22);
    } else if (car.type === 'firetruck') {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x + L * 0.14, y + H * 0.3, L * 0.46, H * 0.36);
      for (let r = 0.21; r <= 0.55; r += 0.085) {
        ctx.beginPath();
        ctx.moveTo(x + L * r, y + H * 0.3);
        ctx.lineTo(x + L * r, y + H * 0.66);
        ctx.stroke();
      }
    } else if (car.type === 'icecream') {
      // Cute swirl cone on roof
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(x + L * 0.3, y + H * 0.48);
      ctx.lineTo(x + L * 0.44, y + H * 0.34);
      ctx.lineTo(x + L * 0.44, y + H * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + L * 0.47, y + H * 0.48, cs * 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (car.type === 'taxi') {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x + L * 0.36, y + H * 0.34, L * 0.13, H * 0.28, 3);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + L * 0.39, y + H * 0.4, L * 0.07, H * 0.16);
    }
  }

  _drawHeroSkinArt(ctx, skin, x, y, L, H, cs) {
    if (skin.id === 'berry') {
      // Open convertible cockpit with cute Youyou & Baba heads!
      ctx.fillStyle = '#78350f';
      roundRect(ctx, x + L * 0.22, y + cs * 0.12, L * 0.36, H - cs * 0.26, cs * 0.09);
      ctx.fill();
      // Baba & Youyou smiling heads
      for (const [hx, hy, hr, hair] of [
        [x + L * 0.36, y + H * 0.34, cs * 0.1, '#1e293b'],
        [x + L * 0.36, y + H * 0.64, cs * 0.085, '#334155']
      ]) {
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.arc(hx, hy, hr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.arc(hx - hr * 0.25, hy, hr * 0.72, Math.PI * 0.5, Math.PI * 1.5);
        ctx.fill();
      }
      return;
    }

    // Racing stripes / flames
    ctx.fillStyle = skin.id === 'dragon' ? '#fde047' : 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(x + 4, y + H * 0.37, L - 10, 3);
    ctx.fillRect(x + 4, y + H * 0.57, L - 10, 3);

    // Rear spoiler for lightning, rocket, dragon
    if (skin.id === 'lightning' || skin.id === 'rocket' || skin.id === 'dragon') {
      ctx.fillStyle = skin.accent || '#fbbf24';
      roundRect(ctx, x + 2, y + 3, 5, H - 8, 2.5);
      ctx.fill();
    }
  }

  _drawHeroTopper(ctx, skin, x, y, L, H, cs, state, time) {
    if (skin.id === 'sheriff') {
      const flash = Math.floor(time / 160) % 2 === 0;
      ctx.fillStyle = flash ? '#ef4444' : '#38bdf8';
      roundRect(ctx, x + L * 0.38, y + H * 0.3, 5, H * 0.18, 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#38bdf8' : '#ef4444';
      roundRect(ctx, x + L * 0.38, y + H * 0.5, 5, H * 0.18, 2);
      ctx.fill();
    } else if (skin.id === 'rocket') {
      const flame = 0.75 + Math.sin(time * 0.03) * 0.25;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(x + 1, y + H * 0.28);
      ctx.lineTo(x - cs * 0.26 * flame, y + H * 0.35);
      ctx.lineTo(x + 1, y + H * 0.42);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 1, y + H * 0.54);
      ctx.lineTo(x - cs * 0.26 * flame, y + H * 0.61);
      ctx.lineTo(x + 1, y + H * 0.68);
      ctx.fill();
      ctx.fillStyle = '#67e8f9';
      drawStarShape(ctx, x + L * 0.39, y + H * 0.48, cs * 0.15, cs * 0.07);
      ctx.fill();
    } else if (skin.id === 'berry') {
      ctx.fillStyle = '#fde047';
      drawStarShape(ctx, x + L * 0.84, y + H * 0.48, cs * 0.1, cs * 0.05);
      ctx.fill();
    } else {
      ctx.fillStyle = skin.accent || '#fbbf24';
      drawStarShape(ctx, x + L * 0.4, y + H * 0.48, cs * 0.16, cs * 0.075);
      ctx.fill();
    }

    // Headlight beams when driving out
    if (state?.exiting) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.48)';
      ctx.beginPath();
      ctx.moveTo(x + L - 2, y + H * 0.24);
      ctx.lineTo(x + L + cs * 0.8, y - 3);
      ctx.lineTo(x + L + cs * 0.8, y + H + 3);
      ctx.lineTo(x + L - 2, y + H * 0.76);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawHintOverlay(ctx, car, hint, bx, by, cs, time) {
    const pad = cs * 0.085;
    const pulse = (Math.sin(time * 0.009) + 1) * 0.5;
    const txCell = car.dir === 'h' ? hint.target : car.c;
    const tyCell = car.dir === 'v' ? hint.target : car.r;
    const gx = bx + txCell * cs + pad;
    const gy = by + tyCell * cs + pad;
    const gw = (car.dir === 'h' ? car.len : 1) * cs - pad * 2;
    const gh = (car.dir === 'v' ? car.len : 1) * cs - pad * 2;

    // 1. Ghost landing car outline at hint.target
    ctx.save();
    ctx.fillStyle = `rgba(253, 224, 71, ${0.14 + pulse * 0.14})`;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 4]);
    roundRect(ctx, gx, gy, gw, gh, cs * 0.2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Animated directional arrow from current center to target center
    const cx = bx + (car.vx + (car.dir === 'h' ? car.len * 0.5 : 0.5)) * cs;
    const cy = by + (car.vy + (car.dir === 'v' ? car.len * 0.5 : 0.5)) * cs;
    const tx = bx + (txCell + (car.dir === 'h' ? car.len * 0.5 : 0.5)) * cs;
    const ty = by + (tyCell + (car.dir === 'v' ? car.len * 0.5 : 0.5)) * cs;

    ctx.strokeStyle = '#fde047';
    ctx.fillStyle = '#fde047';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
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

    // 3. Gliding hand pointer along the path
    const glide = (time * 0.0014) % 1;
    const hx = cx + (tx - cx) * glide;
    const hy = cy + (ty - cy) * glide;
    ctx.font = `${Math.max(16, Math.round(cs * 0.34))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('👆', hx, hy + 10);
    ctx.restore();
  }

  _drawAirliftHelicopter(ctx, anim, bx, by, cs, state, time) {
    const snap = anim.carSnapshot;
    const targetX = snap.c + (snap.dir === 'h' ? snap.len * 0.5 : 0.5);
    const targetY = snap.r + (snap.dir === 'v' ? snap.len * 0.5 : 0.5);
    const p = anim.progress;

    let heliY;
    if (p < 0.42) {
      const t = p / 0.42;
      heliY = -1.6 + (targetY - 0.5 + 1.6) * (1 - Math.pow(1 - t, 3));
    } else {
      const t = (p - 0.42) / 0.58;
      heliY = targetY - 0.5 - Math.pow(t, 2) * 3.8;
      // Draw dangling lifted car!
      const liftOffset = heliY - (targetY - 0.5);
      this._drawCar(ctx, snap, bx, by, cs, state, time, { x: snap.c, y: snap.r + liftOffset });
    }

    const hx = bx + targetX * cs;
    const hy = by + heliY * cs;

    ctx.save();
    // Ground rotor shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(bx + targetX * cs, by + targetY * cs, cs * 0.42, cs * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rescue cable hook
    if (p > 0.25 && p < 0.9) {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(hx, hy + cs * 0.14);
      ctx.lineTo(hx, hy + cs * 0.45);
      ctx.stroke();
    }

    // Helicopter fuselage
    ctx.fillStyle = '#0284c7';
    roundRect(ctx, hx - cs * 0.22, hy - cs * 0.34, cs * 0.44, cs * 0.54, cs * 0.18);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    roundRect(ctx, hx - cs * 0.14, hy - cs * 0.28, cs * 0.28, cs * 0.2, cs * 0.08);
    ctx.fill();
    // Tail boom
    ctx.fillStyle = '#facc15';
    roundRect(ctx, hx - cs * 0.05, hy + cs * 0.16, cs * 0.1, cs * 0.34, 4);
    ctx.fill();

    // Spinning rotor blades
    const rot = time * 0.032;
    ctx.save();
    ctx.translate(hx, hy - cs * 0.08);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-cs * 0.65, 0);
    ctx.lineTo(cs * 0.65, 0);
    ctx.moveTo(0, -cs * 0.65);
    ctx.lineTo(0, cs * 0.65);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, cs * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  _drawFloatingPopup(ctx, pop, bx, by, cs) {
    const t = Math.max(0, Math.min(1, pop.life / pop.maxLife));
    const px = bx + pop.x * cs;
    const py = by + pop.y * cs;
    ctx.save();
    ctx.globalAlpha = t > 0.25 ? 1 : t * 4;
    ctx.font = '900 13px "PingFang SC", sans-serif';
    const textW = Math.max(54, ctx.measureText(pop.text).width + 20);
    ctx.fillStyle = pop.bg || '#fef08a';
    roundRect(ctx, px - textW * 0.5, py - 13, textW, 24, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = pop.color || '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pop.text, px, py - 1);
    ctx.restore();
  }
}

export function renderHeroSkinPreview(canvas, skinId = 'classic', time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  const rect = canvas.getBoundingClientRect?.();
  const w = rect && rect.width > 20 ? Math.round(rect.width) : Number(canvas.dataset?.logicalWidth) || 240;
  const h = Math.round(w * (128 / 240));
  if (canvas.dataset) {
    canvas.dataset.logicalWidth = String(w);
  }

  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const skin = getHeroSkin(skinId);

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  // Sunny turntable backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#e0f2fe');
  bg.addColorStop(1, '#dcfce7');
  ctx.fillStyle = bg;
  roundRect(ctx, 0, 0, w, h, 20);
  ctx.fill();

  // Asphalt mini track
  ctx.fillStyle = '#334155';
  roundRect(ctx, 12, h * 0.28, w - 24, h * 0.44, 14);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(22, h * 0.5);
  ctx.lineTo(w - 22, h * 0.5);
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated bobbing Hero car
  const bobX = Math.sin(time * 0.003) * 4;
  const cs = Math.min(48, Math.round(h * 0.36));
  const L = cs * 2.05;
  const H = cs * 0.88;
  const cx = w * 0.5 + bobX;
  const cy = h * 0.5;

  // Shadow
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  roundRect(ctx, cx - L * 0.5 + 2, cy - H * 0.5 + 6, L, H, cs * 0.21);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  const dummyRenderer = ParkingRenderer.prototype;
  const fakeCar = { id: 'hero', type: 'hero', dir: 'h', len: 2 };
  const fakeState = { heroSkin: skin.id, exiting: false };
  // Temporarily draw using canonical helper
  dummyRenderer._drawCanonicalVehicle.call(
    {
      _drawHeroSkinArt: dummyRenderer._drawHeroSkinArt,
      _drawHeroTopper: dummyRenderer._drawHeroTopper
    },
    ctx,
    fakeCar,
    L,
    H,
    cs,
    fakeState,
    time
  );
  ctx.restore();
  ctx.restore();
}
