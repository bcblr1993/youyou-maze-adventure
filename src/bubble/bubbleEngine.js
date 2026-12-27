import {
  BUBBLE_R,
  BUBBLE_D,
  HEX_ROW_H,
  GRID_COLS,
  GRID_ROWS_MAX,
  GRID_LEFT,
  GRID_TOP,
  GRID_RIGHT,
  DANGER_Y,
  SHOOTER_X,
  SHOOTER_Y,
  BUBBLE_COLORS
} from './bubbleConfig.js';

const COLOR_KEYS = Object.keys(BUBBLE_COLORS);
const SHOT_SPEED = 980;
const MIN_AIM_ANGLE = -Math.PI + 0.16;
const MAX_AIM_ANGLE = -0.16;

export function hexToXY(row, col) {
  const indent = row % 2 === 1 ? BUBBLE_R : 0;
  return {
    x: GRID_LEFT + indent + col * BUBBLE_D + BUBBLE_R,
    y: GRID_TOP + row * HEX_ROW_H + BUBBLE_R
  };
}

export function hexNeighbors(row, col) {
  const even = row % 2 === 0;
  const deltas = even
    ? [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]]
    : [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]];
  const out = [];
  for (const [dr, dc] of deltas) {
    const nr = row + dr;
    const nc = col + dc;
    const maxCols = nr % 2 === 1 ? GRID_COLS - 1 : GRID_COLS;
    if (nr >= 0 && nr < GRID_ROWS_MAX + 1 && nc >= 0 && nc < maxCols) {
      out.push([nr, nc]);
    }
  }
  return out;
}

const keyOf = (r, c) => `${r},${c}`;

export class BubbleEngine {
  constructor(onEvent = null) {
    this.onEvent = onEvent;
    this.state = null;
  }

  _emit(type, payload = null) {
    this.onEvent?.(type, payload);
  }

  loadLevel(level) {
    const grid = new Map();
    for (const c of level.cells || []) {
      grid.set(keyOf(c.row, c.col), {
        row: c.row,
        col: c.col,
        kind: c.kind, // normal | rainbow | bomb | stone
        color: c.color,
        ice: !!c.ice
      });
    }

    this.state = {
      level,
      grid,
      phase: 'playing', // playing | won | lost
      elapsed: 0,
      score: 0,
      combo: 0,
      shotsLeft: level.shots,
      shotsUsed: 0,
      aimAngle: -Math.PI / 2,
      aiming: false,
      current: null,
      next: null,
      specialQueue: [...(level.specials || [])],
      projectile: null,
      falling: [],
      particles: [],
      floatingTexts: [],
      hintActive: false,
      hintAngle: -Math.PI / 2
    };

    this.state.current = this._pickNextBubble();
    this.state.next = this._pickNextBubble();
    this._computeHintAngle();
  }

  _getPresentColors() {
    const colors = new Set();
    for (const cell of this.state.grid.values()) {
      if (cell.kind === 'normal' && cell.color) colors.add(cell.color);
    }
    return colors.size > 0 ? [...colors] : [COLOR_KEYS[0]];
  }

  _pickNextBubble() {
    const s = this.state;
    // Periodically inject authored special bubbles early so kids enjoy them
    if (s.specialQueue.length > 0 && (s.shotsUsed === 1 || s.shotsUsed === 4 || s.shotsUsed === 7)) {
      const sp = s.specialQueue.shift();
      return { kind: sp, color: null };
    }
    const colors = this._getPresentColors();
    const color = colors[Math.floor(Math.random() * colors.length)];
    return { kind: 'normal', color };
  }

  _drawNextAfterShot() {
    const s = this.state;
    s.current = s.next;
    // Ensure current normal bubble matches an existing color if possible
    const present = this._getPresentColors();
    if (s.current?.kind === 'normal' && !present.includes(s.current.color)) {
      s.current.color = present[Math.floor(Math.random() * present.length)];
    }
    // Feed queued specials when ~1/3 through or early
    if (s.specialQueue.length > 0 && s.shotsUsed >= 2 && s.shotsUsed % 3 === 0) {
      s.next = { kind: s.specialQueue.shift(), color: null };
    } else {
      s.next = {
        kind: 'normal',
        color: present[Math.floor(Math.random() * present.length)]
      };
    }
    this._computeHintAngle();
  }

