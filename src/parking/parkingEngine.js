import { getCarBounds, solveParking } from './parkingSolver.js';

export class ParkingEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
  }

  emit(type, payload = {}) {
    this.onEvent(type, payload);
  }

  loadLevel(levelDef) {
    const cars = levelDef.cars.map((c) => ({
      ...c,
      vx: c.c,
      vy: c.r
    }));

    this.state = {
      level: levelDef,
      theme: levelDef.theme || 'sunny',
      cars,
      moves: 0,
      par: levelDef.par || 6,
      history: [],
      hint: null,
      hintTimer: 0,
      won: false,
      exiting: false,
      exitProgress: 0,
      honkCarId: null,
      honkTimer: 0,
      particles: []
    };

    this.emit('hud');
    return this.state;
  }

  getMoveBounds(carId) {
    const s = this.state;
    if (!s || s.won || s.exiting) return null;
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return null;
    return getCarBounds(s.cars, idx);
  }

  setDragVisualPos(carId, pos) {
    const s = this.state;
    if (!s || s.won) return;
    const car = s.cars.find((c) => c.id === carId);
    if (!car) return;
    if (car.dir === 'h') car.vx = pos;
    else car.vy = pos;
  }

  moveCarTo(carId, targetPos) {
    const s = this.state;
    if (!s || s.won || s.exiting) return false;
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return false;

    const car = s.cars[idx];
    const bounds = getCarBounds(s.cars, idx);
    const clamped = Math.max(bounds.minPos, Math.min(bounds.maxPos, Math.round(targetPos)));
    const curPos = car.dir === 'h' ? car.c : car.r;

    if (clamped === curPos) {
      car.vx = car.c;
      car.vy = car.r;
      return false;
    }

    s.history.push(s.cars.map((c) => ({ id: c.id, r: c.r, c: c.c })));
    if (car.dir === 'h') {
      car.c = clamped;
      car.vx = clamped;
    } else {
      car.r = clamped;
      car.vy = clamped;
    }

    this._spawnDustPuffs(car);
    s.moves += 1;
    s.hint = null;
    s.hintTimer = 0;

    if (car.id === 'hero' && car.c === 4) {
      s.exiting = true;
      s.won = true;
      const stars = s.moves <= s.par + 2 ? 3 : s.moves <= s.par + 6 ? 2 : 1;
      this._spawnExitConfetti(car.r, 5);
      this.emit('sfx', { name: 'carExit' });
      this.emit('hud');
      this.emit('victory', { moves: s.moves, par: s.par, stars });
      return true;
    }

    this.emit('sfx', { name: 'carSlide' });
    this.emit('hud');
    return true;
  }

  nudgeCar(carId) {
    const s = this.state;
    if (!s || s.won || s.exiting) return false;
    const idx = s.cars.findIndex((c) => c.id === carId);
    if (idx < 0) return false;
    const car = s.cars[idx];
    const curPos = car.dir === 'h' ? car.c : car.r;
    const { minPos, maxPos } = getCarBounds(s.cars, idx);

    if (s.hint && s.hint.id === carId && s.hint.target >= minPos && s.hint.target <= maxPos) {
      return this.moveCarTo(carId, s.hint.target);
    }

    if (carId === 'hero' && maxPos > curPos) {
      return this.moveCarTo(carId, maxPos === 4 ? 4 : curPos + 1);
    }

    const canBack = curPos > minPos;
    const canFwd = curPos < maxPos;
    if (canFwd && !canBack) return this.moveCarTo(carId, curPos + 1);
    if (canBack && !canFwd) return this.moveCarTo(carId, curPos - 1);
    if (canFwd) return this.moveCarTo(carId, curPos + 1);
    this.triggerHonk(carId);
    return false;
  }

  triggerHonk(carId) {
    const s = this.state;
    if (!s || s.won) return;
    s.honkCarId = carId;
    s.honkTimer = 0.34;
    this.emit('sfx', { name: 'carHorn' });
  }

  undo() {
    const s = this.state;
    if (!s || s.won || s.exiting || s.history.length === 0) return false;
    const prev = s.history.pop();
    for (const snap of prev) {
      const car = s.cars.find((c) => c.id === snap.id);
      if (car) {
        car.r = snap.r;
        car.c = snap.c;
      }
    }
    s.moves = Math.max(0, s.moves - 1);
    s.hint = null;
    s.hintTimer = 0;
    this.emit('sfx', { name: 'step' });
    this.emit('hud');
    return true;
  }

  requestHint() {
    const s = this.state;
    if (!s || s.won || s.exiting) return null;
    const res = solveParking(s.cars);
    if (!res.solvable || !res.firstMove) {
      this.emit('voice', { text: '咦，点“撤回”试试或重玩本关再试一次哦！', priority: true });
      return null;
    }
    s.hint = res.firstMove;
    s.hintTimer = 5.0;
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
      text: `看亮闪闪的箭头！把这辆车${dirLabel}滑 ${Math.abs(res.firstMove.delta)} 格吧！`,
      priority: true
    });
    this.emit('hud');
    return s.hint;
  }

  _spawnDustPuffs(car) {
    const cx = car.c + (car.dir === 'h' ? car.len * 0.5 : 0.5);
    const cy = car.r + (car.dir === 'v' ? car.len * 0.5 : 0.5);
    for (let i = 0; i < 6; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 1.1;
      this.state.particles.push({
        x: cx + (Math.random() - 0.5) * 0.4,
        y: cy + (Math.random() - 0.5) * 0.4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 3,
        color: '#f8fafc',
        isDust: true,
        life: 0.32 + Math.random() * 0.16
      });
    }
  }

  _spawnExitConfetti(row, col) {
    const colors = ['#f43f5e', '#fbbf24', '#34d399', '#38bdf8', '#a855f7'];
    for (let i = 0; i < 34; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.5;
      const spd = 2.2 + Math.random() * 4.8;
      this.state.particles.push({
        x: col + 0.5,
        y: row + 0.5,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0.95 + Math.random() * 0.6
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
        car.vx = car.c + s.exitProgress * 2.8;
        car.vy = car.r;
      } else {
        car.vx += (car.c - car.vx) * lerpRate;
        car.vy += (car.r - car.vy) * lerpRate;
      }
    }

    if (s.honkTimer > 0) {
      s.honkTimer = Math.max(0, s.honkTimer - dt);
      if (s.honkTimer === 0) s.honkCarId = null;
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
  }
}
