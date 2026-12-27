import {
  SLINGSHOT_STORAGE_KEY,
  SLINGSHOT_BIRDS,
  SLINGSHOT_CHAPTERS,
  SLINGSHOT_LEVELS,
  SKILL_INFO
} from './slingshotConfig.js';
import { SlingshotEngine } from './slingshotEngine.js';
import { SlingshotRenderer } from './slingshotRenderer.js';
import { SlingshotAudio } from './slingshotAudio.js';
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

export class SlingshotController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.screen = 'slingshot-home';
    this.levelIdx = 0;
    this.saveData = this._loadSave();
    this.audio = new SlingshotAudio();
    this.canvas = typeof document !== 'undefined' ? document.getElementById('slingshot-canvas') : null;
    this.renderer = this.canvas ? new SlingshotRenderer(this.canvas) : null;
    this.engine = new SlingshotEngine((type, payload) => this._onEngineEvent(type, payload));

    this.activePointerId = null;
    this._restPaused = false;
    this._rafId = null;
    this._resizeRafId = null;
    this._resultTimer = null;
    this.lastTime = 0;

    if (typeof window !== 'undefined') {
      this._onResize = () => {
        if (this.active && this.screen === 'slingshot-game') {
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
      const raw = localStorage.getItem(SLINGSHOT_STORAGE_KEY);
      return raw ? { ...defaultSave(), ...JSON.parse(raw) } : defaultSave();
    } catch {
      return defaultSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(SLINGSHOT_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore quota errors
    }
  }

  activate() {
    this.active = true;
    this.showScreen('slingshot-home');
  }

  deactivate() {
    this.active = false;
    this.activePointerId = null;
    this.engine.cancelAim();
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
      this.engine.cancelAim();
      this._stopLoop();
      this.audio.stopBgm();
    } else if (this.active && this.screen === 'slingshot-game') {
      this._startLoop();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) {
        this.audio.startBgm();
      }
    }
  }

  syncGlobalAudio() {
    this._syncSettings();
    if (this.active && this.screen === 'slingshot-game' && !this._restPaused) {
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
    document.getElementById('modal-slingshot-levels')?.classList.add('hidden');
    document.getElementById('modal-slingshot-result')?.classList.add('hidden');

    if (id === 'slingshot-home') {
      this._stopLoop();
      this.audio.stopBgm();
      this._syncSettings();
      this._renderHomeStats();
    } else if (id === 'slingshot-game') {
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
    const muteBtn = document.getElementById('btn-slingshot-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔊';
    const unlock = document.getElementById('toggle-slingshot-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;
  }

  _renderHomeStats() {
    if (typeof document === 'undefined') return;
    const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
    const totalStars = Object.values(this.saveData.starsByLevel || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
    const pill = document.getElementById('slingshot-home-progress');
    if (pill) {
      pill.textContent = `🐦 已通关 ${cleared}/${SLINGSHOT_LEVELS.length} · ⭐ ${totalStars}/${SLINGSHOT_LEVELS.length * 3}`;
    }
    const startBtn = document.getElementById('btn-slingshot-start');
    const strong = startBtn?.querySelector('strong');
    if (strong) {
      const next = Math.min(SLINGSHOT_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      strong.textContent = next > 1 || cleared > 0
        ? `继续第 ${next} 关弹弓闯关（共 ${SLINGSHOT_LEVELS.length} 关）`
        : `开始弹弓闯关（${SLINGSHOT_LEVELS.length} 关八大主题）`;
    }
  }

  startLevel(levelNumber) {
    const target = Math.max(1, Math.min(SLINGSHOT_LEVELS.length, levelNumber));
    this.levelIdx = target - 1;
    const lvl = SLINGSHOT_LEVELS[this.levelIdx];
    this.activePointerId = null;
    if (this._resultTimer != null) {
      clearTimeout(this._resultTimer);
      this._resultTimer = null;
    }
    this.engine.loadLevel(lvl);
    this.showScreen('slingshot-game');
    this._updateHUD();
  }

  _restart() {
    this.startLevel(this.levelIdx + 1);
  }

  _skip() {
    if (this.levelIdx < SLINGSHOT_LEVELS.length - 1) {
      this.startLevel(this.levelIdx + 2);
    } else {
      this.startLevel(1);
    }
  }

  _onEngineEvent(type, payload) {
    if (type === 'stretch') this.audio.play('stretch', payload);
    else if (type === 'launch') this.audio.play('launch', payload);
    else if (type === 'ability') this.audio.play('ability', payload);
    else if (type === 'woodHit') this.audio.play('woodHit');
    else if (type === 'woodBreak') this.audio.play('woodBreak');
    else if (type === 'iceBreak') this.audio.play('iceBreak');
    else if (type === 'stoneHit') this.audio.play('stoneHit');
    else if (type === 'pigPop') this.audio.play('pigPop');
    else if (type === 'tntBoom' || type === 'explode') this.audio.play('tntBoom');
    else if (type === 'bonus') this.audio.play('bonus');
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
    const lvl = SLINGSHOT_LEVELS[this.levelIdx];
    if (won) {
      const stars = Math.max(1, Math.min(3, payload.stars || 1));
      const score = payload.score || 0;
      const prevStars = Number(this.saveData.starsByLevel[lvl.id] || 0);
      if (stars > prevStars) this.saveData.starsByLevel[lvl.id] = stars;
      const prevScore = Number(this.saveData.bestScoreByLevel[lvl.id] || 0);
      if (score > prevScore) this.saveData.bestScoreByLevel[lvl.id] = score;
      if (lvl.id >= this.saveData.unlockedLevel && lvl.id < SLINGSHOT_LEVELS.length) {
        this.saveData.unlockedLevel = lvl.id + 1;
      }
      this._save();
    }

    if (this._resultTimer != null) clearTimeout(this._resultTimer);
    this._resultTimer = setTimeout(() => {
      this._resultTimer = null;
      const modal = document.getElementById('modal-slingshot-result');
      const starsEl = document.getElementById('slingshot-result-stars');
      const titleEl = document.getElementById('slingshot-result-title');
      const descEl = document.getElementById('slingshot-result-desc');
      const nextBtn = document.getElementById('btn-slingshot-result-next');

      if (won) {
        const stars = payload.stars || 1;
        if (starsEl) starsEl.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        if (titleEl) titleEl.textContent = `太棒啦！${lvl.title} 通关！`;
        if (descEl) descEl.textContent = `本关得分 ${payload.score || 0} 分 · 剩余小鸟奖励已到手！`;
        if (nextBtn) nextBtn.classList.toggle('hidden', this.levelIdx >= SLINGSHOT_LEVELS.length - 1);
      } else {
        if (starsEl) starsEl.textContent = '😅';
        if (titleEl) titleEl.textContent = '差一点点！';
        if (descEl) descEl.textContent = '点「💡 提示」看金色虚线，再拉一次试试吧！';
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
    const alivePigs = s.pigs.filter((p) => !p.popped).length;
    set('slingshot-hud-level', `第 ${s.level.id}/${SLINGSHOT_LEVELS.length} 关 · ${s.level.title}`);
    set('slingshot-hud-pigs', `🐷 ${alivePigs}/${s.initialPigs}`);
    set('slingshot-hud-score', `🏆 ${s.score}`);

    // Live 3-star progress bar update
    const thresholds = s.starThresholds || [5000, 15000, 25000];
    const maxScore = Math.max(1, thresholds[2]);
    const pct = Math.max(0, Math.min(100, Math.round((s.score / maxScore) * 100)));
    const fill = document.getElementById('slingshot-star-fill');
    if (fill) fill.style.width = `${pct}%`;
    const starIcons = document.getElementById('slingshot-star-icons');
    if (starIcons) {
      const liveStars = s.score >= thresholds[2] ? 3 : s.score >= thresholds[1] ? 2 : s.score >= thresholds[0] ? 1 : 0;
      const txt = '⭐'.repeat(liveStars) + '☆'.repeat(3 - liveStars);
      if (starIcons.textContent !== txt) starIcons.textContent = txt;
    }

    const tipEl = document.getElementById('slingshot-hud-tip');
    if (tipEl) {
      if (s.phase === 'flying') {
        const main = s.activeBirds[0];
        if (main && !main.removed && !main.abilityUsed && main.ability) {
          tipEl.textContent = `✨ ${SKILL_INFO[main.ability] || '轻点触发技能！'}`;
        } else {
          tipEl.textContent = s.level.tip;
        }
      } else if (s.queue.length > 0) {
        const nextCfg = SLINGSHOT_BIRDS[s.queue[0]];
        tipEl.textContent = `${nextCfg?.emoji || '🐦'} ${nextCfg?.name || '小鸟'}：${s.level.tip}`;
      } else {
        tipEl.textContent = s.level.tip;
      }
    }
  }

  _startLoop() {
    if (this._rafId != null || this._restPaused) return;
    this.lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now) => {
      if (!this.active || this.screen !== 'slingshot-game' || this._restPaused) {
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
    const wrap = document.getElementById('slingshot-levels-chapters');
    if (!wrap) return;
    wrap.innerHTML = '';

    for (const ch of SLINGSHOT_CHAPTERS) {
      const section = document.createElement('section');
      section.className = 'slingshot-chapter-block';
      const head = document.createElement('div');
      head.className = 'slingshot-chapter-head';
      head.innerHTML = `<strong>${ch.emoji} ${ch.name}</strong><span>${ch.range}</span>`;
      section.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'slingshot-levels-grid';
      const levels = SLINGSHOT_LEVELS.filter((l) => l.chapter === ch.id);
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
            document.getElementById('modal-slingshot-levels')?.classList.add('hidden');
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
    document.getElementById('btn-slingshot-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-slingshot-home')?.addEventListener('click', () => this.showScreen('slingshot-home'));

    document.getElementById('btn-slingshot-start')?.addEventListener('click', () => {
      this.audio.unlock();
      const target = Math.min(SLINGSHOT_LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
      this.startLevel(target);
    });

    const openLevels = () => {
      this._renderLevelsModal();
      document.getElementById('modal-slingshot-levels')?.classList.remove('hidden');
    };
    document.getElementById('btn-slingshot-open-levels')?.addEventListener('click', openLevels);
    document.getElementById('btn-slingshot-levels-in-game')?.addEventListener('click', openLevels);
    document.getElementById('btn-slingshot-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-slingshot-levels')?.classList.add('hidden');
    });

    document.getElementById('toggle-slingshot-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = !!e.target.checked;
      this._save();
    });

    document.getElementById('btn-slingshot-hint')?.addEventListener('click', () => {
      this.engine.toggleHint();
    });
    document.getElementById('btn-slingshot-restart')?.addEventListener('click', () => this._restart());
    document.getElementById('btn-slingshot-skip')?.addEventListener('click', () => this._skip());

    document.getElementById('btn-slingshot-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettings();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed() && this.active && this.screen === 'slingshot-game') {
        this.audio.startBgm();
      }
    });

    document.getElementById('btn-slingshot-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-slingshot-result')?.classList.add('hidden');
      this._restart();
    });
    document.getElementById('btn-slingshot-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-slingshot-result')?.classList.add('hidden');
      openLevels();
    });
    document.getElementById('btn-slingshot-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-slingshot-result')?.classList.add('hidden');
      this._skip();
    });
  }

  _bindCanvasInput() {
    if (!this.canvas) return;
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'slingshot-game' || this._restPaused) return;
      this.audio.unlock();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed()) {
        this.audio.startBgm();
      }
      const s = this.engine.state;
      if (!s) return;

      // Tap anywhere while flying to trigger active bird skill!
      if (s.phase === 'flying') {
        this.engine.triggerAbility();
        return;
      }

      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);
      if (this.engine.beginAim(pt.x, pt.y)) {
        this.activePointerId = e.pointerId;
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore pointer capture failures
        }
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.activePointerId !== e.pointerId) return;
      const pt = this.renderer.clientToWorld(e.clientX, e.clientY);
      this.engine.updateAim(pt.x, pt.y);
    });

    const endDrag = (e) => {
      if (this.activePointerId !== e.pointerId) return;
      this.activePointerId = null;
      this.engine.releaseAim();
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }
}