  toggleHint() {
    if (!this.state) return;
    this.state.hintActive = !this.state.hintActive;
    if (this.state.hintActive) this._computeHintAngle();
  }

  _computeHintAngle() {
    const s = this.state;
    if (!s) return;
    const cur = s.current;
    let target = null;
    let bestScore = -1;
    // Prefer lowest exposed matching bubble (or rainbow/bomb targets)
    for (const cell of s.grid.values()) {
      if (cell.kind === 'stone') continue;
      const matches = cur?.kind === 'rainbow' || cur?.kind === 'bomb'
        || cell.kind === 'rainbow' || cell.kind === 'bomb'
        || cell.color === cur?.color;
      if (!matches) continue;
      const pos = hexToXY(cell.row, cell.col);
      // Prefer lower rows closer to bottom (easier direct shot)
      const score = pos.y + (cell.kind === 'bomb' ? 120 : 0) + (cell.kind === 'rainbow' ? 80 : 0);
      if (score > bestScore) {
        bestScore = score;
        target = pos;
      }
    }
    if (target) {
      const ang = Math.atan2(target.y - SHOOTER_Y, target.x - SHOOTER_X);
      s.hintAngle = Math.max(MIN_AIM_ANGLE, Math.min(MAX_AIM_ANGLE, ang));
    } else {
      s.hintAngle = -Math.PI / 2;
    }
  }

  setAimPoint(x, y) {
    const s = this.state;
    if (!s || s.phase !== 'playing') return;
    const dy = y - SHOOTER_Y;
    const dx = x - SHOOTER_X;
    if (dy > -24) return;
    const ang = Math.atan2(dy, dx);
    s.aimAngle = Math.max(MIN_AIM_ANGLE, Math.min(MAX_AIM_ANGLE, ang));
  }

  swapBubbles() {
    const s = this.state;
    if (!s || s.phase !== 'playing' || s.projectile) return false;
    const tmp = s.current;
    s.current = s.next;
    s.next = tmp;
    this._computeHintAngle();
    this._emit('swap');
    return true;
  }

  shoot() {
    const s = this.state;
    if (!s || s.phase !== 'playing' || s.projectile || s.shotsLeft <= 0 || !s.current) return false;
    const ang = s.aimAngle;
    s.projectile = {
      x: SHOOTER_X,
      y: SHOOTER_Y,
      vx: Math.cos(ang) * SHOT_SPEED,
      vy: Math.sin(ang) * SHOT_SPEED,
      kind: s.current.kind,
      color: s.current.color,
      bounced: false
    };
    s.shotsLeft -= 1;
    s.shotsUsed += 1;
    s.hintActive = false;
    this._emit('shoot');
    return true;
  }

  computeAimPath(maxBounces = 2) {
    const s = this.state;
    if (!s) return [];
    const ang = s.aimAngle;
    let x = SHOOTER_X;
    let y = SHOOTER_Y;
    let dx = Math.cos(ang);
    let dy = Math.sin(ang);
    const pts = [{ x, y }];
    const stepLen = 8;
    const leftBound = GRID_LEFT + BUBBLE_R;
    const rightBound = GRID_RIGHT - BUBBLE_R;
    let bounces = 0;

    for (let i = 0; i < 180; i += 1) {
      x += dx * stepLen;
      y += dy * stepLen;

      if (x <= leftBound) {
        x = leftBound;
        dx = Math.abs(dx);
        bounces += 1;
        pts.push({ x, y });
        if (bounces > maxBounces) break;
      } else if (x >= rightBound) {
        x = rightBound;
        dx = -Math.abs(dx);
        bounces += 1;
        pts.push({ x, y });
        if (bounces > maxBounces) break;
      }

      if (y <= GRID_TOP + BUBBLE_R) {
        y = GRID_TOP + BUBBLE_R;
        pts.push({ x, y });
        break;
      }

      let hit = false;
      for (const cell of s.grid.values()) {
        const pos = hexToXY(cell.row, cell.col);
        if (Math.hypot(x - pos.x, y - pos.y) <= BUBBLE_D - 4) {
          hit = true;
          break;
        }
      }
      if (hit) {
        pts.push({ x, y });
        break;
      }
      if (i % 2 === 0) pts.push({ x, y });
    }
    return pts;
  }

