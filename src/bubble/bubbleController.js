import {
  BUBBLE_STORAGE_KEY,
  BUBBLE_CHAPTERS,
  BUBBLE_LEVELS
} from './bubbleConfig.js';
import { BubbleEngine } from './bubbleEngine.js';
import { BubbleRenderer, SWAP_ORB } from './bubbleRenderer.js';
import { BubbleAudio } from './bubbleAudio.js';
import { globalAudioSettings } from '../core/audioSettings.js';

function defaultSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    bestScoreByLevel: {},
    parentUnlock: false,
    muted: false
  };
}

export class BubbleController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.screen = 'bubble-home';
    this.levelIdx = 0;
    this.saveData = this._loadSave();
    this.audio = new BubbleAudio();
    this.canvas = typeof document !== 'undefined' ? document.getElementById('bubble-canvas') : null;
    this.renderer = this.canvas ? new BubbleRenderer(this.canvas) : null;
    this.engine = new BubbleEngine((type, payload) => this._onEngineEvent(type, payload));

    this.activePointerId = null;
    this._restPaused = false;
    this._rafId = null;
    this._resizeRafId = null;
    this._resultTimer = null;
    this.lastTime = 0;

    if (typeof window !== 'undefined') {
      this._onResize = () => {
        if (this.active && this.screen === 'bubble-game') this.renderer?.resize();
      };
      window.addEventListener('resize', this._onResize, { passive: true });
    }

    this._syncSettings();
    this._bindUI();
    this._bindCanvasInput();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(BUBBLE_STORAGE_KEY);
      return raw ? { ...defaultSave(), ...JSON.parse(raw) } : defaultSave();
    } catch {
      return defaultSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(BUBBLE_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore
    }
  }

  activate() {
    this.active = true;
    this.showScreen('bubble-home');
  }

  deactivate() {
    this.active = false;
    this.activePointerId = null;
    this._stopLoop();
    this.audio.stopBgm();
    if (this._resizeRafId != null) { cancelAnimationFrame(this._resizeRafId); this._resizeRafId = null; }
    if (this._resultTimer != null) { clearTimeout(this._resultTimer); this._resultTimer = null; }
  }

  setRestPaused(paused) {
    if (this._restPaused === paused) return;
    this._restPaused = paused;
    if (paused) {
      this.activePointerId = null;
      this._stopLoop();
      this.audio.stopBgm();
    } else if (this.active && this.screen === 'bubble-game') {
      this._startLoop();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) this.audio.startBgm();
    }
  }

  syncGlobalAudio() {
    this._syncSettings();
    if (this.active && this.screen === 'bubble-game' && !this._restPaused) {
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) this.audio.startBgm();
      else this.audio.stopBgm();
    }
  }

  showScreen(id) {
    this.screen = id;
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    document.getElementById('modal-bubble-levels')?.classList.add('hidden');
    document.getElementById('modal-bubble-result')?.classList.add('hidden');

    if (id === 'bubble-home') {
      this._stopLoop();
      this.audio.stopBgm();
      this._syncSettings();
      this._renderHomeStats();
    } else if (id === 'bubble-game') {
      this._syncSettings();
      this.renderer?.resize();
      if (this._resizeRafId != null) cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = requestAnimationFrame(() => {
        this._resizeRafId = null;
        this.renderer?.resize();
        if (this.engine.state) this.renderer?.render(this.engine.state, this.engine);
      });
      if (!this._restPaused) {
        this._startLoop();
        if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) this.audio.startBgm();
      }
    }
  }

  _syncSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.audio.setMuted(this.saveData.muted);
    if (typeof document === 'undefined') return;
    const muteBtn = document.getElementById('btn-bubble-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔊';
    const unlock = document.getElementById('toggle-bubble-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;
  }

  _renderHomeStats() {
    if (typeof document === 'undefined') return;
    const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
    const totalStars = Object.values(this.saveData.starsByLevel || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
    const pill = document.getElementById('bubble-home-progress');
    if (pill) pill.textContent = `🫧 已通关 ${cleared}/${BUBBLE_LEVELS.length} · ⭐ ${totalStars}/${BUBBLE_LEVELS.length * 3}`;
    const startBtn = document.getElementById('btn-bubble-start');
    const strong = startBtn?.querySelector('strong');
    if (strong) {
      const next = Math.min(BUBBLE_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      strong.textContent = next > 1 || cleared > 0
        ? `继续第 ${next} 关泡泡龙（共 ${BUBBLE_LEVELS.length} 关）`
        : `开启彩虹消消泡（${BUBBLE_LEVELS.length} 关六大主题）`;
    }
  }

  startLevel(levelNumber) {
    const target = Math.max(1, Math.min(BUBBLE_LEVELS.length, levelNumber));
    this.levelIdx = target - 1;
    this.activePointerId = null;
    if (this._resultTimer != null) { clearTimeout(this._resultTimer); this._resultTimer = null; }
    this.engine.loadLevel(BUBBLE_LEVELS[this.levelIdx]);
    this.showScreen('bubble-game');
    this._updateHUD();
  }

  _restart() { this.startLevel(this.levelIdx + 1); }
  _skip() { this.startLevel(this.levelIdx < BUBBLE_LEVELS.length - 1 ? this.levelIdx + 2 : 1); }

  _onEngineEvent(type, payload) {
    if (type === 'shoot') this.audio.play('shoot');
    else if (type === 'bounce') this.audio.play('bounce');
    else if (type === 'stick') this.audio.play('stick');
    else if (type === 'swap') this.audio.play('swap');
    else if (type === 'iceCrack') this.audio.play('iceCrack');
    else if (type === 'pop') this.audio.play('pop', payload);
    else if (type === 'drop') this.audio.play('drop');
    else if (type === 'bomb') this.audio.play('bomb');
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
    const lvl = BUBBLE_LEVELS[this.levelIdx];
    if (won) {
      const stars = Math.max(1, Math.min(3, payload.stars || 1));
      if (stars > Number(this.saveData.starsByLevel[lvl.id] || 0)) this.saveData.starsByLevel[lvl.id] = stars;
      if ((payload.score || 0) > Number(this.saveData.bestScoreByLevel[lvl.id] || 0)) this.saveData.bestScoreByLevel[lvl.id] = payload.score || 0;
      if (lvl.id >= this.saveData.unlockedLevel && lvl.id < BUBBLE_LEVELS.length) this.saveData.unlockedLevel = lvl.id + 1;
      this._save();
    }

    if (this._resultTimer != null) clearTimeout(this._resultTimer);
    this._resultTimer = setTimeout(() => {
      this._resultTimer = null;
      const modal = document.getElementById('modal-bubble-result');
      const starsEl = document.getElementById('bubble-result-stars');
      const titleEl = document.getElementById('bubble-result-title');
      const descEl = document.getElementById('bubble-result-desc');
      const nextBtn = document.getElementById('btn-bubble-result-next');

      if (won) {
        const stars = payload.stars || 1;
        if (starsEl) starsEl.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        if (titleEl) titleEl.textContent = `清屏啦！${lvl.title} 过关！`;
        if (descEl) descEl.textContent = `总分 ${payload.score || 0} 分 · 剩余 ${payload.shotsLeft || 0} 颗泡泡奖励已加分！`;
        if (nextBtn) nextBtn.classList.toggle('hidden', this.levelIdx >= BUBBLE_LEVELS.length - 1);
      } else {
        if (starsEl) starsEl.textContent = '🫧';
        if (titleEl) titleEl.textContent = '差点就清完啦！';
        if (descEl) descEl.textContent = '善用墙壁反弹和左下角「🔄 交换」，再试一次吧！';
        if (nextBtn) nextBtn.classList.add('hidden');
      }
      modal?.classList.remove('hidden');
    }, won ? 550 : 300);
  }

  _updateHUD() {
    if (typeof document === 'undefined' || !this.engine.state) return;
    const s = this.engine.state;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const leftCount = [...s.grid.values()].filter((c) => c.kind !== 'stone').length;
    set('bubble-hud-level', `第 ${s.level.id}/${BUBBLE_LEVELS.length} 关 · ${s.level.title}`);
    set('bubble-hud-left', `🫧 ${leftCount}`);
    set('bubble-hud-score', `🏆 ${s.score}`);
    set('bubble-hud-tip', s.level.tip);
  }

  _startLoop() {
    if (this._rafId != null || this._restPaused) return;
    this.lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now) => {
      if (!this.active || this.screen !== 'bubble-game' || this._restPaused) { this._rafId = null; return; }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.engine.step(dt);
      this.renderer?.render(this.engine.state, this.engine);
      this._updateHUD();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._rafId != null) { cancelAnimationFrame(this._rafId); this._rafId = null; }
  }

  _renderLevelsModal() {
    if (typeof document === 'undefined') return;
    const wrap = document.getElementById('bubble-levels-chapters');
    if (!wrap) return;
    wrap.innerHTML = '';

    for (const ch of BUBBLE_CHAPTERS) {
      const section = document.createElement('section');
      section.className = 'slingshot-chapter-block';
      const head = document.createElement('div');
      head.className = 'slingshot-chapter-head';
      head.innerHTML = `<strong>${ch.emoji} ${ch.name}</strong><span>${ch.range}</span>`;
      section.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'slingshot-levels-grid';
      for (const lvl of BUBBLE_LEVELS.filter((l) => l.chapter === ch.id)) {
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
            document.getElementById('modal-bubble-levels')?.classList.add('hidden');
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
    document.getElementById('btn-bubble-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-bubble-home')?.addEventListener('click', () => this.showScreen('bubble-home'));
    document.getElementById('btn-bubble-start')?.addEventListener('click', () => {
      this.audio.unlock();
      this.startLevel(Math.min(BUBBLE_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1)));
    });
    const openLevels = () => { this._renderLevelsModal(); document.getElementById('modal-bubble-levels')?.classList.remove('hidden'); };
    document.getElementById('btn-bubble-open-levels')?.addEventListener('click', openLevels);
    document.getElementById('btn-bubble-levels-in-game')?.addEventListener('click', openLevels);
    document.getElementById('btn-bubble-levels-close')?.addEventListener('click', () => document.getElementById('modal-bubble-levels')?.classList.add('hidden'));
    document.getElementById('toggle-bubble-unlock')?.addEventListener('change', (e) => { this.saveData.parentUnlock = !!e.target.checked; this._save(); });
    document.getElementById('btn-bubble-hint')?.addEventListener('click', () => this.engine.toggleHint());
    document.getElementById('btn-bubble-swap')?.addEventListener('click', () => this.engine.swapBubbles());
    document.getElementById('btn-bubble-restart')?.addEventListener('click', () => this._restart());
    document.getElementById('btn-bubble-skip')?.addEventListener('click', () => this._skip());

    document.getElementById('btn-bubble-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettings();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed() && this.active && this.screen === 'bubble-game') this.audio.startBgm();
    });

    document.getElementById('btn-bubble-result-replay')?.addEventListener('click', () => { document.getElementById('modal-bubble-result')?.classList.add('hidden'); this._restart(); });
    document.getElementById('btn-bubble-result-levels')?.addEventListener('click', () => { document.getElementById('modal-bubble-result')?.classList.add('hidden'); openLevels(); });
    document.getElementById('btn-bubble-result-next')?.addEventListener('click', () => { document.getElementById('modal-bubble-result')?.classList.add('hidden'); this._skip(); });
  }

  _bindCanvasInput() {
    if (!this.canvas) return;
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'bubble-game' || this._restPaused) return;
      this.audio.unlock();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) this.audio.startBgm();
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);

      // Tap swap orb directly on canvas
      if (Math.hypot(pt.x - SWAP_ORB.x, pt.y - SWAP_ORB.y) <= SWAP_ORB.r + 20) {
        this.engine.swapBubbles();
        return;
      }

      this.activePointerId = e.pointerId;
      this.engine.state.aiming = true;
      this.engine.setAimPoint(pt.x, pt.y);
      try { this.canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.activePointerId !== e.pointerId) return;
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);
      this.engine.setAimPoint(pt.x, pt.y);
    });

    const release = (e) => {
      if (this.activePointerId !== e.pointerId) return;
      this.activePointerId = null;
      this.engine.state.aiming = false;
      this.engine.shoot();
    };
    this.canvas.addEventListener('pointerup', release);
    this.canvas.addEventListener('pointercancel', release);
  }
}
