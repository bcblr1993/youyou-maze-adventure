import {
  TANK_GRID_SIZE,
  TANK_DIRS,
  ENEMY_SPECS,
  POWERUP_META
} from './tankConstants.js';

const BASE_RING = [
  [11, 5],
  [11, 6],
  [11, 7],
  [12, 5],
  [12, 7]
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

  loadStage(stageDef, { mode = '1p' } = {}) {
    const grid = stageDef.grid.map((row) => row.split(''));
    const makePlayer = (id, x, y, active) => ({
      id,
      x,
      y,
      spawnX: x,
      spawnY: y,
      dir: 'up',
      lives: active ? 5 : 0,
      level: 1,
      shieldTimer: active ? 3.0 : 0,
      fireCd: 0,
      iceSlideTimer: 0,
      respawnTimer: 0,
      alive: active,
      kills: 0
    });

    this.state = {
      stage: stageDef,
      theme: stageDef.theme || 'meadow',
      mode,
      size: TANK_GRID_SIZE,
      grid,
      base: { r: 12, c: 6, alive: true },
      youyou: makePlayer('youyou', 4, 12, true),
      baba: makePlayer('baba', 8, 12, mode === '2p'),
      inputs: {
        youyou: { dir: null, fire: false },
        baba: { dir: null, fire: false }
      },
      enemies: [],
      enemyQueue: [...(stageDef.waves || [])],
      totalEnemies: (stageDef.waves || []).length,
      spawnTimer: 0.4,
      spawnCursor: 0,
      nextId: 1,
      bullets: [],
      powerups: [],
      particles: [],
      floatingAlerts: [],
      freezeTimer: 0,
      shovelTimer: 0,
      won: false,
      lost: false
    };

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
      theme: s.theme,
      mode: s.mode,
      size: s.size,
      grid: s.grid.map((r) => r.join('')),
      base: { ...s.base },
      youyou: { ...s.youyou },
      baba: { ...s.baba },
      enemies: s.enemies.map((e) => ({ ...e })),
      enemyQueueLen: s.enemyQueue.length,
      totalEnemies: s.totalEnemies,
      bullets: s.bullets.map((b) => ({ ...b })),
      powerups: s.powerups.map((p) => ({ ...p })),
      floatingAlerts: s.floatingAlerts.map((a) => ({ ...a })),
      freezeTimer: s.freezeTimer,
      shovelTimer: s.shovelTimer,
      won: s.won,
      lost: s.lost
    };
  }

  applySnapshot(snap) {
    if (!snap) return null;
    const prev = this.state;
    this.state = {
      stage: snap.stage,
      theme: snap.theme,
      mode: snap.mode,
      size: snap.size || TANK_GRID_SIZE,
      grid: snap.grid.map((r) => r.split('')),
      base: { ...snap.base },
      youyou: { ...snap.youyou },
      baba: { ...snap.baba },
      inputs: prev?.inputs || {
        youyou: { dir: null, fire: false },
        baba: { dir: null, fire: false }
      },
      enemies: snap.enemies.map((e) => ({ ...e })),
      enemyQueue: Array(snap.enemyQueueLen || 0).fill('basic'),
      totalEnemies: snap.totalEnemies,
      spawnTimer: 0,
      spawnCursor: 0,
      nextId: prev?.nextId || 1,
      bullets: snap.bullets.map((b) => ({ ...b })),
      powerups: snap.powerups.map((p) => ({ ...p })),
      particles: prev ? prev.particles : [],
      floatingAlerts: snap.floatingAlerts || [],
      freezeTimer: snap.freezeTimer || 0,
      shovelTimer: snap.shovelTimer || 0,
      won: snap.won,
      lost: snap.lost
    };
    this.emit('hud');
    return this.state;
  }

  spawnParticles(x, y, color, count = 10, shape = 'circle') {
    const s = this.state;
    if (!s) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.8;
      s.particles.push({
        x: x + 0.5,
        y: y + 0.5,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4.5,
        color,
        shape,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75
      });
    }
  }

  addFloatingAlert(x, y, text, bgColor = '#f59e0b') {
    const s = this.state;
    if (!s || !text) return;
    s.floatingAlerts.push({
      id: `${Date.now()}-${Math.random()}`,
      x,
      y,
      text,
      bgColor,
      life: 1.4,
      maxLife: 1.4
    });
    if (s.floatingAlerts.length > 6) s.floatingAlerts.shift();
  }

  updateVisualsOnly(dt) {
    const s = this.state;
    if (!s) return;
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) s.particles.splice(i, 1);
    }
    for (let i = s.floatingAlerts.length - 1; i >= 0; i--) {
      s.floatingAlerts[i].life -= dt;
      if (s.floatingAlerts[i].life <= 0) s.floatingAlerts.splice(i, 1);
    }
  }

  _tileAt(r, c) {
    const s = this.state;
    if (r < 0 || r >= s.size || c < 0 || c >= s.size) return '#';
    return s.grid[r][c];
  }

  _isSolidForTank(ch) {
    return ch === '#' || ch === 'B' || ch === 'S' || ch === 'W' || ch === 'E';
  }

  _canOccupy(nx, ny, selfTank = null) {
    const s = this.state;
    if (nx < 0 || ny < 0 || nx > s.size - 1 || ny > s.size - 1) return false;
    const minC = Math.floor(nx + 0.5 - TANK_HALF);
    const maxC = Math.floor(nx + 0.5 + TANK_HALF);
    const minR = Math.floor(ny + 0.5 - TANK_HALF);
    const maxR = Math.floor(ny + 0.5 + TANK_HALF);
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (this._isSolidForTank(this._tileAt(r, c))) return false;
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

  moveTank(tank, dirName, dt) {
    if (!tank || !tank.alive || !TANK_DIRS[dirName]) return false;
    const s = this.state;
    const d = TANK_DIRS[dirName];
    const prevDir = tank.dir;
    tank.dir = dirName;

    // 经典《坦克大战》过弯自动吸附对齐：横转竖/竖转横时微调对齐网格，绝不卡砖角！
    const prevAxisX = prevDir === 'left' || prevDir === 'right';
    const nextAxisX = dirName === 'left' || dirName === 'right';
    if (prevAxisX !== nextAxisX) {
      if (nextAxisX) {
        const snapY = Math.round(tank.y);
        if (Math.abs(snapY - tank.y) <= 0.34 && this._canOccupy(tank.x, snapY, tank)) {
          tank.y = snapY;
        }
      } else {
        const snapX = Math.round(tank.x);
        if (Math.abs(snapX - tank.x) <= 0.34 && this._canOccupy(snapX, tank.y, tank)) {
          tank.x = snapX;
        }
      }
    }

    const baseSpd = tank.speed || (tank.id === 'youyou' || tank.id === 'baba' ? 4.3 : 2.5);
    const step = baseSpd * dt;
    let nx = tank.x + d.dx * step;
    let ny = tank.y + d.dy * step;

    if (this._canOccupy(nx, ny, tank)) {
      tank.x = nx;
      tank.y = ny;
      const under = this._tileAt(Math.round(tank.y), Math.round(tank.x));
      if (under === 'I') tank.iceSlideTimer = 0.22;
      return true;
    }

    // 若微小错位撞墙且距离整数道 <= 0.28，轻柔侧滑对正
    if (d.dx !== 0) {
      const snapY = Math.round(tank.y);
      if (Math.abs(snapY - tank.y) <= 0.28 && this._canOccupy(nx, snapY, tank)) {
        tank.x = nx;
        tank.y = snapY;
        return true;
      }
    } else if (d.dy !== 0) {
      const snapX = Math.round(tank.x);
      if (Math.abs(snapX - tank.x) <= 0.28 && this._canOccupy(snapX, ny, tank)) {
        tank.x = snapX;
        tank.y = ny;
        return true;
      }
    }

    return false;
  }

  firePlayer(playerId) {
    const s = this.state;
    if (!s || s.won || s.lost) return null;
    const p = s[playerId];
    if (!p || !p.alive || p.fireCd > 0) return null;

    const maxActive = p.level >= 2 ? 2 : 1;
    const activeCount = s.bullets.filter((b) => b.owner === playerId).length;
    if (activeCount >= maxActive) return null;

    const d = TANK_DIRS[p.dir] || TANK_DIRS.up;
    const speed = p.level >= 2 ? 10.6 : 8.5;
    p.fireCd = p.level >= 2 ? 0.22 : 0.36;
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
    this.emit('sfx', { name: 'tankShot', arg: p.level });
    return bullet;
  }

  _fireEnemy(mon) {
    const s = this.state;
    const d = TANK_DIRS[mon.dir] || TANK_DIRS.down;
    const spec = ENEMY_SPECS[mon.type] || ENEMY_SPECS.basic;
    const bullet = {
      id: s.nextId++,
      owner: `enemy-${mon.id}`,
      isPlayer: false,
      level: 1,
      x: mon.x + 0.5 + d.dx * 0.45,
      y: mon.y + 0.5 + d.dy * 0.45,
      vx: d.dx * spec.bulletSpd,
      vy: d.dy * spec.bulletSpd
    };
    s.bullets.push(bullet);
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
      life: 16
    };
    s.powerups.push(item);
    return item;
  }

  _applyPowerup(player, item) {
    const s = this.state;
    const meta = POWERUP_META[item.type] || POWERUP_META.star;
    const whoName = player.id === 'baba' ? '爸爸' : '佑佑';
    this.spawnParticles(item.x, item.y, meta.color, 16, 'star');
    this.addFloatingAlert(item.x, item.y, `${meta.icon} ${meta.name}!`, meta.color);

    if (item.type === 'star') {
      player.level = Math.min(3, player.level + 1);
      this.emit('sfx', { name: 'powerup' });
      const msg =
        player.level >= 3
          ? `太棒啦！${whoName}升到满级 3 星坦克，银色钢板墙也能打碎喽！`
          : `${whoName}吃到星星升级成 ${player.level} 级连发坦克！`;
      this.emit('voice', { text: msg, opts: { priority: true } });
    } else if (item.type === 'shield') {
      player.shieldTimer = 10.0;
      this.emit('sfx', { name: 'powerup' });
      this.emit('voice', { text: `${whoName}开启 10 秒彩虹无敌护盾！`, opts: { priority: true } });
    } else if (item.type === 'shovel') {
      this._setBaseFortress('S');
      s.shovelTimer = 15.0;
      this.emit('sfx', { name: 'shovelFortify' });
      this.emit('voice', { text: '小铁锹启动！星鹰基地四周变成坚固钢板啦！', opts: { priority: true } });
    } else if (item.type === 'clock') {
      s.freezeTimer = 8.0;
      this.emit('sfx', { name: 'freezeClock' });
      this.emit('voice', { text: '嘀嗒！定身时钟生效，坏坦克全部冻住 8 秒钟！', opts: { priority: true } });
    } else if (item.type === 'bomb') {
      this.emit('sfx', { name: 'tankBoom' });
      for (const e of s.enemies) {
        if (!e.alive) continue;
        e.hp = 0;
        e.alive = false;
        player.kills += 1;
        this.spawnParticles(e.x, e.y, '#fbbf24', 18, 'star');
        this.spawnParticles(e.x, e.y, '#ec4899', 14);
      }
      s.enemies = s.enemies.filter((e) => e.alive);
      this.emit('voice', { text: '轰隆隆！糖果超级炸弹清光屏幕上的敌人啦！', opts: { priority: true } });
    } else if (item.type === 'life') {
      player.lives = Math.min(9, player.lives + 1);
      this.emit('sfx', { name: 'powerup' });
      this.emit('voice', { text: `${whoName}多了一颗红心生命！`, opts: { priority: true } });
    }

    this.emit('hud');
    this._checkVictory();
  }

  _setBaseFortress(tileChar) {
    const s = this.state;
    if (!s) return;
    for (const [r, c] of BASE_RING) {
      if (s.grid[r] && s.grid[r][c] !== 'E') {
        s.grid[r][c] = tileChar;
      }
    }
  }

  _trySpawnEnemy() {
    const s = this.state;
    if (!s.enemyQueue.length || s.enemies.length >= 4) return;
    for (let attempt = 0; attempt < ENEMY_SPAWNS.length; attempt++) {
      const sp = ENEMY_SPAWNS[(s.spawnCursor + attempt) % ENEMY_SPAWNS.length];
      if (!this._canOccupy(sp.x, sp.y)) continue;
      s.spawnCursor = (s.spawnCursor + attempt + 1) % ENEMY_SPAWNS.length;
      const type = s.enemyQueue.shift();
      const spec = ENEMY_SPECS[type] || ENEMY_SPECS.basic;
      const id = s.nextId++;
      const bonusDrop = type === 'armor' || id % 4 === 0;
      s.enemies.push({
        id,
        type,
        x: sp.x,
        y: sp.y,
        dir: 'down',
        hp: spec.hp,
        maxHp: spec.hp,
        speed: spec.speed,
        fireCd: 0.7 + Math.random() * 0.6,
        turnTimer: 0.8 + Math.random() * 1.4,
        bonusDrop,
        alive: true
      });
      this.spawnParticles(sp.x, sp.y, '#c084fc', 8, 'star');
      return;
    }
  }

  _hitPlayer(p) {
    const s = this.state;
    if (!p || !p.alive || p.shieldTimer > 0) return;
    this.emit('sfx', { name: 'tankBoom' });
    this.spawnParticles(p.x, p.y, '#f97316', 18, 'star');
    p.lives -= 1;
    p.level = 1;
    p.alive = false;
    if (p.lives > 0) {
      p.respawnTimer = 1.1;
      this.addFloatingAlert(p.x, p.y, '💫 重整出击!', '#3b82f6');
    } else {
      this.addFloatingAlert(p.x, p.y, '💤 休息啦', '#ef4444');
    }
    this.emit('hud');

    const anyAliveOrRespawning = [s.youyou, s.baba].some((t) => t.lives > 0);
    if (!anyAliveOrRespawning) {
      this._triggerDefeat('坦克体力耗尽啦，再试一次马上就能赢！');
    }
  }

  _hitEnemy(mon, ownerId) {
    const s = this.state;
    mon.hp -= 1;
    if (mon.hp > 0) {
      this.emit('sfx', { name: 'steelClang' });
      this.spawnParticles(mon.x, mon.y, '#fde047', 8);
      return;
    }
    mon.alive = false;
    if (s[ownerId]) s[ownerId].kills += 1;
    this.emit('sfx', { name: 'tankBoom' });
    this.spawnParticles(mon.x, mon.y, '#ec4899', 18, 'star');
    this.spawnParticles(mon.x, mon.y, '#fbbf24', 12, 'star');
    if (mon.bonusDrop) {
      this.spawnPowerup();
    }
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
    if (s.enemyQueue.length === 0 && s.enemies.length === 0) {
      s.won = true;
      this.emit('sfx', { name: 'victory' });
      this.spawnParticles(6, 6, '#fde047', 28, 'star');
      this.spawnParticles(6, 6, '#38bdf8', 22, 'star');
      this.emit('victory', {
        stage: s.stage,
        stars: this._computeStageStars()
      });
      this.emit('voice', {
        text: '太厉害啦！全部坏坦克都被打跑啦，星鹰基地平平安安！',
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

      // 捡取地图道具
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

    // 3. 敌方刷新与 AI 巡逻开炮
    if (s.enemyQueue.length > 0 && s.enemies.length < 4) {
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        this._trySpawnEnemy();
        s.spawnTimer = 1.9;
      }
    }

    if (s.freezeTimer <= 0) {
      const dirList = ['down', 'left', 'right', 'up'];
      for (const mon of s.enemies) {
        if (!mon.alive) continue;
        mon.turnTimer -= dt;
        const moved = this.moveTank(mon, mon.dir, dt);
        if (!moved || mon.turnTimer <= 0) {
          // 轻微偏向南方星鹰基地与玩家方向，保持紧凑趣味战局
          const prefer = [];
          if (mon.y < 11) prefer.push('down');
          if (mon.x < s.base.c) prefer.push('right');
          if (mon.x > s.base.c) prefer.push('left');
          const pool = Math.random() < 0.55 && prefer.length ? prefer : dirList;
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

    // 4. 子弹移动与碰撞
    for (let i = s.bullets.length - 1; i >= 0; i--) {
      const b = s.bullets[i];
      if (!b || b.dead) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x < 0 || b.y < 0 || b.x >= s.size || b.y >= s.size) {
        b.dead = true;
        continue;
      }

      // 撞击地形格子
      const r = Math.floor(b.y);
      const c = Math.floor(b.x);
      const ch = this._tileAt(r, c);
      if (ch === 'B') {
        s.grid[r][c] = '.';
        this.emit('sfx', { name: 'brickBreak' });
        this.spawnParticles(c, r, '#e76f51', 8);
        b.dead = true;
        continue;
      }
      if (ch === 'S') {
        if (b.isPlayer && b.level >= 3) {
          s.grid[r][c] = '.';
          this.emit('sfx', { name: 'brickBreak' });
          this.spawnParticles(c, r, '#cbd5e1', 12, 'star');
        } else {
          if (b.isPlayer) this.emit('sfx', { name: 'steelClang' });
          this.spawnParticles(c, r, '#f8fafc', 5);
        }
        b.dead = true;
        continue;
      }
      if (ch === 'E') {
        s.base.alive = false;
        b.dead = true;
        this.spawnParticles(c, r, '#ef4444', 24, 'star');
        this._triggerDefeat('星鹰大本营被击中啦，记住保护好底部城堡再来一局！');
        continue;
      }

      // 子弹对撞抵消
      for (let j = i - 1; j >= 0; j--) {
        const o = s.bullets[j];
        if (!o || o.dead || o.isPlayer === b.isPlayer) continue;
        if (Math.hypot(o.x - b.x, o.y - b.y) < 0.34) {
          o.dead = true;
          b.dead = true;
          this.spawnParticles(b.x - 0.5, b.y - 0.5, '#fde047', 6);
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
