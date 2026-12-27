import {
  SKETCH_STORAGE_KEY,
  SKETCH_PENS,
  SKETCH_PEN_ORDER,
  SKETCH_CHAPTERS,
  SKETCH_LEVELS,
  SANDBOX_TOOLS
} from './sketchConfig.js';
import { SketchEngine } from './sketchEngine.js';
import { SketchRenderer } from './sketchRenderer.js';
import { SketchAudio } from './sketchAudio.js';
import { VoiceGuide } from '../audio/voiceGuide.js';

import { globalAudioSettings } from '../core/audioSettings.js';

function defaultSketchSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    inkMasterByLevel: {},
    parentUnlock: false,
    muted: false
  };
}

export class SketchController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.screen = 'sketch-home';
    this.levelIdx = 0;
    this.isSandbox = false;
    this.sandboxEditMode = true; // true = place objects, false = draw & playtest
    this.sandboxTool = 'platform';
    this.selectedTool = 'wood'; // 'wood' | 'jelly' | 'balloon' | 'erase'
    this.retriesOnLevel = 0;
    this.saveData = this._loadSave();

    this.audio = new SketchAudio();
    this.voice = new VoiceGuide();
    this.canvas = typeof document !== 'undefined' ? document.getElementById('sketch-canvas') : null;
    this.renderer = this.canvas ? new SketchRenderer(this.canvas) : null;
    this.engine = new SketchEngine((type, payload) => this._onEngineEvent(type, payload));

    this.activePointerId = null;
    this.sandboxPreview = null;
    this._restPaused = false;
    this._rafId = null;
    this._resizeRafId = null;
    this._resizeTimer = null;
    this._resultTimer = null;
    this.lastTime = 0;

    if (typeof window !== 'undefined') {
      this._onResize = () => {
        if (this.active && this.screen === 'sketch-game') {
          this.renderer?.resize();
        }
      };
      window.addEventListener('resize', this._onResize, { passive: true });
    }

    this._syncSettings();
    this._bindUI();
    this._bindCanvasInput();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(SKETCH_STORAGE_KEY);
      return raw ? { ...defaultSketchSave(), ...JSON.parse(raw) } : defaultSketchSave();
    } catch {
      return defaultSketchSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(SKETCH_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage quota errors
    }
  }

  activate() {
    this.active = true;
    this.showScreen('sketch-home');
  }

  deactivate() {
    this.active = false;
    this.activePointerId = null;
    this.engine.cancelActiveStroke();
    this._stopLoop();
    this._clearTimers();
    this.voice.setMuted(true);
  }

  setRestPaused(paused) {
    if (this._restPaused === paused) return;
    this._restPaused = paused;
    if (paused) {
      this.activePointerId = null;
      this.engine.cancelActiveStroke();
      this._stopLoop();
    } else {
      this._syncLoop();
    }
  }

  _clearTimers() {
    if (this._resizeRafId != null) {
      cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = null;
    }
    if (this._resizeTimer != null) {
      clearTimeout(this._resizeTimer);
      this._resizeTimer = null;
    }
    if (this._resultTimer != null) {
      clearTimeout(this._resultTimer);
      this._resultTimer = null;
    }
  }

  showScreen(id) {
    this.screen = id;
    this.activePointerId = null;
    this.engine.cancelActiveStroke();
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
      document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    }

    if (id === 'sketch-home') {
      this._stopLoop();
      this._syncSettings();
      this._renderHomeStats();
    } else if (id === 'sketch-game') {
      this._syncSettings();
      this.renderer?.resize();
      if (this._resizeRafId != null) cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = requestAnimationFrame(() => {
        this._resizeRafId = null;
        if (this.active && this.screen === 'sketch-game') {
          this.renderer?.resize();
        }
      });
      if (this._resizeTimer != null) clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => {
        this._resizeTimer = null;
        if (this.active && this.screen === 'sketch-game') {
          this.renderer?.resize();
        }
      }, 120);
      this._syncLoop();
    } else {
      this._stopLoop();
    }
  }

  syncGlobalAudio() {
    this._syncSettings();
  }

  _syncSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.audio.setMuted(this.saveData.muted);
    this.voice.setMuted(this.saveData.muted);
    if (typeof document === 'undefined') return;
    const muteBtn = document.getElementById('btn-sketch-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔊';
    const parentToggle = document.getElementById('toggle-sketch-unlock');
    if (parentToggle) parentToggle.checked = !!this.saveData.parentUnlock;
  }

  _renderHomeStats() {
    if (typeof document === 'undefined') return;
    const totalStars = Object.values(this.saveData.starsByLevel).reduce((s, n) => s + (Number(n) || 0), 0);
    const cleared = Object.keys(this.saveData.starsByLevel).length;
    const badge = document.getElementById('sketch-home-progress');
    if (badge) {
      badge.textContent = `✏️ 已通关 ${cleared}/${SKETCH_LEVELS.length} · ⭐ ${totalStars}/${SKETCH_LEVELS.length * 3}`;
    }
  }

  startLevel(levelNumber = null) {
    this._clearTimers();
    this.isSandbox = false;
    this.sandboxEditMode = false;
    const target = levelNumber != null ? Math.max(1, Math.min(SKETCH_LEVELS.length, levelNumber)) : this.saveData.unlockedLevel;
    this.levelIdx = target - 1;
    this.retriesOnLevel = 0;
    const lvl = SKETCH_LEVELS[this.levelIdx];
    this.engine.loadLevel(lvl, { preserveGhost: false, isSandbox: false });
    this._ensureValidPenSelected();
    this._hideModals();
    this.showScreen('sketch-game');
    this._renderToolbar();
    this._updateHud();
    if (!this.saveData.muted && lvl.id <= 3) {
      this.voice.speak(lvl.tip, { key: `sketch_lvl_${lvl.id}`, cooldownMs: 8000 });
    }
  }

  startSandbox() {
    this._clearTimers();
    this.isSandbox = true;
    this.sandboxEditMode = true;
    this.sandboxTool = 'platform';
    this.retriesOnLevel = 0;
    this.engine.loadSandbox();
    this._ensureValidPenSelected();
    this._hideModals();
    this.showScreen('sketch-game');
    this._renderSandboxBar();
    this._renderToolbar();
    this._updateHud();
  }

  _ensureValidPenSelected() {
    const pens = this.engine.state?.pens || ['wood'];
    if (this.selectedTool !== 'erase' && !pens.includes(this.selectedTool)) {
      this.selectedTool = pens[0] || 'wood';
    }
  }

  _hideModals() {
    if (typeof document === 'undefined') return;
    document.getElementById('modal-sketch-levels')?.classList.add('hidden');
    document.getElementById('modal-sketch-result')?.classList.add('hidden');
  }

  _onEngineEvent(type, payload) {
    if (type === 'drawTick') {
      this.audio.play('drawTick', payload);
      this._updateInkHud();
    } else if (type === 'strokeSolidify') {
      this.audio.play('strokeSolidify', payload);
      this._updateInkHud();
    } else if (type === 'erase') {
      this.audio.play('erase');
      this._updateInkHud();
    } else if (type === 'go') {
      this.audio.play('go');
      this._updatePhaseHud();
    } else if (type === 'woodHit') {
      this.audio.play('woodHit', payload);
    } else if (type === 'bounceJelly') {
      this.audio.play('bounceJelly');
    } else if (type === 'bumper') {
      this.audio.play('bumper');
    } else if (type === 'star') {
      this.audio.play('star', payload);
      this._updateInkHud();
    } else if (type === 'switch') {
      this.audio.play('switch');
    } else if (type === 'portal') {
      this.audio.play('portal');
    } else if (type === 'nudge') {
      this.audio.play('nudge');
    } else if (type === 'stalled') {
      this._handleStalled(payload);
    } else if (type === 'unstalled') {
      this._handleUnstalled();
    } else if (type === 'victory') {
      this.audio.play('victory');
      this._handleVictory(payload);
    } else if (type === 'oops') {
      this.audio.play('oops');
      this._handleOops(payload);
    }
  }

  _handleVictory(payload) {
    this._updatePhaseHud();
    if (this.isSandbox) {
      if (!this.saveData.muted) {
        this.voice.speak('你自己设计的关卡挑战成功啦！', { priority: true });
      }
      this._resultTimer = setTimeout(() => this._showResultModal(payload), 480);
      return;
    }

    const lvl = SKETCH_LEVELS[this.levelIdx];
    const prevStars = this.saveData.starsByLevel[lvl.id] || 0;
    if (payload.stars > prevStars) {
      this.saveData.starsByLevel[lvl.id] = payload.stars;
    }
    if (payload.inkMaster) {
      this.saveData.inkMasterByLevel[lvl.id] = true;
    }
    if (lvl.id >= this.saveData.unlockedLevel && lvl.id < SKETCH_LEVELS.length) {
      this.saveData.unlockedLevel = lvl.id + 1;
    }
    this._save();
    if (!this.saveData.muted) {
      const msg = payload.inkMaster ? '太棒了！省墨大师三星过关！' : '太厉害了，神笔工程师过关啦！';
      this.voice.speak(msg, { priority: true });
    }
    this._resultTimer = setTimeout(() => this._showResultModal(payload), 520);
  }

  _handleOops(reason) {
    this._updatePhaseHud();
    const banner = document.getElementById('sketch-oops-banner');
    if (banner) {
      banner.textContent = `${reason} 点「↺ 重来」可以对照虚线草稿修改哦！`;
      banner.classList.remove('hidden');
    }
  }

  _handleStalled(payload) {
    if (typeof document === 'undefined' || this.engine.state?.phase !== 'run') return;
    const nudgesLeft = payload?.nudgesLeft ?? this.engine.state?.nudgesLeft ?? 0;
    const banner = document.getElementById('sketch-oops-banner');
    if (banner) {
      banner.textContent =
        nudgesLeft > 0
          ? `球球卡住啦！点佑佑球推一把（剩 ${nudgesLeft} 次），点「🧽 擦除」修路或「↺ 重来」改成下坡！`
          : '球球卡住啦！点「🧽 擦除」清理障碍，或点「↺ 重来」把桥画成下坡～';
      banner.classList.remove('hidden');
    }
    document.getElementById('btn-sketch-go')?.classList.add('sketch-go-btn--pulse');
  }

  _handleUnstalled() {
    if (typeof document === 'undefined') return;
    if (this.engine.state?.phase === 'run') {
      document.getElementById('sketch-oops-banner')?.classList.add('hidden');
    }
    document.getElementById('btn-sketch-go')?.classList.remove('sketch-go-btn--pulse');
  }

  _showResultModal(payload) {
    if (typeof document === 'undefined' || !this.active) return;
    const modal = document.getElementById('modal-sketch-result');
    if (!modal) return;
    const starsStr = '⭐'.repeat(payload.stars) + '☆'.repeat(3 - payload.stars);
    document.getElementById('sketch-result-stars').textContent = starsStr;
    document.getElementById('sketch-result-title').textContent = this.isSandbox
      ? '自制关卡挑战成功！'
      : payload.inkMaster
        ? '省墨大师大胜利！'
        : '机关搭建成功！';
    const desc = this.isSandbox
      ? `用墨 ${payload.inkUsed}，继续加点好玩的机关给爸爸挑战吧！`
      : `本关用墨 ${payload.inkUsed} / 省墨目标 ${payload.parInk}${payload.inkMaster ? ' · 🏅 省墨大师徽章！' : ''}`;
    document.getElementById('sketch-result-desc').textContent = desc;

    const nextBtn = document.getElementById('btn-sketch-result-next');
    if (nextBtn) {
      nextBtn.classList.toggle('hidden', this.isSandbox || this.levelIdx >= SKETCH_LEVELS.length - 1);
    }
    modal.classList.remove('hidden');
  }

  _renderToolbar() {
    if (typeof document === 'undefined') return;
    const state = this.engine.state;
    const allowedPens = state?.pens || ['wood'];

    for (const penId of SKETCH_PEN_ORDER) {
      const btn = document.getElementById(`btn-sketch-pen-${penId}`);
      if (!btn) continue;
      const unlocked = allowedPens.includes(penId);
      btn.disabled = !unlocked;
      btn.classList.toggle('sketch-tool-btn--locked', !unlocked);
      btn.classList.toggle('sketch-tool-btn--active', this.selectedTool === penId && !(this.isSandbox && this.sandboxEditMode));
    }

    const eraseBtn = document.getElementById('btn-sketch-erase');
    if (eraseBtn) {
      eraseBtn.classList.toggle('sketch-tool-btn--active', this.selectedTool === 'erase' && !(this.isSandbox && this.sandboxEditMode));
    }

    const sandboxBar = document.getElementById('sketch-sandbox-bar');
    if (sandboxBar) {
      sandboxBar.classList.toggle('hidden', !this.isSandbox);
    }

    const drawTools = document.getElementById('sketch-draw-tools');
    if (drawTools) {
      drawTools.classList.toggle('hidden', this.isSandbox && this.sandboxEditMode);
    }

    const sbItems = document.getElementById('sketch-sandbox-items');
    if (sbItems) {
      sbItems.classList.toggle('hidden', !(this.isSandbox && this.sandboxEditMode));
    }

    const sbToggle = document.getElementById('btn-sketch-sandbox-mode');
    if (sbToggle) {
      sbToggle.textContent = this.sandboxEditMode ? '✏️ 画线试玩' : '🏗️ 摆机关';
    }
  }

  _renderSandboxBar() {
    if (typeof document === 'undefined') return;
    const wrap = document.getElementById('sketch-sandbox-items');
    if (!wrap) return;
    wrap.innerHTML = '';
    for (const tool of SANDBOX_TOOLS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sketch-sb-btn${this.sandboxTool === tool.id ? ' sketch-sb-btn--active' : ''}`;
      btn.innerHTML = `<span>${tool.emoji}</span><small>${tool.name}</small>`;
      btn.addEventListener('click', () => {
        this.sandboxTool = tool.id;
        this._renderSandboxBar();
      });
      wrap.appendChild(btn);
    }
  }

  _updateHud() {
    if (typeof document === 'undefined' || !this.engine.state) return;
    const state = this.engine.state;
    const lvlBadge = document.getElementById('sketch-hud-level');
    if (lvlBadge) {
      lvlBadge.textContent = this.isSandbox ? '🎨 自由造关' : `第 ${state.level.id}/${SKETCH_LEVELS.length} 关`;
    }
    const tipEl = document.getElementById('sketch-hud-tip');
    if (tipEl) {
      tipEl.textContent = this.isSandbox
        ? (this.sandboxEditMode ? '点画布摆机关，切换「✏️ 画线试玩」开始测试！' : '自由画线挑战自己设计的关卡吧！')
        : `${state.level.title} · ${state.level.tip}`;
    }
    const oopsBanner = document.getElementById('sketch-oops-banner');
    if (oopsBanner) oopsBanner.classList.add('hidden');

    const hintBtn = document.getElementById('btn-sketch-hint');
    if (hintBtn) {
      hintBtn.classList.toggle('hidden', this.isSandbox);
      hintBtn.classList.toggle('sketch-hint--pulse', !this.isSandbox && this.retriesOnLevel >= 3 && !state.hintVisible);
      hintBtn.classList.toggle('sketch-tool-btn--active', !!state.hintVisible);
    }

    this._updateInkHud();
    this._updatePhaseHud();
  }

  _updateInkHud() {
    if (typeof document === 'undefined' || !this.engine.state) return;
    const state = this.engine.state;
    const activeLen = state.activeStroke ? state.activeStroke.length : 0;
    const used = Math.round(state.inkUsed + activeLen);
    const maxInk = state.maxInk || 1600;
    const remainPct = Math.max(0, Math.min(100, Math.round(((maxInk - used) / maxInk) * 100)));

    const inkText = document.getElementById('sketch-hud-ink');
    if (inkText) {
      inkText.textContent = `墨水 ${remainPct}%`;
    }
    const inkFill = document.getElementById('sketch-ink-fill');
    if (inkFill) {
      inkFill.style.transform = `scaleX(${(remainPct / 100).toFixed(3)})`;
    }
    const starHud = document.getElementById('sketch-hud-stars');
    if (starHud) {
      starHud.textContent = `⭐ ${state.starsCollected}/${state.stars.length}`;
    }
  }

  _updatePhaseHud() {
    if (typeof document === 'undefined' || !this.engine.state) return;
    const phase = this.engine.state.phase;
    const goBtn = document.getElementById('btn-sketch-go');
    if (goBtn) {
      if (phase === 'plan') {
        goBtn.textContent = '▶ 出发！';
        goBtn.classList.remove('sketch-go-btn--retry', 'sketch-go-btn--pulse');
      } else {
        goBtn.textContent = '↺ 重来';
        goBtn.classList.add('sketch-go-btn--retry');
        if (phase !== 'run') {
          goBtn.classList.remove('sketch-go-btn--pulse');
        }
      }
    }
  }

  _openLevelsModal() {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('sketch-levels-chapters');
    if (!container) return;
    container.innerHTML = '';

    for (const ch of SKETCH_CHAPTERS) {
      const section = document.createElement('div');
      section.className = 'sketch-chapter-block';
      const head = document.createElement('div');
      head.className = 'sketch-chapter-head';
      head.innerHTML = `<strong>${ch.emoji} ${ch.name}</strong><span>${ch.range} · ${ch.subtitle}</span>`;
      section.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'tank-levels-grid';
      const chLevels = SKETCH_LEVELS.filter((l) => l.chapter === ch.id);
      for (const lvl of chLevels) {
        const unlocked = this.saveData.parentUnlock || lvl.id <= this.saveData.unlockedLevel;
        const stars = this.saveData.starsByLevel[lvl.id] || 0;
        const master = !!this.saveData.inkMasterByLevel[lvl.id];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `level-cell-btn${unlocked ? '' : ' level-cell-btn--locked'}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
          <span class="level-cell-num">${lvl.id}${master ? '🏅' : ''}</span>
          <span class="level-cell-stars">${unlocked ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒'}</span>
        `;
        if (unlocked) {
          btn.addEventListener('click', () => {
            this.startLevel(lvl.id);
          });
        }
        grid.appendChild(btn);
      }
      section.appendChild(grid);
      container.appendChild(section);
    }

    document.getElementById('modal-sketch-levels')?.classList.remove('hidden');
  }

  _bindUI() {
    if (typeof document === 'undefined') return;

    document.getElementById('btn-sketch-start')?.addEventListener('click', () => {
      this.audio.unlock();
      this.voice.unlock();
      this.startLevel();
    });
    document.getElementById('btn-sketch-sandbox')?.addEventListener('click', () => {
      this.audio.unlock();
      this.startSandbox();
    });
    document.getElementById('btn-sketch-open-levels')?.addEventListener('click', () => {
      this._openLevelsModal();
    });
    document.getElementById('btn-sketch-back-hub')?.addEventListener('click', () => {
      this.onBackToHub?.();
    });
    document.getElementById('toggle-sketch-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = !!e.target.checked;
      this._save();
    });

    // Topbar
    document.getElementById('btn-sketch-home')?.addEventListener('click', () => {
      this.showScreen('sketch-home');
    });
    document.getElementById('btn-sketch-levels-in-game')?.addEventListener('click', () => {
      this._openLevelsModal();
    });
    document.getElementById('btn-sketch-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettings();
    });
    document.getElementById('btn-sketch-skip')?.addEventListener('click', () => {
      if (this.isSandbox) return;
      const nextId = Math.min(SKETCH_LEVELS.length, (SKETCH_LEVELS[this.levelIdx]?.id || 1) + 1);
      if (nextId > this.saveData.unlockedLevel) {
        this.saveData.unlockedLevel = nextId;
        this._save();
      }
      this.startLevel(nextId);
    });

    // Tools
    for (const penId of SKETCH_PEN_ORDER) {
      document.getElementById(`btn-sketch-pen-${penId}`)?.addEventListener('click', () => {
        if (!this.engine.state?.pens?.includes(penId)) return;
        this.selectedTool = penId;
        this._renderToolbar();
      });
    }
    document.getElementById('btn-sketch-erase')?.addEventListener('click', () => {
      this.selectedTool = 'erase';
      this._renderToolbar();
    });
    document.getElementById('btn-sketch-undo')?.addEventListener('click', () => {
      this.engine.undoLastStroke();
    });
    document.getElementById('btn-sketch-clear')?.addEventListener('click', () => {
      this.engine.clearAllStrokes();
    });
    document.getElementById('btn-sketch-hint')?.addEventListener('click', () => {
      this.engine.toggleHint();
      this._updateHud();
    });
    document.getElementById('btn-sketch-go')?.addEventListener('click', () => {
      this.audio.unlock();
      if (!this.engine.state) return;
      if (this.engine.state.phase === 'plan') {
        if (this.isSandbox && this.sandboxEditMode) {
          this.sandboxEditMode = false;
          this._renderToolbar();
        }
        this.engine.startRun();
        this._updateHud();
      } else {
        this.retriesOnLevel += 1;
        this.engine.retryLevel();
        this._ensureValidPenSelected();
        this._renderToolbar();
        this._updateHud();
      }
    });

    // Sandbox controls
    document.getElementById('btn-sketch-sandbox-mode')?.addEventListener('click', () => {
      if (!this.isSandbox) return;
      this.sandboxEditMode = !this.sandboxEditMode;
      if (this.sandboxEditMode && this.engine.state?.phase !== 'plan') {
        this.engine.loadSandbox();
      }
      this._renderToolbar();
      this._updateHud();
    });
    document.getElementById('btn-sketch-sandbox-reset')?.addEventListener('click', () => {
      if (!this.isSandbox) return;
      this.engine.resetSandbox();
      this._updateHud();
    });

    // Modals
    document.getElementById('btn-sketch-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-sketch-levels')?.classList.add('hidden');
    });
    document.getElementById('btn-sketch-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-sketch-result')?.classList.add('hidden');
      this.engine.retryLevel();
      this._updateHud();
    });
    document.getElementById('btn-sketch-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-sketch-result')?.classList.add('hidden');
      this._openLevelsModal();
    });
    document.getElementById('btn-sketch-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-sketch-result')?.classList.add('hidden');
      const nextId = Math.min(SKETCH_LEVELS.length, (SKETCH_LEVELS[this.levelIdx]?.id || 1) + 1);
      this.startLevel(nextId);
    });
  }

  _bindCanvasInput() {
    if (!this.canvas || !this.renderer) return;

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'sketch-game') return;
      if (this.activePointerId !== null) return;
      this.audio.unlock();
      this.activePointerId = e.pointerId;
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic test events
      }

      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);

      if (this.isSandbox && this.sandboxEditMode) {
        this.engine.addSandboxItem(this.sandboxTool, pt.x, pt.y);
        this.audio.play('strokeSolidify', 'wood');
        this._updateHud();
        return;
      }

      if (this.selectedTool === 'erase') {
        this.engine.eraseStrokeAt(pt.x, pt.y);
      } else if (this.engine.state?.phase === 'run' && this.engine.nudgeHeroAt(pt.x, pt.y)) {
        this.activePointerId = null;
      } else {
        this.engine.beginStroke(this.selectedTool, pt.x, pt.y);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.active || this.screen !== 'sketch-game') return;
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);

      if (this.isSandbox && this.sandboxEditMode) {
        this.sandboxPreview = pt;
        return;
      }
      this.sandboxPreview = null;

      if (e.pointerId !== this.activePointerId) return;
      if (this.selectedTool === 'erase') {
        this.engine.eraseStrokeAt(pt.x, pt.y);
      } else {
        this.engine.extendStroke(pt.x, pt.y);
      }
    });

    const endStroke = (e) => {
      if (e.pointerId !== this.activePointerId) return;
      this.activePointerId = null;
      if (this.selectedTool !== 'erase' && !(this.isSandbox && this.sandboxEditMode)) {
        this.engine.finishStroke();
      }
    };

    this.canvas.addEventListener('pointerup', endStroke);
    this.canvas.addEventListener('pointercancel', (e) => {
      if (e.pointerId !== this.activePointerId) return;
      this.activePointerId = null;
      this.engine.cancelActiveStroke();
    });
  }

  _syncLoop() {
    if (this.active && this.screen === 'sketch-game' && !this._restPaused) {
      if (this._rafId == null) {
        this.lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const tick = (now) => {
          if (!this.active || this.screen !== 'sketch-game' || this._restPaused) {
            this._rafId = null;
            return;
          }
          const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
          this.lastTime = now;
          this.engine.step(dt);
          this.renderer?.render(this.engine.state, {
            sandboxPreview: this.isSandbox && this.sandboxEditMode ? this.sandboxPreview : null
          });
          this._rafId = requestAnimationFrame(tick);
        };
        this._rafId = requestAnimationFrame(tick);
      }
    } else {
      this._stopLoop();
    }
  }

  _stopLoop() {
    if (this._rafId != null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }
}
