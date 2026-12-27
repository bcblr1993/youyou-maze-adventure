import { WATERSORT_LEVELS, WATERSORT_THEMES, generateEndlessWaterLevel } from './waterSortLevels.js';
import { canPour, isBottleComplete } from './waterSortSolver.js';
import { WaterSortEngine } from './waterSortEngine.js';
import { WaterSortRenderer } from './waterSortRenderer.js';
import { SoundFX } from '../audio/soundFx.js';
import { VoiceGuide } from '../audio/voiceGuide.js';

const STORAGE_KEY = 'youyou_watersort_v1';

function defaultSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    parentUnlock: false,
    muted: false
  };
}

import { globalAudioSettings } from '../core/audioSettings.js';

export class WaterSortController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.saveData = this._loadSave();

    this.sfx = new SoundFX();
    this.toastTimer = null;
    this.voice = new VoiceGuide((txt) => this._showToast(txt));

    this.canvas = document.getElementById('watersort-canvas');
    this.renderer = new WaterSortRenderer(this.canvas);
    this.engine = new WaterSortEngine((type, payload) => this._onEngineEvent(type, payload));

    this.screen = 'watersort-home';
    this.levelIdx = 0;
    this.endlessRound = 1;
    this.isEndless = false;
    this.lastTime = 0;
    this._rafId = null;

    this._bindUI();
    this._bindCanvasInput();
    this._syncSettings();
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
    const b = document.getElementById('watersort-voice-banner');
    const el = document.getElementById('watersort-voice-text');
    if (el) el.textContent = txt;
    if (!b) return;
    b.classList.add('voice-toast--visible');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => b.classList.remove('voice-toast--visible'), 2600);
  }

  activate() {
    this.active = true;
    this.showScreen('watersort-home');
    this._startLoop();
  }

  deactivate() {
    this.active = false;
    this.renderer.dragAim = null;
    this._stopLoop();
  }

  showScreen(id) {
    this.screen = id;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    if (id === 'watersort-home') {
      this._syncSettings();
    } else if (id === 'watersort-game' && this.engine.state) {
      this.renderer.resize(this.engine.state.bottles.length);
      requestAnimationFrame(() => {
        if (this.screen === 'watersort-game' && this.engine.state) {
          this.renderer.resize(this.engine.state.bottles.length);
        }
      });
    }
    if (this.active) {
      this._startLoop();
    }
  }

  syncGlobalAudio() {
    this._syncSettings();
  }

  _syncSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.sfx.setMuted(this.saveData.muted);
    this.voice.setMuted(this.saveData.muted);
    const muteBtn = document.getElementById('btn-watersort-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔈';
    const unlock = document.getElementById('toggle-watersort-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;
    const startBtn = document.getElementById('btn-watersort-start');
    if (startBtn) {
      const nextLvl = Math.min(WATERSORT_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
      const strongEl = startBtn.querySelector('strong');
      const smallEl = startBtn.querySelector('small');
      if (strongEl) {
        strongEl.textContent =
          nextLvl > 1 || cleared > 0
            ? `继续第 ${nextLvl} 关倒水瓶挑战（共 ${WATERSORT_LEVELS.length} 关）`
            : `开始倒水瓶挑战（${WATERSORT_LEVELS.length}关由易到难）`;
      }
      if (smallEl) {
        smallEl.textContent =
          cleared > 0
            ? `已通关 ${cleared}/${WATERSORT_LEVELS.length} 关 · 自动保存进度，下次接着炼金`
            : `1–10关 2–4色入门 · 11–20关糖果 · 21–30关星辉 · 31–40关 8–10色大师`;
      }
    }
  }

  _bindUI() {
    const unlockAudio = () => {
      this.sfx.unlock();
      this.voice.unlock();
    };
    document.getElementById('btn-watersort-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-watersort-home')?.addEventListener('click', () => this.showScreen('watersort-home'));

    document.getElementById('btn-watersort-start')?.addEventListener('click', () => {
      unlockAudio();
      this.isEndless = false;
      this.startLevel(Math.min(WATERSORT_LEVELS.length - 1, Math.max(0, this.saveData.unlockedLevel - 1)));
    });

    document.getElementById('btn-watersort-endless')?.addEventListener('click', () => {
      unlockAudio();
      this.isEndless = true;
      this.endlessRound = 1;
      this.startEndless();
    });

    const openLevels = () => {
      this._renderLevelsModal();
      document.getElementById('modal-watersort-levels')?.classList.remove('hidden');
    };
    document.getElementById('btn-watersort-open-levels')?.addEventListener('click', openLevels);
    document.getElementById('btn-watersort-levels-in-game')?.addEventListener('click', openLevels);
    document.getElementById('btn-watersort-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-watersort-levels')?.classList.add('hidden');
    });

    document.getElementById('toggle-watersort-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = e.target.checked;
      this._save();
    });

    document.getElementById('btn-watersort-hint')?.addEventListener('click', () => {
      unlockAudio();
      this.engine.requestHint();
    });
    document.getElementById('btn-watersort-undo')?.addEventListener('click', () => {
      unlockAudio();
      this.engine.undo();
    });
    document.getElementById('btn-watersort-extra')?.addEventListener('click', () => {
      unlockAudio();
      if (this.engine.addExtraBottle() && this.engine.state) {
        this.renderer.resize(this.engine.state.bottles.length);
      }
    });
    document.getElementById('btn-watersort-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettings();
    });
    document.getElementById('btn-watersort-restart')?.addEventListener('click', () => this._restart());
    document.getElementById('btn-watersort-skip')?.addEventListener('click', () => this._skip());

    document.getElementById('btn-watersort-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-watersort-result')?.classList.add('hidden');
      this._restart();
    });
    document.getElementById('btn-watersort-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-watersort-result')?.classList.add('hidden');
      this._next();
    });
    document.getElementById('btn-watersort-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-watersort-result')?.classList.add('hidden');
      openLevels();
    });

    window.addEventListener('resize', () => {
      if (this.active && this.screen === 'watersort-game' && this.engine.state) {
        this.renderer.resize(this.engine.state.bottles.length);
      }
    });
  }

  _bindCanvasInput() {
    let dragStartIdx = -1;
    let dragStartX = 0;
    let dragStartY = 0;

    this.canvas?.addEventListener('pointerdown', (e) => {
      this.renderer.dragAim = null;
      if (!this.active || this.screen !== 'watersort-game') return;
      const s = this.engine.state;
      if (!s || s.won) return;
      this.sfx.unlock();
      this.voice.unlock();

      const idx = this.renderer.hitTestBottle(s, e.clientX, e.clientY);
      if (idx >= 0) {
        this.canvas.setPointerCapture?.(e.pointerId);
        dragStartIdx = idx;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        this.engine.tapBottle(idx);
      } else {
        dragStartIdx = -1;
      }
    });

    this.canvas?.addEventListener('pointermove', (e) => {
      if (dragStartIdx < 0 || !this.active || this.screen !== 'watersort-game') {
        this.renderer.dragAim = null;
        return;
      }
      const s = this.engine.state;
      if (!s || s.won || s.selectedIdx !== dragStartIdx) {
        this.renderer.dragAim = null;
        return;
      }
      const srcBottle = s.bottles[dragStartIdx];
      if (!srcBottle || srcBottle.length === 0 || isBottleComplete(srcBottle)) {
        this.renderer.dragAim = null;
        return;
      }
      const moveDist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (moveDist < 12) {
        this.renderer.dragAim = null;
        return;
      }
      const rect = this.canvas.getBoundingClientRect();
      const hoverIdx = this.renderer.hitTestBottle(s, e.clientX, e.clientY);
      const validTarget = hoverIdx >= 0 && hoverIdx !== dragStartIdx && canPour(srcBottle, s.bottles[hoverIdx]);
      this.renderer.dragAim = {
        fromIdx: dragStartIdx,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        targetIdx: hoverIdx,
        validTarget
      };
    });

    this.canvas?.addEventListener('pointerup', (e) => {
      this.renderer.dragAim = null;
      if (dragStartIdx < 0 || !this.active || this.screen !== 'watersort-game') return;
      const fromIdx = dragStartIdx;
      dragStartIdx = -1;
      this.canvas.releasePointerCapture?.(e.pointerId);

      const moveDist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (moveDist < 16) return;
      const s = this.engine.state;
      if (!s || s.won) return;
      const targetIdx = this.renderer.hitTestBottle(s, e.clientX, e.clientY);
      if (targetIdx >= 0 && targetIdx !== fromIdx) {
        this.engine.tryDragPour(fromIdx, targetIdx);
      }
    });

    this.canvas?.addEventListener('pointercancel', () => {
      dragStartIdx = -1;
      this.renderer.dragAim = null;
    });
  }

  _renderLevelsModal() {
    const container = document.getElementById('watersort-levels-grid');
    if (!container) return;
    container.innerHTML = '';

    for (const lvl of WATERSORT_LEVELS) {
      const unlocked = this.saveData.parentUnlock || lvl.id <= this.saveData.unlockedLevel;
      const stars = this.saveData.starsByLevel[lvl.id] || 0;
      const th = WATERSORT_THEMES[lvl.theme] || WATERSORT_THEMES.meadow;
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
        document.getElementById('modal-watersort-levels')?.classList.add('hidden');
        this.isEndless = false;
        this.startLevel(lvl.id - 1);
      });
      container.appendChild(btn);
    }
  }

  startLevel(idx) {
    this.isEndless = false;
    this.levelIdx = Math.max(0, Math.min(WATERSORT_LEVELS.length - 1, idx));
    this._launch(WATERSORT_LEVELS[this.levelIdx]);
  }

  startEndless() {
    this.isEndless = true;
    this._launch(generateEndlessWaterLevel(this.endlessRound));
  }

  _launch(levelDef) {
    document.getElementById('modal-watersort-result')?.classList.add('hidden');
    this.engine.loadLevel(levelDef);
    this.showScreen('watersort-game');
    this.renderer.resize(this.engine.state.bottles.length);
    this._updateHUD();
    document.getElementById('watersort-hud-level').textContent = levelDef.isEndless
      ? levelDef.name
      : `第 ${levelDef.id} 关`;
    this.voice.speak(levelDef.introVoice || '把相同颜色的魔法药水倒进同一个瓶子里吧！', { priority: true });
  }

  _restart() {
    if (this.isEndless) this.startEndless();
    else this.startLevel(this.levelIdx);
  }

  _next() {
    if (this.isEndless) {
      this.endlessRound += 1;
      this.startEndless();
    } else if (this.levelIdx + 1 < WATERSORT_LEVELS.length) {
      this.startLevel(this.levelIdx + 1);
    } else {
      this.showScreen('watersort-home');
    }
  }

  _skip() {
    document.getElementById('modal-watersort-result')?.classList.add('hidden');
    if (this.isEndless) {
      this.endlessRound += 1;
      this.startEndless();
      return;
    }
    if (this.levelIdx + 1 < WATERSORT_LEVELS.length) {
      const nextLvl = WATERSORT_LEVELS[this.levelIdx + 1];
      if (nextLvl.id > this.saveData.unlockedLevel) {
        this.saveData.unlockedLevel = nextLvl.id;
        this._save();
      }
      this.sfx.portal();
      this.startLevel(this.levelIdx + 1);
      this.voice.speak(`跳过成功！直接挑战第 ${nextLvl.id} 关彩色魔药吧！`, { priority: true });
    } else {
      this.showScreen('watersort-home');
    }
  }

  _updateHUD() {
    const s = this.engine.state;
    if (!s) return;
    document.getElementById('watersort-hud-moves').textContent = `🧪 步数 ${s.moves}`;
    const th = WATERSORT_THEMES[s.theme] || WATERSORT_THEMES.meadow;
    document.getElementById('watersort-hud-theme').textContent = `${th.emoji} ${s.level.ageTag || th.name}`;
    const undoBtn = document.getElementById('btn-watersort-undo');
    if (undoBtn) undoBtn.disabled = s.history.length === 0;
    const extraBtn = document.getElementById('btn-watersort-extra');
    if (extraBtn) {
      extraBtn.disabled = !!s.extraBottleUsed;
      extraBtn.title = s.extraBottleUsed ? '本关已用过魔法空瓶' : '召唤 1 个空瓶帮忙';
    }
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
        if (s.level.id >= this.saveData.unlockedLevel && s.level.id < WATERSORT_LEVELS.length) {
          this.saveData.unlockedLevel = s.level.id + 1;
        }
        this._save();
      }
      this.voice.speak('哇——！所有彩色魔法药水都分好装满啦，佑佑超级聪明！', { priority: true });
      setTimeout(() => {
        if (!this.active || this.screen !== 'watersort-game' || !this.engine.state?.won) return;
        const stars = payload.stars || 3;
        document.getElementById('watersort-result-stars').textContent =
          '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        document.getElementById('watersort-result-title').textContent = '彩虹魔药全部分类成功！';
        document.getElementById('watersort-result-desc').textContent =
          `共倒水 ${payload.moves} 次！点下一关挑战更多颜色吧！`;
        document.getElementById('modal-watersort-result')?.classList.remove('hidden');
      }, 650);
    }
  }

  _startLoop() {
    if (this._rafId !== null || !this.active) return;
    this.lastTime = 0;
    const tick = (now) => {
      if (!this.active) {
        this._rafId = null;
        return;
      }
      const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
      this.lastTime = now;
      if (this.screen === 'watersort-game' && this.engine.state) {
        this.engine.update(dt);
        this.renderer.render(this.engine.state, now);
      }
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }
}
