import {
  DETECTIVE_CASES,
  DETECTIVE_CHAPTERS,
  DETECTIVE_DIFFICULTY_LABELS,
  DETECTIVE_STORAGE_KEY
} from './detectiveConfig.js';
import { DetectiveEngine, getDetectiveRank } from './detectiveEngine.js';
import { DetectiveAudio } from './detectiveAudio.js';

function defaultDetectiveSave() {
  return {
    unlockedLevel: 1,
    starsByCase: {},
    parentUnlock: false,
    muted: false,
    autoReadQuestion: true
  };
}

import { globalAudioSettings } from '../core/audioSettings.js';

export class DetectiveController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.screen = 'detective-home';
    this.saveData = this._loadSave();
    this.audio = new DetectiveAudio((subtitle) => this._setSubtitle(subtitle));
    this.voice = this.audio.voice;
    this.engine = new DetectiveEngine(DETECTIVE_CASES);

    this.pointerActive = false;
    this.activePointerId = null;
    this.hasUsedLoupe = false;
    this.victoryTimer = null;
    this.activeSpeech = null; // { suspectId, text, tone: 'alibi' | 'confess' }

    this._loupeRafId = null;
    this._pendingLoupeEvent = null;
    this._loupeCache = {
      rect: null,
      loupeSize: 110,
      bgSrc: '',
      bgSize: '',
      dirty: true
    };
    this._preloadedUrls = new Set();
    this._renderedSuspectCaseId = null;

    if (typeof window !== 'undefined') {
      this._onResize = () => {
        this._loupeCache.dirty = true;
      };
      window.addEventListener('resize', this._onResize, { passive: true });
    }

    this._syncSettings();
    this._bindUI();
    this._bindSceneLoupe();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(DETECTIVE_STORAGE_KEY);
      return raw ? { ...defaultDetectiveSave(), ...JSON.parse(raw) } : defaultDetectiveSave();
    } catch {
      return defaultDetectiveSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(DETECTIVE_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage quota errors
    }
  }

  activate() {
    this.active = true;
    this.showScreen('detective-home');
  }

  deactivate() {
    this.active = false;
    this._cancelLoupe();
    this._clearVictoryTimer();
    this.audio.stopVoice();
  }

  pauseForRest() {
    this._cancelLoupe();
    this.audio.stopVoice();
  }

  _clearVictoryTimer() {
    if (this.victoryTimer) {
      clearTimeout(this.victoryTimer);
      this.victoryTimer = null;
    }
  }

  showScreen(id) {
    this.screen = id;
    this._cancelLoupe();
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    if (id === 'detective-home') {
      this._syncSettings();
    }
  }

  _setSubtitle(text) {
    const el = document.getElementById('detective-voice-caption');
    if (el && text) {
      el.textContent = text;
    }
  }

  syncGlobalAudio() {
    this._syncSettings();
  }

  _syncSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.audio.setMuted(this.saveData.muted);
    const muteBtn = document.getElementById('btn-detective-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔊';

    const autoRead = this.saveData.autoReadQuestion !== false;
    const autoReadEl = document.getElementById('toggle-detective-auto-read');
    if (autoReadEl) autoReadEl.checked = autoRead;

    const voiceToggleBtn = document.getElementById('btn-detective-voice-toggle');
    if (voiceToggleBtn) {
      voiceToggleBtn.textContent = autoRead ? '🗣️ 读题开' : '🗣️ 读题关';
      voiceToggleBtn.setAttribute('aria-pressed', autoRead ? 'true' : 'false');
      voiceToggleBtn.classList.toggle('detective-voice-btn--on', autoRead);
      voiceToggleBtn.classList.toggle('detective-voice-btn--off', !autoRead);
    }

    const unlockEl = document.getElementById('toggle-detective-unlock');
    if (unlockEl) unlockEl.checked = !!this.saveData.parentUnlock;

    const starsMap = this.saveData.starsByCase || {};
    const solvedCount = Object.keys(starsMap).length;
    const totalStars = Object.values(starsMap).reduce((sum, s) => sum + (Number(s) || 0), 0);
    const maxStars = DETECTIVE_CASES.length * 3;
    const rankInfo = getDetectiveRank(solvedCount);

    const rankEl = document.getElementById('detective-home-rank');
    if (rankEl) {
      rankEl.textContent = `${rankInfo.current.icon} ${rankInfo.current.title} · 已破 ${solvedCount}/${DETECTIVE_CASES.length} 案 · ⭐ ${totalStars}/${maxStars}`;
    }

    const startBtn = document.getElementById('btn-detective-start');
    if (startBtn) {
      const nextCase = Math.min(DETECTIVE_CASES.length, Math.max(1, this.saveData.unlockedLevel || 1));
      const strongEl = startBtn.querySelector('strong');
      const smallEl = startBtn.querySelector('small');
      if (strongEl) {
        strongEl.textContent =
          solvedCount > 0 || nextCase > 1
            ? `继续侦探第 ${nextCase} 案（共 ${DETECTIVE_CASES.length} 案）`
            : `开始绘本探案（${DETECTIVE_CASES.length} 关趣味推理）`;
      }
      if (smallEl) {
        smallEl.textContent = `${DETECTIVE_CHAPTERS.length} 大绘本章节 · ${DETECTIVE_CASES.length} 关水彩推理 · 难度层层升级`;
      }
    }

    const levelsBtn = document.getElementById('btn-detective-open-levels');
    if (levelsBtn) {
      levelsBtn.textContent = `📖 ${DETECTIVE_CASES.length}案绘本档案册`;
    }
  }

  _bindUI() {
    document.getElementById('btn-detective-back-hub')?.addEventListener('click', () => {
      this.onBackToHub?.();
    });

    document.getElementById('btn-detective-start')?.addEventListener('click', () => {
      this.audio.unlock();
      const nextIdx = Math.min(
        DETECTIVE_CASES.length - 1,
        Math.max(0, (this.saveData.unlockedLevel || 1) - 1)
      );
      this.startCase(nextIdx);
    });

    document.getElementById('btn-detective-open-levels')?.addEventListener('click', () => {
      this.audio.unlock();
      this.openLevelsModal();
    });

    document.getElementById('btn-detective-levels-in-game')?.addEventListener('click', () => {
      this.openLevelsModal();
    });

    document.getElementById('btn-detective-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-detective-levels')?.classList.add('hidden');
    });

    document.getElementById('toggle-detective-auto-read')?.addEventListener('change', (e) => {
      this.saveData.autoReadQuestion = !!e.target.checked;
      this._save();
      this._syncSettings();
      if (!this.saveData.autoReadQuestion) {
        this.audio.stopVoice();
      }
    });

    document.getElementById('toggle-detective-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = !!e.target.checked;
      this._save();
    });

    document.getElementById('btn-detective-home')?.addEventListener('click', () => {
      this._clearVictoryTimer();
      this.audio.stopVoice();
      this.showScreen('detective-home');
    });

    document.getElementById('btn-detective-voice-toggle')?.addEventListener('click', () => {
      this.saveData.autoReadQuestion = !(this.saveData.autoReadQuestion !== false);
      this._save();
      this._syncSettings();
      if (!this.saveData.autoReadQuestion) {
        this.audio.stopVoice();
      } else if (this.screen === 'detective-game' && !this.saveData.muted) {
        this.audio.unlock();
        const snap = this.engine.getSnapshot();
        if (snap) this.audio.speak(snap.currentCase.questionSpeech, { priority: true });
      }
    });

    document.getElementById('btn-detective-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettings();
      if (!this.saveData.muted && globalAudioSettings.isSoundAllowed() && this.saveData.autoReadQuestion !== false) {
        this.audio.unlock();
        const snap = this.engine.getSnapshot();
        if (snap) this.audio.speak(snap.currentCase.questionSpeech, { priority: true });
      }
    });

    const repeatQuestion = () => {
      this.audio.unlock();
      const snap = this.engine.getSnapshot();
      if (snap) {
        this.audio.playPageFlip();
        this.audio.speak(snap.currentCase.questionSpeech, { priority: true });
      }
    };
    document.getElementById('btn-detective-repeat')?.addEventListener('click', repeatQuestion);
    document.getElementById('detective-mascot-btn')?.addEventListener('click', repeatQuestion);

    document.getElementById('btn-detective-hint')?.addEventListener('click', () => {
      this.audio.unlock();
      this._handleHint();
    });

    document.getElementById('btn-detective-skip')?.addEventListener('click', () => {
      this.audio.unlock();
      const snap = this.engine.getSnapshot();
      if (!snap) return;
      const nextIdx = (snap.caseIdx + 1) % DETECTIVE_CASES.length;
      if (nextIdx + 1 > this.saveData.unlockedLevel && snap.caseIdx + 1 < DETECTIVE_CASES.length) {
        this.saveData.unlockedLevel = Math.min(DETECTIVE_CASES.length, snap.caseIdx + 2);
        this._save();
      }
      this.startCase(nextIdx);
    });

    document.getElementById('btn-detective-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-detective-result')?.classList.add('hidden');
      const snap = this.engine.getSnapshot();
      if (snap) this.startCase(snap.caseIdx);
    });

    document.getElementById('btn-detective-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-detective-result')?.classList.add('hidden');
      this.openLevelsModal();
    });

    document.getElementById('btn-detective-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-detective-result')?.classList.add('hidden');
      const snap = this.engine.getSnapshot();
      if (!snap) return;
      const nextIdx = snap.caseIdx + 1;
      if (nextIdx < DETECTIVE_CASES.length) {
        this.startCase(nextIdx);
      } else {
        this.showScreen('detective-home');
      }
    });
  }

  _bindSceneLoupe() {
    const stage = document.getElementById('detective-scene-box');
    if (!stage) return;

    const zoom = 1.7;

    const refreshCache = (img, loupe) => {
      const rect = img.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const loupeSize = loupe.offsetWidth || this._loupeCache.loupeSize || 110;
      const bgSrc = img.src;
      const bgSize = `${rect.width * zoom}px ${rect.height * zoom}px`;

      if (this._loupeCache.bgSrc !== bgSrc) {
        loupe.style.backgroundImage = `url("${bgSrc}")`;
        this._loupeCache.bgSrc = bgSrc;
      }
      if (this._loupeCache.bgSize !== bgSize) {
        loupe.style.backgroundSize = bgSize;
        this._loupeCache.bgSize = bgSize;
      }
      this._loupeCache.rect = rect;
      this._loupeCache.loupeSize = loupeSize;
      this._loupeCache.dirty = false;
      return this._loupeCache;
    };

    const applyLoupeFrame = (evt) => {
      const img = document.getElementById('detective-scene-img');
      const loupe = document.getElementById('detective-loupe');
      if (!img || !loupe) return;

      const cache =
        this._loupeCache.dirty || !this._loupeCache.rect || this._loupeCache.bgSrc !== img.src
          ? refreshCache(img, loupe)
          : this._loupeCache;
      if (!cache || !cache.rect || cache.rect.width <= 0 || cache.rect.height <= 0) return;

      const { rect, loupeSize } = cache;
      const isTouch = evt.pointerType === 'touch';
      // Lift inspection point slightly above finger on touchscreens so thumb doesn't block view
      const liftY = isTouch ? 42 : 0;
      const rawX = evt.clientX - rect.left;
      const rawY = evt.clientY - rect.top - liftY;
      const clampedX = Math.max(0, Math.min(rect.width, rawX));
      const clampedY = Math.max(0, Math.min(rect.height, rawY));
      const nx = clampedX / rect.width;
      const ny = clampedY / rect.height;
      void nx;
      void ny;

      const half = loupeSize / 2;

      loupe.classList.remove('hidden');
      loupe.style.transform = `translate3d(${(clampedX - half).toFixed(1)}px, ${(clampedY - half).toFixed(1)}px, 0)`;
      loupe.style.backgroundPosition = `${(half - clampedX * zoom).toFixed(1)}px ${(half - clampedY * zoom).toFixed(1)}px`;

      if (!this.hasUsedLoupe) {
        this.hasUsedLoupe = true;
        document.getElementById('detective-loupe-tip')?.classList.add('detective-loupe-tip--faded');
      }
    };

    stage.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'detective-game') return;
      this.audio.unlock();
      this.pointerActive = true;
      this.activePointerId = e.pointerId;
      this._loupeCache.dirty = true;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      applyLoupeFrame({
        clientX: e.clientX,
        clientY: e.clientY,
        pointerType: e.pointerType,
        isDown: true
      });
    });

    stage.addEventListener('pointermove', (e) => {
      if (!this.pointerActive || e.pointerId !== this.activePointerId) return;
      this._pendingLoupeEvent = {
        clientX: e.clientX,
        clientY: e.clientY,
        pointerType: e.pointerType,
        isDown: false
      };
      if (!this._loupeRafId) {
        const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (cb) => setTimeout(cb, 16);
        this._loupeRafId = raf(() => {
          this._loupeRafId = null;
          const pending = this._pendingLoupeEvent;
          this._pendingLoupeEvent = null;
          if (pending && this.pointerActive) {
            applyLoupeFrame(pending);
          }
        });
      }
    });

    const endPointer = (e) => {
      if (e.pointerId !== this.activePointerId) return;
      this._cancelLoupe();
    };

    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('pointerleave', () => {
      if (!this.pointerActive) {
        document.getElementById('detective-loupe')?.classList.add('hidden');
      }
    });
  }

  _cancelLoupe() {
    this.pointerActive = false;
    this.activePointerId = null;
    this._pendingLoupeEvent = null;
    if (this._loupeRafId) {
      const caf = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout;
      caf(this._loupeRafId);
      this._loupeRafId = null;
    }
    document.getElementById('detective-loupe')?.classList.add('hidden');
  }

  startCase(caseIdx) {
    this._clearVictoryTimer();
    this.activeSpeech = null;
    this.engine.loadCase(caseIdx);

    document.getElementById('modal-detective-levels')?.classList.add('hidden');
    document.getElementById('modal-detective-result')?.classList.add('hidden');

    this.showScreen('detective-game');
    this._renderFullCase();

    const snap = this.engine.getSnapshot();
    if (snap) {
      this.audio.playPageFlip();
      if (this.saveData.autoReadQuestion !== false) {
        this.audio.speak(snap.currentCase.questionSpeech, { priority: true });
      } else {
        this.audio.stopVoice();
        this._setSubtitle('观察画面细节，直接点击下方小调皮破案');
      }
    }
  }

  _handleHint() {
    const res = this.engine.requestHint();
    if (!res) return;
    this.audio.playHint();
    if (res.kind === 'eliminate') {
      this.activeSpeech = {
        suspectId: res.suspect.id,
        text: res.suspect.alibiSpeech,
        tone: 'alibi'
      };
    }
    this.audio.speak(res.speech, { priority: true });
    this._renderCaseState();
  }

  _handleAskSuspect(suspectId) {
    this.audio.unlock();
    const res = this.engine.questionSuspect(suspectId);
    if (!res) return;
    this.audio.playPageFlip();
    this.activeSpeech = {
      suspectId: res.suspect.id,
      text: res.testimonySpeech,
      tone: 'testimony'
    };
    this.audio.speak(res.testimonySpeech, { priority: true });
    this._renderSuspects();
  }

  _handleSuspectClick(suspectId) {
    this.audio.unlock();
    const res = this.engine.chooseSuspect(suspectId);
    if (!res) return;

    if (res.alreadyEliminated) {
      this.activeSpeech = {
        suspectId: res.suspect.id,
        text: res.alibiSpeech,
        tone: 'alibi'
      };
      this.audio.speak(res.alibiSpeech, { priority: true });
      this._renderSuspects();
      return;
    }

    if (res.correct) {
      this.activeSpeech = {
        suspectId: res.suspect.id,
        text: res.confessSpeech,
        tone: 'confess'
      };
      this.audio.playStamp();
      setTimeout(() => this.audio.playVictory(), 180);
      this.audio.speak(res.confessSpeech, { priority: true });

      const snap = this.engine.getSnapshot();
      const c = snap.currentCase;
      const prevStars = Number(this.saveData.starsByCase[c.id] || 0);
      if (res.stars > prevStars) {
        this.saveData.starsByCase[c.id] = res.stars;
      }
      if (c.caseNumber >= this.saveData.unlockedLevel && c.caseNumber < DETECTIVE_CASES.length) {
        this.saveData.unlockedLevel = c.caseNumber + 1;
      }
      this._save();
      this._renderCaseState();

      this._clearVictoryTimer();
      this.victoryTimer = setTimeout(() => {
        if (!this.active || this.screen !== 'detective-game') return;
        this._openVictoryModal(res);
      }, 1250);
    } else {
      this.activeSpeech = {
        suspectId: res.suspect.id,
        text: res.alibiSpeech,
        tone: 'alibi'
      };
      this.audio.playWrong();
      this.audio.speak(res.alibiSpeech, { priority: true });
      this._renderSuspects(suspectId);
    }
  }

  _renderFullCase() {
    const snap = this.engine.getSnapshot();
    if (!snap) return;
    const c = snap.currentCase;

    const hudLevel = document.getElementById('detective-hud-level');
    if (hudLevel) hudLevel.textContent = `第 ${c.caseNumber}/${DETECTIVE_CASES.length} 案`;

    const diff = c.difficulty || 1;
    const hudDiff = document.getElementById('detective-hud-diff');
    if (hudDiff) {
      hudDiff.textContent = DETECTIVE_DIFFICULTY_LABELS[diff] || DETECTIVE_DIFFICULTY_LABELS[1];
      hudDiff.className = `detective-diff-badge detective-diff-badge--${diff}`;
    }

    const qEl = document.getElementById('detective-question-text');
    if (qEl) {
      qEl.innerHTML = '';
      for (const part of c.questionParts) {
        const span = document.createElement('span');
        span.textContent = part.text;
        if (part.tone === 'place') span.className = 'detective-word--place';
        else if (part.tone === 'action') span.className = 'detective-word--action';
        qEl.appendChild(span);
      }
    }

    const img = document.getElementById('detective-scene-img');
    if (img) {
      img.decoding = 'async';
      img.src = c.sceneImage;
      img.alt = c.title;
    }
    this._loupeCache.dirty = true;
    this._preloadNextCase(snap.caseIdx);

    const tipEl = document.getElementById('detective-loupe-tip');
    if (tipEl) {
      tipEl.classList.toggle('detective-loupe-tip--faded', this.hasUsedLoupe);
    }

    this._setSubtitle(
      this.saveData.autoReadQuestion !== false
        ? c.questionSpeech
        : '观察画面细节，直接点击下方小调皮破案'
    );
    this._renderCaseState();
  }

  _preloadNextCase(caseIdx) {
    if (typeof Image === 'undefined') return;
    const nextIdx = caseIdx + 1;
    if (nextIdx < 0 || nextIdx >= DETECTIVE_CASES.length) return;
    const nextCase = DETECTIVE_CASES[nextIdx];
    const urls = [nextCase.sceneImage, ...(nextCase.suspects || []).map((s) => s.image)];
    for (const url of urls) {
      if (!url || this._preloadedUrls.has(url)) continue;
      this._preloadedUrls.add(url);
      const pre = new Image();
      pre.decoding = 'async';
      pre.src = url;
    }
  }

  _renderCaseState() {
    this._renderStamp();
    this._renderSuspects();
  }

  _renderStamp() {
    const snap = this.engine.getSnapshot();
    const stampEl = document.getElementById('detective-solved-stamp');
    if (!stampEl || !snap) return;
    stampEl.classList.toggle('hidden', !snap.solved);
  }

  _findChildByClass(parent, cls) {
    if (!parent || !parent.children) return null;
    for (let i = 0; i < parent.children.length; i += 1) {
      const child = parent.children[i];
      if (child.classList?.contains?.(cls) || String(child.className || '').split(/\s+/).includes(cls)) {
        return child;
      }
    }
    return null;
  }

  _renderSuspects(shakeSuspectId = null) {
    const snap = this.engine.getSnapshot();
    if (!snap) return;
    const grid = document.getElementById('detective-suspects-grid');
    if (!grid) return;
    const c = snap.currentCase;

    if (this._renderedSuspectCaseId !== c.id || grid.children.length !== c.suspects.length) {
      grid.innerHTML = '';
      this._renderedSuspectCaseId = c.id;
      for (const suspect of c.suspects) {
        const card = document.createElement('div');
        card.className = 'detective-suspect-card';
        card.dataset.suspectId = suspect.id;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        const portrait = document.createElement('div');
        portrait.className = 'detective-suspect-portrait';
        const img = document.createElement('img');
        img.decoding = 'async';
        img.src = suspect.image;
        img.alt = suspect.name;
        img.draggable = false;
        portrait.appendChild(img);

        const nameEl = document.createElement('div');
        nameEl.className = 'detective-suspect-name';
        nameEl.textContent = suspect.name;

        const askBtn = document.createElement('button');
        askBtn.type = 'button';
        askBtn.className = 'detective-ask-btn';
        askBtn.textContent = '💬 听证词';
        askBtn.setAttribute('aria-label', `听${suspect.name}的证词`);
        askBtn.addEventListener('click', (e) => {
          e?.stopPropagation?.();
          this._handleAskSuspect(suspect.id);
        });

        card.appendChild(portrait);
        card.appendChild(nameEl);
        card.appendChild(askBtn);
        card.addEventListener('click', () => this._handleSuspectClick(suspect.id));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault?.();
            this._handleSuspectClick(suspect.id);
          }
        });
        grid.appendChild(card);
      }
    }

    for (let i = 0; i < c.suspects.length; i += 1) {
      const suspect = c.suspects[i];
      const card = grid.children[i];
      if (!card) continue;

      const eliminated = snap.eliminatedSuspectIds.includes(suspect.id);
      const isWinner = snap.solved && suspect.isCulprit;

      card.classList.toggle('detective-suspect--eliminated', eliminated);
      card.classList.toggle('detective-suspect--culprit', isWinner);

      if (shakeSuspectId === suspect.id) {
        card.classList.remove('detective-suspect--shake');
        void card.offsetWidth;
        card.classList.add('detective-suspect--shake');
      } else {
        card.classList.remove('detective-suspect--shake');
      }

      const portrait = this._findChildByClass(card, 'detective-suspect-portrait');
      if (portrait) {
        let tag = this._findChildByClass(portrait, 'detective-suspect-tag');
        if (eliminated) {
          if (!tag) {
            tag = document.createElement('span');
            portrait.appendChild(tag);
          }
          tag.className = 'detective-suspect-tag';
          tag.textContent = '不是我';
        } else if (isWinner) {
          if (!tag) {
            tag = document.createElement('span');
            portrait.appendChild(tag);
          }
          tag.className = 'detective-suspect-tag detective-suspect-tag--culprit';
          tag.textContent = '就是我！';
        } else if (tag) {
          tag.remove();
        }
      }

      const speech =
        this.activeSpeech && this.activeSpeech.suspectId === suspect.id ? this.activeSpeech : null;
      const existingBubble = this._findChildByClass(card, 'detective-speech-bubble');
      if (speech) {
        const expectedClass =
          speech.tone === 'confess'
            ? 'detective-speech-bubble detective-speech-bubble--confess'
            : speech.tone === 'testimony'
              ? 'detective-speech-bubble detective-speech-bubble--testimony'
              : 'detective-speech-bubble';
        if (
          !existingBubble ||
          existingBubble.textContent !== speech.text ||
          existingBubble.className !== expectedClass
        ) {
          if (existingBubble) existingBubble.remove();
          const bubble = document.createElement('div');
          bubble.className = expectedClass;
          bubble.textContent = speech.text;
          card.appendChild(bubble);
        }
      } else if (existingBubble) {
        existingBubble.remove();
      }
    }
  }

  _openVictoryModal(res) {
    const snap = this.engine.getSnapshot();
    if (!snap) return;
    const c = snap.currentCase;

    const starsEl = document.getElementById('detective-result-stars');
    if (starsEl) starsEl.textContent = '⭐'.repeat(res.stars) + '☆'.repeat(3 - res.stars);

    const titleEl = document.getElementById('detective-result-title');
    if (titleEl) {
      titleEl.textContent =
        c.caseNumber === DETECTIVE_CASES.length
          ? `太棒了！全部 ${DETECTIVE_CASES.length} 案圆满破案！`
          : `第 ${c.caseNumber} 案 · 真相大白！`;
    }

    const avatarEl = document.getElementById('detective-result-culprit-img');
    if (avatarEl) {
      avatarEl.src = res.suspect.image;
      avatarEl.alt = res.suspect.name;
    }

    const descEl = document.getElementById('detective-result-desc');
    if (descEl) descEl.textContent = res.revealSummary;

    const nextBtn = document.getElementById('btn-detective-result-next');
    if (nextBtn) {
      nextBtn.textContent =
        c.caseNumber < DETECTIVE_CASES.length ? '🔍 侦探下一案' : '👑 返回侦探主页';
    }

    document.getElementById('modal-detective-result')?.classList.remove('hidden');
  }

  openLevelsModal() {
    const titleEl = document.getElementById('detective-levels-title');
    if (titleEl) {
      titleEl.textContent = `佑佑侦探档案册（${DETECTIVE_CASES.length} 案）`;
    }
    const container = document.getElementById('detective-levels-chapters');
    if (!container) return;
    container.innerHTML = '';

    for (const chapter of DETECTIVE_CHAPTERS) {
      const section = document.createElement('div');
      section.className = 'detective-chapter-block';

      const header = document.createElement('div');
      header.className = 'detective-chapter-header';
      header.innerHTML = `<span class="detective-chapter-badge">${chapter.badge}</span><strong>${chapter.title}</strong><small>${chapter.subtitle}</small>`;
      section.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'detective-cases-grid';

      const chapterCases = DETECTIVE_CASES.filter((c) => c.chapterId === chapter.id);
      for (const c of chapterCases) {
        const unlocked =
          this.saveData.parentUnlock || c.caseNumber <= (this.saveData.unlockedLevel || 1);
        const stars = Number(this.saveData.starsByCase[c.id] || 0);
        const diff = c.difficulty || 1;
        const diffLabel = DETECTIVE_DIFFICULTY_LABELS[diff] || DETECTIVE_DIFFICULTY_LABELS[1];

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'detective-case-tile';
        if (!unlocked) btn.classList.add('detective-case-tile--locked');
        if (stars > 0) btn.classList.add('detective-case-tile--solved');
        btn.disabled = !unlocked;

        btn.innerHTML = `
          <div class="detective-case-thumb">
            <img src="${c.sceneImage}" alt="${c.title}" loading="lazy" decoding="async" />
            <span class="detective-case-diff detective-diff--${diff}">${diffLabel}</span>
            ${stars > 0 ? '<span class="detective-case-mini-stamp">已破案</span>' : ''}
            ${!unlocked ? '<span class="detective-case-lock">🔒</span>' : ''}
          </div>
          <div class="detective-case-meta">
            <span class="detective-case-num">第 ${c.caseNumber} 案</span>
            <span class="detective-case-name">${c.title}</span>
            <span class="detective-case-stars">${stars > 0 ? '⭐'.repeat(stars) : unlocked ? '待侦破' : '未解锁'}</span>
          </div>
        `;

        btn.addEventListener('click', () => {
          this.audio.unlock();
          this.startCase(c.caseNumber - 1);
        });
        grid.appendChild(btn);
      }

      section.appendChild(grid);
      container.appendChild(section);
    }

    document.getElementById('modal-detective-levels')?.classList.remove('hidden');
  }
}
