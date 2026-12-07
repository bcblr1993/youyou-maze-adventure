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

function stepHarmonicSpring(value, velocity, target, stiffness, damping, dt, snapPos = 1e-4, snapVel = 1e-3) {
  if (dt <= 0) return [value, velocity];
  const disp = value - target;
  if (Math.abs(disp) <= snapPos && Math.abs(velocity) <= snapVel) {
    return [target, 0];
  }

  const gamma = damping * 0.5;
  const omega0Sq = stiffness;
  const disc = omega0Sq - gamma * gamma;

  let nextDisp;
  let nextVel;
  if (disc > 1e-6) {
    // Closed-form underdamped oscillator so 60Hz and 120Hz steps settle identically
    const omegaD = Math.sqrt(disc);
    const decay = Math.exp(-gamma * dt);
    const cosD = Math.cos(omegaD * dt);
    const sinD = Math.sin(omegaD * dt);
    const coeffB = (velocity + gamma * disp) / omegaD;
    nextDisp = decay * (disp * cosD + coeffB * sinD);
    nextVel = decay * (velocity * cosD - ((gamma * velocity + omega0Sq * disp) / omegaD) * sinD);
  } else {
    const exp = Math.exp(-gamma * dt);
    nextDisp = (disp + (velocity + gamma * disp) * dt) * exp;
    nextVel = (velocity - gamma * (velocity + gamma * disp) * dt) * exp;
  }

  if (Math.abs(nextDisp) <= snapPos && Math.abs(nextVel) <= snapVel) {
    return [target, 0];
  }
  return [target + nextDisp, nextVel];
}

function createBottleAnim(index, complete) {
  return {
    lift: 0,
    liftVel: 0,
    scaleX: 1,
    scaleXVel: 0,
    scaleY: 1,
    scaleYVel: 0,
    shake: 0,
    waveAmp: 0,
    wavePhase: index * 1.15,
    corkProgress: complete ? 1 : 0,
    glow: 0,
    charmSwing: 0,
    charmVel: 0
  };
}