  _spawnParticles(x, y, color, count = 8, speed = 130) {
    const s = this.state;
    if (!s) return;
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.7);
      s.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 4 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  _floatText(x, y, text, color = '#f59e0b') {
    this.state?.floatingTexts.push({ x, y, text, color, life: 0.9 });
  }

  step(dt) {
    const s = this.state;
    if (!s) return;
    const clamped = Math.min(0.05, Math.max(0, dt));
    s.elapsed += clamped;

    // Update particles & falling avalanche bubbles
    for (const p of s.particles) {
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vy += 320 * clamped;
      p.life -= clamped;
    }
    s.particles = s.particles.filter((p) => p.life > 0);
    for (const f of s.floatingTexts) {
      f.y -= 44 * clamped;
      f.life -= clamped;
    }
    s.floatingTexts = s.floatingTexts.filter((f) => f.life > 0);
    for (const fb of s.falling) {
      fb.x += fb.vx * clamped;
      fb.y += fb.vy * clamped;
      fb.vy += 760 * clamped;
      fb.life -= clamped;
    }
    s.falling = s.falling.filter((fb) => fb.life > 0 && fb.y < 1040);

    if (s.phase !== 'playing' || !s.projectile) return;

    // Sub-step projectile to prevent tunneling
    const sub = 4;
    const subDt = clamped / sub;
    const leftBound = GRID_LEFT + BUBBLE_R;
    const rightBound = GRID_RIGHT - BUBBLE_R;

    for (let i = 0; i < sub; i += 1) {
      const p = s.projectile;
      if (!p) break;
      p.x += p.vx * subDt;
      p.y += p.vy * subDt;

      if (p.x <= leftBound) {
        p.x = leftBound;
        p.vx = Math.abs(p.vx);
        p.bounced = true;
        this._emit('bounce');
      } else if (p.x >= rightBound) {
        p.x = rightBound;
        p.vx = -Math.abs(p.vx);
        p.bounced = true;
        this._emit('bounce');
      }

      if (p.y <= GRID_TOP + BUBBLE_R) {
        p.y = GRID_TOP + BUBBLE_R;
        this._snapProjectile(p);
        return;
      }

      for (const cell of s.grid.values()) {
        const pos = hexToXY(cell.row, cell.col);
        if (Math.hypot(p.x - pos.x, p.y - pos.y) <= BUBBLE_D - 5) {
          this._snapProjectile(p);
          return;
        }
      }
    }
  }

  _findNearestEmptySlot(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (let r = 0; r < GRID_ROWS_MAX + 1; r += 1) {
      const maxCols = r % 2 === 1 ? GRID_COLS - 1 : GRID_COLS;
      for (let c = 0; c < maxCols; c += 1) {
        if (this.state.grid.has(keyOf(r, c))) continue;
        const pos = hexToXY(r, c);
        const d = Math.hypot(x - pos.x, y - pos.y);
        if (d < bestDist) {
          bestDist = d;
          best = { row: r, col: c };
        }
      }
    }
    return best;
  }

