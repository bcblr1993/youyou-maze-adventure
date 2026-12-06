import { DIRS, GUN_TIERS } from './constants.js';
import { CHAPTERS } from '../levels/chapters.js';
import { findWalkPath, findSmartHint } from './hintFinder.js';

function isWindTile(ch) {
  return ch === '>' || ch === '<' || ch === '^' || ch === 'v';
}

function isWindAllowed(ch, dr, dc) {
  if (ch === '>') return dr === 0 && dc === 1;
  if (ch === '<') return dr === 0 && dc === -1;
  if (ch === '^') return dr === -1 && dc === 0;
  if (ch === 'v') return dr === 1 && dc === 0;
  return true;
}

export class GameEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
  }

  emit(type, payload = {}) {
    this.onEvent(type, payload);
  }

  loadLevel(levelDef, { mode = '1p', youyouCostume = 'explorer', babaCostume = 'classic' } = {}) {
    const rows = levelDef.grid.length;
    const cols = levelDef.grid[0].length;
    const grid = levelDef.grid.map((r) => r.split(''));
    const chap = CHAPTERS.find((c) => c.id === levelDef.chapter) || CHAPTERS[0];

    let startY = { r: 1, c: 1 };
    let startD = { r: 1, c: 1 };
    let goal = { r: rows - 2, c: cols - 2 };
    let keyItem = null;
    const stars = [];
    const gunPickups = [];
    const drillPickups = [];
    const monsters = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = grid[r][c];
        if (ch === 'Y') {
          startY = { r, c };
          grid[r][c] = '.';
        } else if (ch === 'D') {
          startD = { r, c };
          grid[r][c] = '.';
        } else if (ch === 'G') {
          goal = { r, c };
        } else if (ch === 'E') {
          keyItem = { r, c, collected: false };
          grid[r][c] = '.';
        } else if (ch === '*') {
          stars.push({ r, c, collected: false });
          grid[r][c] = '.';
        } else if (ch === 'P') {
          gunPickups.push({ r, c, takenBy: new Set(), available: true });
          grid[r][c] = '.';
        } else if (ch === 'L') {
          drillPickups.push({ r, c, takenBy: new Set(), available: true });
          grid[r][c] = '.';
        } else if (ch === 'm' || ch === 'M') {
          const hp = ch === 'M' ? 3 : 1;
          monsters.push({
            id: monsters.length + 1,
            type: ch,
            r,
            c,
            vx: c,
            vy: r,
            hp,
            maxHp: hp,
            moveCooldown: 0.8 + Math.random() * 0.4,
            seed: Math.random() * 10
          });
          grid[r][c] = '.';
        }
      }
    }

    const makePlayer = (id, pos, costume) => ({
      id,
      r: pos.r,
      c: pos.c,
      vx: pos.c,
      vy: pos.r,
      dir: 'right',
      stars: 0,
      water: 0,
      maxWater: 1,
      hasGun: false,
      hasDrill: false,
      costume,
      bounceScale: 1,
      hopTimer: 0
    });

    this.state = {
      level: levelDef,
      chapter: chap,
      theme: levelDef.theme || chap.theme,
      mode,
      rows,
      cols,
      grid,
      goal,
      youyou: makePlayer('youyou', startY, youyouCostume),
      baba: makePlayer('baba', startD, babaCostume),
      dadRescued: mode === '2p',
      redSpikesOff: false,
      blueSpikesOff: false,
      extinguishedVolcanoes: new Set(),
      keyItem,
      hasKey: !keyItem,
      stars,
      gunPickups,
      drillPickups,
      bombs: [],
      monsters,
      portalTransfers: {},
      projectiles: [],
      particles: [],
      floatingAlerts: [],
      hintPath: [],
      hintTimer: 0,
      won: false
    };

    this.emit('hud');
    return this.state;
  }

  hasSuperDrill(playerId) {
    const s = this.state;
    if (!s) return false;
    const p = s[playerId];
    if (p && p.hasGun && p.hasDrill) return true;
    if (s.mode === '2p') {
      const bothTools =
        (s.youyou.hasGun || s.baba.hasGun) && (s.youyou.hasDrill || s.baba.hasDrill);
      if (bothTools && (p?.hasGun || p?.hasDrill)) return true;
    }
    return false;
  }

  getEffectiveGunStars(playerId) {
    const s = this.state;
    if (!s) return 0;
    if (s.mode === '2p') {
      return Math.min(3, (s.youyou?.stars || 0) + (s.baba?.stars || 0));
    }
    return Math.min(3, s[playerId]?.stars || 0);
  }

  addFloatingAlert(r, c, text, bgColor = '#ef4444') {
    if (!this.state || !text) return;
    this.state.floatingAlerts.push({
      id: `${Date.now()}-${Math.random()}`,
      r,
      c,
      text,
      bgColor,
      life: 1.55,
      maxLife: 1.55
    });
    if (this.state.floatingAlerts.length > 6) {
      this.state.floatingAlerts.shift();
    }
  }

  serializeState() {
    const s = this.state;
    if (!s) return null;
    const clonePlayer = (p) => ({
      id: p.id,
      r: p.r,
      c: p.c,
      dir: p.dir,
      stars: p.stars,
      water: p.water,
      maxWater: p.maxWater,
      hasGun: p.hasGun,
      hasDrill: p.hasDrill,
      costume: p.costume,
      bounceScale: p.bounceScale,
      hopTimer: p.hopTimer
    });

    return {
      level: s.level,
      theme: s.theme,
      mode: s.mode,
      rows: s.rows,
      cols: s.cols,
      grid: s.grid.map((row) => row.join('')),
      goal: s.goal,
      youyou: clonePlayer(s.youyou),
      baba: clonePlayer(s.baba),
      dadRescued: s.dadRescued,
      redSpikesOff: s.redSpikesOff,
      blueSpikesOff: s.blueSpikesOff,
      extinguishedVolcanoes: [...s.extinguishedVolcanoes],
      keyItem: s.keyItem ? { ...s.keyItem } : null,
      hasKey: s.hasKey,
      stars: s.stars.map((st) => ({ ...st })),
      gunPickups: s.gunPickups.map((g) => ({
        r: g.r,
        c: g.c,
        takenBy: [...g.takenBy],
        available: g.available
      })),
      drillPickups: (s.drillPickups || []).map((d) => ({
        r: d.r,
        c: d.c,
        takenBy: [...d.takenBy],
        available: d.available
      })),
      bombs: [],
      monsters: s.monsters.map((m) => ({
        id: m.id,
        type: m.type,
        r: m.r,
        c: m.c,
        hp: m.hp,
        maxHp: m.maxHp,
        seed: m.seed
      })),
      portalTransfers: Object.fromEntries(
        Object.entries(s.portalTransfers || {}).map(([pid, tr]) => [pid, { ...tr }])
      ),
      projectiles: s.projectiles.map((p) => ({ ...p })),
      floatingAlerts: s.floatingAlerts.map((a) => ({ ...a })),
      hintPath: s.hintPath.map((pt) => ({ ...pt })),
      hintTimer: s.hintTimer,
      won: s.won
    };
  }

  applySnapshot(snap) {
    if (!snap) return null;
    const prev = this.state;
    const chap = CHAPTERS.find((c) => c.id === snap.level.chapter) || CHAPTERS[0];

    const mergePlayer = (nextP, prevP) => ({
      hasDrill: false,
      ...nextP,
      vx: prevP ? prevP.vx : nextP.c,
      vy: prevP ? prevP.vy : nextP.r
    });

    const prevMonsters = new Map((prev?.monsters || []).map((m) => [m.id, m]));

    this.state = {
      level: snap.level,
      chapter: chap,
      theme: snap.theme,
      mode: snap.mode,
      rows: snap.rows,
      cols: snap.cols,
      grid: snap.grid.map((row) => row.split('')),
      goal: snap.goal,
      youyou: mergePlayer(snap.youyou, prev?.youyou),
      baba: mergePlayer(snap.baba, prev?.baba),
      dadRescued: snap.dadRescued,
      redSpikesOff: snap.redSpikesOff,
      blueSpikesOff: snap.blueSpikesOff,
      extinguishedVolcanoes: new Set(snap.extinguishedVolcanoes || []),
      keyItem: snap.keyItem ? { ...snap.keyItem } : null,
      hasKey: snap.hasKey !== undefined ? snap.hasKey : true,
      stars: snap.stars,
      gunPickups: (snap.gunPickups || []).map((g) => ({
        ...g,
        takenBy: new Set(g.takenBy || [])
      })),
      drillPickups: (snap.drillPickups || []).map((d) => ({
        ...d,
        takenBy: new Set(d.takenBy || [])
      })),
      bombs: [],
      monsters: snap.monsters.map((m) => {
        const pm = prevMonsters.get(m.id);
        return {
          ...m,
          vx: pm ? pm.vx : m.c,
          vy: pm ? pm.vy : m.r,
          moveCooldown: 1
        };
      }),
      projectiles: snap.projectiles || [],
      portalTransfers: snap.portalTransfers
        ? Object.fromEntries(Object.entries(snap.portalTransfers).map(([pid, tr]) => [pid, { ...tr }]))
        : {},
      particles: prev ? prev.particles : [],
      floatingAlerts: snap.floatingAlerts || [],
      hintPath: snap.hintPath || [],
      hintTimer: snap.hintTimer || 0,
      won: snap.won
    };

    this.emit('hud');
    return this.state;
  }

  spawnParticles(r, c, color, count = 10, shape = 'circle') {
    if (!this.state) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.3;
      this.state.particles.push({
        x: c + 0.5,
        y: r + 0.5,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4.2,
        color,
        shape,
        rot: Math.random() * Math.PI,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  computeWalkPlan(playerId, targetR, targetC) {
    const s = this.state;
    if (!s || s.won) return { path: [], exact: false, dest: null };
    const p = s[playerId];
    if (p.r === targetR && p.c === targetC) {
      return { path: [], exact: true, dest: { r: targetR, c: targetC } };
    }

    const plan = findWalkPath(s, p.r, p.c, targetR, targetC, p.water, {
      hasGun: p.hasGun,
      hasDrill: p.hasDrill,
      hasSuperDrill: this.hasSuperDrill(playerId)
    });
    if (plan.path.length > 0) return plan;

    const dr = targetR - p.r;
    const dc = targetC - p.c;
    if (Math.abs(dr) + Math.abs(dc) === 1) {
      return {
        path: [{ r: targetR, c: targetC }],
        exact: false,
        dest: { r: targetR, c: targetC }
      };
    }
    return { path: [], exact: false, dest: null };
  }

  computeWalkPath(playerId, targetR, targetC) {
    const s = this.state;
    if (!s || s.won) return null;
    const plan = this.computeWalkPlan(playerId, targetR, targetC);
    if (plan.path.length > 0) return plan.path;
    return s[playerId].r === targetR && s[playerId].c === targetC ? [] : null;
  }

  stepTowardTile(playerId, targetR, targetC) {
    const s = this.state;
    if (!s || s.won) return false;
    const p = s[playerId];
    const path = this.computeWalkPath(playerId, targetR, targetC);
    if (!path || path.length === 0) return false;
    const next = path[0];
    if (next.r < p.r) return this.tryMovePlayer(playerId, 'up');
    if (next.r > p.r) return this.tryMovePlayer(playerId, 'down');
    if (next.c < p.c) return this.tryMovePlayer(playerId, 'left');
    if (next.c > p.c) return this.tryMovePlayer(playerId, 'right');
    return false;
  }

  tryMovePlayer(playerId, dirName) {
    const s = this.state;
    if (!s || s.won) return false;
    if (s.mode === '1p' && playerId === 'baba') return false;

    const p = s[playerId];
    const delta = DIRS[dirName];
    if (!delta) return false;

    p.dir = dirName;
    const nr = p.r + delta.dr;
    const nc = p.c + delta.dc;
    if (nr < 0 || nr >= s.rows || nc < 0 || nc >= s.cols) return false;

    const tile = s.grid[nr][nc];
    const whoName = playerId === 'youyou' ? '佑佑' : '爸爸';

    // 弹簧蘑菇跳板 J：站在弹簧上面对障碍物时，若前方第 2 格可落脚，直接飞跃两格！
    if (s.grid[p.r][p.c] === 'J' && this._isSpringObstacle(nr, nc)) {
      const lr = p.r + delta.dr * 2;
      const lc = p.c + delta.dc * 2;
      if (this._canLandFromSpring(lr, lc, delta.dr, delta.dc)) {
        this.spawnParticles(p.r, p.c, '#4ade80', 10, 'star');
        p.r = lr;
        p.c = lc;
        p.hopTimer = 0.34;
        p.bounceScale = 1.32;
        if (s.portalTransfers && s.portalTransfers[playerId]) {
          delete s.portalTransfers[playerId];
        }
        this.emit('sfx', { name: 'springJump' });
        this.spawnParticles(lr, lc, '#fbbf24', 14, 'star');
        this.addFloatingAlert(lr, lc, '🍄 咻—跳过啦！', '#16a34a');
        this.emit('voice', {
          text: `哇！${whoName}踩上弹簧蘑菇咻地飞过去啦！`,
          opts: { key: `spring-${playerId}`, cooldownMs: 1800 }
        });
        this._handleTileInteractions(playerId);
        if (s.grid[p.r][p.c] === 'I' && !s.won) {
          this._performIceSlide(playerId, delta);
        }
        if (s.mode === '1p' && playerId === 'youyou' && s.dadRescued) {
          s.baba.r = p.r;
          s.baba.c = p.c;
          s.baba.hopTimer = 0.24;
        }
        this.emit('hud');
        this._checkWin();
        return true;
      }
    }

    // 单向魔法风道 (> < ^ v)：只能顺着箭头方向进入
    if (isWindTile(tile) && !isWindAllowed(tile, delta.dr, delta.dc)) {
      this.emit('sfx', { name: 'windBlow' });
      p.bounceScale = 1.18;
      this.spawnParticles(nr, nc, '#34d399', 10);
      this.addFloatingAlert(p.r, p.c, '💨 逆风吹回啦!', '#059669');
      this.emit('voice', {
        text: '呼呼——风太大啦，魔法风道只能顺着箭头方向走过去哦！',
        opts: { key: `wind-block-${playerId}`, cooldownMs: 2000 }
      });
      return false;
    }

    if (tile === '#') {
      this.emit('sfx', { name: 'bump' });
      p.bounceScale = 1.12;
      return false;
    }

    // 0. 松软土块墙 C：手枪或超级电钻可一枪打碎并通过
    if (tile === 'C') {
      if (p.hasGun || this.hasSuperDrill(playerId)) {
        this._breakDirtWall(nr, nc, playerId);
      } else {
        this.emit('sfx', { name: 'bump' });
        p.bounceScale = 1.16;
        this.addFloatingAlert(p.r, p.c, '🔫 拿手枪打土块!', '#8b5cf6');
        this.emit('voice', {
          text: '软软的土块墙！找到玩具星星手枪就能砰砰打碎它哦！',
          opts: { key: 'need-gun-dirt', priority: true }
        });
        return false;
      }
    }

    // 1. 普通裂纹岩石 K：有电钻或超级电钻直接钻碎并通过
    if (tile === 'K') {
      if (p.hasDrill || this.hasSuperDrill(playerId)) {
        s.grid[nr][nc] = '.';
        this.emit('sfx', { name: 'drillBreak' });
        this.spawnParticles(nr, nc, '#fbbf24', 14, 'star');
        this.spawnParticles(nr, nc, '#cbd5e1', 10);
        this.addFloatingAlert(nr, nc, '🪛 钻碎岩石！', '#d97706');
        this.emit('voice', {
          text: `咔哒滋滋——！${whoName}用电钻把大岩石钻碎啦！`,
          opts: { key: 'drill-break', cooldownMs: 1400, clipKey: 'drill_break' }
        });
      } else {
        this.emit('sfx', { name: 'bump' });
        p.bounceScale = 1.16;
        this.addFloatingAlert(p.r, p.c, '🪛 需要电钻!', '#f59e0b');
        this.emit('voice', {
          text: '这块岩石好硬呀，先去找黄色小电钻就能钻碎它！',
          opts: { key: 'need-drill', priority: true }
        });
        return false;
      }
    }

    // 2. 金刚岩石 X：必须获得手枪 + 电钻合体成超级电钻才能击碎！
    if (tile === 'X') {
      if (this.hasSuperDrill(playerId)) {
        s.grid[nr][nc] = '.';
        this.emit('sfx', { name: 'superDrillBreak' });
        this.spawnParticles(nr, nc, '#a855f7', 16, 'star');
        this.spawnParticles(nr, nc, '#fde047', 14, 'star');
        this.spawnParticles(nr, nc, '#38bdf8', 10);
        this.addFloatingAlert(nr, nc, '⚡ 击碎金刚岩！', '#7c3aed');
        this.emit('voice', {
          text: `轰隆隆——！${whoName}用超级电钻击碎了闪亮的金刚岩石！`,
          opts: { key: 'super-drill-break', cooldownMs: 1400, clipKey: 'super_break' }
        });
      } else {
        this.emit('sfx', { name: 'boing' });
        p.bounceScale = 1.2;
        this.spawnParticles(nr, nc, '#818cf8', 10);
        this.addFloatingAlert(p.r, p.c, '💎 需要超级电钻!', '#6d28d9');
        this.emit('voice', {
          text: '这是超硬的金刚岩石！拿到手枪和电钻合体成超级电钻就能击碎它！',
          opts: { key: 'need-super-drill', priority: true }
        });
        return false;
      }
    }

    // 3. 调皮尖刺监测
    if ((tile === 'S' && !s.redSpikesOff) || (tile === 's' && !s.blueSpikesOff)) {
      this.emit('sfx', { name: 'boing' });
      p.bounceScale = 1.28;
      this.spawnParticles(nr, nc, tile === 'S' ? '#ef4444' : '#3b82f6', 10);
      const colorName = tile === 'S' ? '红色' : '蓝色';
      this.addFloatingAlert(p.r, p.c, '😱 救命啊！', '#ec4899');
      this.emit('voice', {
        text: `救命啊！${whoName}踩到调皮的${colorName}尖刺啦！快去找${colorName}开关关掉它！`,
        opts: {
          key: `spike-${playerId}-${tile}`,
          priority: true,
          clipKey: playerId === 'youyou' ? 'help_trap_youyou' : 'help_trap_baba'
        }
      });
      return false;
    }

    // 4. 火山：需要 1 滴紫色魔法药水浇灭，没药水提示烫到了
    if (tile === 'V') {
      if (p.water >= 1) {
        p.water -= 1;
        s.grid[nr][nc] = '.';
        s.extinguishedVolcanoes.add(`${nr},${nc}`);
        this.emit('sfx', { name: 'extinguish' });
        this.spawnParticles(nr, nc, '#e2e8f0', 14);
        this.spawnParticles(nr, nc, '#a855f7', 10);
        this.addFloatingAlert(nr, nc, '✨ 浇灭啦！', '#9333ea');
        this.emit('voice', {
          text: `呲——！${whoName}用紫色魔法药水浇灭了一座火山，变成安全路啦！`,
          opts: { key: 'volcano-off', cooldownMs: 1400, clipKey: 'volcano_off' }
        });
      } else {
        this.emit('sfx', { name: 'boing' });
        p.bounceScale = 1.26;
        this.spawnParticles(nr, nc, '#fb923c', 12);
        this.addFloatingAlert(p.r, p.c, '🔥 烫到了！', '#ef4444');
        this.emit('voice', {
          text: `哎呀，烫到了！${whoName}被烫到了！快去拿紫色魔法药水吧！`,
          opts: {
            key: `hot-${playerId}`,
            priority: true,
            clipKey: playerId === 'youyou' ? 'hot_youyou' : 'hot_baba'
          }
        });
        return false;
      }
    }

    // 5. 怪兽：持手枪走过去直接自动开枪（大怪兽需满 3 星才打得动）
    const hitMon = s.monsters.find((m) => m.hp > 0 && m.r === nr && m.c === nc);
    if (hitMon) {
      if (p.hasGun) {
        this.fireBlaster(playerId, { id: hitMon.id, r: hitMon.r, c: hitMon.c });
        this.emit('hud');
        return true;
      }
      this.emit('sfx', { name: 'boing' });
      p.bounceScale = 1.25;
      this.spawnParticles(nr, nc, '#c084fc', 10);
      this.addFloatingAlert(p.r, p.c, '😱 救命啊！', '#8b5cf6');
      this.emit('voice', {
        text: '救命啊！小怪兽挡路啦！先去捡玩具星星手枪，再点怪兽就能打跑它！',
        opts: { key: 'monster-bump', priority: true }
      });
      return false;
    }

    p.r = nr;
    p.c = nc;
    p.hopTimer = 0.16;
    if (s.portalTransfers && s.portalTransfers[playerId]) {
      delete s.portalTransfers[playerId];
    }
    this.emit('sfx', { name: isWindTile(tile) ? 'windStep' : 'step' });

    this._handleTileInteractions(playerId);

    if (s.grid[p.r][p.c] === 'I' && !s.won) {
      this._performIceSlide(playerId, delta);
    }

    if (s.mode === '1p' && playerId === 'youyou' && s.dadRescued) {
      s.baba.r = p.r;
      s.baba.c = p.c;
      s.baba.hopTimer = 0.16;
    }

    this.emit('hud');
    this._checkWin();
    return true;
  }

  _isSpringObstacle(r, c) {
    const s = this.state;
    if (r < 0 || r >= s.rows || c < 0 || c >= s.cols) return false;
    const ch = s.grid[r][c];
    if (ch === '#' || ch === 'V' || ch === 'C' || ch === 'K' || ch === 'X') return true;
    if ((ch === 'S' && !s.redSpikesOff) || (ch === 's' && !s.blueSpikesOff)) return true;
    return s.monsters.some((m) => m.hp > 0 && m.r === r && m.c === c);
  }

  _canLandFromSpring(r, c, dr, dc) {
    const s = this.state;
    if (r < 0 || r >= s.rows || c < 0 || c >= s.cols) return false;
    const ch = s.grid[r][c];
    if (ch === '#' || ch === 'V' || ch === 'C' || ch === 'K' || ch === 'X') return false;
    if ((ch === 'S' && !s.redSpikesOff) || (ch === 's' && !s.blueSpikesOff)) return false;
    if (s.monsters.some((m) => m.hp > 0 && m.r === r && m.c === c)) return false;
    return isWindAllowed(ch, dr, dc);
  }

  _canSlideInto(r, c, dr, dc) {
    return this._canLandFromSpring(r, c, dr, dc);
  }

  _performIceSlide(playerId, delta) {
    const s = this.state;
    const p = s[playerId];
    let slidSteps = 0;
    const maxSteps = s.rows * s.cols;
    while (s.grid[p.r][p.c] === 'I' && !s.won && slidSteps < maxSteps) {
      const sr = p.r + delta.dr;
      const sc = p.c + delta.dc;
      if (!this._canSlideInto(sr, sc, delta.dr, delta.dc)) break;
      this.spawnParticles(p.r, p.c, '#bae6fd', 7);
      p.r = sr;
      p.c = sc;
      p.hopTimer = 0.2;
      slidSteps += 1;
      this._handleTileInteractions(playerId);
      if (s.grid[sr][sc] === 'T') break;
    }
    this.emit('sfx', { name: 'iceSlide' });
    this.spawnParticles(p.r, p.c, '#7dd3fc', 10, 'star');
    if (slidSteps >= 1) {
      const whoName = playerId === 'youyou' ? '佑佑' : '爸爸';
      this.addFloatingAlert(p.r, p.c, '🧊 咻—滑冰啦!', '#0284c7');
      this.emit('voice', {
        text: `滋溜——！${whoName}在滑冰道上哧溜滑到底啦！`,
        opts: { key: `ice-${playerId}`, cooldownMs: 1800 }
      });
    }
  }

  findPortalPartner(r, c) {
    const s = this.state;
    if (!s) return null;
    for (let rr = 0; rr < s.rows; rr++) {
      for (let cc = 0; cc < s.cols; cc++) {
        if ((rr !== r || cc !== c) && s.grid[rr][cc] === 'T') {
          return { r: rr, c: cc };
        }
      }
    }
    return null;
  }

  _handleTileInteractions(playerId) {
    const s = this.state;
    const p = s[playerId];
    const whoName = playerId === 'youyou' ? '佑佑' : '爸爸';
    const tile = s.grid[p.r][p.c];

    if (tile === 'W') {
      if (p.water < p.maxWater) {
        p.water = p.maxWater;
        this.emit('sfx', { name: 'waterRefill' });
        this.spawnParticles(p.r, p.c, '#a855f7', 16);
        this.addFloatingAlert(p.r, p.c, '🧪 紫色魔药！', '#9333ea');
        this.emit('voice', {
          text: `${whoName}装满紫色魔法药水啦，现在有 ${p.water} 滴魔药！`,
          opts: { key: `pool-${playerId}`, cooldownMs: 1600, clipKey: 'water_full' }
        });
      } else {
        this.emit('sfx', { name: 'splash' });
      }
    }

    if (tile === '~') {
      this.emit('sfx', { name: 'splash' });
      this.spawnParticles(p.r, p.c, '#7dd3fc', 10);
      this.addFloatingAlert(p.r, p.c, '💦 好凉快！', '#0ea5e9');
      this.emit('voice', {
        text: `哗啦啦！${whoName}踩到调皮小水洼啦，凉快又好玩！`,
        opts: { key: 'puddle', cooldownMs: 2800 }
      });
    }

    const star = s.stars.find((st) => !st.collected && st.r === p.r && st.c === p.c);
    if (star) {
      star.collected = true;
      p.stars = Math.min(3, p.stars + 1);
      p.maxWater = Math.min(4, 1 + p.stars);
      this.emit('sfx', { name: 'star', arg: p.stars });
      this.spawnParticles(p.r, p.c, '#fbbf24', 16, 'star');
      this.addFloatingAlert(p.r, p.c, '⭐ +1滴魔药！', '#d97706');
      let bonusTip = '';
      const teamGunStars = this.getEffectiveGunStars(playerId);
      const anyHasGun = s.youyou.hasGun || (s.mode === '2p' && s.baba.hasGun);
      if (anyHasGun && teamGunStars >= 3) {
        bonusTip = '满级三星手枪解锁啦，大怪兽也能一发打倒喽！';
      } else if (anyHasGun) {
        bonusTip = `集齐3颗星星就能打大怪兽哦！`;
      }
      this.emit('voice', {
        text: `${whoName}捡到一颗星星！紫色魔药上限变成 ${p.maxWater} 滴！${bonusTip}`,
        opts: { priority: true, clipKey: 'star_up' }
      });
    }

    if (s.keyItem && !s.keyItem.collected && p.r === s.keyItem.r && p.c === s.keyItem.c) {
      s.keyItem.collected = true;
      s.hasKey = true;
      this.emit('sfx', { name: 'rescue' });
      this.spawnParticles(p.r, p.c, '#fde047', 20, 'star');
      this.spawnParticles(s.goal.r, s.goal.c, '#fbbf24', 18, 'star');
      this.addFloatingAlert(p.r, p.c, '🔑 终点解锁啦！', '#d97706');
      this.emit('voice', {
        text: `叮咚！${whoName}找到金钥匙啦！终点城堡大门解锁喽！`,
        opts: { priority: true, clipKey: 'key_found' }
      });
    }

    if (tile === 'B' && !s.redSpikesOff) {
      s.redSpikesOff = true;
      this.emit('sfx', { name: 'switchClick' });
      this.spawnParticles(p.r, p.c, '#ef4444', 16);
      this.addFloatingAlert(p.r, p.c, '🟢 机关关掉啦！', '#16a34a');
      this.emit('voice', {
        text: '咔哒！红色大开关踩下去啦，红色尖刺安全收起来了！',
        opts: { priority: true, clipKey: 'switch_off' }
      });
    }
    if (tile === 'b' && !s.blueSpikesOff) {
      s.blueSpikesOff = true;
      this.emit('sfx', { name: 'switchClick' });
      this.spawnParticles(p.r, p.c, '#3b82f6', 16);
      this.addFloatingAlert(p.r, p.c, '🟢 机关关掉啦！', '#16a34a');
      this.emit('voice', {
        text: '咔哒！蓝色大开关踩下去啦，蓝色尖刺安全收起来啦！',
        opts: { priority: true, clipKey: 'switch_off' }
      });
    }

    // 唯一玩具星星手枪 P
    const gun = s.gunPickups.find((g) => g.available && g.r === p.r && g.c === p.c);
    if (gun) {
      gun.takenBy.add(playerId);
      gun.available = false;
      p.hasGun = true;
      if (this.hasSuperDrill(playerId)) {
        this._emitSuperDrillFusion(playerId);
      } else {
        this.emit('sfx', { name: 'pickupGun' });
        this.spawnParticles(p.r, p.c, '#a855f7', 18, 'star');
        this.addFloatingAlert(p.r, p.c, '🔫 星星手枪！', '#7c3aed');
        const extra =
          this.getEffectiveGunStars(playerId) >= 3
            ? '已经满3颗星啦，大小怪兽都能打倒！'
            : '收集满3颗星就能打倒大怪兽！';
        this.emit('voice', {
          text: `${whoName}拿到唯一的玩具星星手枪啦！直接点怪兽就能打跑！${extra}`,
          opts: { priority: true, clipKey: 'gun_pickup' }
        });
      }
    }

    // 唯一咔哒电钻 L
    const drill = (s.drillPickups || []).find((d) => d.available && d.r === p.r && d.c === p.c);
    if (drill) {
      drill.takenBy.add(playerId);
      drill.available = false;
      p.hasDrill = true;
      if (this.hasSuperDrill(playerId)) {
        this._emitSuperDrillFusion(playerId);
      } else {
        this.emit('sfx', { name: 'pickupGun' });
        this.spawnParticles(p.r, p.c, '#fbbf24', 18, 'star');
        this.addFloatingAlert(p.r, p.c, '🪛 咔哒电钻！', '#d97706');
        this.emit('voice', {
          text: `${whoName}拿到咔哒电钻啦！直接走过去就能钻碎挡路的大岩石！`,
          opts: { priority: true, clipKey: 'drill_pickup' }
        });
      }
    }

    if (s.mode === '1p' && playerId === 'youyou' && !s.dadRescued) {
      const distToDad = Math.abs(p.r - s.baba.r) + Math.abs(p.c - s.baba.c);
      if (distToDad <= 0) {
        s.dadRescued = true;
        s.baba.bounceScale = 1.3;
        this.emit('sfx', { name: 'rescue' });
        this.spawnParticles(s.baba.r, s.baba.c, '#ff6b4a', 18, 'star');
        this.spawnParticles(s.baba.r, s.baba.c, '#c084fc', 14);
        this.addFloatingAlert(s.baba.r, s.baba.c, '💖 救出爸爸啦！', '#ff6b4a');
        this.emit('voice', {
          text: '太棒啦！佑佑把爸爸从泡泡里救出来啦！爸爸牵着佑佑一起去彩虹终点吧！',
          opts: { priority: true, clipKey: 'rescue_dad' }
        });
      }
    }

    if (tile === 'T') {
      const partner = this.findPortalPartner(p.r, p.c);
      if (partner) {
        s.portalTransfers[playerId] = {
          fromR: p.r,
          fromC: p.c,
          toR: partner.r,
          toC: partner.c,
          timer: 2.0,
          duration: 2.0
        };
        this.spawnParticles(p.r, p.c, '#c084fc', 10, 'star');
        this.emit('sfx', { name: 'portalCharge' });
        this.addFloatingAlert(p.r, p.c, '🌀 2秒后传送…', '#8b5cf6');
        this.emit('voice', {
          text: `${whoName}站上传送门啦，马上就传到对面去哦！`,
          opts: { key: `portal-charge-${playerId}`, cooldownMs: 2500, clipKey: 'portal_charge' }
        });
      }
    }
  }

  _breakDirtWall(r, c, playerId = 'youyou') {
    const s = this.state;
    if (!s || s.grid[r]?.[c] !== 'C') return false;
    s.grid[r][c] = '.';
    const whoName = playerId === 'baba' ? '爸爸' : '佑佑';
    this.emit('sfx', { name: 'dirtBreak' });
    this.spawnParticles(r, c, '#b45309', 10);
    this.spawnParticles(r, c, '#4ade80', 7);
    this.spawnParticles(r, c, '#fde047', 8, 'star');
    this.addFloatingAlert(r, c, '🔫 打碎土块！', '#d97706');
    this.emit('voice', {
      text: `砰砰——！${whoName}用星星手枪把松软土块打碎啦！`,
      opts: { key: 'dirt-break', cooldownMs: 1400, clipKey: 'dirt_break' }
    });
    return true;
  }

  _emitSuperDrillFusion(playerId) {
    const s = this.state;
    const p = s[playerId];
    this.emit('sfx', { name: 'superFuse' });
    this.spawnParticles(p.r, p.c, '#a855f7', 22, 'star');
    this.spawnParticles(p.r, p.c, '#fde047', 18, 'star');
    this.addFloatingAlert(p.r, p.c, '⚡ 超级电钻合体！', '#7c3aed');
    this.emit('voice', {
      text: '哇——！手枪和电钻合体成超级电钻啦！既能打怪兽，还能直接击碎金刚岩石！',
      opts: { priority: true, clipKey: 'super_fuse' }
    });
  }

  fireBlaster(playerId, preferredTarget = null) {
    const s = this.state;
    if (!s || s.won) return null;
    const p = s[playerId];
    if (!p.hasGun && !this.hasSuperDrill(playerId)) return null;

    const tier = GUN_TIERS[Math.min(3, this.getEffectiveGunStars(playerId))];

    if (preferredTarget && preferredTarget.kind === 'dirt') {
      const { r, c } = preferredTarget;
      if (s.grid[r]?.[c] !== 'C') return null;
      const dx = c + 0.5 - (p.c + 0.5);
      const dy = r + 0.5 - (p.r + 0.5);
      const dist = Math.hypot(dx, dy);
      const ux = dist > 0.01 ? dx / dist : 1;
      const uy = dist > 0.01 ? dy / dist : 0;
      if (Math.abs(dy) > Math.abs(dx)) {
        p.dir = dy >= 0 ? 'down' : 'up';
      } else {
        p.dir = dx >= 0 ? 'right' : 'left';
      }
      const speed = tier.speed * 1.25;
      this.emit('sfx', { name: 'shoot', arg: tier.level });
      const shot = {
        x: p.c + 0.5,
        y: p.r + 0.5,
        vx: ux * speed,
        vy: uy * speed,
        speed,
        level: tier.level,
        damage: tier.damage,
        owner: playerId,
        targetId: null,
        targetTile: { r, c }
      };
      s.projectiles.push(shot);
      return shot;
    }

    let targetMon = null;
    if (preferredTarget) {
      if (preferredTarget.id != null) {
        targetMon = s.monsters.find((m) => m.hp > 0 && m.id === preferredTarget.id) || null;
      }
      if (!targetMon && preferredTarget.r != null && preferredTarget.c != null) {
        targetMon =
          s.monsters.find((m) => m.hp > 0 && m.r === preferredTarget.r && m.c === preferredTarget.c) || null;
      }
    }

    if (targetMon) {
      const dx = targetMon.vx + 0.5 - (p.c + 0.5);
      const dy = targetMon.vy + 0.5 - (p.r + 0.5);
      const dist = Math.hypot(dx, dy);
      const ux = dist > 0.01 ? dx / dist : 1;
      const uy = dist > 0.01 ? dy / dist : 0;
      if (Math.abs(dy) > Math.abs(dx)) {
        p.dir = dy >= 0 ? 'down' : 'up';
      } else {
        p.dir = dx >= 0 ? 'right' : 'left';
      }
      const speed = tier.speed * 1.25;
      this.emit('sfx', { name: 'shoot', arg: tier.level });
      const shot = {
        x: p.c + 0.5,
        y: p.r + 0.5,
        vx: ux * speed,
        vy: uy * speed,
        speed,
        level: tier.level,
        damage: tier.damage,
        owner: playerId,
        targetId: targetMon.id
      };
      s.projectiles.push(shot);
      return shot;
    }

    let dir = DIRS[p.dir] || DIRS.right;
    const autoDir = this._findAutoAimDir(p.r, p.c);
    if (autoDir) dir = autoDir;

    this.emit('sfx', { name: 'shoot', arg: tier.level });
    const shot = {
      x: p.c + 0.5,
      y: p.r + 0.5,
      vx: dir.dc * tier.speed,
      vy: dir.dr * tier.speed,
      speed: tier.speed,
      level: tier.level,
      damage: tier.damage,
      owner: playerId,
      targetId: null
    };
    s.projectiles.push(shot);
    return shot;
  }

  _findAutoAimDir(r, c) {
    const s = this.state;
    let bestDir = null;
    let bestDist = Infinity;
    let dirtDir = null;
    let dirtDist = Infinity;
    for (const d of Object.values(DIRS)) {
      for (let step = 1; step < Math.max(s.rows, s.cols); step++) {
        const nr = r + d.dr * step;
        const nc = c + d.dc * step;
        if (nr < 0 || nr >= s.rows || nc < 0 || nc >= s.cols) break;
        const ch = s.grid[nr][nc];
        if (ch === '#' || ch === 'V' || ch === 'K' || ch === 'X') break;
        if (ch === 'C') {
          if (step < dirtDist) {
            dirtDist = step;
            dirtDir = d;
          }
          break;
        }
        const mon = s.monsters.find((m) => m.hp > 0 && m.r === nr && m.c === nc);
        if (mon) {
          if (step < bestDist) {
            bestDist = step;
            bestDir = d;
          }
          break;
        }
      }
    }
    return bestDir || dirtDir;
  }

  _checkWin() {
    const s = this.state;
    if (!s || s.won) return;
    const g = s.goal;
    const yAtGoal = s.youyou.r === g.r && s.youyou.c === g.c;
    const bAtGoal = s.baba.r === g.r && s.baba.c === g.c;

    if ((yAtGoal || bAtGoal) && !s.hasKey) {
      this.emit('sfx', { name: 'bump' });
      this.addFloatingAlert(g.r, g.c, '🔒 要先找钥匙！', '#d97706');
      this.emit('voice', {
        text: '终点大门锁住啦！快去找到金钥匙才能开门过关哦！',
        opts: { key: 'need-key', priority: true, clipKey: 'need_key' }
      });
      return;
    }

    if (s.mode === '1p') {
      if (yAtGoal && !s.dadRescued) {
        this.addFloatingAlert(g.r, g.c, '🫧 先去救爸爸!', '#3b82f6');
        this.emit('voice', {
          text: '爸爸还在泡泡里等着呢！快先去把爸爸救出来吧！',
          opts: { key: 'need-dad', priority: true }
        });
        return;
      }
      if (yAtGoal && s.dadRescued) {
        s.baba.r = g.r;
        s.baba.c = g.c;
        this._triggerVictory();
      }
    } else if (yAtGoal && bAtGoal) {
      this._triggerVictory();
    } else if (yAtGoal || bAtGoal) {
      this.addFloatingAlert(g.r, g.c, '🌈 等伙伴一起来!', '#8b5cf6');
      this.emit('voice', {
        text: '好耶！已经到终点啦，等另一位小伙伴也一起站上来就过关喽！',
        opts: { key: 'wait-partner', cooldownMs: 2500 }
      });
    }
  }

  _triggerVictory() {
    const s = this.state;
    s.won = true;
    this.emit('sfx', { name: 'victory' });
    this.spawnParticles(s.goal.r, s.goal.c, '#fbbf24', 26, 'star');
    this.spawnParticles(s.goal.r, s.goal.c, '#ff6b4a', 18);

    const totalStars = s.stars.filter((st) => st.collected).length;
    this.emit('victory', { totalStars });
    this.emit('voice', {
      text: `太棒啦！佑佑和爸爸一起到达终点啦！一共收集了 ${totalStars} 颗星星！`,
      opts: { priority: true, clipKey: 'victory' }
    });
  }

  triggerHint() {
    const s = this.state;
    if (!s || s.won) return;
    const { path, message } = findSmartHint(s);
    if (path.length > 0) {
      s.hintPath = path;
      s.hintTimer = 4.5;
      this.emit('sfx', { name: 'star', arg: 2 });
      this.emit('voice', { text: message, opts: { priority: true } });
    } else if (s.youyou.hasGun && s.monsters.some((m) => m.hp > 0)) {
      this.emit('voice', {
        text: '直接点一下调皮小怪兽或者走上去撞它，星星手枪就会嗖地打跑它啦！',
        opts: { priority: true }
      });
    } else {
      this.emit('voice', {
        text: '试试先去拿紫色魔法药水，或者踩下彩色机关哦！',
        opts: { priority: true }
      });
    }
  }

  updateVisualsOnly(dt) {
    const s = this.state;
    if (!s) return;
    for (const p of [s.youyou, s.baba]) {
      const lerp = Math.min(1, dt * 18);
      p.vx += (p.c - p.vx) * lerp;
      p.vy += (p.r - p.vy) * lerp;
      p.bounceScale += (1 - p.bounceScale) * Math.min(1, dt * 10);
      if (p.hopTimer > 0) p.hopTimer = Math.max(0, p.hopTimer - dt);
    }
    for (const mon of s.monsters) {
      if (mon.hp <= 0) continue;
      mon.vx += (mon.c - mon.vx) * Math.min(1, dt * 10);
      mon.vy += (mon.r - mon.vy) * Math.min(1, dt * 10);
    }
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

  update(dt) {
    const s = this.state;
    if (!s) return;

    this.updateVisualsOnly(dt);

    if (s.hintTimer > 0) {
      s.hintTimer -= dt;
      if (s.hintTimer <= 0) s.hintPath = [];
    }

    for (const [playerId, tr] of Object.entries(s.portalTransfers || {})) {
      const p = s[playerId];
      if (!p || p.r !== tr.fromR || p.c !== tr.fromC) {
        delete s.portalTransfers[playerId];
        continue;
      }
      tr.timer -= dt;
      if (tr.timer <= 0) {
        delete s.portalTransfers[playerId];
        const whoName = playerId === 'youyou' ? '佑佑' : '爸爸';
        this.spawnParticles(tr.fromR, tr.fromC, '#a855f7', 14, 'star');
        p.r = tr.toR;
        p.c = tr.toC;
        p.vx = tr.toC;
        p.vy = tr.toR;
        p.bounceScale = 1.26;
        p.hopTimer = 0.16;

        if (s.mode === '1p' && playerId === 'youyou' && s.dadRescued) {
          s.baba.r = tr.toR;
          s.baba.c = tr.toC;
          s.baba.vx = tr.toC;
          s.baba.vy = tr.toR;
          s.baba.hopTimer = 0.16;
        }

        this.spawnParticles(tr.toR, tr.toC, '#c084fc', 16, 'star');
        this.emit('sfx', { name: 'portal' });
        this.addFloatingAlert(tr.toR, tr.toC, '🌀 嗖—传送啦！', '#8b5cf6');
        this.emit('voice', {
          text: `嗖——！${whoName}穿过魔法传送门啦！`,
          opts: { key: `portal-${playerId}`, cooldownMs: 2000 }
        });
        this.emit('hud');
        this._checkWin();
      }
    }

    for (const mon of s.monsters) {
      if (mon.hp <= 0) continue;
      mon.moveCooldown -= dt;
      if (mon.moveCooldown <= 0) {
        mon.moveCooldown = 0.95 + Math.random() * 0.45;
        const choices = Object.values(DIRS)
          .map((d) => ({ r: mon.r + d.dr, c: mon.c + d.dc }))
          .filter(({ r, c }) => {
            if (r < 0 || r >= s.rows || c < 0 || c >= s.cols) return false;
            const ch = s.grid[r][c];
            if (ch !== '.' && ch !== '~') return false;
            if (s.youyou.r === r && s.youyou.c === c) return false;
            if (s.baba.r === r && s.baba.c === c) return false;
            if (s.monsters.some((o) => o !== mon && o.hp > 0 && o.r === r && o.c === c)) return false;
            return true;
          });
        if (choices.length) {
          const pick = choices[Math.floor(Math.random() * choices.length)];
          mon.r = pick.r;
          mon.c = pick.c;
        }
      }
    }

    for (let i = s.projectiles.length - 1; i >= 0; i--) {
      const shot = s.projectiles[i];

      if (shot.targetId != null) {
        const targetMon = s.monsters.find((m) => m.hp > 0 && m.id === shot.targetId);
        if (!targetMon) {
          s.projectiles.splice(i, 1);
          continue;
        }
        const tx = targetMon.vx + 0.5;
        const ty = targetMon.vy + 0.5;
        const dx = tx - shot.x;
        const dy = ty - shot.y;
        const dist = Math.hypot(dx, dy);
        const speed = shot.speed || 10;
        if (dist < 0.62 || dist <= speed * dt) {
          shot.x = tx;
          shot.y = ty;
          this._damageMonster(targetMon, shot);
          s.projectiles.splice(i, 1);
          continue;
        }
        shot.vx = (dx / dist) * speed;
        shot.vy = (dy / dist) * speed;
        shot.x += shot.vx * dt;
        shot.y += shot.vy * dt;
        continue;
      }

      if (shot.targetTile) {
        const { r: tr, c: tc } = shot.targetTile;
        if (s.grid[tr]?.[tc] !== 'C') {
          s.projectiles.splice(i, 1);
          continue;
        }
        const tx = tc + 0.5;
        const ty = tr + 0.5;
        const dx = tx - shot.x;
        const dy = ty - shot.y;
        const dist = Math.hypot(dx, dy);
        const speed = shot.speed || 10;
        if (dist < 0.58 || dist <= speed * dt) {
          shot.x = tx;
          shot.y = ty;
          this._breakDirtWall(tr, tc, shot.owner);
          s.projectiles.splice(i, 1);
          continue;
        }
        shot.vx = (dx / dist) * speed;
        shot.vy = (dy / dist) * speed;
        shot.x += shot.vx * dt;
        shot.y += shot.vy * dt;
        continue;
      }

      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;

      const r = Math.floor(shot.y);
      const c = Math.floor(shot.x);
      if (r < 0 || r >= s.rows || c < 0 || c >= s.cols) {
        s.projectiles.splice(i, 1);
        continue;
      }

      const ch = s.grid[r][c];
      if (ch === 'C') {
        this._breakDirtWall(r, c, shot.owner);
        s.projectiles.splice(i, 1);
        continue;
      }
      if (ch === '#' || ch === 'V' || ch === 'K' || ch === 'X') {
        this.spawnParticles(r, c, '#bae6fd', 6);
        s.projectiles.splice(i, 1);
        continue;
      }

      const hitMon = s.monsters.find(
        (m) => m.hp > 0 && Math.hypot(m.vx + 0.5 - shot.x, m.vy + 0.5 - shot.y) < 0.55
      );
      if (hitMon) {
        this._damageMonster(hitMon, shot);
        s.projectiles.splice(i, 1);
      }
    }
  }

  _damageMonster(mon, shot) {
    const s = this.state;
    const owner = s[shot.owner];

    const effectiveStars = this.getEffectiveGunStars(shot.owner);

    // 大怪兽必须先收集满 3 颗星星升级满级手枪才能打倒！（双人合作按全队星星总数判定）
    if (mon.type === 'M' && (!owner || effectiveStars < 3)) {
      this.emit('sfx', { name: 'boing' });
      this.spawnParticles(mon.r, mon.c, '#a855f7', 12, 'star');
      this.addFloatingAlert(mon.r, mon.c, '⭐ 需3星手枪！', '#7c3aed');
      this.emit('voice', {
        text: '大怪兽穿了星星铠甲！先收集满 3 颗星星升级满级手枪，就能一发打倒它！',
        opts: { key: 'need-3-stars', priority: true }
      });
      return;
    }

    mon.hp -= shot.damage;

    if (mon.hp <= 0) {
      this.emit('sfx', { name: 'monsterPoof' });
      this.spawnParticles(mon.r, mon.c, '#ec4899', 18, 'star');
      this.spawnParticles(mon.r, mon.c, '#fde047', 12, 'star');
      this.emit('voice', {
        text: '咻——啪！调皮小怪兽变成彩虹糖果飞走啦！',
        opts: { key: 'mon-ko', cooldownMs: 1400, clipKey: 'monster_ko' }
      });
    } else {
      this.emit('sfx', { name: 'monsterHit' });
      this.spawnParticles(mon.r, mon.c, '#a855f7', 10);
      this.emit('voice', {
        text: '打中啦！再来一枪！',
        opts: { key: 'mon-hit', cooldownMs: 1600 }
      });
    }
  }
}
