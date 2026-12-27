import {
  ROPE_STORAGE_KEY,
  ROPE_CHAPTERS,
  ROPE_LEVELS
} from './ropeConfig.js';
import { RopeEngine } from './ropeEngine.js';
import { RopeRenderer } from './ropeRenderer.js';
import { RopeAudio } from './ropeAudio.js';
import { globalAudioSettings } from '../core/audioSettings.js';

function defaultSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    parentUnlock: false,
    muted: false
  };
}

export class RopeController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.screen = 'rope-home';
    this.levelIdx = 0;
    this.saveData = this._loadSave();
    this.audio = new RopeAudio();
    this.canvas = typeof document !== 'undefined' ? document.getElementById('rope-canvas') : null;
    this.renderer = this.canvas ? new RopeRenderer(this.canvas) : null;
    this.engine = new RopeEngine((type, payload) => this._onEngineEvent(type, payload));

    this.activePointerId = null;
    this.lastPt = null;
    this.pointerMoved = false;
    this._restPaused = false;
    this._rafId = null;
    this._resizeRafId = null;
    this._resultTimer = null;
    this.lastTime = 0;

    if (typeof window !== 'undefined') {
      this._onResize = () => {
        if (this.active && this.screen === 'rope-game') {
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
      const raw = localStorage.getItem(ROPE_STORAGE_KEY);
      return raw ? { ...defaultSave(), ...JSON.parse(raw) } : defaultSave();
    } catch {
      return defaultSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(ROPE_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore quota errors
    }
  }

  activate() {
    this.active = true;
    this.showScreen('rope-home');
  }

  deactivate() {
    this.active = false;
    this.activePointerId = null;
    this.lastPt = null;
    this._stopLoop();
    this.audio.stopBgm();
    if (this._resizeRafId != null) {
      cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = null;
    }
    if (this._resultTimer != null) {
      clearTimeout(this._resultTimer);
      this._resultTimer = null;
    }
  }

  setRestPaused(paused) {
    if (this._restPaused === paused) return;
    this._restPaused = paused;
    if (paused) {
      this.activePointerId = null;
      this.lastPt = null;
      this._stopLoop();
      this.audio.stopBgm();
    } else if (this.active && this.screen === 'rope-game') {
      this._startLoop();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) {
        this.audio.startBgm();
      }
    }
  }

  syncGlobalAudio() {
    this._syncSettings();
    if (this.active && this.screen === 'rope-game' && !this._restPaused) {
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) {
        this.audio.startBgm();
      } else {
        this.audio.stopBgm();
      }
    }
  }

  showScreen(id) {
    this.screen = id;
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    document.getElementById('modal-rope-levels')?.classList.add('hidden');
    document.getElementById('modal-rope-result')?.classList.add('hidden');

    if (id === 'rope-home') {
      this._stopLoop();
      this.audio.stopBgm();
      this._syncSettings();
      this._renderHomeStats();
    } else if (id === 'rope-game') {
      this._syncSettings();
      this.renderer?.resize();
      if (this._resizeRafId != null) cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = requestAnimationFrame(() => {
        this._resizeRafId = null;
        this.renderer?.resize();
        if (this.engine.state) this.renderer?.render(this.engine.state);
      });
      if (!this._restPaused) {
        this._startLoop();
        if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) {
          this.audio.startBgm();
        }
      }
    }
  }

  _syncSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.audio.setMuted(this.saveData.muted);
    if (typeof document === 'undefined') return;
    const muteBtn = document.getElementById('btn-rope-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔊';
    const unlock = document.getElementById('toggle-rope-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;
  }

  _renderHomeStats() {
    if (typeof document === 'undefined') return;
    const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
    const totalStars = Object.values(this.saveData.starsByLevel || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
    const pill = document.getElementById('rope-home-progress');
    if (pill) pill.textContent = `🍬 已通关 ${cleared}/${ROPE_LEVELS.length} · ⭐ ${totalStars}/${ROPE_LEVELS.length * 3}`;
    const startBtn = document.getElementById('btn-rope-start');
    const strong = startBtn?.querySelector('strong');
    if (strong) {
      const next = Math.min(ROPE_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      strong.textContent = next > 1 || cleared > 0
        ? `继续第 ${next} 关割绳子（共 ${ROPE_LEVELS.length} 关）`
        : `开始糖果大冒险（${ROPE_LEVELS.length} 关六大主题）`;
    }
  }

  startLevel(levelNumber) {
    const target = Math.max(1, Math.min(ROPE_LEVELS.length, levelNumber));
    this.levelIdx = target - 1;
    const lvl = ROPE_LEVELS[this.levelIdx];
    this.activePointerId = null;
    this.lastPt = null;
    if (this._resultTimer != null) {
      clearTimeout(this._resultTimer);
      this._resultTimer = null;
    }
    this.engine.loadLevel(lvl);
    this.showScreen('rope-game');
    this._updateHUD();
  }

  _restart() {
    this.startLevel(this.levelIdx + 1);
  }

  _skip() {
    if (this.levelIdx < ROPE_LEVELS.length - 1) this.startLevel(this.levelIdx + 2);
    else this.startLevel(1);
  }

  _onEngineEvent(type, payload) {
    if (type === 'cut') this.audio.play('cut');
    else if (type === 'hook') this.audio.play('hook');
    else if (type === 'bubbleCatch') this.audio.play('bubbleCatch');
    else if (type === 'bubblePop') this.audio.play('bubblePop');
    else if (type === 'puff') this.audio.play('puff');
    else if (type === 'hat') this.audio.play('hat');
    else if (type === 'gravity') this.audio.play('gravity', payload);
    else if (type === 'star') this.audio.play('star', payload);
    else if (type === 'chomp') this.audio.play('chomp');
    else if (type === 'victory') {
      this.audio.play('victory');
      this._handleLevelEnd(true, payload);
    } else if (type === 'fail') {
      this.audio.play('fail');
      this._handleLevelEnd(false);
    }
  }

  _handleLevelEnd(won, payload = {}) {
    if (typeof document === 'undefined') return;
    const lvl = ROPE_LEVELS[this.levelIdx];
    if (won) {
      const stars = Math.max(1, Math.min(3, payload.stars || 1));
      const prev = Number(this.saveData.starsByLevel[lvl.id] || 0);
      if (stars > prev) this.saveData.starsByLevel[lvl.id] = stars;
      if (lvl.id >= this.saveData.unlockedLevel && lvl.id < ROPE_LEVELS.length) {
        this.saveData.unlockedLevel = lvl.id + 1;
      }
      this._save();
    }

    if (this._resultTimer != null) clearTimeout(this._resultTimer);
    this._resultTimer = setTimeout(() => {
      this._resultTimer = null;
      const modal = document.getElementById('modal-rope-result');
      const starsEl = document.getElementById('rope-result-stars');
      const titleEl = document.getElementById('rope-result-title');
      const descEl = document.getElementById('rope-result-desc');
      const nextBtn = document.getElementById('btn-rope-result-next');

      if (won) {
        const stars = Math.max(1, Math.min(3, payload.stars || 1));
        if (starsEl) starsEl.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        if (titleEl) titleEl.textContent = `啊呜！${lvl.title} 吃到糖啦！`;
        if (descEl) descEl.textContent = `本关收集 ${payload.collected || 0}/3 颗闪亮星星，小绿怪超开心！`;
        if (nextBtn) nextBtn.classList.toggle('hidden', this.levelIdx >= ROPE_LEVELS.length - 1);
      } else {
        if (starsEl) starsEl.textContent = '🥺';
        if (titleEl) titleEl.textContent = '糖果掉走啦！';
        if (descEl) descEl.textContent = '点「💡 提示」看机关指引，再喂小绿怪一次吧！';
        if (nextBtn) nextBtn.classList.add('hidden');
      }
      modal?.classList.remove('hidden');
    }, won ? 550 : 300);
  }

  _updateHUD() {
    if (typeof document === 'undefined' || !this.engine.state) return;
    const s = this.engine.state;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('rope-hud-level', `第 ${s.level.id}/${ROPE_LEVELS.length} 关 · ${s.level.title}`);
    set('rope-hud-stars', `⭐ ${s.starsCollected}/3`);
    set('rope-hud-tip', s.level.tip);
  }

  _startLoop() {
    if (this._rafId != null || this._restPaused) return;
    this.lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now) => {
      if (!this.active || this.screen !== 'rope-game' || this._restPaused) {
        this._rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.engine.step(dt);
      this.renderer?.render(this.engine.state);
      this._updateHUD();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._rafId != null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _renderLevelsModal() {
    if (typeof document === 'undefined') return;
    const wrap = document.getElementById('rope-levels-chapters');
    if (!wrap) return;
    wrap.innerHTML = '';

    for (const ch of ROPE_CHAPTERS) {
      const section = document.createElement('section');
      section.className = 'slingshot-chapter-block';
      const head = document.createElement('div');
      head.className = 'slingshot-chapter-head';
      head.innerHTML = `<strong>${ch.emoji} ${ch.name}</strong><span>${ch.range}</span>`;
      section.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'slingshot-levels-grid';
      const levels = ROPE_LEVELS.filter((l) => l.chapter === ch.id);
      for (const lvl of levels) {
        const unlocked = this.saveData.parentUnlock || lvl.id <= this.saveData.unlockedLevel;
        const stars = Number(this.saveData.starsByLevel[lvl.id] || 0);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `level-btn slingshot-level-btn${unlocked ? '' : ' level-btn--locked'}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
          <span class="slingshot-level-num">${lvl.id}</span>
          <span class="slingshot-level-stars">${unlocked ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒'}</span>
        `;
        btn.title = lvl.title;
        if (unlocked) {
          btn.addEventListener('click', () => {
            document.getElementById('modal-rope-levels')?.classList.add('hidden');
            this.startLevel(lvl.id);
          });
        }
        grid.appendChild(btn);
      }
      section.appendChild(grid);
      wrap.appendChild(section);
    }
  }

  _bindUI() {
    if (typeof document === 'undefined') return;
    document.getElementById('btn-rope-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-rope-home')?.addEventListener('click', () => this.showScreen('rope-home'));
    document.getElementById('btn-rope-start')?.addEventListener('click', () => {
      this.audio.unlock();
      const target = Math.min(ROPE_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      this.startLevel(target);
    });

    const openLevels = () => {
      this._renderLevelsModal();
      document.getElementById('modal-rope-levels')?.classList.remove('hidden');
    };
    document.getElementById('btn-rope-open-levels')?.addEventListener('click', openLevels);
    document.getElementById('btn-rope-levels-in-game')?.addEventListener('click', openLevels);
    document.getElementById('btn-rope-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-rope-levels')?.classList.add('hidden');
    });
    document.getElementById('toggle-rope-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = !!e.target.checked;
      this._save();
    });
    document.getElementById('btn-rope-hint')?.addEventListener('click', () => this.engine.toggleHint());
    document.getElementById('btn-rope-restart')?.addEventListener('click', () => this._restart());
    document.getElementById('btn-rope-skip')?.addEventListener('click', () => this._skip());

    document.getElementById('btn-rope-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettings();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed() && this.active && this.screen === 'rope-game') {
        this.audio.startBgm();
      }
    });

    document.getElementById('btn-rope-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-rope-result')?.classList.add('hidden');
      this._restart();
    });
    document.getElementById('btn-rope-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-rope-result')?.classList.add('hidden');
      openLevels();
    });
    document.getElementById('btn-rope-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-rope-result')?.classList.add('hidden');
      this._skip();
    });
  }

  _bindCanvasInput() {
    if (!this.canvas) return;
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'rope-game' || this._restPaused) return;
      this.audio.unlock();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) {
        this.audio.startBgm();
      }
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);
      this.activePointerId = e.pointerId;
      this.lastPt = pt;
      this.pointerMoved = false;
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.activePointerId !== e.pointerId || !this.lastPt) return;
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);
      if (Math.hypot(pt.x - this.lastPt.x, pt.y - this.lastPt.y) > 4) {
        this.pointerMoved = true;
        this.engine.slashSegment(this.lastPt.x, this.lastPt.y, pt.x, pt.y);
        this.lastPt = pt;
      }
    });

    const endPtr = (e) => {
      if (this.activePointerId !== e.pointerId) return;
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);
      if (!this.pointerMoved) {
        this.engine.tapAt(pt.x, pt.y);
      }
      this.activePointerId = null;
      this.lastPt = null;
    };
    this.canvas.addEventListener('pointerup', endPtr);
    this.canvas.addEventListener('pointercancel', endPtr);
  }
}
