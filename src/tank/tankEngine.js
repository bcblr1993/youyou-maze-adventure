import {
  TANK_GRID_SIZE,
  TANK_SUB_GRID_SIZE,
  TANK_DIRS,
  ENEMY_SPECS,
  POWERUP_META
} from './tankConstants.js';

// 经典 FC《坦克大战》紧贴老鹰基地的 1 半格厚围墙（26×26 子格坐标系）
const BASE_SUB_RING = [
  [23, 11],
  [23, 12],
  [23, 13],
  [23, 14],
  [24, 11],
  [24, 14],
  [25, 11],
  [25, 14]
];

const EAGLE_SUB_CELLS = [
  [24, 12],
  [24, 13],
  [25, 12],
  [25, 13]
];

const ENEMY_SPAWNS = [
  { x: 0, y: 0 },
  { x: 6, y: 0 },
  { x: 12, y: 0 }
];
const TANK_HALF = 0.42;

export class TankEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
  }

  emit(type, payload = {}) {
    this.onEvent(type, payload);
  }

  _buildSubGrid(coarseRows) {
    const sub = Array.from({ length: TANK_SUB_GRID_SIZE }, () =>
      Array(TANK_SUB_GRID_SIZE).fill('.')
    );
    for (let r = 0; r < TANK_GRID_SIZE; r++) {
      const row = coarseRows[r] || '.............';
      for (let c = 0; c < TANK_GRID_SIZE; c++) {
        const ch = row[c] || '.';
        sub[r * 2][c * 2] = ch;
        sub[r * 2][c * 2 + 1] = ch;
        sub[r * 2 + 1][c * 2] = ch;
        sub[r * 2 + 1][c * 2 + 1] = ch;
      }
    }
    // 先清理基地周围区域，再铺设老鹰与 1 半格经典砖墙圈
    for (let r = 23; r <= 25; r++) {
      for (let c = 11; c <= 14; c++) {
        sub[r][c] = '.';
      }
    }
    for (const [er, ec] of EAGLE_SUB_CELLS) {
      sub[er][ec] = 'E';
    }
    for (const [br, bc] of BASE_SUB_RING) {
      sub[br][bc] = 'B';
    }
    return sub;
  }

  _syncCoarseGrid() {
    const s = this.state;
    if (!s || !s.subGrid) return;
    for (let r = 0; r < TANK_GRID_SIZE; r++) {
      for (let c = 0; c < TANK_GRID_SIZE; c++) {
        const cells = [
          s.subGrid[r * 2][c * 2],
          s.subGrid[r * 2][c * 2 + 1],
          s.subGrid[r * 2 + 1][c * 2],
          s.subGrid[r * 2 + 1][c * 2 + 1]
        ];
        if (cells.includes('E')) s.grid[r][c] = 'E';
        else {
          const solid = cells.find((v) => v !== '.');
          s.grid[r][c] = solid || '.';
        }
      }
    }
  }

  loadStage(stageDef, { mode = '1p' } = {}) {
    const grid = stageDef.grid.map((row) => row.split(''));
    const subGrid = this._buildSubGrid(stageDef.grid);

    const makePlayer = (id, x, y, active) => ({
      id,
      x,
      y,
      spawnX: x,
      spawnY: y,
      dir: 'up',
      lives: active ? 5 : 0,
      level: 1,
      hasBoat: false,
      shieldTimer: active ? 3.0 : 0,
      fireCd: 0,
      iceSlideTimer: 0,
      respawnTimer: 0,
      alive: active,
      kills: 0,
      score: 0,
      animDist: 0
    });

    this.state = {
      stage: stageDef,
      mode,
      size: TANK_GRID_SIZE,
      subSize: TANK_SUB_GRID_SIZE,
      grid,
      subGrid,
      base: { r: 12, c: 6, alive: true },
      youyou: makePlayer('youyou', 4, 12, true),
      baba: makePlayer('baba', 8, 12, mode === '2p'),
      inputs: {
        youyou: { dir: null, fire: false },
        baba: { dir: null, fire: false }
      },
      enemies: [],
      pendingSpawns: [],
      enemyQueue: [...(stageDef.waves || [])],
      totalEnemies: (stageDef.waves || []).length,
      spawnTimer: 0.15,
      spawnCursor: 0,
      spawnedCount: 0,
      nextId: 1,
      bullets: [],
      powerups: [],
      explosions: [],
      scorePopups: [],
      particles: [],
      floatingAlerts: [],
      freezeTimer: 0,
      shovelTimer: 0,
      introTimer: 0.95,
      terrainVersion: 1,
      muzzleFlashes: [],
      shockwaves: [],
      shake: { amp: 0, time: 0 },
      won: false,
      lost: false
    };

    this._syncCoarseGrid();
    this.emit('hud');
    return this.state;
  }

  setPlayerInput(playerId, dir, fire = false) {
    const s = this.state;
    if (!s || !s.inputs[playerId]) return;
    s.inputs[playerId].dir = dir || null;
    if (fire) s.inputs[playerId].fire = true;
  }

  serializeState() {
    const s = this.state;
    if (!s) return null;
    return {
      stage: s.stage,
      mode: s.mode,
      size: s.size,
      subSize: s.subSize,
      grid: s.grid.map((r) => r.join('')),
      subGrid: s.subGrid.map((r) => r.join('')),
      base: { ...s.base },
      youyou: { ...s.youyou },
      baba: { ...s.baba },
      enemies: s.enemies.map((e) => ({ ...e })),
      pendingSpawns: s.pendingSpawns.map((p) => ({ ...p })),
      enemyQueueLen: s.enemyQueue.length,
      totalEnemies: s.totalEnemies,
      bullets: s.bullets.map((b) => ({ ...b })),
      powerups: s.powerups.map((p) => ({ ...p })),
      explosions: s.explosions.map((ex) => ({ ...ex })),
      scorePopups: s.scorePopups.map((sp) => ({ ...sp })),
      floatingAlerts: s.floatingAlerts.map((a) => ({ ...a })),
      terrainVersion: s.terrainVersion || 1,
      freezeTimer: s.freezeTimer,
      shovelTimer: s.shovelTimer,
      introTimer: s.introTimer,
      won: s.won,
      lost: s.lost
    };
  }

  applySnapshot(snap) {
    if (!snap) return null;
    const prev = this.state;
    const grid = (snap.grid || []).map((r) => r.split(''));
    const subGrid = snap.subGrid
      ? snap.subGrid.map((r) => r.split(''))
      : this._buildSubGrid(snap.grid || []);
    const sameSubGrid =
      !!prev?.subGrid &&
      !!snap.subGrid &&
      prev.subGrid.length === snap.subGrid.length &&
      prev.subGrid.every((row, idx) => row.join('') === snap.subGrid[idx]);
    const terrainVersion = sameSubGrid
      ? prev.terrainVersion || 1
      : (prev?.terrainVersion || 0) + 1;

    this.state = {
      stage: snap.stage,
      mode: snap.mode,
      size: snap.size || TANK_GRID_SIZE,
      subSize: snap.subSize || TANK_SUB_GRID_SIZE,
      grid,
      subGrid,
      base: { ...snap.base },
      youyou: { ...snap.youyou },
      baba: { ...snap.baba },
      inputs: prev?.inputs || {
        youyou: { dir: null, fire: false },
        baba: { dir: null, fire: false }
      },
      enemies: (snap.enemies || []).map((e) => ({ ...e })),
      pendingSpawns: (snap.pendingSpawns || []).map((p) => ({ ...p })),
      enemyQueue: Array(snap.enemyQueueLen || 0).fill('basic'),
      totalEnemies: snap.totalEnemies,
      spawnTimer: 0,
      spawnCursor: 0,
      spawnedCount: 0,
      nextId: prev?.nextId || 1,
      bullets: (snap.bullets || []).map((b) => ({ ...b })),
      powerups: (snap.powerups || []).map((p) => ({ ...p })),
      explosions: (snap.explosions || []).map((ex) => ({ ...ex })),
      scorePopups: (snap.scorePopups || []).map((sp) => ({ ...sp })),
      particles: prev ? prev.particles : [],
      muzzleFlashes: prev ? prev.muzzleFlashes || [] : [],
      shockwaves: prev ? prev.shockwaves || [] : [],
      shake: prev ? prev.shake || { amp: 0, time: 0 } : { amp: 0, time: 0 },
      floatingAlerts: snap.floatingAlerts || [],
      terrainVersion,
      freezeTimer: snap.freezeTimer || 0,
      shovelTimer: snap.shovelTimer || 0,
      introTimer: snap.introTimer || 0,
      won: snap.won,
      lost: snap.lost
    };
    this.emit('hud');
    return this.state;
  }

  addShake(amp) {
    const s = this.state;
    if (!s || !s.shake) return;
    s.shake.amp = Math.min(0.28, Math.max(s.shake.amp, amp));
  }

  spawnMuzzleFlash(x, y, dx, dy, isPlayer = true, level = 1) {
    const s = this.state;
    if (!s || !s.muzzleFlashes) return;
    const maxLife = 0.085;
    s.muzzleFlashes.push({
      x,
      y,
      dx,
      dy,
      color: isPlayer && level >= 4 ? '#FFF8B8' : isPlayer ? '#FFD84B' : '#FCA5A5',
      size: isPlayer && level >= 3 ? 0.42 : 0.32,
      life: maxLife,
      maxLife
    });
    if (s.muzzleFlashes.length > 16) s.muzzleFlashes.shift();
  }

  spawnShockwave(x, y, maxRadius = 1.4, maxLife = 0.32, color = '#FFD84B') {
    const s = this.state;
    if (!s || !s.shockwaves) return;
    s.shockwaves.push({
      x,
      y,
      radius: 0.14,
      maxRadius,
      life: maxLife,
      maxLife,
      color
    });
    if (s.shockwaves.length > 16) s.shockwaves.shift();
  }

  spawnSparkBurst(x, y, count = 6, color = '#FFD84B', speed = 4.2) {
    const s = this.state;
    if (!s || !s.particles) return;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.55 + Math.random() * 0.65);
      const maxLife = 0.16 + Math.random() * 0.14;
      s.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 0.08 + Math.random() * 0.05,
        color,
        life: maxLife,
        maxLife
      });
    }
    while (s.particles.length > 96) s.particles.shift();
  }

  spawnExplosion(x, y, size = 'small') {
    const s = this.state;
    if (!s) return;
    const maxLife = size === 'big' ? 0.36 : 0.2;
    s.explosions.push({ x, y, size, life: maxLife, maxLife });
    if (s.explosions.length > 24) s.explosions.shift();
    if (size === 'big') {
      this.spawnShockwave(x, y, 1.5, 0.34, '#FFD84B');
      this.spawnSparkBurst(x, y, 10, '#FFD84B', 4.6);
      this.addShake(0.16);
    } else {
      this.spawnShockwave(x, y, 0.62, 0.18, '#FDBA74');
      this.spawnSparkBurst(x, y, 5, '#FDBA74', 3.2);
      this.addShake(0.04);
    }
  }

  addScorePopup(x, y, text) {
    const s = this.state;
    if (!s) return;
    s.scorePopups.push({ x, y, text: String(text), life: 0.9, maxLife: 0.9 });
    if (s.scorePopups.length > 10) s.scorePopups.shift();
  }

  addFloatingAlert(x, y, text, bgColor = '#E79C21') {
    const s = this.state;
    if (!s || !text) return;
    s.floatingAlerts.push({
      id: `${Date.now()}-${Math.random()}`,
      x,
      y,
      text,
      bgColor,
      life: 1.35,
      maxLife: 1.35
    });
    if (s.floatingAlerts.length > 6) s.floatingAlerts.shift();
  }

  updateVisualsOnly(dt) {
    const s = this.state;
    if (!s) return;
    if (s.introTimer > 0) s.introTimer = Math.max(0, s.introTimer - dt);
    for (let i = s.explosions.length - 1; i >= 0; i--) {
      s.explosions[i].life -= dt;
      if (s.explosions[i].life <= 0) s.explosions.splice(i, 1);
    }
    if (s.muzzleFlashes) {
      for (let i = s.muzzleFlashes.length - 1; i >= 0; i--) {
        s.muzzleFlashes[i].life -= dt;
        if (s.muzzleFlashes[i].life <= 0) s.muzzleFlashes.splice(i, 1);
      }
    }
    if (s.shockwaves) {
      for (let i = s.shockwaves.length - 1; i >= 0; i--) {
        s.shockwaves[i].life -= dt;
        if (s.shockwaves[i].life <= 0) s.shockwaves.splice(i, 1);
      }
    }
    if (s.particles) {
      const drag = Math.exp(-6.5 * dt);
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.vx *= drag;
        pt.vy *= drag;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }
    }
    if (s.shake && s.shake.amp > 0) {
      s.shake.time += dt;
      s.shake.amp *= Math.exp(-14 * dt);
      if (s.shake.amp < 0.002) s.shake.amp = 0;
    }
    for (let i = s.scorePopups.length - 1; i >= 0; i--) {
      s.scorePopups[i].life -= dt;
      if (s.scorePopups[i].life <= 0) s.scorePopups.splice(i, 1);
    }
    for (let i = s.floatingAlerts.length - 1; i >= 0; i--) {
      s.floatingAlerts[i].life -= dt;
      if (s.floatingAlerts[i].life <= 0) s.floatingAlerts.splice(i, 1);
    }
  }

  _subTileAt(sr, sc) {
    const s = this.state;
    if (sr < 0 || sr >= s.subSize || sc < 0 || sc >= s.subSize) return '#';
    return s.subGrid[sr][sc];
  }

  _isSolidForTank(ch, tank = null) {
    if (ch === 'W') return !tank?.hasBoat;
    return ch === '#' || ch === 'B' || ch === 'S' || ch === 'E';
  }

  _canOccupy(nx, ny, selfTank = null) {
    const s = this.state;
    if (nx < 0 || ny < 0 || nx > s.size - 1 || ny > s.size - 1) return false;
    const minSC = Math.floor((nx + 0.5 - TANK_HALF) * 2);
    const maxSC = Math.floor((nx + 0.5 + TANK_HALF) * 2);
    const minSR = Math.floor((ny + 0.5 - TANK_HALF) * 2);
    const maxSR = Math.floor((ny + 0.5 + TANK_HALF) * 2);
    for (let sr = minSR; sr <= maxSR; sr++) {
      for (let sc = minSC; sc <= maxSC; sc++) {
        if (this._isSolidForTank(this._subTileAt(sr, sc), selfTank)) return false;
      }
    }
    const others = [s.youyou, s.baba, ...s.enemies].filter(
      (t) => t && t !== selfTank && t.alive
    );
    for (const o of others) {
      if (Math.abs(o.x - nx) < 0.82 && Math.abs(o.y - ny) < 0.82) return false;
    }
    return true;
  }

  _advanceTankMotion(tank, dist) {
    const s = this.state;
    tank.animDist = (tank.animDist || 0) + dist;
    const sr = Math.min(25, Math.max(0, Math.round(tank.y * 2)));
    const sc = Math.min(25, Math.max(0, Math.round(tank.x * 2)));
    const underTile = this._subTileAt(sr, sc);
    if (underTile === 'I') tank.iceSlideTimer = 0.22;

    if (!s || !s.particles) return;
    tank._dustAccum = (tank._dustAccum || 0) + dist;
    const d = TANK_DIRS[tank.dir] || TANK_DIRS.up;
    while (tank._dustAccum >= 0.34) {
      tank._dustAccum -= 0.34;
      tank._dustSide = -(tank._dustSide || 1);
      const perpX = -d.dy * tank._dustSide * 0.28;
      const perpY = d.dx * tank._dustSide * 0.28;
      const isWake = underTile === 'W';
      const maxLife = isWake ? 0.34 : 0.28;
      s.particles.push({
        kind: isWake ? 'wake' : 'dust',
        x: tank.x + 0.5 - d.dx * 0.42 + perpX,
        y: tank.y + 0.5 - d.dy * 0.42 + perpY,
        vx: -d.dx * 0.35 + (Math.random() - 0.5) * 0.22,
        vy: -d.dy * 0.35 + (Math.random() - 0.5) * 0.22,
        size: isWake ? 0.14 : 0.12,
        color: isWake ? '#7dd3fc' : '#a8a29e',
        life: maxLife,
        maxLife
      });
      if (s.particles.length > 96) s.particles.shift();
    }
  }

  moveTank(tank, dirName, dt) {
    if (!tank || !tank.alive || !TANK_DIRS[dirName]) return false;
    const d = TANK_DIRS[dirName];
    const prevDir = tank.dir;
    tank.dir = dirName;

    const baseSpd = tank.speed || (tank.id === 'youyou' || tank.id === 'baba' ? 4.25 : 2.5);
    const step = baseSpd * dt;
    if (step <= 0) return false;

    // 经典 FC《90坦克大战》半格走廊过弯平滑滑动对齐（消除瞬间瞬移感，单帧限速避免二次叠加）
    const prevAxisX = prevDir === 'left' || prevDir === 'right';
    const nextAxisX = dirName === 'left' || dirName === 'right';
    let glideBudget = Math.max(0.02, step * 1.75);
    if (prevAxisX !== nextAxisX) {
      if (nextAxisX) {
        const snapY = Math.round(tank.y * 2) / 2;
        const diffY = snapY - tank.y;
        if (Math.abs(diffY) > 1e-6 && Math.abs(diffY) <= 0.32) {
          const delta = Math.abs(diffY) <= glideBudget ? diffY : Math.sign(diffY) * glideBudget;
          const nextY = tank.y + delta;
          if (this._canOccupy(tank.x, nextY, tank)) {
            tank.y = nextY;
            glideBudget = Math.max(0, glideBudget - Math.abs(delta));
          }
        }
      } else {
        const snapX = Math.round(tank.x * 2) / 2;
        const diffX = snapX - tank.x;
        if (Math.abs(diffX) > 1e-6 && Math.abs(diffX) <= 0.32) {
          const delta = Math.abs(diffX) <= glideBudget ? diffX : Math.sign(diffX) * glideBudget;
          const nextX = tank.x + delta;
          if (this._canOccupy(nextX, tank.y, tank)) {
            tank.x = nextX;
            glideBudget = Math.max(0, glideBudget - Math.abs(delta));
          }
        }
      }
    }

    const nx = tank.x + d.dx * step;
    const ny = tank.y + d.dy * step;

    if (this._canOccupy(nx, ny, tank)) {
      tank.x = nx;
      tank.y = ny;
      if (glideBudget > 0) {
        if (d.dx !== 0) {
          const snapY = Math.round(tank.y * 2) / 2;
          const diffY = snapY - tank.y;
          if (Math.abs(diffY) > 1e-6 && Math.abs(diffY) <= 0.26) {
            const delta = Math.abs(diffY) <= glideBudget ? diffY : Math.sign(diffY) * glideBudget;
            if (this._canOccupy(tank.x, tank.y + delta, tank)) tank.y += delta;
          }
        } else if (d.dy !== 0) {
          const snapX = Math.round(tank.x * 2) / 2;
          const diffX = snapX - tank.x;
          if (Math.abs(diffX) > 1e-6 && Math.abs(diffX) <= 0.26) {
            const delta = Math.abs(diffX) <= glideBudget ? diffX : Math.sign(diffX) * glideBudget;
            if (this._canOccupy(tank.x + delta, tank.y, tank)) tank.x += delta;
          }
        }
      }
      this._advanceTankMotion(tank, step);
      return true;
    }

    if (d.dx !== 0 && glideBudget > 0) {
      const snapY = Math.round(tank.y * 2) / 2;
      const diffY = snapY - tank.y;
      if (Math.abs(diffY) <= 0.32 && this._canOccupy(nx, snapY, tank)) {
        const delta = Math.abs(diffY) <= glideBudget ? diffY : Math.sign(diffY) * glideBudget;
        const glideY = tank.y + delta;
        if (this._canOccupy(nx, glideY, tank)) {
          tank.x = nx;
          tank.y = glideY;
          this._advanceTankMotion(tank, step);
          return true;
        }
        if (Math.abs(delta) > 1e-6 && this._canOccupy(tank.x, glideY, tank)) {
          tank.y = glideY;
          this._advanceTankMotion(tank, Math.abs(delta));
          return true;
        }
      }
    } else if (d.dy !== 0 && glideBudget > 0) {
      const snapX = Math.round(tank.x * 2) / 2;
      const diffX = snapX - tank.x;
      if (Math.abs(diffX) <= 0.32 && this._canOccupy(snapX, ny, tank)) {
        const delta = Math.abs(diffX) <= glideBudget ? diffX : Math.sign(diffX) * glideBudget;
        const glideX = tank.x + delta;
        if (this._canOccupy(glideX, ny, tank)) {
          tank.x = glideX;
          tank.y = ny;
          this._advanceTankMotion(tank, step);
          return true;
        }
        if (Math.abs(delta) > 1e-6 && this._canOccupy(glideX, tank.y, tank)) {
          tank.x = glideX;
          this._advanceTankMotion(tank, Math.abs(delta));
          return true;
        }
      }
    }

    return false;
  }

  firePlayer(playerId) {
    const s = this.state;
    if (!s || s.won || s.lost) return null;
    const p = s[playerId];
    if (!p || !p.alive || p.fireCd > 0) return null;

    // 4 阶武器体系：1级单发慢炮 / 2级单发快炮 / 3级双连发 / 4级双连发+破钢墙
    const maxActive = p.level >= 3 ? 2 : 1;
    const activeCount = s.bullets.filter((b) => b.owner === playerId).length;
    if (activeCount >= maxActive) return null;

    const d = TANK_DIRS[p.dir] || TANK_DIRS.up;
    const speed = p.level >= 4 ? 12.8 : p.level === 3 ? 12.4 : p.level === 2 ? 12.0 : 9.0;
    p.fireCd = p.level >= 3 ? 0.2 : p.level === 2 ? 0.28 : 0.34;
    const bullet = {
      id: s.nextId++,
      owner: playerId,
      isPlayer: true,
      level: p.level,
      x: p.x + 0.5 + d.dx * 0.45,
      y: p.y + 0.5 + d.dy * 0.45,
      vx: d.dx * speed,
      vy: d.dy * speed
    };
    s.bullets.push(bullet);
    this.spawnMuzzleFlash(p.x + 0.5 + d.dx * 0.52, p.y + 0.5 + d.dy * 0.52, d.dx, d.dy, true, p.level);
    this.emit('sfx', { name: 'tankShot', arg: p.level });
    return bullet;
  }

  _fireEnemy(mon) {
    const s = this.state;
    const d = TANK_DIRS[mon.dir] || TANK_DIRS.down;
    const spec = ENEMY_SPECS[mon.type] || ENEMY_SPECS.basic;
    s.bullets.push({
      id: s.nextId++,
      owner: `enemy-${mon.id}`,
      isPlayer: false,
      level: 1,
      x: mon.x + 0.5 + d.dx * 0.45,
      y: mon.y + 0.5 + d.dy * 0.45,
      vx: d.dx * spec.bulletSpd,
      vy: d.dy * spec.bulletSpd
    });
    this.spawnMuzzleFlash(mon.x + 0.5 + d.dx * 0.52, mon.y + 0.5 + d.dy * 0.52, d.dx, d.dy, false, 1);
  }

  spawnPowerup(type = null, x = null, y = null) {
    const s = this.state;
    if (!s) return null;
    const types = Object.keys(POWERUP_META);
    const chosenType = type || types[Math.floor(Math.random() * types.length)];
    let px = x;
    let py = y;
    if (px === null || py === null) {
      const open = [];
      for (let r = 1; r < s.size - 1; r++) {
        for (let c = 1; c < s.size - 1; c++) {
          const ch = s.grid[r][c];
          if (ch === '.' || ch === 'G' || ch === 'I') open.push({ x: c, y: r });
        }
      }
      const pick = open.length ? open[Math.floor(Math.random() * open.length)] : { x: 6, y: 6 };
      px = pick.x;
      py = pick.y;
    }
    const item = {
      id: s.nextId++,
      type: chosenType,
      x: px,
      y: py,
      life: 18
    };
    s.powerups.push(item);
    return item;
  }

  _applyPowerup(player, item) {
    const s = this.state;
    const meta = POWERUP_META[item.type] || POWERUP_META.star;
    const whoName = player.id === 'baba' ? '爸爸' : '佑佑';
    player.score = (player.score || 0) + 500;
    this.addScorePopup(item.x + 0.5, item.y + 0.3, '500');
    this.addFloatingAlert(item.x, item.y, `${meta.icon} ${meta.name}`, meta.color);

    if (item.type === 'star') {
      player.level = Math.min(4, player.level + 1);
      this.emit('sfx', { name: 'powerup' });
      const msg =
        player.level >= 4
          ? `${whoName}升到满级 4 阶战车，银色钢墙也能一炮击碎！`
          : `${whoName}吃到星星升级至 ${player.level} 阶坦克！`;
      this.emit('voice', { text: msg, opts: { priority: true } });
    } else if (item.type === 'pistol') {
      player.level = 4;
      this.emit('sfx', { name: 'powerup' });
      this.emit('voice', { text: `哇！${whoName}拿到超级手枪，直接满级 4 阶双连发打穿钢板！`, opts: { priority: true } });
    } else if (item.type === 'ship') {
      player.hasBoat = true;
      this.emit('sfx', { name: 'powerup' });
      this.emit('voice', { text: `${whoName}登上渡河轮船！可以直接开过蓝色水面，还能多挡一炮！`, opts: { priority: true } });
    } else if (item.type === 'helmet' || item.type === 'shield') {
      player.shieldTimer = 10.0;
      this.emit('sfx', { name: 'powerup' });
      this.emit('voice', { text: `${whoName}戴上无敌钢盔，10 秒内不怕炮弹！`, opts: { priority: true } });
    } else if (item.type === 'shovel') {
      this._setBaseFortress('S');
      s.shovelTimer = 15.0;
      this.emit('sfx', { name: 'shovelFortify' });
      this.emit('voice', { text: '基地铁锹生效！老鹰大本营 15 秒变成坚固钢板防线！', opts: { priority: true } });
    } else if (item.type === 'clock') {
      s.freezeTimer = 10.0;
      this.emit('sfx', { name: 'freezeClock' });
      this.emit('voice', { text: '嘀嗒！定身时钟冻结敌军 10 秒钟！', opts: { priority: true } });
    } else if (item.type === 'bomb' || item.type === 'grenade') {
      this.emit('sfx', { name: 'tankBoom' });
      for (const e of s.enemies) {
        if (!e.alive) continue;
        const spec = ENEMY_SPECS[e.type] || ENEMY_SPECS.basic;
        e.hp = 0;
        e.alive = false;
        player.kills += 1;
        player.score = (player.score || 0) + (spec.score || 100);
        this.spawnExplosion(e.x + 0.5, e.y + 0.5, 'big');
      }
      s.enemies = s.enemies.filter((e) => e.alive);
      this.emit('voice', { text: '轰隆隆！全清手雷把场上的敌军坦克全部炸飞啦！', opts: { priority: true } });
    } else if (item.type === 'tank' || item.type === 'life') {
      player.lives = Math.min(9, player.lives + 1);
      this.emit('sfx', { name: 'tank1Up' });
      this.emit('voice', { text: `${whoName}获得 1UP 奖命坦克，生命加一！`, opts: { priority: true } });
    }

    this.emit('hud');
    this._checkVictory();
  }

  _setBaseFortress(tileChar) {
    const s = this.state;
    if (!s || !s.subGrid) return;
    let changed = false;
    for (const [sr, sc] of BASE_SUB_RING) {
      if (s.subGrid[sr] && s.subGrid[sr][sc] !== 'E' && s.subGrid[sr][sc] !== tileChar) {
        s.subGrid[sr][sc] = tileChar;
        changed = true;
      }
    }
    if (changed) s.terrainVersion = (s.terrainVersion || 1) + 1;
    this._syncCoarseGrid();
  }

  _queueNextSpawn() {
    const s = this.state;
    const activeCount = s.enemies.length + s.pendingSpawns.length;
    if (!s.enemyQueue.length || activeCount >= 4) return;
    for (let attempt = 0; attempt < ENEMY_SPAWNS.length; attempt++) {
      const sp = ENEMY_SPAWNS[(s.spawnCursor + attempt) % ENEMY_SPAWNS.length];
      const occupiedPending = s.pendingSpawns.some(
        (ps) => Math.abs(ps.x - sp.x) < 0.9 && Math.abs(ps.y - sp.y) < 0.9
      );
      if (occupiedPending || !this._canOccupy(sp.x, sp.y)) continue;
      s.spawnCursor = (s.spawnCursor + attempt + 1) % ENEMY_SPAWNS.length;
      const type = s.enemyQueue.shift();
      s.spawnedCount += 1;
      const bonusDrop = type === 'armor' || s.spawnedCount % 4 === 0;
      s.pendingSpawns.push({
        id: s.nextId++,
        type,
        x: sp.x,
        y: sp.y,
        bonusDrop,
        timer: 0.55
      });
      this.emit('hud');
      return;
    }
  }

  _materializeSpawn(ps) {
    const s = this.state;
    const spec = ENEMY_SPECS[ps.type] || ENEMY_SPECS.basic;
    s.enemies.push({
      id: ps.id,
      type: ps.type,
      x: ps.x,
      y: ps.y,
      dir: 'down',
      hp: spec.hp,
      maxHp: spec.hp,
      speed: spec.speed,
      fireCd: 0.7 + Math.random() * 0.6,
      turnTimer: 0.8 + Math.random() * 1.4,
      bonusDrop: ps.bonusDrop,
      alive: true,
      animDist: 0
    });
  }

  _hitPlayer(p) {
    const s = this.state;
    if (!p || !p.alive || p.shieldTimer > 0) return;

    // 渡河轮船机制：被击中时先失去轮船保护并短暂无敌，保留生命与武器等级！
    if (p.hasBoat) {
      p.hasBoat = false;
      p.shieldTimer = 1.4;
      this.emit('sfx', { name: 'steelClang' });
      this.spawnExplosion(p.x + 0.5, p.y + 0.5, 'small');
      this.addFloatingAlert(p.x, p.y, '🚢 轮船挡下1炮!', '#38bdf8');
      this.emit('hud');
      return;
    }

    this.emit('sfx', { name: 'tankBoom' });
    this.spawnExplosion(p.x + 0.5, p.y + 0.5, 'big');
    p.lives -= 1;
    p.level = 1;
    p.alive = false;
    if (p.lives > 0) {
      p.respawnTimer = 1.1;
      this.addFloatingAlert(p.x, p.y, '💫 重整出击', '#E79C21');
    } else {
      this.addFloatingAlert(p.x, p.y, '💥 战车受损', '#ef4444');
    }
    this.emit('hud');

    const anyAliveOrRespawning = [s.youyou, s.baba].some((t) => t.lives > 0);
    if (!anyAliveOrRespawning) {
      this._triggerDefeat('坦克生命耗尽啦，再试一次守住老鹰基地！');
    }
  }

  _hitEnemy(mon, ownerId) {
    const s = this.state;
    if (mon.bonusDrop) {
      mon.bonusDrop = false;
      this.spawnPowerup();
      this.emit('sfx', { name: 'powerup' });
    }
    mon.hp -= 1;
    if (mon.hp > 0) {
      this.emit('sfx', { name: 'steelClang' });
      this.spawnExplosion(mon.x + 0.5, mon.y + 0.5, 'small');
      return;
    }
    mon.alive = false;
    const spec = ENEMY_SPECS[mon.type] || ENEMY_SPECS.basic;
    const pts = spec.score || 100;
    if (s[ownerId]) {
      s[ownerId].kills += 1;
      s[ownerId].score = (s[ownerId].score || 0) + pts;
    }
    this.emit('sfx', { name: 'tankBoom' });
    this.spawnExplosion(mon.x + 0.5, mon.y + 0.5, 'big');
    this.addScorePopup(mon.x + 0.5, mon.y + 0.35, String(pts));
    s.enemies = s.enemies.filter((e) => e.alive);
    this.emit('hud');
    this._checkVictory();
  }

  _triggerDefeat(reasonText) {
    const s = this.state;
    if (s.lost || s.won) return;
    s.lost = true;
    this.emit('sfx', { name: 'baseAlert' });
    this.emit('defeat', { reason: reasonText });
    this.emit('voice', { text: reasonText, opts: { priority: true } });
  }

  _checkVictory() {
    const s = this.state;
    if (!s || s.won || s.lost) return;
    if (s.enemyQueue.length === 0 && s.pendingSpawns.length === 0 && s.enemies.length === 0) {
      s.won = true;
      this.emit('sfx', { name: 'victory' });
      this.spawnExplosion(6.5, 6.5, 'big');
      this.emit('victory', {
        stage: s.stage,
        stars: this._computeStageStars(),
        score: (s.youyou.score || 0) + (s.baba.score || 0)
      });
      this.emit('voice', {
        text: '太棒啦！全部敌方坦克已被消灭，老鹰大本营安全过关！',
        opts: { priority: true, clipKey: 'victory' }
      });
    }
  }

  _computeStageStars() {
    const s = this.state;
    if (!s.base.alive) return 1;
    const lives = s.youyou.lives + (s.mode === '2p' ? s.baba.lives : 0);
    const min3 = s.mode === '2p' ? 8 : 4;
    const min2 = s.mode === '2p' ? 5 : 2;
    if (lives >= min3) return 3;
    if (lives >= min2) return 2;
    return 1;
  }

  _resolveBulletTerrain(b) {
    const s = this.state;
    const sr = Math.floor(b.y * 2);
    const sc = Math.floor(b.x * 2);
    const isHoriz = Math.abs(b.vx) > Math.abs(b.vy);

    const targets = isHoriz
      ? [
          [Math.max(0, Math.min(25, Math.floor(b.y * 2 - 0.45))), sc],
          [Math.max(0, Math.min(25, Math.floor(b.y * 2 + 0.45))), sc]
        ]
      : [
          [sr, Math.max(0, Math.min(25, Math.floor(b.x * 2 - 0.45)))],
          [sr, Math.max(0, Math.min(25, Math.floor(b.x * 2 + 0.45)))]
        ];

    let hitAny = false;
    let brokeBrick = false;
    let hitSteel = false;
    let brokeSteel = false;
    let hitEagle = false;

    for (const [tr, tc] of targets) {
      const ch = this._subTileAt(tr, tc);
      if (ch === 'E') {
        hitEagle = true;
        hitAny = true;
      } else if (ch === 'B') {
        s.subGrid[tr][tc] = '.';
        brokeBrick = true;
        hitAny = true;
      } else if (ch === 'S') {
        hitAny = true;
        if (b.isPlayer && b.level >= 4) {
          s.subGrid[tr][tc] = '.';
          brokeSteel = true;
        } else {
          hitSteel = true;
        }
      }
    }

    if (!hitAny) return false;

    if (hitEagle) {
      s.base.alive = false;
      s.terrainVersion = (s.terrainVersion || 1) + 1;
      b.dead = true;
      this.spawnExplosion(6.5, 12.5, 'big');
      this.addShake(0.26);
      this._triggerDefeat('老鹰大本营被击中啦，记住守好基地再来一局！');
      return true;
    }

    if (brokeBrick || brokeSteel) {
      s.terrainVersion = (s.terrainVersion || 1) + 1;
    }
    this._syncCoarseGrid();
    if (brokeBrick || brokeSteel) {
      this.emit('sfx', { name: 'brickBreak' });
      this.spawnExplosion(b.x, b.y, 'small');
      this.spawnSparkBurst(b.x, b.y, brokeSteel ? 8 : 6, brokeSteel ? '#E2E8F0' : '#E06020', 3.8);
      if (brokeSteel) this.addShake(0.08);
    } else if (hitSteel) {
      if (b.isPlayer) this.emit('sfx', { name: 'steelClang' });
      this.spawnExplosion(b.x, b.y, 'small');
      this.spawnShockwave(b.x, b.y, 0.55, 0.16, '#38bdf8');
      this.spawnSparkBurst(b.x, b.y, 5, '#7dd3fc', 3.5);
    }
    b.dead = true;
    return true;
  }

  update(dt) {
    const s = this.state;
    if (!s) return;

    this.updateVisualsOnly(dt);
    if (s.won || s.lost) return;

    if (s.freezeTimer > 0) s.freezeTimer = Math.max(0, s.freezeTimer - dt);
    if (s.shovelTimer > 0) {
      s.shovelTimer = Math.max(0, s.shovelTimer - dt);
      if (s.shovelTimer <= 0) this._setBaseFortress('B');
    }

    // 1. 玩家刷新、移动与开炮
    for (const p of [s.youyou, s.baba]) {
      if (p.id === 'baba' && s.mode === '1p') continue;
      if (!p.alive) {
        if (p.lives > 0 && p.respawnTimer > 0) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0 && this._canOccupy(p.spawnX, p.spawnY)) {
            p.x = p.spawnX;
            p.y = p.spawnY;
            p.dir = 'up';
            p.alive = true;
            p.shieldTimer = 2.6;
          }
        }
        continue;
      }

      if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
      if (p.fireCd > 0) p.fireCd = Math.max(0, p.fireCd - dt);

      const inp = s.inputs[p.id];
      if (inp.dir) {
        this.moveTank(p, inp.dir, dt);
      } else if (p.iceSlideTimer > 0) {
        p.iceSlideTimer = Math.max(0, p.iceSlideTimer - dt);
        this.moveTank(p, p.dir, dt * 0.55);
      }

      if (inp.fire) {
        this.firePlayer(p.id);
        inp.fire = false;
      }

      // 捡取道具
      for (let i = s.powerups.length - 1; i >= 0; i--) {
        const item = s.powerups[i];
        if (Math.hypot(item.x - p.x, item.y - p.y) < 0.72) {
          s.powerups.splice(i, 1);
          this._applyPowerup(p, item);
        }
      }
    }

    // 2. 道具倒计时
    for (let i = s.powerups.length - 1; i >= 0; i--) {
      s.powerups[i].life -= dt;
      if (s.powerups[i].life <= 0) s.powerups.splice(i, 1);
    }

    // 3. 敌军出生闪烁星与实化
    for (let i = s.pendingSpawns.length - 1; i >= 0; i--) {
      const ps = s.pendingSpawns[i];
      ps.timer -= dt;
      if (ps.timer <= 0) {
        if (this._canOccupy(ps.x, ps.y)) {
          s.pendingSpawns.splice(i, 1);
          this._materializeSpawn(ps);
        } else {
          ps.timer = 0.25;
        }
      }
    }

    if (s.enemyQueue.length > 0 && s.enemies.length + s.pendingSpawns.length < 4) {
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        this._queueNextSpawn();
        s.spawnTimer = 1.65;
      }
    }

    // 4. 敌方巡逻 AI
    if (s.freezeTimer <= 0) {
      const dirList = ['down', 'left', 'right', 'up'];
      for (const mon of s.enemies) {
        if (!mon.alive) continue;
        mon.turnTimer -= dt;
        const moved = this.moveTank(mon, mon.dir, dt);
        if (!moved || mon.turnTimer <= 0) {
          const prefer = [];
          if (mon.y < 11) prefer.push('down');
          if (mon.x < s.base.c) prefer.push('right');
          if (mon.x > s.base.c) prefer.push('left');
          const pool = Math.random() < 0.56 && prefer.length ? prefer : dirList;
          mon.dir = pool[Math.floor(Math.random() * pool.length)];
          mon.turnTimer = 0.7 + Math.random() * 1.3;
        }
        mon.fireCd -= dt;
        if (mon.fireCd <= 0) {
          const spec = ENEMY_SPECS[mon.type] || ENEMY_SPECS.basic;
          this._fireEnemy(mon);
          mon.fireCd = spec.fireCd * (0.75 + Math.random() * 0.5);
        }
      }
    }

    // 5. 子弹步进与半格地形/坦克碰撞
    for (let i = s.bullets.length - 1; i >= 0; i--) {
      const b = s.bullets[i];
      if (!b || b.dead) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x < 0 || b.y < 0 || b.x >= s.size || b.y >= s.size) {
        b.dead = true;
        this.spawnExplosion(
          Math.max(0.2, Math.min(s.size - 0.2, b.x)),
          Math.max(0.2, Math.min(s.size - 0.2, b.y)),
          'small'
        );
        continue;
      }

      if (this._resolveBulletTerrain(b)) continue;

      // 子弹对撞抵消
      for (let j = i - 1; j >= 0; j--) {
        const o = s.bullets[j];
        if (!o || o.dead || o.isPlayer === b.isPlayer) continue;
        if (Math.hypot(o.x - b.x, o.y - b.y) < 0.34) {
          o.dead = true;
          b.dead = true;
          this.spawnExplosion(b.x, b.y, 'small');
          break;
        }
      }
      if (b.dead) continue;

      if (b.isPlayer) {
        for (const mon of s.enemies) {
          if (!mon.alive) continue;
          if (Math.hypot(mon.x + 0.5 - b.x, mon.y + 0.5 - b.y) < 0.5) {
            b.dead = true;
            this._hitEnemy(mon, b.owner);
            break;
          }
        }
      } else {
        for (const p of [s.youyou, s.baba]) {
          if (!p.alive) continue;
          if (Math.hypot(p.x + 0.5 - b.x, p.y + 0.5 - b.y) < 0.48) {
            b.dead = true;
            this._hitPlayer(p);
            break;
          }
        }
      }
    }

    s.bullets = s.bullets.filter((b) => !b.dead);
  }
}
