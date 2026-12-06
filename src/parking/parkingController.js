import { PARKING_LEVELS, PARKING_THEMES, generateEndlessParkingLevel } from './parkingLevels.js';
import { ParkingEngine } from './parkingEngine.js';
import { ParkingRenderer } from './parkingRenderer.js';
import { SoundFX } from '../audio/soundFx.js';
import { VoiceGuide } from '../audio/voiceGuide.js';

const STORAGE_KEY = 'youyou_parking_v1';

function defaultSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    parentUnlock: false,
    muted: false
  };
}

export class ParkingController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.saveData = this._loadSave();

    this.sfx = new SoundFX();
    this.toastTimer = null;
    this.voice = new VoiceGuide((txt) => this._showToast(txt));

    this.canvas = document.getElementById('parking-canvas');
    this.renderer = new ParkingRenderer(this.canvas);
    this.engine = new ParkingEngine((type, payload) => this._onEngineEvent(type, payload));

    this.screen = 'parking-home';
    this.levelIdx = 0;
    this.endlessRound = 1;
    this.isEndless = false;
    this.dragState = null;
    this.lastTime = 0;

    this._bindUI();
    this._bindCanvasInput();
    this._syncSettings();
    this._startLoop();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      return { ...defaultSave(), ...JSON.parse(raw) };
    } catch {
      return defaultSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore
    }
  }

  _showToast(txt) {
    const b = document.getElementById('parking-voice-banner');
    const el = document.getElementById('parking-voice-text');
    if (el) el.textContent = txt;
    if (!b) return;
    b.classList.add('voice-toast--visible');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => b.classList.remove('voice-toast--visible'), 2600);
  }

  activate() {
    this.active = true;
    this.showScreen('parking-home');
  }

  deactivate() {
    this.active = false;
    this.dragState = null;
    this.renderer.dragCarId = null;
  }

  showScreen(id) {
    this.screen = id;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    if (id === 'parking-home') {
      this._syncSettings();
    } else if (id === 'parking-game') {
      this.renderer.resize();
    }
  }

  _syncSettings() {
    this.sfx.setMuted(this.saveData.muted);
    this.voice.setMuted(this.saveData.muted);
    const muteBtn = document.getElementById('btn-parking-mute');
    if (muteBtn) muteBtn.textContent = this.saveData.muted ? '🔇' : '🔈';
    const unlock = document.getElementById('toggle-parking-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;
    const startBtn = document.getElementById('btn-parking-start');
    if (startBtn) {
      const nextLvl = Math.min(PARKING_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
      const strongEl = startBtn.querySelector('strong');
      const smallEl = startBtn.querySelector('small');
      if (strongEl) {
        strongEl.textContent =
          nextLvl > 1 || cleared > 0
            ? `继续第 ${nextLvl} 关挪车挑战（共 ${PARKING_LEVELS.length} 关）`
            : `开始挪车大闯关（${PARKING_LEVELS.length}关阶梯难度）`;
      }
      if (smallEl) {
        smallEl.textContent =
          cleared > 0
            ? `已通关 ${cleared}/${PARKING_LEVELS.length} 关 · 自动保存进度，下次打开接着玩`
            : `1–10关 3岁入门 · 11–20关消防站 · 21–30关游乐场 · 31–40关6–8岁大师`;
      }
    }
  }

  _bindUI() {
    const unlockAudio = () => {
      this.sfx.unlock();
      this.voice.unlock();
    };
    document.getElementById('btn-parking-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-parking-home')?.addEventListener('click', () => this.showScreen('parking-home'));

    document.getElementById('btn-parking-start')?.addEventListener('click', () => {
      unlockAudio();
      this.isEndless = false;
      this.startLevel(Math.min(PARKING_LEVELS.length - 1, Math.max(0, this.saveData.unlockedLevel - 1)));
    });

    document.getElementById('btn-parking-endless')?.addEventListener('click', () => {
      unlockAudio();
      this.isEndless = true;
      this.endlessRound = 1;
      this.startEndless();
    });

    const openLevels = () => {
      this._renderLevelsModal();
      document.getElementById('modal-parking-levels')?.classList.remove('hidden');
    };
    document.getElementById('btn-parking-open-levels')?.addEventListener('click', openLevels);
    document.getElementById('btn-parking-levels-in-game')?.addEventListener('click', openLevels);
    document.getElementById('btn-parking-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-parking-levels')?.classList.add('hidden');
    });

    document.getElementById('toggle-parking-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = e.target.checked;
      this._save();
    });

    document.getElementById('btn-parking-hint')?.addEventListener('click', () => {
      unlockAudio();
      this.engine.requestHint();
    });
    document.getElementById('btn-parking-undo')?.addEventListener('click', () => {
      unlockAudio();
      this.engine.undo();
    });
    document.getElementById('btn-parking-mute')?.addEventListener('click', () => {
      this.saveData.muted = !this.saveData.muted;
      this._save();
      this._syncSettings();
    });
    document.getElementById('btn-parking-restart')?.addEventListener('click', () => this._restart());
    document.getElementById('btn-parking-skip')?.addEventListener('click', () => this._skip());

    document.getElementById('btn-parking-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-parking-result')?.classList.add('hidden');
      this._restart();
    });
    document.getElementById('btn-parking-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-parking-result')?.classList.add('hidden');
      this._next();
    });
    document.getElementById('btn-parking-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-parking-result')?.classList.add('hidden');
      openLevels();
    });

    window.addEventListener('resize', () => {
      if (this.active && this.screen === 'parking-game') {
        this.renderer.resize();
      }
    });
  }

  _bindCanvasInput() {
    this.canvas?.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'parking-game') return;
      const s = this.engine.state;
      if (!s || s.won || s.exiting) return;
      this.sfx.unlock();
      this.voice.unlock();

      const car = this.renderer.hitTestCar(s, e.clientX, e.clientY);
      if (!car) return;

      const bounds = this.engine.getMoveBounds(car.id);
      if (!bounds) return;

      this.canvas.setPointerCapture?.(e.pointerId);
      const cellPt = this.renderer.screenToCell(e.clientX, e.clientY);
      const startCoord = car.dir === 'h' ? car.c : car.r;
      const pointerAxis = car.dir === 'h' ? cellPt.col : cellPt.row;

      this.dragState = {
        pointerId: e.pointerId,
        carId: car.id,
        dir: car.dir,
        startCoord,
        startPointerAxis: pointerAxis,
        startClientX: e.clientX,
        startClientY: e.clientY,
        bounds,
        honked: false,
        lastVisualPos: startCoord
      };
      this.renderer.dragCarId = car.id;
    });

    this.canvas?.addEventListener('pointermove', (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const d = this.dragState;
      const cellPt = this.renderer.screenToCell(e.clientX, e.clientY);
      const curAxis = d.dir === 'h' ? cellPt.col : cellPt.row;
      const delta = curAxis - d.startPointerAxis;
      const rawPos = d.startCoord + delta;
      const clamped = Math.max(d.bounds.minPos, Math.min(d.bounds.maxPos, rawPos));

      if ((rawPos < d.bounds.minPos - 0.18 || rawPos > d.bounds.maxPos + 0.18) && !d.honked) {
        d.honked = true;
        this.engine.triggerHonk(d.carId);
      }

      d.lastVisualPos = clamped;
      this.engine.setDragVisualPos(d.carId, clamped);
    });

    const endDrag = (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const d = this.dragState;
      this.dragState = null;
      this.renderer.dragCarId = null;
      this.canvas.releasePointerCapture?.(e.pointerId);

      const moveDistPx = Math.hypot(e.clientX - d.startClientX, e.clientY - d.startClientY);
      if (moveDistPx < 8) {
        this.engine.nudgeCar(d.carId);
      } else {
        this.engine.moveCarTo(d.carId, Math.round(d.lastVisualPos));
      }
    };

    this.canvas?.addEventListener('pointerup', endDrag);
    this.canvas?.addEventListener('pointercancel', endDrag);
  }

  _renderLevelsModal() {
    const container = document.getElementById('parking-levels-grid');
    if (!container) return;
    container.innerHTML = '';

    for (const lvl of PARKING_LEVELS) {
      const unlocked = this.saveData.parentUnlock || lvl.id <= this.saveData.unlockedLevel;
      const stars = this.saveData.starsByLevel[lvl.id] || 0;
      const th = PARKING_THEMES[lvl.theme] || PARKING_THEMES.sunny;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = !unlocked;
      btn.className = `level-medallion ${stars > 0 ? 'level-medallion--cleared' : ''}`;
      btn.innerHTML = `
        <span class="medallion-badge">${lvl.id}</span>
        <span class="medallion-name">${th.emoji} ${lvl.name}</span>
        <span class="medallion-stars">${unlocked ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒'}</span>
      `;
      btn.addEventListener('click', () => {
        document.getElementById('modal-parking-levels')?.classList.add('hidden');
        this.isEndless = false;
        this.startLevel(lvl.id - 1);
      });
      container.appendChild(btn);
    }
  }

  startLevel(idx) {
    this.isEndless = false;
    this.levelIdx = Math.max(0, Math.min(PARKING_LEVELS.length - 1, idx));
    this._launch(PARKING_LEVELS[this.levelIdx]);
  }

  startEndless() {
    this.isEndless = true;
    this._launch(generateEndlessParkingLevel(this.endlessRound));
  }

  _launch(levelDef) {
    this.dragState = null;
    this.renderer.dragCarId = null;
    document.getElementById('modal-parking-result')?.classList.add('hidden');
    this.engine.loadLevel(levelDef);
    this.showScreen('parking-game');
    this.renderer.resize();
    this._updateHUD();
    document.getElementById('parking-hud-level').textContent = levelDef.isEndless
      ? levelDef.name
      : `第 ${levelDef.id} 关`;
    this.voice.speak(levelDef.introVoice || '把红色小汽车开出右侧出口吧！', { priority: true });
  }

  _restart() {
    if (this.isEndless) this.startEndless();
    else this.startLevel(this.levelIdx);
  }

  _next() {
    if (this.isEndless) {
      this.endlessRound += 1;
      this.startEndless();
    } else if (this.levelIdx + 1 < PARKING_LEVELS.length) {
      this.startLevel(this.levelIdx + 1);
    } else {
      this.showScreen('parking-home');
    }
  }

  _skip() {
    document.getElementById('modal-parking-result')?.classList.add('hidden');
    if (this.isEndless) {
      this.endlessRound += 1;
      this.startEndless();
      return;
    }
    if (this.levelIdx + 1 < PARKING_LEVELS.length) {
      const nextLvl = PARKING_LEVELS[this.levelIdx + 1];
      if (nextLvl.id > this.saveData.unlockedLevel) {
        this.saveData.unlockedLevel = nextLvl.id;
        this._save();
      }
      this.sfx.portal();
      this.startLevel(this.levelIdx + 1);
      this.voice.speak(`跳过成功！我们直接来挑战第 ${nextLvl.id} 关吧！`, { priority: true });
    } else {
      this.showScreen('parking-home');
    }
  }

  _updateHUD() {
    const s = this.engine.state;
    if (!s) return;
    document.getElementById('parking-hud-moves').textContent = `🚗 步数 ${s.moves}`;
    document.getElementById('parking-hud-par').textContent = `🎯 目标 ${s.par}步`;
    const th = PARKING_THEMES[s.theme] || PARKING_THEMES.sunny;
    document.getElementById('parking-hud-theme').textContent = `${th.emoji} ${s.level.ageTag || th.name}`;
    const undoBtn = document.getElementById('btn-parking-undo');
    if (undoBtn) undoBtn.disabled = s.history.length === 0;
  }

  _onEngineEvent(type, payload) {
    if (type === 'sfx') {
      const fn = this.sfx[payload.name];
      if (typeof fn === 'function') fn.call(this.sfx, payload.arg);
    } else if (type === 'voice') {
      this.voice.speak(payload.text, payload.opts);
    } else if (type === 'hud') {
      this._updateHUD();
    } else if (type === 'victory') {
      const s = this.engine.state;
      if (!s.level.isEndless) {
        const prev = this.saveData.starsByLevel[s.level.id] || 0;
        this.saveData.starsByLevel[s.level.id] = Math.max(prev, payload.stars || 3);
        if (s.level.id >= this.saveData.unlockedLevel && s.level.id < PARKING_LEVELS.length) {
          this.saveData.unlockedLevel = s.level.id + 1;
        }
        this._save();
      }
      this.voice.speak('嘟嘟——！小红车顺利开出停车场啦，佑佑真棒！', { priority: true });
      setTimeout(() => {
        if (!this.active || this.screen !== 'parking-game' || !this.engine.state?.won) return;
        const stars = payload.stars || 3;
        document.getElementById('parking-result-stars').textContent =
          '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        document.getElementById('parking-result-title').textContent = '小汽车顺利出发啦！';
        document.getElementById('parking-result-desc').textContent =
          `共移动 ${payload.moves} 步（最佳目标 ${payload.par} 步），继续下一关吧！`;
        document.getElementById('modal-parking-result')?.classList.remove('hidden');
      }, 850);
    }
  }

  _startLoop() {
    const tick = (now) => {
      const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
      this.lastTime = now;
      if (this.active && this.screen === 'parking-game' && this.engine.state) {
        this.engine.update(dt);
        this.renderer.render(this.engine.state, now);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