export class WaterSortEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
    this._nextPourId = 1;
  }

  emit(type, payload = {}) {
    this.onEvent(type, payload);
  }

  loadLevel(levelDef) {
    const bottles = levelDef.bottles.map((b) => b.slice());
    this.state = {
      level: levelDef,
      theme: levelDef.theme || 'meadow',
      bottles,
      bottleAnim: bottles.map((b, i) => createBottleAnim(i, isBottleComplete(b))),
      selectedIdx: null,
      moves: 0,
      par: levelDef.par || 8,
      history: [],
      extraBottleUsed: false,
      activePours: [],
      hint: null,
      hintTimer: 0,
      won: false,
      confetti: [],
      particles: []
    };
    this.emit('hud');
    return this.state;
  }

  _finishPoursTouching(idx) {
    const s = this.state;
    if (!s) return;
    for (let i = s.activePours.length - 1; i >= 0; i--) {
      const p = s.activePours[i];
      if (p.from === idx || p.to === idx) {
        if (!p.finalized) this._finalizePourVisuals(p);
        s.activePours.splice(i, 1);
      }
    }
  }

  _finalizePourVisuals(pour) {
    const s = this.state;
    if (!s || pour.finalized) return;
    pour.finalized = true;

    const dstAnim = s.bottleAnim[pour.to];
    if (dstAnim) {
      dstAnim.scaleX = 1.09;
      dstAnim.scaleY = 0.92;
      dstAnim.waveAmp = Math.max(dstAnim.waveAmp, 0.95);
      dstAnim.charmVel += 6.5;
    }

    if (isBottleComplete(s.bottles[pour.to])) {
      if (dstAnim) {
        dstAnim.corkProgress = 0.01;
        dstAnim.glow = 1.0;
      }
      this._spawnBottleStars(pour.to);
      this.emit('sfx', { name: 'corkPop' });
      const colorName = POTION_COLORS[s.bottles[pour.to][0]]?.name || '彩虹';
      this.emit('voice', {
        text: `哇！集满一瓶闪亮的${colorName}魔法药水啦！`,
        opts: { key: `ws-cork-${pour.to}`, priority: true }
      });
    }

    if (isWaterSortSolved(s.bottles) && !s.won) {
      s.won = true;
      this._spawnWinConfetti();
      const stars = s.extraBottleUsed ? 2 : s.moves <= s.par + 4 ? 3 : 2;
      this.emit('sfx', { name: 'victory' });
      this.emit('victory', { moves: s.moves, par: s.par, stars });
    }
  }

  tapBottle(idx) {
    const s = this.state;
    if (!s || s.won) return false;
    if (idx < 0 || idx >= s.bottles.length) return false;

    const touching = s.activePours.filter((p) => p.from === idx || p.to === idx);
    if (touching.length > 0) {
      if (touching.every((p) => p.finalized || p.progress >= 0.45)) {
        this._finishPoursTouching(idx);
      } else {
        this._triggerShake(idx);
        return false;
      }
    }

    const bottle = s.bottles[idx];
    const anim = s.bottleAnim[idx];

    if (s.selectedIdx === null) {
      if (bottle.length === 0 || isBottleComplete(bottle)) {
        this._triggerShake(idx);
        this.emit('sfx', { name: 'bump' });
        return false;
      }
      s.selectedIdx = idx;
      if (anim) {
        anim.scaleX = 0.94;
        anim.scaleY = 1.07;
        anim.waveAmp = Math.max(anim.waveAmp, 0.45);
        anim.charmVel += 5.5;
      }
      this.emit('sfx', { name: 'bottlePick' });
      this.emit('hud');
      return true;
    }

    if (s.selectedIdx === idx) {
      s.selectedIdx = null;
      if (anim) {
        anim.scaleX = 1.04;
        anim.scaleY = 0.96;
        anim.charmVel -= 4.0;
      }
      this.emit('sfx', { name: 'step' });
      return true;
    }

    const fromIdx = s.selectedIdx;
    this._finishPoursTouching(fromIdx);
    const src = s.bottles[fromIdx];

    if (canPour(src, bottle)) {
      const srcBefore = src.slice();
      const dstBefore = bottle.slice();
      const color = src[src.length - 1];
      const topRun = countTopRun(src);
      const count = Math.min(topRun, BOTTLE_CAPACITY - bottle.length);

      // Snapshot pre-pour logical state atomically, then apply logical pour immediately
      s.history.push({
        bottles: s.bottles.map((b) => b.slice()),
        moves: s.moves
      });
      const res = applyPour(s.bottles, fromIdx, idx);
      if (res) {
        s.bottles = res.bottles;
        s.moves += 1;
      }

      s.selectedIdx = null;
      s.hint = null;
      s.hintTimer = 0;

      const pour = {
        id: this._nextPourId++,
        from: fromIdx,
        to: idx,
        color,
        count,
        srcStartLen: srcBefore.length,
        dstStartLen: dstBefore.length,
        srcBefore,
        dstBefore,
        progress: 0,
        duration: 0.56 + count * 0.075,
        finalized: false,
        dropletAccum: 0
      };
      s.activePours.push(pour);
      this.emit('sfx', { name: 'waterPour', arg: count });
      this.emit('hud');
      return true;
    }

    // Mismatch: if tapped bottle is valid selectable source, switch cleanly
    if (bottle.length > 0 && !isBottleComplete(bottle)) {
      s.selectedIdx = idx;
      if (anim) {
        anim.scaleX = 0.94;
        anim.scaleY = 1.07;
        anim.waveAmp = Math.max(anim.waveAmp, 0.45);
        anim.charmVel += 5.5;
      }
      this.emit('sfx', { name: 'bottlePick' });
      return true;
    }

    this._triggerShake(idx);
    this.emit('sfx', { name: 'bump' });
    this.emit('voice', {
      text: '只能倒进顶部颜色相同，或者空着的水晶瓶里哦！',
      opts: { key: 'ws-rule', cooldownMs: 2500 }
    });
    return false;
  }

  tryDragPour(fromIdx, toIdx) {
    const s = this.state;
    if (!s || s.won || fromIdx === toIdx) return false;
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= s.bottles.length || toIdx >= s.bottles.length) return false;
    this._finishPoursTouching(fromIdx);
    this._finishPoursTouching(toIdx);
    const src = s.bottles[fromIdx];
    const dst = s.bottles[toIdx];
    if (canPour(src, dst)) {
      s.selectedIdx = fromIdx;
      return this.tapBottle(toIdx);
    }
    this._triggerShake(toIdx);
    this.emit('sfx', { name: 'bump' });
    return false;
  }

  _triggerShake(idx) {
    const anim = this.state?.bottleAnim?.[idx];
    if (!anim) return;
    anim.shake = 1.0;
    anim.scaleX = 1.08;
    anim.scaleY = 0.94;
    anim.charmVel += 11;
  }

  finishPourImmediately() {
    const s = this.state;
    if (!s || s.activePours.length === 0) return false;
    for (const p of s.activePours) {
      if (!p.finalized) this._finalizePourVisuals(p);
    }
    s.activePours = [];
    return true;
  }

  undo() {
    const s = this.state;
    if (!s || s.won) return false;
    if (s.activePours.length > 0) {
      s.activePours = [];
    }
    if (s.history.length === 0) return false;
    const snap = s.history.pop();
    s.bottles = snap.bottles;
    s.moves = snap.moves;
    s.selectedIdx = null;
    s.hint = null;
    s.hintTimer = 0;
    s.bottleAnim.forEach((a, i) => {
      a.corkProgress = isBottleComplete(s.bottles[i]) ? 1 : 0;
      a.waveAmp = 0.35;
      a.glow = 0;
    });
    this.emit('sfx', { name: 'step' });
    this.emit('hud');
    return true;
  }

  addExtraBottle() {
    const s = this.state;
    if (!s || s.won || s.extraBottleUsed) return false;
    this.finishPourImmediately();
    s.bottles.push([]);
    s.bottleAnim.push(createBottleAnim(s.bottles.length - 1, false));
    s.bottleAnim[s.bottles.length - 1].scaleX = 0.72;
    s.bottleAnim[s.bottles.length - 1].scaleY = 1.24;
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
    if (!s || s.won) return null;
    this.finishPourImmediately();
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
    const colors = ['#fde047', '#fb4f79', '#38bdf8', '#c084fc', '#34d399', '#fb923c'];
    this.state.particles.push({
      bottleIdx,
      kind: 'ring',
      dist: 6,
      speed: 120,
      size: 2,
      color: '#fef08a',
      life: 0.55,
      maxLife: 0.55
    });
    for (let i = 0; i < 24; i++) {
      this.state.particles.push({
        bottleIdx,
        kind: i % 2 === 0 ? 'sparkle' : 'star',
        ang: (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25,
        dist: 4,
        speed: 52 + Math.random() * 78,
        size: 4.5 + Math.random() * 4.5,
        color: colors[i % colors.length],
        life: 0.72 + Math.random() * 0.45
      });
    }
  }

  _spawnSplashDroplet(bottleIdx, colorHex, surfaceFrac = 0.5) {
    const life = 0.36 + Math.random() * 0.14;
    this.state.particles.push({
      bottleIdx,
      kind: 'drop',
      ox: (Math.random() - 0.5) * 10,
      oy: 0,
      vx: (Math.random() - 0.5) * 44,
      vy: -(42 + Math.random() * 44),
      surfaceFrac,
      size: 2.2 + Math.random() * 2.2,
      color: colorHex,
      isDrop: true,
      life,
      maxLife: 0.5
    });
  }

  _spawnWinConfetti() {
    const colors = ['#f43f5e', '#fbbf24', '#34d399', '#38bdf8', '#a855f7', '#fb923c'];
    for (let i = 0; i < 42; i++) {
      this.state.confetti.push({
        nx: Math.random(),
        ny: -0.05 - Math.random() * 0.25,
        vx: (Math.random() - 0.5) * 0.14,
        vy: 0.24 + Math.random() * 0.32,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        life: 2.2 + Math.random() * 1.4
      });
    }
  }

  update(dt) {
    const s = this.state;
    if (!s) return;

    for (let i = 0; i < s.bottleAnim.length; i++) {
      const a = s.bottleAnim[i];
      const targetLift = s.selectedIdx === i ? -20 : 0;
      [a.lift, a.liftVel] = stepHarmonicSpring(a.lift, a.liftVel, targetLift, 576, 26.88, dt, 1e-3, 1e-2);
      [a.scaleX, a.scaleXVel] = stepHarmonicSpring(a.scaleX, a.scaleXVel, 1, 484, 19.8, dt, 1e-4, 1e-3);
      [a.scaleY, a.scaleYVel] = stepHarmonicSpring(a.scaleY, a.scaleYVel, 1, 484, 19.8, dt, 1e-4, 1e-3);

      a.shake = Math.max(0, a.shake - dt * 3.8);
      a.waveAmp = Math.max(0, a.waveAmp - dt * 1.6);
      a.wavePhase += dt * 7.5;
      a.glow = Math.max(0, a.glow - dt * 0.7);
      [a.charmSwing, a.charmVel] = stepHarmonicSpring(a.charmSwing, a.charmVel, 0, 42, 6.5, dt, 1e-4, 1e-3);
      a.charmSwing = Math.max(-0.85, Math.min(0.85, a.charmSwing));

      if (a.corkProgress > 0 && a.corkProgress < 1) {
        a.corkProgress = Math.min(1, a.corkProgress + dt * 2.8);
      }
    }

    for (let i = s.activePours.length - 1; i >= 0; i--) {
      const p = s.activePours[i];
      p.progress = Math.min(1, p.progress + dt / p.duration);

      const srcAnim = s.bottleAnim[p.from];
      if (srcAnim) {
        const pourSlosh = p.progress < 0.78 ? 0.65 + 0.25 * Math.sin(p.progress * Math.PI) : 0.45;
        srcAnim.waveAmp = Math.max(srcAnim.waveAmp, pourSlosh);
      }

      if (p.progress >= 0.24 && p.progress <= 0.76) {
        const dstAnim = s.bottleAnim[p.to];
        if (dstAnim) dstAnim.waveAmp = Math.max(dstAnim.waveAmp, 0.9);
        p.dropletAccum += dt;
        if (p.dropletAccum >= 0.055) {
          p.dropletAccum = 0;
          const pourLinear = Math.max(0, Math.min(1, (p.progress - 0.24) / 0.52));
          const surfaceFrac = Math.min(1, (p.dstStartLen + p.count * pourLinear) / BOTTLE_CAPACITY);
          const foamCol = POTION_COLORS[p.color]?.foam || POTION_COLORS[p.color]?.light || '#ffffff';
          this._spawnSplashDroplet(p.to, foamCol, surfaceFrac);
        }
      }

      if (p.progress >= 0.76 && !p.finalized) {
        this._finalizePourVisuals(p);
      }

      if (p.progress >= 1) {
        const srcAnim = s.bottleAnim[p.from];
        if (srcAnim) {
          srcAnim.scaleX = 1.08;
          srcAnim.scaleY = 0.93;
          srcAnim.waveAmp = Math.max(srcAnim.waveAmp, 0.45);
          srcAnim.charmVel += 5.0;
        }
        s.activePours.splice(i, 1);
      }
    }

    if (s.hintTimer > 0) {
      s.hintTimer = Math.max(0, s.hintTimer - dt);
      if (s.hintTimer === 0) s.hint = null;
    }

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      if (pt.kind === 'drop') {
        pt.ox += pt.vx * dt;
        pt.oy += pt.vy * dt;
        pt.vy += 210 * dt;
        pt.life -= dt;
      } else if (pt.kind === 'ring') {
        pt.dist += pt.speed * dt;
        pt.life -= dt;
      } else {
        pt.dist += pt.speed * dt;
        pt.speed *= Math.max(0.85, 1 - dt * 1.8);
        pt.life -= dt;
      }
      if (pt.life <= 0) s.particles.splice(i, 1);
    }

    for (let i = s.confetti.length - 1; i >= 0; i--) {
      const c = s.confetti[i];
      c.nx += c.vx * dt;
      c.ny += c.vy * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0) s.confetti.splice(i, 1);
    }
  }
}
