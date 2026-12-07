import { getCarBounds, getBlockingCarId, isHeroExitClear, solveParking } from './parkingSolver.js';

const BUMP_LINES = ['让一让~', '别挤啦!', '嘀嘀!', '过不去啦~'];

export class ParkingEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
    this._evalToken = 0;
    this._evalRafId = null;
    this._evalTimerId = null;
  }

  emit(type, payload = {}) {
    this.onEvent(type, payload);
  }

  _cancelDeferredOptimalEval() {
    this._evalToken += 1;
    if (this._evalRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._evalRafId);
      this._evalRafId = null;
    }
    if (this._evalTimerId !== null) {
      clearTimeout(this._evalTimerId);
      this._evalTimerId = null;
    }
  }

  _scheduleOptimalEval(onSolved) {
    this._cancelDeferredOptimalEval();
    const stateRef = this.state;
    if (!stateRef || stateRef.won) return;
    const token = this._evalToken;

    const run = () => {
      this._evalTimerId = null;
      if (token !== this._evalToken || this.state !== stateRef || stateRef.won) return;
      const solved = solveParking(stateRef.cars, 5000);
      if (token !== this._evalToken || this.state !== stateRef || stateRef.won) return;
      if (solved.solvable) {
        onSolved(solved, stateRef);
      }
    };

    const enqueueTimeout = () => {
      this._evalTimerId = setTimeout(run, 0);
      if (this._evalTimerId && typeof this._evalTimerId.unref === 'function') {
        this._evalTimerId.unref();
      }
    };

    if (typeof requestAnimationFrame === 'function' && typeof cancelAnimationFrame === 'function') {
      this._evalRafId = requestAnimationFrame(() => {
        this._evalRafId = null;
        if (token !== this._evalToken || this.state !== stateRef || stateRef.won) return;
        enqueueTimeout();
      });
    } else {
      enqueueTimeout();
    }
  }

  loadLevel(levelDef, opts = {}) {
    this._cancelDeferredOptimalEval();
    const cars = levelDef.cars.map((c) => ({
      ...c,
      vx: c.c,
      vy: c.r,
      bumpShift: 0,
      flashTimer: 0
    }));

    this.state = {
      level: levelDef,
      theme: levelDef.theme || 'sunny',
      heroSkin: opts.heroSkin || 'classic',
      cars,
      moves: 0,
      par: levelDef.par || 6,
      optimalLeft: levelDef.par || 6,
      streak: 0,
      exitClear: isHeroExitClear(cars),
      airliftsLeft: 1,
      usedAirlift: false,
      airliftMode: false,
      airliftAnim: null,
      history: [],
      hint: null,
      hintTimer: 0,
      won: false,
      exiting: false,
      exitProgress: 0,
      honkCarId: null,
      honkTimer: 0,
      bumpedCarId: null,
      bumpedTimer: 0,
      draggingCarId: null,
      rubberCarId: null,
      rubberOffset: 0,
      particles: [],
      skidMarks: [],
      popups: []
    };

    this.emit('hud');
    return this.state;
  }

  getLiveStarRating() {
    const s = this.state;
    if (!s) return 3;
    if (s.usedAirlift) {
      return s.moves <= s.par + 4 ? 2 : 1;
    }
    if (s.moves <= s.par + 2) return 3;
    if (s.moves <= s.par + 6) return 2;
    return 1;
  }

  getMoveBounds(carId) {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim) return null;
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return null;
    return getCarBounds(s.cars, idx);
  }

  startDrag(carId) {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim) return false;
    const car = s.cars.find((c) => c.id === carId);
    if (!car) return false;
    s.draggingCarId = carId;
    return true;
  }

  endDrag() {
    this.clearDragVisual();
  }

  setDragVisualPos(carId, pos, rubberOffset = 0) {
    const s = this.state;
    if (!s || s.won) return;
    const car = s.cars.find((c) => c.id === carId);
    if (!car) return;
    s.draggingCarId = carId;
    const visualPos = pos + rubberOffset;
    if (car.dir === 'h') car.vx = visualPos;
    else car.vy = visualPos;
    s.rubberCarId = rubberOffset !== 0 ? carId : null;
    s.rubberOffset = rubberOffset;
  }

  clearDragVisual() {
    const s = this.state;
    if (!s) return;
    s.draggingCarId = null;
    s.rubberCarId = null;
    s.rubberOffset = 0;
  }

  _pushHistory() {
    const s = this.state;
    s.history.push({
      cars: s.cars.map((c) => ({ id: c.id, type: c.type, dir: c.dir, r: c.r, c: c.c, len: c.len })),
      moves: s.moves,
      airliftsLeft: s.airliftsLeft,
      usedAirlift: s.usedAirlift,
      optimalLeft: s.optimalLeft,
      streak: s.streak
    });
  }

  moveCarTo(carId, targetPos) {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim) return false;
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return false;

    const car = s.cars[idx];
    const bounds = getCarBounds(s.cars, idx);
    const clamped = Math.max(bounds.minPos, Math.min(bounds.maxPos, Math.round(targetPos)));
    const curPos = car.dir === 'h' ? car.c : car.r;

    s.draggingCarId = null;
    s.rubberCarId = null;
    s.rubberOffset = 0;

    if (clamped === curPos) {
      return false;
    }

    this._pushHistory();
    const prevOptimal = s.optimalLeft;
    const prevExitClear = s.exitClear;
    const dist = Math.abs(clamped - curPos);

    this._spawnSkidMark(car, curPos, clamped);
    if (car.dir === 'h') {
      car.c = clamped;
    } else {
      car.r = clamped;
    }

    this._spawnDustPuffs(car, Math.sign(clamped - curPos));
    s.moves += 1;
    s.hint = null;
    s.hintTimer = 0;

    if (car.id === 'hero' && car.c === 4) {
      this._cancelDeferredOptimalEval();
      car.vx = 4;
      s.exiting = true;
      s.won = true;
      s.exitClear = true;
      const stars = this.getLiveStarRating();
      this._spawnExitConfetti(car.r, 5);
      this._spawnPopup(5.0, car.r + 0.15, '冲鸭！出发啦！', '#ffffff', '#16a34a');
      this.emit('sfx', { name: 'carExit' });
      this.emit('hud');
      this.emit('victory', { moves: s.moves, par: s.par, stars, usedAirlift: s.usedAirlift });
      return true;
    }

    s.exitClear = isHeroExitClear(s.cars);
    if (!prevExitClear && s.exitClear) {
      this.emit('sfx', { name: 'exitClearChime' });
      this._spawnPopup(5.1, 2.1, '🟢 出口畅通啦！', '#065f46', '#bbf7d0');
    }

    this._scheduleOptimalEval((solved, stateRef) => {
      if (solved.minMoves < prevOptimal) {
        stateRef.streak += 1;
        if (stateRef.streak >= 2) {
          this.emit('sfx', { name: 'comboChime', arg: stateRef.streak });
          const cx = car.c + (car.dir === 'h' ? car.len * 0.5 : 0.5);
          const cy = car.r - 0.15;
          const label = stateRef.streak >= 4 ? `👑 ${stateRef.streak}连大师!` : stateRef.streak === 3 ? '🔥 3连神操作!' : '✨ 2连好棋!';
          this._spawnPopup(cx, cy, label, '#78350f', '#fde047');
        }
      } else if (solved.minMoves > prevOptimal) {
        stateRef.streak = 0;
      }
      stateRef.optimalLeft = solved.minMoves;
    });

    this.emit('sfx', { name: 'carSlide', arg: [dist, s.streak] });
    this.emit('hud');
    return true;
  }

  nudgeCar(carId, preferSign = 0) {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim) return false;
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return false;
    const car = s.cars[idx];
    const curPos = car.dir === 'h' ? car.c : car.r;
    const { minPos, maxPos } = getCarBounds(s.cars, idx);

    if (s.hint && s.hint.id === carId && s.hint.target >= minPos && s.hint.target <= maxPos) {
      return this.moveCarTo(carId, s.hint.target);
    }

    if (carId === 'hero' && maxPos === 4) {
      return this.moveCarTo('hero', 4);
    }

    if (preferSign < 0 && curPos > minPos) return this.moveCarTo(carId, curPos - 1);
    if (preferSign > 0 && curPos < maxPos) return this.moveCarTo(carId, curPos + 1);

    const canBack = curPos > minPos;
    const canFwd = curPos < maxPos;
    if (canFwd && !canBack) return this.moveCarTo(carId, curPos + 1);
    if (canBack && !canFwd) return this.moveCarTo(carId, curPos - 1);
    if (canFwd) return this.moveCarTo(carId, curPos + 1);

    this.triggerBump(carId, preferSign || 1);
    return false;
  }

  triggerBump(carId, dirSign = 1) {
    const s = this.state;
    if (!s || s.won) return;
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return;
    const car = s.cars[idx];

    s.honkCarId = carId;
    s.honkTimer = 0.42;

    const blockerId = getBlockingCarId(s.cars, idx, dirSign);
    if (blockerId) {
      const blocker = s.cars.find((c) => c.id === blockerId);
      s.bumpedCarId = blockerId;
      s.bumpedTimer = 0.42;
      if (blocker) {
        blocker.flashTimer = 0.45;
        blocker.bumpShift = dirSign * 0.12;
        const bx = blocker.c + (blocker.dir === 'h' ? blocker.len * 0.5 : 0.5);
        const by = blocker.r - 0.12;
        const text = BUMP_LINES[Math.floor(Math.random() * BUMP_LINES.length)];
        this._spawnPopup(bx, by, text, '#991b1b', '#fef08a');
      }
    }

    this.emit('sfx', { name: 'carBump' });
    this.emit('sfx', { name: 'carHorn', arg: car.type });
  }

  triggerHonk(carId, dirSign = 1) {
    this.triggerBump(carId, dirSign);
  }

  toggleAirliftMode() {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim || s.airliftsLeft <= 0) return false;
    s.airliftMode = !s.airliftMode;
    this.emit('hud');
    return s.airliftMode;
  }

  triggerAirlift(carId) {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim || s.airliftsLeft <= 0) return false;
    if (carId === 'hero') {
      this.emit('voice', { text: '小红车是主角哦，点一辆挡路的小车让直升机吊走！', priority: true });
      return false;
    }
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return false;
    const car = s.cars[idx];

    this._pushHistory();
    s.airliftMode = false;
    s.airliftAnim = {
      carId,
      carSnapshot: { ...car },
      progress: 0,
      removed: false
    };
    this.emit('sfx', { name: 'helicopterLift' });
    this.emit('voice', { text: '救援直升机出动！把挡路的小车吊走咯！', priority: true });
    this.emit('hud');
    return true;
  }

  undo() {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim || s.history.length === 0) return false;
    this._cancelDeferredOptimalEval();
    s.draggingCarId = null;
    s.rubberCarId = null;
    s.rubberOffset = 0;
    const prev = s.history.pop();
    const existingById = new Map(s.cars.map((c) => [c.id, c]));
    s.cars = prev.cars.map((snap) => {
      const existing = existingById.get(snap.id);
      if (existing) {
        existing.r = snap.r;
        existing.c = snap.c;
        return existing;
      }
      return {
        ...snap,
        vx: snap.c,
        vy: Math.max(-1.5, snap.r - 1.2),
        bumpShift: 0,
        flashTimer: 0
      };
    });
    s.moves = prev.moves;
    s.airliftsLeft = prev.airliftsLeft;
    s.usedAirlift = prev.usedAirlift;
    s.optimalLeft = prev.optimalLeft;
    s.streak = prev.streak;
    s.airliftMode = false;
    s.exitClear = isHeroExitClear(s.cars);
    s.hint = null;
    s.hintTimer = 0;
    this.emit('sfx', { name: 'step' });
    this.emit('hud');
    return true;
  }

  requestHint() {
    const s = this.state;
    if (!s || s.won || s.exiting || s.airliftAnim) return null;
    const res = solveParking(s.cars);
    if (!res.solvable || !res.firstMove) {
      this.emit('voice', { text: '咦，点“撤回”试试，或用“直升机”吊走一辆车吧！', priority: true });
      return null;
    }
    s.hint = res.firstMove;
    s.hintTimer = 5.5;
    const car = s.cars.find((c) => c.id === res.firstMove.id);
    const dirLabel = res.firstMove.delta > 0
      ? car?.dir === 'h'
        ? '向右'
        : '向下'
      : car?.dir === 'h'
        ? '向左'
        : '向上';
    this.emit('sfx', { name: 'star', arg: 2 });
    this.emit('voice', {
      text: `看亮闪闪的虚线车位！把这辆车${dirLabel}滑 ${Math.abs(res.firstMove.delta)} 格吧！`,
      priority: true
    });
    this.emit('hud');
    return s.hint;
  }

  _spawnSkidMark(car, fromPos, toPos) {
    if (!this.state) return;
    const x1 = car.dir === 'h' ? fromPos + car.len * 0.5 : car.c + 0.5;
    const y1 = car.dir === 'v' ? fromPos + car.len * 0.5 : car.r + 0.5;
    const x2 = car.dir === 'h' ? toPos + car.len * 0.5 : car.c + 0.5;
    const y2 = car.dir === 'v' ? toPos + car.len * 0.5 : car.r + 0.5;
    this.state.skidMarks.push({
      x1,
      y1,
      x2,
      y2,
      dir: car.dir,
      life: 0.9,
      maxLife: 0.9
    });
  }

  _spawnPopup(x, y, text, color = '#0f172a', bg = '#fef08a') {
    if (!this.state) return;
    this.state.popups.push({
      x,
      y,
      text,
      color,
      bg,
      life: 1.05,
      maxLife: 1.05
    });
  }

  _spawnDustPuffs(car, moveSign = 1) {
    const tailX = car.dir === 'h'
      ? (moveSign > 0 ? car.c + 0.15 : car.c + car.len - 0.15)
      : car.c + 0.5;
    const tailY = car.dir === 'v'
      ? (moveSign > 0 ? car.r + 0.15 : car.r + car.len - 0.15)
      : car.r + 0.5;
    for (let i = 0; i < 7; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.5 + Math.random() * 1.15;
      this.state.particles.push({
        x: tailX + (Math.random() - 0.5) * 0.35,
        y: tailY + (Math.random() - 0.5) * 0.35,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3.5 + Math.random() * 3.5,
        color: '#f8fafc',
        isDust: true,
        life: 0.34 + Math.random() * 0.16
      });
    }
  }

  _spawnExitConfetti(row, col) {
    const colors = ['#f43f5e', '#fbbf24', '#34d399', '#38bdf8', '#a855f7', '#fb7185'];
    for (let i = 0; i < 42; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.5;
      const spd = 2.4 + Math.random() * 5.2;
      this.state.particles.push({
        x: col + 0.5,
        y: row + 0.5,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.7,
        size: 4 + Math.random() * 5.5,
        color: colors[i % colors.length],
        life: 1.05 + Math.random() * 0.65
      });
    }
  }

  update(dt) {
    const s = this.state;
    if (!s) return;

    const lerpRate = Math.min(1, dt * 18);
    for (const car of s.cars) {
      if (car.id === 'hero' && s.exiting) {
        s.exitProgress = Math.min(1, s.exitProgress + dt * 1.45);
        car.vx = car.c + s.exitProgress * 2.9;
        car.vy = car.r;
      } else if (s.draggingCarId !== car.id) {
        const rubX = s.rubberCarId === car.id && car.dir === 'h' ? s.rubberOffset : 0;
        const rubY = s.rubberCarId === car.id && car.dir === 'v' ? s.rubberOffset : 0;
        car.vx += (car.c + rubX - car.vx) * lerpRate;
        car.vy += (car.r + rubY - car.vy) * lerpRate;
      }

      if (car.bumpShift) {
        car.bumpShift *= Math.max(0, 1 - dt * 14);
        if (Math.abs(car.bumpShift) < 0.004) car.bumpShift = 0;
      }
      if (car.flashTimer > 0) {
        car.flashTimer = Math.max(0, car.flashTimer - dt);
      }
    }

    if (s.airliftAnim) {
      const anim = s.airliftAnim;
      anim.progress = Math.min(1, anim.progress + dt * 1.05);
      if (anim.progress >= 0.42 && !anim.removed) {
        anim.removed = true;
        s.cars = s.cars.filter((c) => c.id !== anim.carId);
        s.airliftsLeft = Math.max(0, s.airliftsLeft - 1);
        s.usedAirlift = true;
        s.hint = null;
        s.hintTimer = 0;
        const wasClear = s.exitClear;
        s.exitClear = isHeroExitClear(s.cars);
        this._scheduleOptimalEval((solved, stateRef) => {
          stateRef.optimalLeft = solved.minMoves;
        });
        const snap = anim.carSnapshot;
        const cx = snap.c + (snap.dir === 'h' ? snap.len * 0.5 : 0.5);
        this._spawnPopup(cx, snap.r + 0.1, '🚁 吊走啦!', '#0c4a6e', '#bae6fd');
        if (!wasClear && s.exitClear) {
          this.emit('sfx', { name: 'exitClearChime' });
          this._spawnPopup(5.1, 2.1, '🟢 出口畅通啦！', '#065f46', '#bbf7d0');
        }
        this.emit('hud');
      }
      if (anim.progress >= 1) {
        s.airliftAnim = null;
        this.emit('hud');
      }
    }

    if (s.honkTimer > 0) {
      s.honkTimer = Math.max(0, s.honkTimer - dt);
      if (s.honkTimer === 0) s.honkCarId = null;
    }

    if (s.bumpedTimer > 0) {
      s.bumpedTimer = Math.max(0, s.bumpedTimer - dt);
      if (s.bumpedTimer === 0) s.bumpedCarId = null;
    }

    if (s.hintTimer > 0) {
      s.hintTimer = Math.max(0, s.hintTimer - dt);
      if (s.hintTimer === 0) s.hint = null;
    }

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      if (!pt.isDust) pt.vy += 5.5 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) s.particles.splice(i, 1);
    }

    for (let i = s.skidMarks.length - 1; i >= 0; i--) {
      s.skidMarks[i].life -= dt;
      if (s.skidMarks[i].life <= 0) s.skidMarks.splice(i, 1);
    }

    for (let i = s.popups.length - 1; i >= 0; i--) {
      const p = s.popups[i];
      p.y -= 0.45 * dt;
      p.life -= dt;
      if (p.life <= 0) s.popups.splice(i, 1);
    }
  }
}
