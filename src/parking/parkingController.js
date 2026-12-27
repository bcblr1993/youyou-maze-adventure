import { PARKING_LEVELS, PARKING_THEMES, generateEndlessParkingLevel } from './parkingLevels.js';
import { ParkingEngine } from './parkingEngine.js';
import { ParkingRenderer, renderHeroSkinPreview } from './parkingRenderer.js';
import {
  HERO_SKINS,
  PARKING_CHAPTERS,
  getHeroSkin,
  getNextLockedSkin,
  getTotalParkingStars,
  isSkinUnlocked
} from './parkingSkins.js';
import { SoundFX } from '../audio/soundFx.js';
import { VoiceGuide } from '../audio/voiceGuide.js';

const STORAGE_KEY = 'youyou_parking_v1';

function defaultSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    heroSkin: 'classic',
    parentUnlock: false,
    muted: false
  };
}

import { globalAudioSettings } from '../core/audioSettings.js';

export class ParkingController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.saveData = this._loadSave();

    this.sfx = new SoundFX();
    this.toastTimer = null;
    this.voice = new VoiceGuide((txt) => this._showToast(txt));

    this.canvas = document.getElementById('parking-canvas');
    this.previewCanvas = document.getElementById('parking-home-preview');
    this.renderer = new ParkingRenderer(this.canvas);
    this.engine = new ParkingEngine((type, payload) => this._onEngineEvent(type, payload));

    this.screen = 'parking-home';
    this.levelIdx = 0;
    this.endlessRound = 1;
    this.isEndless = false;
    this.dragState = null;
    this.focusedCarId = 'hero';
    this.lastTime = 0;
    this.rafId = null;

    this._bindUI();
    this._bindCanvasInput();
    this._bindKeyboard();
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
    this._startLoop();
  }

  deactivate() {
    this.active = false;
    this._stopLoop();
    this.dragState = null;
    this.renderer.dragCarId = null;
    this.renderer.dragSnapPos = null;
    this.engine.endDrag();
  }

  showScreen(id) {
    this.screen = id;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    if (id === 'parking-home') {
      this._syncSettings();
    } else if (id === 'parking-game') {
      this.renderer.resize();
      requestAnimationFrame(() => this.renderer.resize());
    }
    if (this.active) {
      this._startLoop();
    }
  }

  _getActiveSkinId() {
    const totalStars = getTotalParkingStars(this.saveData.starsByLevel);
    if (isSkinUnlocked(this.saveData.heroSkin, totalStars, this.saveData.parentUnlock)) {
      return this.saveData.heroSkin || 'classic';
    }
    return 'classic';
  }

  syncGlobalAudio() {
    this._syncSettings();
  }

  _syncSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.sfx.setMuted(this.saveData.muted);
    this.voice.setMuted(this.saveData.muted);
    const muteBtn = document.getElementById('btn-parking-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔈';
    const unlock = document.getElementById('toggle-parking-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;

    const totalStars = getTotalParkingStars(this.saveData.starsByLevel);
    const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
    const starsEl = document.getElementById('parking-home-stars');
    if (starsEl) starsEl.textContent = `⭐ ${totalStars} / ${PARKING_LEVELS.length * 3} 颗星`;
    const clearedEl = document.getElementById('parking-home-cleared');
    if (clearedEl) clearedEl.textContent = `🏁 ${cleared} / ${PARKING_LEVELS.length} 关`;

    const startBtn = document.getElementById('btn-parking-start');
    if (startBtn) {
      const nextLvl = Math.min(PARKING_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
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

    this._renderGarage();
  }

  _renderGarage() {
    const grid = document.getElementById('parking-garage-grid');
    if (!grid) return;
    const totalStars = getTotalParkingStars(this.saveData.starsByLevel);
    const activeSkinId = this._getActiveSkinId();
    const activeSkin = getHeroSkin(activeSkinId);

    const nameEl = document.getElementById('parking-home-skin-name');
    const descEl = document.getElementById('parking-home-skin-desc');
    if (nameEl) nameEl.textContent = `${activeSkin.emoji} ${activeSkin.name}`;
    if (descEl) descEl.textContent = activeSkin.desc;

    grid.innerHTML = '';
    for (const skin of HERO_SKINS) {
      const unlocked = isSkinUnlocked(skin.id, totalStars, this.saveData.parentUnlock);
      const isSelected = activeSkinId === skin.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `parking-skin-tile ${isSelected ? 'parking-skin-tile--active' : ''} ${!unlocked ? 'parking-skin-tile--locked' : ''}`;
      btn.innerHTML = `
        <span class="parking-skin-emoji">${skin.emoji}</span>
        <span class="parking-skin-label">${skin.name.replace(/超跑|跑车|战车|敞篷/, '')}</span>
        <span class="parking-skin-req">${isSelected ? '✓ 已驾乘' : unlocked ? '点击换装' : `🔒 ⭐${skin.starsRequired}`}</span>
      `;
      btn.addEventListener('click', () => {
        this.sfx.unlock();
        if (!unlocked) {
          this.sfx.carBump();
          this.voice.speak(`还差 ${skin.starsRequired - totalStars} 颗星星就能解锁${skin.name}啦！`, { priority: true });
          return;
        }
        this.saveData.heroSkin = skin.id;
        this._save();
        this.sfx.carHorn(skin.id === 'sheriff' ? 'police' : 'hero');
        this._renderGarage();
      });
      grid.appendChild(btn);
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

    this.previewCanvas?.addEventListener('click', () => {
      unlockAudio();
      this.sfx.carHorn(this._getActiveSkinId() === 'sheriff' ? 'police' : 'hero');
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
      this._syncSettings();
    });

    document.getElementById('btn-parking-hint')?.addEventListener('click', () => {
      unlockAudio();
      this.engine.requestHint();
    });
    document.getElementById('btn-parking-undo')?.addEventListener('click', () => {
      unlockAudio();
      this.engine.undo();
    });
    document.getElementById('btn-parking-airlift')?.addEventListener('click', () => {
      unlockAudio();
      const active = this.engine.toggleAirliftMode();
      if (active) {
        this.voice.speak('直升机待命中！点一辆挡路的小车就能把它吊走哦！', { priority: true });
        document.getElementById('parking-voice-banner')?.classList.remove('voice-toast--visible');
      }
    });
    document.getElementById('btn-parking-airlift-cancel')?.addEventListener('click', () => {
      if (this.engine.state) {
        this.engine.state.airliftMode = false;
        this._updateHUD();
      }
    });
    document.getElementById('btn-parking-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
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

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (!this.active || this.screen !== 'parking-game') return;
      const s = this.engine.state;
      if (!s || s.won || s.exiting) return;

      if (e.key === 'Escape' && s.airliftMode) {
        s.airliftMode = false;
        this._updateHUD();
        return;
      }
      if (e.key === 'z' || e.key === 'Z') {
        this.engine.undo();
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        this.engine.requestHint();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        this._restart();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const idx = s.cars.findIndex((c) => c.id === this.focusedCarId);
        const next = s.cars[(idx + 1) % s.cars.length];
        if (next) this.focusedCarId = next.id;
        return;
      }

      const deltaMap = {
        ArrowLeft: { dir: 'h', sign: -1 },
        a: { dir: 'h', sign: -1 },
        A: { dir: 'h', sign: -1 },
        ArrowRight: { dir: 'h', sign: 1 },
        d: { dir: 'h', sign: 1 },
        D: { dir: 'h', sign: 1 },
        ArrowUp: { dir: 'v', sign: -1 },
        w: { dir: 'v', sign: -1 },
        W: { dir: 'v', sign: -1 },
        ArrowDown: { dir: 'v', sign: 1 },
        s: { dir: 'v', sign: 1 },
        S: { dir: 'v', sign: 1 }
      };
      const mv = deltaMap[e.key];
      if (!mv) return;
      const target = s.cars.find((c) => c.id === this.focusedCarId) || s.cars.find((c) => c.id === 'hero');
      if (!target || target.dir !== mv.dir) return;
      e.preventDefault();
      this.engine.nudgeCar(target.id, mv.sign);
    });
  }

  _bindCanvasInput() {
    this.canvas?.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'parking-game') return;
      const s = this.engine.state;
      if (!s || s.won || s.exiting || s.airliftAnim) return;
      this.sfx.unlock();
      this.voice.unlock();

      const car = this.renderer.hitTestCar(s, e.clientX, e.clientY);
      if (s.airliftMode) {
        if (!car) {
          s.airliftMode = false;
          this._updateHUD();
        } else {
          this.engine.triggerAirlift(car.id);
        }
        return;
      }

      if (!car) return;
      this.focusedCarId = car.id;

      const bounds = this.engine.getMoveBounds(car.id);
      if (!bounds) return;

      this.canvas.setPointerCapture?.(e.pointerId);
      this.sfx.carSelect();
      const cellPt = this.renderer.screenToCell(e.clientX, e.clientY);
      const startCoord = car.dir === 'h' ? car.c : car.r;
      const pointerAxis = car.dir === 'h' ? cellPt.col : cellPt.row;
      const carCenterAxis = startCoord + car.len * 0.5;

      this.dragState = {
        pointerId: e.pointerId,
        carId: car.id,
        dir: car.dir,
        len: car.len,
        startCoord,
        startPointerAxis: pointerAxis,
        tapPreferSign: pointerAxis < carCenterAxis ? -1 : 1,
        startClientX: e.clientX,
        startClientY: e.clientY,
        bounds,
        bumpedSide: 0,
        lastVisualPos: startCoord,
        lastSampleAxis: pointerAxis,
        lastSampleTime: performance.now(),
        velocity: 0
      };
      this.renderer.dragCarId = car.id;
      this.renderer.dragSnapPos = startCoord;
      this.engine.startDrag(car.id);
    });

    this.canvas?.addEventListener('pointermove', (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const d = this.dragState;
      const cellPt = this.renderer.screenToCell(e.clientX, e.clientY);
      const curAxis = d.dir === 'h' ? cellPt.col : cellPt.row;
      const now = performance.now();
      const dt = Math.max(0.008, (now - d.lastSampleTime) / 1000);
      d.velocity = (curAxis - d.lastSampleAxis) / dt;
      d.lastSampleAxis = curAxis;
      d.lastSampleTime = now;

      const delta = curAxis - d.startPointerAxis;
      const rawPos = d.startCoord + delta;
      const clamped = Math.max(d.bounds.minPos, Math.min(d.bounds.maxPos, rawPos));

      let rubber = 0;
      if (rawPos < d.bounds.minPos) {
        const over = d.bounds.minPos - rawPos;
        rubber = -Math.min(0.18, over * 0.35);
        if (over > 0.14 && d.bumpedSide !== -1) {
          d.bumpedSide = -1;
          this.engine.triggerBump(d.carId, -1);
        }
      } else if (rawPos > d.bounds.maxPos) {
        const over = rawPos - d.bounds.maxPos;
        rubber = Math.min(0.18, over * 0.35);
        if (over > 0.14 && d.bumpedSide !== 1) {
          d.bumpedSide = 1;
          this.engine.triggerBump(d.carId, 1);
        }
      } else {
        d.bumpedSide = 0;
      }

      d.lastVisualPos = clamped;
      this.renderer.dragSnapPos = Math.round(clamped);
      this.engine.setDragVisualPos(d.carId, clamped, rubber);
    });

    const endDrag = (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const d = this.dragState;
      this.dragState = null;
      this.renderer.dragCarId = null;
      this.renderer.dragSnapPos = null;
      this.engine.endDrag();
      this.canvas.releasePointerCapture?.(e.pointerId);

      const moveDistPx = Math.hypot(e.clientX - d.startClientX, e.clientY - d.startClientY);
      if (moveDistPx < 10) {
        this.engine.nudgeCar(d.carId, d.tapPreferSign);
      } else {
        let target = d.lastVisualPos;
        if (Math.abs(d.velocity) > 3.2) {
          target += Math.sign(d.velocity) * 0.32;
        }
        if (d.carId === 'hero' && d.bounds.maxPos === 4 && d.lastVisualPos >= 3.25) {
          target = 4;
        }
        this.engine.moveCarTo(d.carId, Math.round(Math.max(d.bounds.minPos, Math.min(d.bounds.maxPos, target))));
      }
    };

    this.canvas?.addEventListener('pointerup', endDrag);
    this.canvas?.addEventListener('pointercancel', endDrag);
  }

  _renderLevelsModal() {
    const container = document.getElementById('parking-levels-grid');
    if (!container) return;
    container.innerHTML = '';

    const totalStars = getTotalParkingStars(this.saveData.starsByLevel);
    const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
    const sumEl = document.getElementById('parking-levels-summary');
    if (sumEl) {
      sumEl.textContent = `⭐ 总星数 ${totalStars} / ${PARKING_LEVELS.length * 3} · 已通关 ${cleared} / ${PARKING_LEVELS.length}`;
    }

    for (const ch of PARKING_CHAPTERS) {
      const levelsInTier = PARKING_LEVELS.filter((l) => l.tier === ch.tier);
      let chStars = 0;
      for (const l of levelsInTier) chStars += this.saveData.starsByLevel[l.id] || 0;

      const card = document.createElement('section');
      card.className = 'parking-chapter-card';
      card.setAttribute('data-theme', ch.theme);
      card.innerHTML = `
        <div class="parking-chapter-header">
          <div>
            <span class="parking-chapter-title">${ch.emoji} ${ch.title}</span>
            <span class="parking-chapter-sub">${ch.subtitle}</span>
          </div>
          <span class="parking-chapter-stars" style="background:${ch.badgeBg};color:${ch.badgeColor}">⭐ ${chStars} / ${levelsInTier.length * 3}</span>
        </div>
        <div class="parking-chapter-grid"></div>
      `;

      const grid = card.querySelector('.parking-chapter-grid');
      for (const lvl of levelsInTier) {
        const unlocked = this.saveData.parentUnlock || lvl.id <= this.saveData.unlockedLevel;
        const stars = this.saveData.starsByLevel[lvl.id] || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = !unlocked;
        btn.className = `level-medallion ${stars > 0 ? 'level-medallion--cleared' : ''}`;
        btn.innerHTML = `
          <span class="medallion-badge">${lvl.id}</span>
          <span class="medallion-name">${lvl.name}</span>
          <span class="medallion-stars">${unlocked ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒'}</span>
        `;
        btn.addEventListener('click', () => {
          document.getElementById('modal-parking-levels')?.classList.add('hidden');
          this.isEndless = false;
          this.startLevel(lvl.id - 1);
        });
        grid.appendChild(btn);
      }
      container.appendChild(card);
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
    this.focusedCarId = 'hero';
    this.renderer.dragCarId = null;
    this.renderer.dragSnapPos = null;
    this.engine.endDrag();
    document.getElementById('modal-parking-result')?.classList.add('hidden');

    const gameScreen = document.getElementById('screen-parking-game');
    if (gameScreen) gameScreen.setAttribute('data-parking-theme', levelDef.theme || 'sunny');

    this.engine.loadLevel(levelDef, { heroSkin: this._getActiveSkinId() });
    this.showScreen('parking-game');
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

    const liveStars = this.engine.getLiveStarRating();
    const starsEl = document.getElementById('parking-hud-stars');
    if (starsEl) starsEl.textContent = '⭐'.repeat(liveStars) + '☆'.repeat(3 - liveStars);
    const fillEl = document.getElementById('parking-hud-meter-fill');
    if (fillEl) {
      const maxMoves3 = s.par + 2;
      const maxMoves1 = s.par + 8;
      const pct = s.moves <= maxMoves3
        ? 100
        : Math.max(18, Math.round(100 - ((s.moves - maxMoves3) / Math.max(1, maxMoves1 - maxMoves3)) * 82));
      fillEl.style.width = `${pct}%`;
    }

    const undoBtn = document.getElementById('btn-parking-undo');
    if (undoBtn) undoBtn.disabled = s.history.length === 0;

    const airBtn = document.getElementById('btn-parking-airlift');
    const airBadge = document.getElementById('parking-airlift-badge');
    const airBanner = document.getElementById('parking-airlift-banner');
    if (airBadge) airBadge.textContent = String(s.airliftsLeft || 0);
    if (airBtn) {
      airBtn.disabled = s.airliftsLeft <= 0 || !!s.airliftAnim;
      airBtn.classList.toggle('dock-btn--airlift-active', !!s.airliftMode);
    }
    if (airBanner) {
      airBanner.classList.toggle('hidden', !s.airliftMode);
    }
    if (s.airliftMode) {
      document.getElementById('parking-voice-banner')?.classList.remove('voice-toast--visible');
    }
  }

  _onEngineEvent(type, payload) {
    if (type === 'sfx') {
      const fn = this.sfx[payload.name];
      if (typeof fn === 'function') {
        if (Array.isArray(payload.arg)) fn.apply(this.sfx, payload.arg);
        else fn.call(this.sfx, payload.arg);
      }
    } else if (type === 'voice') {
      this.voice.speak(payload.text, payload.opts);
    } else if (type === 'hud') {
      this._updateHUD();
    } else if (type === 'victory') {
      const s = this.engine.state;
      const prevTotalStars = getTotalParkingStars(this.saveData.starsByLevel);
      if (!s.level.isEndless) {
        const prev = this.saveData.starsByLevel[s.level.id] || 0;
        this.saveData.starsByLevel[s.level.id] = Math.max(prev, payload.stars || 3);
        if (s.level.id >= this.saveData.unlockedLevel && s.level.id < PARKING_LEVELS.length) {
          this.saveData.unlockedLevel = s.level.id + 1;
        }
        this._save();
      }
      const newTotalStars = getTotalParkingStars(this.saveData.starsByLevel);
      const newlyUnlockedSkin = HERO_SKINS.find(
        (sk) => sk.starsRequired > prevTotalStars && sk.starsRequired <= newTotalStars
      );

      this.voice.speak('嘟嘟——！小红车顺利开出停车场啦，佑佑真棒！', { priority: true });
      setTimeout(() => {
        if (!this.active || this.screen !== 'parking-game' || !this.engine.state?.won) return;
        const stars = payload.stars || 3;
        document.getElementById('parking-result-stars').textContent =
          '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

        const badgeEl = document.getElementById('parking-result-badge');
        if (badgeEl) {
          badgeEl.textContent = payload.usedAirlift
            ? '🚁 直升机救援通关！'
            : payload.moves <= payload.par
              ? '🏆 最优步数神童！'
              : stars === 3
                ? '🌟 三星完美出发！'
                : '👏 成功开出停车场！';
        }

        document.getElementById('parking-result-title').textContent = '小汽车顺利出发啦！';
        document.getElementById('parking-result-desc').textContent =
          `共移动 ${payload.moves} 步（最佳目标 ${payload.par} 步），继续下一关吧！`;

        const statsEl = document.getElementById('parking-result-stats');
        if (statsEl) {
          statsEl.innerHTML = `
            <span class="parking-result-stat-chip">🚗 实走 ${payload.moves} 步</span>
            <span class="parking-result-stat-chip">🎯 目标 ${payload.par} 步</span>
            <span class="parking-result-stat-chip">⭐ 总星 ${newTotalStars}</span>
          `;
        }

        const skinBox = document.getElementById('parking-result-skin-box');
        if (skinBox) {
          skinBox.classList.remove('hidden', 'parking-result-skin-box--unlock');
          if (newlyUnlockedSkin) {
            skinBox.classList.add('parking-result-skin-box--unlock');
            skinBox.innerHTML = `
              <div>🎉 新座驾解锁：${newlyUnlockedSkin.emoji} ${newlyUnlockedSkin.name}！</div>
              <button type="button" class="btn btn-chip" id="btn-parking-equip-new">🚗 立即换上新车！</button>
            `;
            skinBox.querySelector('#btn-parking-equip-new')?.addEventListener('click', () => {
              this.saveData.heroSkin = newlyUnlockedSkin.id;
              this._save();
              this.sfx.carHorn('hero');
              skinBox.innerHTML = `<div>✅ 已换上 ${newlyUnlockedSkin.emoji} ${newlyUnlockedSkin.name}！</div>`;
            });
          } else {
            const nextSkin = getNextLockedSkin(newTotalStars);
            if (nextSkin) {
              const need = nextSkin.starsRequired - newTotalStars;
              skinBox.innerHTML = `<div>距解锁 ${nextSkin.emoji} ${nextSkin.name} 还差 ${need} 颗⭐（${newTotalStars}/${nextSkin.starsRequired}）</div>`;
            } else {
              skinBox.classList.add('hidden');
            }
          }
        }

        document.getElementById('modal-parking-result')?.classList.remove('hidden');
      }, 850);
    }
  }

  _startLoop() {
    if (!this.active || this.rafId !== null) return;
    this.lastTime = 0;
    const tick = (now) => {
      if (!this.active) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
      this.lastTime = now;
      if (this.screen === 'parking-game' && this.engine.state) {
        this.engine.update(dt);
        this.renderer.render(this.engine.state, now);
      } else if (this.screen === 'parking-home' && this.previewCanvas) {
        renderHeroSkinPreview(this.previewCanvas, this._getActiveSkinId(), now);
      }
      this.rafId = this.active ? requestAnimationFrame(tick) : null;
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
