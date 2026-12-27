import {
  DINO_STORAGE_KEY,
  DINO_THEMES,
  DINO_UNITS,
  DINO_UNIT_ORDER,
  DINO_LEVELS,
  generateEndlessDinoLevel
} from './dinoConfig.js';
import { DinoEngine } from './dinoEngine.js';
import { DinoRenderer } from './dinoRenderer.js';
import { DinoAudio } from './dinoAudio.js';

function defaultDinoSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    parentUnlock: false,
    muted: false
  };
}

import { globalAudioSettings } from '../core/audioSettings.js';

export class DinoController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.screen = 'dino-home';
    this.levelIdx = 0;
    this.isEndless = false;
    this.endlessRound = 1;
    this.saveData = this._loadSave();

    this.audio = new DinoAudio();
    this.canvas = document.getElementById('dino-canvas');
    this.renderer = this.canvas ? new DinoRenderer(this.canvas) : null;
    this.engine = new DinoEngine((type, payload) => this._onEngineEvent(type, payload));

    this.pointerActive = false;
    this.dragState = null; // { kind: 'card'|'unit', unitId, fromCell, startX, startY, moved, pointerId, isTouch }
    this.suppressNextCardClick = null;
    this.lastTime = 0;
    this._rafId = null;
    this._resizeRafId = null;
    this._resizeTimer = null;

    this._syncSettings();
    this._bindUI();
    this._bindCanvasInput();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(DINO_STORAGE_KEY);
      return raw ? { ...defaultDinoSave(), ...JSON.parse(raw) } : defaultDinoSave();
    } catch {
      return defaultDinoSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(DINO_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage errors
    }
  }

  activate() {
    this.active = true;
    this.showScreen('dino-home');
  }

  deactivate() {
    this.active = false;
    this.pointerActive = false;
    this._clearDrag();
    this._stopLoop();
    if (this._resizeRafId != null) {
      cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = null;
    }
    if (this._resizeTimer != null) {
      clearTimeout(this._resizeTimer);
      this._resizeTimer = null;
    }
    if (this.engine.state && !this.engine.state.won && !this.engine.state.lost) {
      this.engine.setPaused(true);
    }
  }

  pauseForRest() {
    this.pointerActive = false;
    this._clearDrag();
    if (this.engine.state && !this.engine.state.won && !this.engine.state.lost) {
      this.engine.setPaused(true);
    }
  }

  showScreen(id) {
    this.screen = id;
    this._clearDrag();
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    if (id === 'dino-home') {
      this._syncSettings();
      this._syncLoop();
    } else if (id === 'dino-game') {
      this.renderer?.resize();
      if (this._resizeRafId != null) cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = requestAnimationFrame(() => {
        this._resizeRafId = null;
        if (this.active && this.screen === 'dino-game') this.renderer?.resize();
      });
      if (this._resizeTimer != null) clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => {
        this._resizeTimer = null;
        if (this.active && this.screen === 'dino-game') this.renderer?.resize();
      }, 120);
      this._syncLoop();
    } else {
      this._syncLoop();
    }
  }

  _clearDrag() {
    this.dragState = null;
    if (this.renderer) this.renderer.dragPreview = null;
    document.querySelectorAll('#dino-card-deck .dino-card--dragging').forEach((el) => {
      el.classList.remove('dino-card--dragging');
    });
  }

  _shakeCard(unitId) {
    const card = document.querySelector(`#dino-card-deck .dino-card[data-unit-id="${unitId}"]`);
    if (!card) return;
    card.classList.remove('dino-card--shake');
    void card.offsetWidth;
    card.classList.add('dino-card--shake');
    setTimeout(() => card.classList.remove('dino-card--shake'), 380);
  }

  syncGlobalAudio() {
    this._syncSettings();
  }

  _syncSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.audio.setMuted(this.saveData.muted);
    const muteBtn = document.getElementById('btn-dino-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔊';
    const unlock = document.getElementById('toggle-dino-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;

    const startBtn = document.getElementById('btn-dino-start');
    if (startBtn) {
      const nextLvl = Math.min(DINO_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
      const strongEl = startBtn.querySelector('strong');
      const smallEl = startBtn.querySelector('small');
      if (strongEl) {
        strongEl.textContent =
          nextLvl > 1 || cleared > 0
            ? `继续第 ${nextLvl} 关恐龙防线（共 ${DINO_LEVELS.length} 关）`
            : `开始恐龙机甲闯关（${DINO_LEVELS.length} 关由易到难）`;
      }
      if (smallEl) {
        smallEl.textContent =
          cleared > 0
            ? `已通关 ${cleared}/${DINO_LEVELS.length} 关 · 霸王龙/冰霜剑龙/三角龙全系出击`
            : `1–10关 恐龙谷 · 11–20关 火山防线 · 21–25关 冰原 · 26–30关 星际基地`;
      }
    }
  }

  startLevel(idx) {
    this.isEndless = false;
    this.levelIdx = Math.max(0, Math.min(DINO_LEVELS.length - 1, idx));
    const lvl = DINO_LEVELS[this.levelIdx];
    const unlocked = this.saveData.parentUnlock
      ? [...DINO_UNIT_ORDER]
      : DINO_UNIT_ORDER.filter((id) => DINO_UNITS[id].unlockLevel <= Math.max(lvl.id, this.saveData.unlockedLevel));

    document.getElementById('modal-dino-levels')?.classList.add('hidden');
    document.getElementById('modal-dino-result')?.classList.add('hidden');
    this.engine.loadLevel(lvl, { unlockedUnits: unlocked });
    this._renderDeck();
    this._updateHUD(this.engine.getHudSnapshot());
    this.showScreen('dino-game');
  }

  startEndless() {
    this.isEndless = true;
    const lvl = generateEndlessDinoLevel(this.endlessRound);
    document.getElementById('modal-dino-levels')?.classList.add('hidden');
    document.getElementById('modal-dino-result')?.classList.add('hidden');
    this.engine.loadLevel(lvl, { unlockedUnits: [...DINO_UNIT_ORDER] });
    this._renderDeck();
    this._updateHUD(this.engine.getHudSnapshot());
    this.showScreen('dino-game');
  }

  _renderDeck() {
    const deck = document.getElementById('dino-card-deck');
    const s = this.engine.state;
    if (!deck || !s) return;
    deck.innerHTML = '';

    for (const id of DINO_UNIT_ORDER) {
      const def = DINO_UNITS[id];
      const unlocked = s.unlockedUnits.includes(id);
      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.unitId = id;
      card.className = `dino-card ${s.selectedUnitId === id ? 'dino-card--selected' : ''} ${!unlocked ? 'dino-card--locked' : ''}`;
      card.disabled = !unlocked;
      card.innerHTML = `
        <img src="./assets/dino/${def.spriteKey}.png" alt="${def.name}" class="dino-card-img" draggable="false" />
        <div class="dino-card-name">${def.shortName}</div>
        <div class="dino-card-cost">${unlocked ? `🔋${def.cost}` : `🔒${def.unlockLevel}关`}</div>
        <div class="dino-card-cd"></div>
      `;

      const cdEl = card.querySelector('.dino-card-cd');
      if (cdEl) {
        cdEl.style.height = '100%';
        cdEl.style.transformOrigin = 'bottom';
        cdEl.style.transform = 'scaleY(0)';
      }

      // Drag directly from card onto tactical grid OR tap cleanly on iPad/desktop
      card.addEventListener('pointerdown', (e) => {
        if (!unlocked || !this.active || this.screen !== 'dino-game' || !this.engine.state) return;
        if (typeof e.button === 'number' && e.button > 0) return;
        this.audio.unlock();
        try {
          card.setPointerCapture?.(e.pointerId);
        } catch {
          // ignore pointer capture failures
        }
        this.engine.selectUnit(id);
        this.dragState = {
          kind: 'card',
          unitId: id,
          fromCell: null,
          startX: e.clientX,
          startY: e.clientY,
          moved: false,
          pointerId: e.pointerId,
          isTouch: e.pointerType === 'touch'
        };
      });

      card.addEventListener('click', () => {
        if (this.suppressNextCardClick === id) {
          this.suppressNextCardClick = null;
          return;
        }
        this.audio.unlock();
        this.engine.selectUnit(id);
      });

      deck.appendChild(card);
    }
  }

  _renderLevelsModal() {
    const grid = document.getElementById('dino-levels-grid');
    if (!grid) return;
    grid.innerHTML = '';
    for (const lvl of DINO_LEVELS) {
      const unlocked = this.saveData.parentUnlock || lvl.id <= this.saveData.unlockedLevel;
      const stars = this.saveData.starsByLevel[lvl.id] || 0;
      const th = DINO_THEMES[lvl.theme] || DINO_THEMES.valley;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = !unlocked;
      btn.className = `level-medallion ${stars > 0 ? 'level-medallion--cleared' : ''}`;
      btn.innerHTML = `
        <div class="medallion-num">${unlocked ? `${th.emoji} ${lvl.id}` : '🔒'}</div>
        <div class="medallion-title">${lvl.name}</div>
        <div class="medallion-stars">${stars > 0 ? '⭐'.repeat(stars) : unlocked ? (lvl.hasBoss ? '👹Boss' : '待守卫') : '未解锁'}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.startLevel(lvl.id - 1);
      });
      grid.appendChild(btn);
    }
  }

  _bindUI() {
    document.getElementById('btn-dino-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-dino-home')?.addEventListener('click', () => this.showScreen('dino-home'));
    document.getElementById('btn-dino-start')?.addEventListener('click', () => {
      this.audio.unlock();
      this.startLevel(Math.min(DINO_LEVELS.length - 1, Math.max(0, this.saveData.unlockedLevel - 1)));
    });
    document.getElementById('btn-dino-endless')?.addEventListener('click', () => {
      this.audio.unlock();
      this.endlessRound = 1;
      this.startEndless();
    });

    const openLevels = () => {
      this._renderLevelsModal();
      document.getElementById('modal-dino-levels')?.classList.remove('hidden');
    };
    document.getElementById('btn-dino-open-levels')?.addEventListener('click', openLevels);
    document.getElementById('btn-dino-levels-in-game')?.addEventListener('click', openLevels);
    document.getElementById('btn-dino-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-dino-levels')?.classList.add('hidden');
    });

    document.getElementById('toggle-dino-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = e.target.checked;
      this._save();
    });

    document.getElementById('btn-dino-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettings();
    });

    document.getElementById('btn-dino-speed')?.addEventListener('click', () => {
      const s = this.engine.state;
      if (!s) return;
      this.engine.setSpeed(s.speedMult === 1 ? 2 : 1);
    });

    document.getElementById('btn-dino-shovel')?.addEventListener('click', () => {
      this.audio.unlock();
      this.engine.toggleShovel();
    });

    document.getElementById('btn-dino-ult')?.addEventListener('click', () => {
      this.audio.unlock();
      this.engine.triggerMeteorUltimate();
    });

    document.getElementById('btn-dino-skip')?.addEventListener('click', () => {
      if (this.isEndless) {
        this.endlessRound += 1;
        this.startEndless();
        return;
      }
      if (this.levelIdx + 1 < DINO_LEVELS.length) {
        const next = DINO_LEVELS[this.levelIdx + 1];
        if (next.id > this.saveData.unlockedLevel) {
          this.saveData.unlockedLevel = next.id;
          this._save();
        }
        this.startLevel(this.levelIdx + 1);
      } else {
        this.showScreen('dino-home');
      }
    });

    document.getElementById('btn-dino-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-dino-result')?.classList.add('hidden');
      if (this.isEndless) this.startEndless();
      else this.startLevel(this.levelIdx);
    });
    document.getElementById('btn-dino-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-dino-result')?.classList.add('hidden');
      if (this.isEndless) {
        this.endlessRound += 1;
        this.startEndless();
      } else if (this.levelIdx + 1 < DINO_LEVELS.length) {
        this.startLevel(this.levelIdx + 1);
      } else {
        this.showScreen('dino-home');
      }
    });
    document.getElementById('btn-dino-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-dino-result')?.classList.add('hidden');
      openLevels();
    });

    const onResize = () => {
      if (this.active && this.screen === 'dino-game') this.renderer?.resize();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 120));
    const stageEl = document.querySelector('#screen-dino-game .dino-stage');
    if (typeof ResizeObserver !== 'undefined' && stageEl) {
      this._stageObserver = new ResizeObserver(onResize);
      this._stageObserver.observe(stageEl);
    }
  }

  _bindCanvasInput() {
    const gameScreen = document.getElementById('screen-dino-game');
    // Guard against iPad Safari rubber-band bounce / scroll swallowing card-drag touches
    gameScreen?.addEventListener(
      'touchmove',
      (e) => {
        if (!this.active || this.screen !== 'dino-game') return;
        if (this.dragState || e.target === this.canvas) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    this.canvas?.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'dino-game' || !this.engine.state) return;
      if (typeof e.button === 'number' && e.button > 0) return;
      this.audio.unlock();
      this.pointerActive = true;
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);

      // Collect any battery near tap, without blocking placement onto the tapped cell!
      this.engine.collectOrbAt(pt.x, pt.y, 76);

      const cell = this.engine.screenToCell(pt.x, pt.y);
      if (!cell) return;

      if (this.engine.state.shovelMode) {
        this.engine.removeUnit(cell.lane, cell.col);
        this.engine.toggleShovel(false);
        return;
      }

      const existing = this.engine.state.grid[cell.lane]?.[cell.col];
      if (existing) {
        // Drag placed dino to reposition tactically
        try {
          this.canvas.setPointerCapture?.(e.pointerId);
        } catch {
          // ignore pointer capture failures
        }
        this.dragState = {
          kind: 'unit',
          unitId: existing.id,
          fromCell: cell,
          startX: e.clientX,
          startY: e.clientY,
          moved: false,
          pointerId: e.pointerId,
          isTouch: e.pointerType === 'touch'
        };
      } else {
        this.engine.placeUnit(this.engine.state.selectedUnitId, cell.lane, cell.col, { showFeedback: true });
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.active || this.screen !== 'dino-game' || !this.engine.state || !this.renderer) return;

      if (this.dragState) {
        if (this.dragState.pointerId != null && e.pointerId !== this.dragState.pointerId) return;
        const dist = Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY);
        const threshold = this.dragState.kind === 'card' ? (this.dragState.isTouch ? 14 : 8) : 16;

        if (!this.dragState.moved && dist >= threshold) {
          this.dragState.moved = true;
          if (this.dragState.kind === 'card') {
            document.querySelector(`#dino-card-deck .dino-card[data-unit-id="${this.dragState.unitId}"]`)?.classList.add('dino-card--dragging');
          }
        }
        if (this.dragState.moved) {
          const probeY = this.dragState.isTouch ? e.clientY - 44 : e.clientY;
          const pt = this.renderer.clientToWorld(e.clientX, probeY);
          const targetCell = this.engine.screenToCell(pt.x, pt.y);
          const s = this.engine.state;
          let valid = false;
          if (targetCell) {
            const occupied = !!s.grid[targetCell.lane]?.[targetCell.col];
            const sameSource =
              this.dragState.kind === 'unit' &&
              this.dragState.fromCell.lane === targetCell.lane &&
              this.dragState.fromCell.col === targetCell.col;
            valid = !occupied && !sameSource;
          }
          this.renderer.dragPreview = {
            kind: this.dragState.kind,
            unitId: this.dragState.unitId,
            fromCell: this.dragState.fromCell,
            worldX: pt.x,
            worldY: pt.y,
            targetCell,
            valid
          };
          this.renderer.hoverCell = targetCell;
          this.engine.collectOrbAt(pt.x, pt.y, 70);
          return;
        }
      }

      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);
      this.renderer.hoverCell = this.engine.screenToCell(pt.x, pt.y);
      if (pt.x >= 0 && pt.y >= 0) {
        this.engine.collectOrbAt(pt.x, pt.y, this.pointerActive ? 82 : 66);
      }
    });

    const endPtr = (e) => {
      this.pointerActive = false;
      if (this.dragState && this.active && this.screen === 'dino-game' && this.engine.state && this.renderer) {
        if (this.dragState.pointerId != null && e.pointerId !== this.dragState.pointerId) return;
        if (e.type !== 'pointercancel' && this.dragState.moved) {
          const probeY = this.dragState.isTouch ? e.clientY - 44 : e.clientY;
          const pt = this.renderer.clientToWorld(e.clientX, probeY);
          const cell = this.engine.screenToCell(pt.x, pt.y);
          if (this.dragState.kind === 'card') {
            this.suppressNextCardClick = this.dragState.unitId;
            if (cell) {
              this.engine.collectOrbAt(pt.x, pt.y, 74);
              this.engine.placeUnit(this.dragState.unitId, cell.lane, cell.col, { showFeedback: true });
            }
          } else if (this.dragState.kind === 'unit' && cell) {
            const { lane, col } = this.dragState.fromCell;
            this.engine.moveUnit(lane, col, cell.lane, cell.col);
          }
        }
      }
      this._clearDrag();
    };
    window.addEventListener('pointerup', endPtr);
    window.addEventListener('pointercancel', endPtr);

    this.canvas?.addEventListener('pointerleave', () => {
      if (!this.dragState && this.renderer) this.renderer.hoverCell = null;
    });
  }

  _onEngineEvent(type, payload) {
    if (type === 'sfx') {
      this.audio.play(payload.name);
    } else if (type === 'blocked') {
      this._shakeCard(payload.unitId);
    } else if (type === 'hud') {
      this._updateHUD(payload);
    } else if (type === 'victory' || type === 'defeat') {
      const s = this.engine.state;
      const isWin = type === 'victory';
      if (isWin && !s.level.isEndless) {
        const prev = this.saveData.starsByLevel[s.level.id] || 0;
        const intactSweepers = s.sweepers.filter((sw) => !sw.used).length;
        const stars = intactSweepers >= 4 ? 3 : intactSweepers >= 2 ? 2 : 1;
        this.saveData.starsByLevel[s.level.id] = Math.max(prev, stars);
        if (s.level.id >= this.saveData.unlockedLevel && s.level.id < DINO_LEVELS.length) {
          this.saveData.unlockedLevel = s.level.id + 1;
        }
        this._save();
        document.getElementById('dino-result-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
      } else {
        document.getElementById('dino-result-stars').textContent = isWin ? '⭐⭐⭐' : '💥';
      }

      document.getElementById('dino-result-title').textContent = isWin ? '防线守卫大获全胜！' : '防线被机械军团突破啦！';
      document.getElementById('dino-result-desc').textContent = isWin
        ? `恐龙机甲小队完美清剿敌军，本关积分 ${payload.score}！`
        : '多放【充能晶龙】造电池，击毁敌军也会爆电池，前排配【三角龙铁盾】再试一次！';
      const nextBtn = document.getElementById('btn-dino-result-next');
      if (nextBtn) nextBtn.classList.toggle('hidden', !isWin);
      setTimeout(() => {
        if (this.active && this.screen === 'dino-game') {
          document.getElementById('modal-dino-result')?.classList.remove('hidden');
        }
      }, 500);
    }
  }

  _updateHUD(snap) {
    if (!snap || !this.engine.state) return;
    const s = this.engine.state;
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    set('dino-hud-level', s.level.isEndless ? s.level.name : `第 ${s.level.id} 关`);
    set('dino-hud-energy', `🔋 ${snap.energy}`);
    set('dino-hud-wave', `🌊 波次 ${snap.waveIndex}/${snap.totalWaves}`);

    const spdBtn = document.getElementById('btn-dino-speed');
    if (spdBtn) spdBtn.textContent = snap.speedMult === 2 ? '⏩ 2x' : '▶️ 1x';

    const shovelBtn = document.getElementById('btn-dino-shovel');
    if (shovelBtn) shovelBtn.classList.toggle('dino-tool--active', snap.shovelMode);

    const ultBtn = document.getElementById('btn-dino-ult');
    if (ultBtn) {
      ultBtn.disabled = snap.ultimateGauge < 100;
      ultBtn.classList.toggle('dino-ult--ready', snap.ultimateGauge >= 100);
      set('dino-ult-label', snap.ultimateGauge >= 100 ? '☄️ 陨石火雨!' : `☄️ ${snap.ultimateGauge}%`);
    }

    document.querySelectorAll('#dino-card-deck .dino-card').forEach((card) => {
      const id = card.dataset.unitId;
      const def = DINO_UNITS[id];
      const unlocked = s.unlockedUnits.includes(id);
      const cd = snap.cooldowns[id] || 0;
      const affordable = snap.energy >= def.cost;
      card.classList.toggle('dino-card--selected', !snap.shovelMode && snap.selectedUnitId === id);
      card.classList.toggle('dino-card--unaffordable', unlocked && (!affordable || cd > 0.05));
      const cdEl = card.querySelector('.dino-card-cd');
      if (cdEl) {
        const ratio = def.cooldown > 0 ? Math.min(1, Math.max(0, cd / def.cooldown)) : 0;
        if (cdEl.style.height !== '100%') cdEl.style.height = '100%';
        if (cdEl.style.transformOrigin !== 'bottom') cdEl.style.transformOrigin = 'bottom';
        cdEl.style.transform = ratio <= 0 ? 'scaleY(0)' : ratio >= 1 ? 'scaleY(1)' : `scaleY(${ratio.toFixed(4)})`;
      }
    });
  }

  _syncLoop() {
    if (this.active && this.screen === 'dino-game') {
      this._startLoop();
    } else {
      this._stopLoop();
    }
  }

  _stopLoop() {
    if (this._rafId != null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this.lastTime = 0;
  }

  _startLoop() {
    if (this._rafId != null || !this.active || this.screen !== 'dino-game') return;
    this.lastTime = 0;
    const tick = (now) => {
      this._rafId = null;
      if (!this.active || this.screen !== 'dino-game') return;
      const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
      this.lastTime = now;
      if (this.engine.state) {
        this.engine.update(dt);
        this.renderer?.render(this.engine.state);
      }
      if (this.active && this.screen === 'dino-game') {
        this._rafId = requestAnimationFrame(tick);
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }
}
