import {
  DETECTIVE_CASES,
  DETECTIVE_CHAPTERS,
  DETECTIVE_STORAGE_KEY
} from './detectiveConfig.js';
import { DetectiveEngine, getDetectiveRank } from './detectiveEngine.js';
import { DetectiveAudio } from './detectiveAudio.js';

function defaultDetectiveSave() {
  return {
    unlockedLevel: 1,
    starsByCase: {},
    parentUnlock: false,
    muted: false
  };
}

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
    this.lastInspectAt = 0;
    this.hasUsedLoupe = false;
    this.victoryTimer = null;
    this.activeSpeech = null; // { suspectId, text, tone: 'alibi' | 'confess' }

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

  _syncSettings() {
    this.audio.setMuted(this.saveData.muted);
    const muteBtn = document.getElementById('btn-detective-mute');
    if (muteBtn) muteBtn.textContent = this.saveData.muted ? '🔇' : '🔊';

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
        smallEl.textContent = `三大绘本章节 · ${DETECTIVE_CASES.length} 关水彩推理 · 放大镜找线索`;
      }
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

    document.getElementById('toggle-detective-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = !!e.target.checked;
      this._save();
    });

    document.getElementById('btn-detective-home')?.addEventListener('click', () => {
      this._clearVictoryTimer();
      this.audio.stopVoice();
      this.showScreen('detective-home');
    });

    document.getElementById('btn-detective-mute')?.addEventListener('click', () => {
      this.saveData.muted = !this.saveData.muted;
      this._save();
      this._syncSettings();
      if (!this.saveData.muted) {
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

    const updateFromEvent = (e) => {
      const img = document.getElementById('detective-scene-img');
      const loupe = document.getElementById('detective-loupe');
      if (!img || !loupe) return;

      const rect = img.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const isTouch = e.pointerType === 'touch';
      // Lift inspection point slightly above finger on touchscreens so thumb doesn't block view
      const liftY = isTouch ? 42 : 0;
      const rawX = e.clientX - rect.left;
      const rawY = e.clientY - rect.top - liftY;
      const clampedX = Math.max(0, Math.min(rect.width, rawX));
      const clampedY = Math.max(0, Math.min(rect.height, rawY));
      const nx = clampedX / rect.width;
      const ny = clampedY / rect.height;

      const zoom = 1.7;
      const loupeSize = loupe.offsetWidth || 104;
      const half = loupeSize / 2;

      loupe.classList.remove('hidden');
      loupe.style.left = `${clampedX}px`;
      loupe.style.top = `${clampedY}px`;
      loupe.style.backgroundImage = `url("${img.src}")`;
      loupe.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
      loupe.style.backgroundPosition = `${half - clampedX * zoom}px ${half - clampedY * zoom}px`;

      if (!this.hasUsedLoupe) {
        this.hasUsedLoupe = true;
        document.getElementById('detective-loupe-tip')?.classList.add('detective-loupe-tip--faded');
      }

      const now = performance.now();
      if (now - this.lastInspectAt >= 45 || e.type === 'pointerdown') {
        this.lastInspectAt = now;
        const result = this.engine.inspectPoint(nx, ny);
        if (result.hit && result.newlyFound) {
          this.audio.playClueFound();
          this.audio.speak(result.clue.discoverySpeech, { priority: true });
          this._renderCaseState();
        }
      }
    };

    stage.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'detective-game') return;
      this.audio.unlock();
      this.pointerActive = true;
      this.activePointerId = e.pointerId;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      updateFromEvent(e);
    });

    stage.addEventListener('pointermove', (e) => {
      if (!this.pointerActive || e.pointerId !== this.activePointerId) return;
      updateFromEvent(e);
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
      this.audio.speak(snap.currentCase.questionSpeech, { priority: true });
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
      img.src = c.sceneImage;
      img.alt = c.title;
    }

    const tipEl = document.getElementById('detective-loupe-tip');
    if (tipEl) {
      tipEl.classList.toggle('detective-loupe-tip--faded', this.hasUsedLoupe);
    }

    this._setSubtitle(c.questionSpeech);
    this._renderCaseState();
  }

  _renderCaseState() {
    this._renderCluePinsAndStrip();
    this._renderStamp();
    this._renderSuspects();
  }

  _renderCluePinsAndStrip() {
    const snap = this.engine.getSnapshot();
    if (!snap) return;
    const c = snap.currentCase;

    const pinsLayer = document.getElementById('detective-clue-pins');
    if (pinsLayer) {
      pinsLayer.innerHTML = '';
      for (const clue of c.clues) {
        const found = snap.discoveredClueIds.includes(clue.id);
        const hinted = snap.activeHintClueId === clue.id;
        if (!found && !hinted) continue;

        const pin = document.createElement('div');
        pin.className = found ? 'detective-clue-pin detective-clue-pin--found' : 'detective-clue-pin detective-clue-pin--hint';
        pin.style.left = `${clue.x * 100}%`;
        pin.style.top = `${clue.y * 100}%`;
        pin.innerHTML = `<span class="detective-pin-icon">${clue.icon}</span><span class="detective-pin-label">${clue.label}</span>`;
        pinsLayer.appendChild(pin);
      }
    }

    const strip = document.getElementById('detective-clue-strip');
    if (strip) {
      strip.innerHTML = '';
      for (const clue of c.clues) {
        const found = snap.discoveredClueIds.includes(clue.id);
        const pill = document.createElement('div');
        pill.className = found ? 'detective-clue-pill detective-clue-pill--found' : 'detective-clue-pill';
        pill.innerHTML = found
          ? `<span>${clue.icon}</span><span>${clue.label}</span><span class="detective-clue-check">✓</span>`
          : `<span>🔎</span><span>待发现线索</span>`;
        strip.appendChild(pill);
      }
    }
  }

  _renderStamp() {
    const snap = this.engine.getSnapshot();
    const stampEl = document.getElementById('detective-solved-stamp');
    if (!stampEl || !snap) return;
    stampEl.classList.toggle('hidden', !snap.solved);
  }

  _renderSuspects(shakeSuspectId = null) {
    const snap = this.engine.getSnapshot();
    if (!snap) return;
    const grid = document.getElementById('detective-suspects-grid');
    if (!grid) return;

    grid.innerHTML = '';
    for (const suspect of snap.currentCase.suspects) {
      const eliminated = snap.eliminatedSuspectIds.includes(suspect.id);
      const isWinner = snap.solved && suspect.isCulprit;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'detective-suspect-card';
      card.dataset.suspectId = suspect.id;
      if (eliminated) card.classList.add('detective-suspect--eliminated');
      if (isWinner) card.classList.add('detective-suspect--culprit');
      if (shakeSuspectId === suspect.id) card.classList.add('detective-suspect--shake');

      const portrait = document.createElement('div');
      portrait.className = 'detective-suspect-portrait';
      const img = document.createElement('img');
      img.src = suspect.image;
      img.alt = suspect.name;
      img.draggable = false;
      portrait.appendChild(img);

      if (eliminated) {
        const badge = document.createElement('span');
        badge.className = 'detective-suspect-tag';
        badge.textContent = '不是我';
        portrait.appendChild(badge);
      } else if (isWinner) {
        const badge = document.createElement('span');
        badge.className = 'detective-suspect-tag detective-suspect-tag--culprit';
        badge.textContent = '就是我！';
        portrait.appendChild(badge);
      }

      const nameEl = document.createElement('div');
      nameEl.className = 'detective-suspect-name';
      nameEl.textContent = suspect.name;

      card.appendChild(portrait);
      card.appendChild(nameEl);

      if (this.activeSpeech && this.activeSpeech.suspectId === suspect.id) {
        const bubble = document.createElement('div');
        bubble.className =
          this.activeSpeech.tone === 'confess'
            ? 'detective-speech-bubble detective-speech-bubble--confess'
            : 'detective-speech-bubble';
        bubble.textContent = this.activeSpeech.text;
        card.appendChild(bubble);
      }

      card.addEventListener('click', () => this._handleSuspectClick(suspect.id));
      grid.appendChild(card);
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

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'detective-case-tile';
        if (!unlocked) btn.classList.add('detective-case-tile--locked');
        if (stars > 0) btn.classList.add('detective-case-tile--solved');
        btn.disabled = !unlocked;

        btn.innerHTML = `
          <div class="detective-case-thumb">
            <img src="${c.sceneImage}" alt="${c.title}" loading="lazy" />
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