  _snapProjectile(p) {
    const s = this.state;
    const slot = this._findNearestEmptySlot(p.x, p.y);
    s.projectile = null;
    if (!slot) {
      this._finish(false);
      return;
    }

    const placed = {
      row: slot.row,
      col: slot.col,
      kind: p.kind,
      color: p.color,
      ice: false
    };
    const pKey = keyOf(slot.row, slot.col);
    s.grid.set(pKey, placed);
    const pos = hexToXY(slot.row, slot.col);

    let cleared = 0;
    if (placed.kind === 'bomb') {
      cleared = this._explodeBomb(slot.row, slot.col);
    } else if (placed.kind === 'rainbow') {
      cleared = this._resolveRainbow(slot.row, slot.col);
    } else {
      cleared = this._resolveMatch(slot.row, slot.col);
      // Also trigger any adjacent bomb if touched by same shot
      for (const [nr, nc] of hexNeighbors(slot.row, slot.col)) {
        const nb = s.grid.get(keyOf(nr, nc));
        if (nb?.kind === 'bomb') {
          cleared += this._explodeBomb(nr, nc);
        }
      }
    }

    if (cleared > 0) {
      s.combo += 1;
      const dropped = this._dropFloating();
      const gain = cleared * 100 + dropped * 160 + (s.combo > 1 ? s.combo * 80 : 0);
      s.score += gain;
      this._floatText(pos.x, pos.y - 16, `+${gain}${s.combo > 1 ? ` · ${s.combo}连消!` : ''}`, s.combo > 1 ? '#f97316' : '#facc15');
    } else {
      s.combo = 0;
      this._emit('stick');
    }

    // Win check: zero non-stone bubbles left
    const remaining = [...s.grid.values()].filter((c) => c.kind !== 'stone').length;
    if (remaining === 0) {
      // Bonus for leftover shots!
      s.score += s.shotsLeft * 150;
      this._dropAllStones();
      this._finish(true);
      return;
    }

    // Loss check: any bubble crosses danger line OR out of shots
    const crossedDanger = [...s.grid.values()].some((c) => hexToXY(c.row, c.col).y + BUBBLE_R >= DANGER_Y);
    if (crossedDanger || s.shotsLeft <= 0) {
      this._finish(false);
      return;
    }

    this._drawNextAfterShot();
  }

  _explodeBomb(row, col) {
    const s = this.state;
    const center = hexToXY(row, col);
    const toRemove = [];
    for (const [k, cell] of s.grid.entries()) {
      const p = hexToXY(cell.row, cell.col);
      if (Math.hypot(p.x - center.x, p.y - center.y) <= BUBBLE_D * 1.95) {
        toRemove.push({ k, cell, p });
      }
    }
    for (const item of toRemove) {
      s.grid.delete(item.k);
      const colHex = item.cell.color ? BUBBLE_COLORS[item.cell.color]?.fill : '#f97316';
      this._spawnParticles(item.p.x, item.p.y, colHex || '#f97316', 6, 160);
    }
    this._emit('bomb');
    return toRemove.length;
  }

  _resolveRainbow(row, col) {
    const s = this.state;
    const visited = new Set([keyOf(row, col)]);
    const colorsToClear = new Set();
    for (const [nr, nc] of hexNeighbors(row, col)) {
      const nb = s.grid.get(keyOf(nr, nc));
      if (nb?.kind === 'normal' && nb.color) colorsToClear.add(nb.color);
      if (nb?.kind === 'bomb') this._explodeBomb(nr, nc);
    }
    if (colorsToClear.size === 0) {
      s.grid.delete(keyOf(row, col));
      return 1;
    }

    const toClear = [keyOf(row, col)];
    const toCrack = [];
    for (const color of colorsToClear) {
      const q = [];
      for (const [nr, nc] of hexNeighbors(row, col)) {
        const nb = s.grid.get(keyOf(nr, nc));
        if (nb && nb.kind === 'normal' && nb.color === color && !visited.has(keyOf(nr, nc))) {
          visited.add(keyOf(nr, nc));
          q.push(nb);
        }
      }
      while (q.length > 0) {
        const cur = q.shift();
        if (cur.ice) {
          toCrack.push(cur);
          continue;
        }
        toClear.push(keyOf(cur.row, cur.col));
        for (const [ar, ac] of hexNeighbors(cur.row, cur.col)) {
          const nk = keyOf(ar, ac);
          if (visited.has(nk)) continue;
          const nb = s.grid.get(nk);
          if (nb && (nb.color === color || nb.kind === 'rainbow')) {
            visited.add(nk);
            q.push(nb);
          }
        }
      }
    }

    for (const cell of toCrack) {
      cell.ice = false;
      const p = hexToXY(cell.row, cell.col);
      this._spawnParticles(p.x, p.y, '#bae6fd', 7, 110);
      this._emit('iceCrack');
    }
    for (const k of toClear) {
      const cell = s.grid.get(k);
      if (!cell) continue;
      const p = hexToXY(cell.row, cell.col);
      s.grid.delete(k);
      const colHex = cell.color ? BUBBLE_COLORS[cell.color]?.fill : '#a855f7';
      this._spawnParticles(p.x, p.y, colHex || '#a855f7', 8, 140);
    }
    this._emit('pop', toClear.length);
    return toClear.length;
  }

