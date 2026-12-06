import {
  BOTTLE_CAPACITY,
  POTION_COLORS,
  canPour,
  countTopRun,
  applyPour,
  isBottleComplete,
  isWaterSortSolved,
  solveWaterSort
} from './waterSortSolver.js';

export class WaterSortEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
  }

  emit(type, payload = {}) {
    this.onEvent(type, payload);
  }

  loadLevel(levelDef) {
    this.state = {
      level: levelDef,
      theme: levelDef.theme || 'meadow',
      bottles: levelDef.bottles.map((b) => b.slice()),
      selectedIdx: null,
      moves: 0,
      par: levelDef.par || 8,
      history: [],
      extraBottleUsed: false,
      activePour: null,
      hint: null,
      hintTimer: 0,
      won: false,
      corkGlow: {},
      particles: []
    };
    this.emit('hud');
    return this.state;
  }

  tapBottle(idx) {
    const s = this.state;
    if (!s || s.won || s.activePour) return false;
    if (idx < 0 || idx >= s.bottles.length) return false;

    const bottle = s.bottles[idx];
    if (s.selectedIdx === null) {
      if (bottle.length === 0 || isBottleComplete(bottle)) {
        this.emit('sfx', { name: 'bump' });
        return false;
      }
      s.selectedIdx = idx;
      this.emit('sfx', { name: 'bottlePick' });
      this.emit('hud');
      return true;
    }

    if (s.selectedIdx === idx) {
      s.selectedIdx = null;
      this.emit('sfx', { name: 'step' });
      return true;
    }

    const src = s.bottles[s.selectedIdx];
    if (canPour(src, bottle)) {
      const from = s.selectedIdx;
      const color = src[src.length - 1];
      const topRun = countTopRun(src);
      const count = Math.min(topRun, BOTTLE_CAPACITY - bottle.length);

      s.history.push({
        bottles: s.bottles.map((b) => b.slice()),
        moves: s.moves
      });
      s.selectedIdx = null;
      s.hint = null;
      s.hintTimer = 0;
      s.activePour = {
        from,
        to: idx,
        color,
        count,
        progress: 0,
        duration: 0.38,
        applied: false
      };
      this.emit('sfx', { name: 'waterPour' });
      return true;
    }

    // Mismatch: if tapped bottle is valid selectable source, switch selection cleanly
    if (bottle.length > 0 && !isBottleComplete(bottle)) {
      s.selectedIdx = idx;
      this.emit('sfx', { name: 'bottlePick' });
      return true;
    }

    this.emit('sfx', { name: 'bump' });
    this.emit('voice', {
      text: '只能倒进顶部颜色相同，或者空着的水晶瓶里哦！',
      opts: { key: 'ws-rule', cooldownMs: 2500 }
    });
    return false;
  }

  finishPourImmediately() {
    const s = this.state;
    if (!s || !s.activePour || s.activePour.applied) return false;
    const { from, to } = s.activePour;
    const res = applyPour(s.bottles, from, to);
    s.activePour.applied = true;
    s.activePour = null;
    if (!res) return false;

    s.bottles = res.bottles;
    s.moves += 1;

    if (isBottleComplete(s.bottles[to])) {
      s.corkGlow[to] = 1.0;
      this._spawnBottleStars(to);
      this.emit('sfx', { name: 'corkPop' });
      const colorName = POTION_COLORS[s.bottles[to][0]]?.name || '彩虹';
      this.emit('voice', {
        text: `哇！集满一瓶闪亮的${colorName}魔法药水啦！`,
        opts: { key: `ws-cork-${to}`, priority: true }
      });
    }

    if (isWaterSortSolved(s.bottles)) {
      s.won = true;
      const stars = s.extraBottleUsed ? 2 : s.moves <= s.par + 4 ? 3 : 2;
      this.emit('sfx', { name: 'victory' });
      this.emit('victory', { moves: s.moves, par: s.par, stars });
    }

    this.emit('hud');
    return true;
  }

  undo() {
    const s = this.state;
    if (!s || s.won) return false;
    if (s.activePour) {
      s.activePour = null;
    }
    if (s.history.length === 0) return false;
    const snap = s.history.pop();
    s.bottles = snap.bottles;
    s.moves = snap.moves;
    s.selectedIdx = null;
    s.hint = null;
    s.hintTimer = 0;
    this.emit('sfx', { name: 'step' });
    this.emit('hud');
    return true;
  }

  addExtraBottle() {
    const s = this.state;
    if (!s || s.won || s.extraBottleUsed) return false;
    if (s.activePour) this.finishPourImmediately();
    s.bottles.push([]);
    s.extraBottleUsed = true;
    s.selectedIdx = null;
    s.hint = null;
    this.emit('sfx', { name: 'superFuse' });
    this.emit('voice', { text: '魔法变出 1 个新空瓶子来帮忙啦！', priority: true });
    this.emit('hud');
    return true;
  }

  requestHint() {
    const s = this.state;
    if (!s || s.won || s.activePour) return null;
    const res = solveWaterSort(s.bottles, 25000);
    if (!res.solvable || !res.firstMove) {
      this.emit('voice', {
        text: s.extraBottleUsed
          ? '可以先点“撤回”回到刚才那一步再试哦！'
          : '有点卡住啦！点上面的 ➕ 号可以召唤 1 个魔法空瓶子帮忙！',
        priority: true
      });
      return null;
    }
    s.hint = res.firstMove;
    s.hintTimer = 5.0;
    s.selectedIdx = res.firstMove.from;
    this.emit('sfx', { name: 'star', arg: 2 });
    this.emit('voice', {
      text: `试着把第 ${res.firstMove.from + 1} 号瓶倒进第 ${res.firstMove.to + 1} 号瓶里吧！`,
      priority: true
    });
    return s.hint;
  }

  _spawnBottleStars(bottleIdx) {
    const colors = ['#fde047', '#f43f5e', '#38bdf8', '#a855f7', '#34d399'];
    for (let i = 0; i < 16; i++) {
      this.state.particles.push({
        bottleIdx,
        ang: (Math.PI * 2 * i) / 16,
        dist: 0,
        speed: 45 + Math.random() * 55,
        color: colors[i % colors.length],
        life: 0.75 + Math.random() * 0.35
      });
    }
  }

  update(dt) {
    const s = this.state;
    if (!s) return;

    if (s.activePour) {
      s.activePour.progress = Math.min(1, s.activePour.progress + dt / s.activePour.duration);
      if (s.activePour.progress >= 1) {
        this.finishPourImmediately();
      }
    }

    if (s.hintTimer > 0) {
      s.hintTimer = Math.max(0, s.hintTimer - dt);
      if (s.hintTimer === 0) s.hint = null;
    }

    for (const [k, v] of Object.entries(s.corkGlow)) {
      if (v > 0) s.corkGlow[k] = Math.max(0, v - dt * 0.9);
    }

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      pt.dist += pt.speed * dt;
      pt.life -= dt;
      if (pt.life <= 0) s.particles.splice(i, 1);
    }
  }
}