  _resolveMatch(startRow, startCol) {
    const s = this.state;
    const origin = s.grid.get(keyOf(startRow, startCol));
    if (!origin || origin.kind !== 'normal' || !origin.color) return 0;
    const targetColor = origin.color;

    const visited = new Set([keyOf(startRow, startCol)]);
    const queue = [origin];
    const cluster = [];
    const iceNeighbors = [];

    while (queue.length > 0) {
      const cur = queue.shift();
      cluster.push(cur);
      for (const [nr, nc] of hexNeighbors(cur.row, cur.col)) {
        const nk = keyOf(nr, nc);
        if (visited.has(nk)) continue;
        const nb = s.grid.get(nk);
        if (!nb) continue;
        if (nb.kind === 'rainbow' || (nb.kind === 'normal' && nb.color === targetColor)) {
          visited.add(nk);
          if (nb.ice) {
            iceNeighbors.push(nb);
          } else {
            queue.push(nb);
          }
        }
      }
    }

    if (cluster.length >= 3) {
      for (const cell of cluster) {
        const k = keyOf(cell.row, cell.col);
        const p = hexToXY(cell.row, cell.col);
        s.grid.delete(k);
        const colHex = cell.color ? BUBBLE_COLORS[cell.color]?.fill : '#a855f7';
        this._spawnParticles(p.x, p.y, colHex || '#a855f7', 8, 140);
      }
      // Crack ice on adjacent matching bubbles too
      for (const cell of iceNeighbors) {
        cell.ice = false;
        const p = hexToXY(cell.row, cell.col);
        this._spawnParticles(p.x, p.y, '#bae6fd', 8, 120);
        this._emit('iceCrack');
      }
      // Also crack adjacent non-matching ice shells slightly for joyful feedback
      for (const cell of cluster) {
        for (const [nr, nc] of hexNeighbors(cell.row, cell.col)) {
          const nb = s.grid.get(keyOf(nr, nc));
          if (nb?.ice) {
            nb.ice = false;
            const p = hexToXY(nb.row, nb.col);
            this._spawnParticles(p.x, p.y, '#bae6fd', 6, 100);
          }
        }
      }
      this._emit('pop', cluster.length);
      return cluster.length;
    }
    return 0;
  }

  _dropFloating() {
    const s = this.state;
    const connected = new Set();
    const queue = [];
    for (const cell of s.grid.values()) {
      if (cell.row === 0) {
        const k = keyOf(cell.row, cell.col);
        connected.add(k);
        queue.push(cell);
      }
    }
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const [nr, nc] of hexNeighbors(cur.row, cur.col)) {
        const nk = keyOf(nr, nc);
        if (connected.has(nk)) continue;
        const nb = s.grid.get(nk);
        if (nb) {
          connected.add(nk);
          queue.push(nb);
        }
      }
    }

    let dropped = 0;
    for (const [k, cell] of [...s.grid.entries()]) {
      if (!connected.has(k)) {
        const pos = hexToXY(cell.row, cell.col);
        s.grid.delete(k);
        s.falling.push({
          x: pos.x,
          y: pos.y,
          vx: (Math.random() - 0.5) * 160,
          vy: -120 - Math.random() * 80,
          kind: cell.kind,
          color: cell.color,
          ice: cell.ice,
          life: 1.5
        });
        dropped += 1;
      }
    }
    if (dropped > 0) this._emit('drop', dropped);
    return dropped;
  }

  _dropAllStones() {
    const s = this.state;
    for (const [k, cell] of [...s.grid.entries()]) {
      const pos = hexToXY(cell.row, cell.col);
      s.grid.delete(k);
      s.falling.push({
        x: pos.x,
        y: pos.y,
        vx: (Math.random() - 0.5) * 180,
        vy: -160,
        kind: cell.kind,
        color: cell.color,
        ice: false,
        life: 1.4
      });
    }
  }

  _finish(won) {
    const s = this.state;
    s.phase = won ? 'won' : 'lost';
    if (won) {
      const ratio = s.shotsLeft / Math.max(1, s.level.shots);
      const stars = ratio >= 0.35 ? 3 : ratio >= 0.14 ? 2 : 1;
      this._emit('victory', { stars, score: s.score, shotsLeft: s.shotsLeft });
    } else {
      this._emit('fail');
    }
  }
}
