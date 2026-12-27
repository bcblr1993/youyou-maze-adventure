import './styles/main.css';
import { AppController } from './ui/appController.js';
import { TankController } from './tank/tankController.js';
import { ParkingController } from './parking/parkingController.js';
import { WaterSortController } from './watersort/waterSortController.js';
import { ThunderController } from './thunder/thunderController.js';
import { DinoController } from './dino/dinoController.js';
import { DetectiveController } from './detective/detectiveController.js';
import { SketchController } from './sketch/sketchController.js';
import { SlingshotController } from './slingshot/slingshotController.js';
import { RopeController } from './rope/ropeController.js';
import { BubbleController } from './bubble/bubbleController.js';
import { BrickController } from './brick/brickController.js';
import { RestGuard } from './core/restGuard.js';
import { globalAudioSettings } from './core/audioSettings.js';

const REST_TIPS = [
  '💡 护眼小贴士：看看 6 米外的绿树或蓝天，眼睛肌肉最放松！',
  '💧 喝口温水、伸个懒腰，做一组“眨眨眼”小体操吧！',
  '🌿 玩 20 分钟休息 15 分钟，聪明大脑和亮晶晶眼睛都喜欢！',
  '☀️ 闭上眼睛轻轻转动眼球 5 圈，再睁开看远方吧！'
];

window.addEventListener('DOMContentLoaded', () => {
  let mazeApp = null;
  let tankApp = null;
  let parkingApp = null;
  let waterSortApp = null;
  let thunderApp = null;
  let dinoApp = null;
  let detectiveApp = null;
  let sketchApp = null;
  let slingshotApp = null;
  let ropeApp = null;
  let bubbleApp = null;
  let brickApp = null;

  const deactivateAll = () => {
    mazeApp?.deactivate();
    tankApp?.deactivate();
    parkingApp?.deactivate();
    waterSortApp?.deactivate();
    thunderApp?.deactivate();
    dinoApp?.deactivate();
    detectiveApp?.deactivate();
    sketchApp?.deactivate();
    slingshotApp?.deactivate();
    ropeApp?.deactivate();
    bubbleApp?.deactivate();
    brickApp?.deactivate();
  };

  const showHub = () => {
    deactivateAll();
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById('screen-hub')?.classList.add('screen--active');
  };

  mazeApp = new AppController({ deferInitialScreen: true, onBackToHub: showHub });
  tankApp = new TankController({ onBackToHub: showHub });
  parkingApp = new ParkingController({ onBackToHub: showHub });
  waterSortApp = new WaterSortController({ onBackToHub: showHub });
  thunderApp = new ThunderController({ onBackToHub: showHub });
  dinoApp = new DinoController({ onBackToHub: showHub });
  detectiveApp = new DetectiveController({ onBackToHub: showHub });
  sketchApp = new SketchController({ onBackToHub: showHub });
  slingshotApp = new SlingshotController({ onBackToHub: showHub });
  ropeApp = new RopeController({ onBackToHub: showHub });
  bubbleApp = new BubbleController({ onBackToHub: showHub });
  brickApp = new BrickController({ onBackToHub: showHub });

  const allApps = [mazeApp, tankApp, parkingApp, waterSortApp, thunderApp, dinoApp, detectiveApp, sketchApp, slingshotApp, ropeApp, bubbleApp, brickApp];

  window.__mazeApp = mazeApp;
  window.__tankApp = tankApp;
  window.__parkingApp = parkingApp;
  window.__waterSortApp = waterSortApp;
  window.__thunderApp = thunderApp;
  window.__dinoApp = dinoApp;
  window.__detectiveApp = detectiveApp;
  window.__sketchApp = sketchApp;
  window.__slingshotApp = slingshotApp;
  window.__ropeApp = ropeApp;
  window.__bubbleApp = bubbleApp;
  window.__brickApp = brickApp;
  window.__globalAudio = globalAudioSettings;

  const renderGlobalAudioUI = (snap = globalAudioSettings.getState()) => {
    const pill = document.getElementById('btn-global-audio-pill');
    const pillIcon = document.getElementById('global-audio-pill-icon');
    const pillText = document.getElementById('global-audio-pill-text');
    if (pill && pillIcon && pillText) {
      pill.classList.toggle('global-audio-pill--muted', !snap.soundEnabled);
      pill.classList.toggle('global-audio-pill--sfx-only', snap.soundEnabled && !snap.musicEnabled);
      if (!snap.soundEnabled) {
        pillIcon.textContent = '🔇';
        pillText.textContent = '全部静音';
      } else if (!snap.musicEnabled) {
        pillIcon.textContent = '🔈';
        pillText.textContent = '仅音效（无音乐）';
      } else {
        pillIcon.textContent = '🔊';
        pillText.textContent = '声音与音乐：开启';
      }
    }

    const soundToggle = document.getElementById('input-global-sound');
    const musicToggle = document.getElementById('input-global-music');
    if (soundToggle) soundToggle.checked = snap.soundEnabled;
    if (musicToggle) musicToggle.checked = snap.musicEnabled;

    const status = document.getElementById('global-audio-status');
    if (status) {
      if (!snap.soundEnabled) {
        status.textContent = '当前状态：全局已静音（音效、语音和背景音乐全部关闭）';
      } else if (!snap.musicEnabled) {
        status.textContent = '当前状态：仅保留音效与语音，背景音乐已关闭';
      } else {
        status.textContent = '当前状态：声音与背景音乐已全部开启';
      }
    }

    document.getElementById('btn-global-audio-all-on')?.classList.toggle('global-preset-btn--active', snap.soundEnabled && snap.musicEnabled);
    document.getElementById('btn-global-audio-sfx-only')?.classList.toggle('global-preset-btn--active', snap.soundEnabled && !snap.musicEnabled);
    document.getElementById('btn-global-audio-mute-all')?.classList.toggle('global-preset-btn--active', !snap.soundEnabled);
  };

  globalAudioSettings.subscribe((snap) => {
    renderGlobalAudioUI(snap);
    allApps.forEach((app) => app?.syncGlobalAudio?.());
  });
  renderGlobalAudioUI(globalAudioSettings.getState());

  const openGlobalAudioModal = () => {
    renderGlobalAudioUI(globalAudioSettings.getState());
    document.getElementById('modal-global-audio')?.classList.remove('hidden');
  };
  document.getElementById('btn-global-audio-pill')?.addEventListener('click', openGlobalAudioModal);
  document.getElementById('btn-global-audio-close')?.addEventListener('click', () => {
    document.getElementById('modal-global-audio')?.classList.add('hidden');
  });
  document.getElementById('input-global-sound')?.addEventListener('change', (e) => {
    globalAudioSettings.setSoundEnabled(!!e.target.checked);
  });
  document.getElementById('input-global-music')?.addEventListener('change', (e) => {
    globalAudioSettings.setMusicEnabled(!!e.target.checked);
  });
  document.getElementById('btn-global-audio-all-on')?.addEventListener('click', () => {
    globalAudioSettings.enableAll();
  });
  document.getElementById('btn-global-audio-sfx-only')?.addEventListener('click', () => {
    globalAudioSettings.sfxOnly();
  });
  document.getElementById('btn-global-audio-mute-all')?.addEventListener('click', () => {
    globalAudioSettings.muteAll();
  });

  let currentChallenge = null;

  const pauseAllGamesForRest = () => {
    try { mazeApp?.bgm?.stop?.(); } catch { /* ignore */ }
    try {
      if (tankApp?.active) {
        tankApp.touchDir = null;
        tankApp.heldKeys?.clear?.();
      }
      if (parkingApp?.active) {
        parkingApp.dragState = null;
        if (parkingApp.renderer) parkingApp.renderer.dragCarId = null;
      }
      if (thunderApp?.active) {
        thunderApp.pauseForRest();
      }
      if (dinoApp?.active) {
        dinoApp.pauseForRest();
      }
      if (detectiveApp?.active) {
        detectiveApp.pauseForRest();
      }
      if (slingshotApp?.active) {
        slingshotApp.setRestPaused(true);
      }
      if (ropeApp?.active) {
        ropeApp.setRestPaused(true);
      }
      if (bubbleApp?.active) {
        bubbleApp.setRestPaused(true);
      }
      if (brickApp?.active) {
        brickApp.setRestPaused(true);
      }
    } catch { /* ignore */ }
  };

  const restUiCache = {
    pillVariant: null,
    pillStr: null,
    isResting: null,
    countdownStr: null,
    restPct: null,
    tipStr: null,
    statusStr: null,
    hideUnlock: null
  };

  const renderRestUI = (snap) => {
    const pill = document.getElementById('btn-rest-guard-pill');
    const pillText = document.getElementById('rest-pill-text');
    if (pill && pillText) {
      let pillVariant = 'normal';
      let pillStr = '';
      if (!snap.enabled) {
        pillVariant = 'off';
        pillStr = '🌙 护眼定时已关闭 · 点击设置';
      } else if (snap.status === 'resting') {
        pillVariant = 'warning';
        pillStr = `🌙 休息中 · 还剩 ${RestGuard.formatTime(snap.restRemainingSec)}`;
      } else {
        if (snap.remainingSec <= 120) pillVariant = 'warning';
        pillStr = `🛡️ 护眼中 · 剩余 ${RestGuard.formatTime(snap.remainingSec)}`;
      }
      if (restUiCache.pillVariant !== pillVariant) {
        pill.classList.toggle('rest-guard-pill--warning', pillVariant === 'warning');
        pill.classList.toggle('rest-guard-pill--off', pillVariant === 'off');
        restUiCache.pillVariant = pillVariant;
      }
      if (restUiCache.pillStr !== pillStr) {
        pillText.textContent = pillStr;
        restUiCache.pillStr = pillStr;
      }
    }

    const lockModal = document.getElementById('modal-rest-lock');
    if (lockModal) {
      const isResting = snap.status === 'resting';
      if (restUiCache.isResting !== isResting) {
        lockModal.classList.toggle('hidden', !isResting);
        restUiCache.isResting = isResting;
      }
      if (isResting) {
        const countdownEl = document.getElementById('rest-lock-countdown');
        const countdownStr = RestGuard.formatTime(snap.restRemainingSec);
        if (countdownEl && restUiCache.countdownStr !== countdownStr) {
          countdownEl.textContent = countdownStr;
          restUiCache.countdownStr = countdownStr;
        }
        const barEl = document.getElementById('rest-lock-progress-bar');
        if (barEl && snap.restTotalSec > 0) {
          const pct = Math.max(0, Math.min(100, Math.round((snap.restRemainingSec / snap.restTotalSec) * 100)));
          if (restUiCache.restPct !== pct) {
            barEl.style.transform = `scaleX(${(pct / 100).toFixed(2)})`;
            restUiCache.restPct = pct;
          }
        }
        const tipEl = document.getElementById('rest-lock-tip');
        if (tipEl) {
          const idx = Math.floor(snap.restRemainingSec / 12) % REST_TIPS.length;
          const tipStr = REST_TIPS[idx];
          if (restUiCache.tipStr !== tipStr) {
            tipEl.textContent = tipStr;
            restUiCache.tipStr = tipStr;
          }
        }
      }
    }

    const statusBanner = document.getElementById('rest-settings-status');
    if (statusBanner) {
      let statusStr = '';
      if (!snap.enabled) {
        statusStr = '当前状态：护眼防沉迷已关闭';
      } else if (snap.status === 'resting') {
        statusStr = `当前状态：强制护眼休息中 · 还剩 ${RestGuard.formatTime(snap.restRemainingSec)}`;
      } else {
        statusStr = `当前状态：游玩守护中 · 距离下次休息还有 ${RestGuard.formatTime(snap.remainingSec)}`;
      }
      if (restUiCache.statusStr !== statusStr) {
        statusBanner.textContent = statusStr;
        restUiCache.statusStr = statusStr;
      }
    }

    const unlockNowBtn = document.getElementById('btn-rest-unlock-now');
    if (unlockNowBtn) {
      const hideUnlock = snap.status !== 'resting';
      if (restUiCache.hideUnlock !== hideUnlock) {
        unlockNowBtn.classList.toggle('hidden', hideUnlock);
        restUiCache.hideUnlock = hideUnlock;
      }
    }
  };

  const syncRestState = (snap) => {
    // Timer expiry, early unlock, reset, and disable all publish a snapshot.
    sketchApp.setRestPaused(snap.status === 'resting');
    slingshotApp.setRestPaused(snap.status === 'resting');
    ropeApp.setRestPaused(snap.status === 'resting');
    bubbleApp.setRestPaused(snap.status === 'resting');
    brickApp.setRestPaused(snap.status === 'resting');
    renderRestUI(snap);
  };

  const restGuard = new RestGuard({
    onUpdate: syncRestState,
    onEarlyWarning: (remainingSec) => {
      if (!globalAudioSettings.isSoundAllowed()) return;
      const msg = `还有 ${Math.ceil(remainingSec / 60)} 分钟就要休息小眼睛啦，先把这一小关玩完吧！`;
      [mazeApp, tankApp, parkingApp, waterSortApp, detectiveApp, sketchApp].forEach((app) => {
        if (app?.active && !app.saveData?.muted) {
          app.voice?.speak?.(msg, { priority: true });
        }
      });
    },
    onRestStart: (restDurationMin) => {
      pauseAllGamesForRest();
      if (!globalAudioSettings.isSoundAllowed()) return;
      const activeApp = [mazeApp, tankApp, parkingApp, waterSortApp, detectiveApp, sketchApp].find((app) => app?.active);
      if (activeApp && !activeApp.saveData?.muted) {
        activeApp.voice?.speak?.(`休息时间到啦，让小眼睛休息 ${restDurationMin} 分钟吧！`, { priority: true });
      }
    }
  });
  window.__restGuard = restGuard;

  const openRestSettingsModal = () => {
    const snap = restGuard.getSnapshot();
    currentChallenge = restGuard.generateParentChallenge();
    document.getElementById('rest-math-question').textContent = currentChallenge.prompt;
    const ansInput = document.getElementById('input-rest-math-answer');
    if (ansInput) ansInput.value = '';
    document.getElementById('rest-math-error')?.classList.add('hidden');
    document.getElementById('rest-gate-step')?.classList.remove('hidden');
    document.getElementById('rest-settings-step')?.classList.add('hidden');

    document.getElementById('input-rest-enabled').checked = !!snap.enabled;
    document.getElementById('input-rest-play-min').value = String(snap.playLimitMin);
    document.getElementById('input-rest-duration-min').value = String(snap.restDurationMin);
    renderRestUI(snap);
    document.getElementById('modal-rest-settings')?.classList.remove('hidden');
  };

  const verifyParentAnswer = () => {
    const raw = (document.getElementById('input-rest-math-answer')?.value || '').trim();
    const val = Number(raw);
    if (!currentChallenge || !Number.isFinite(val) || val !== currentChallenge.answer) {
      document.getElementById('rest-math-error')?.classList.remove('hidden');
      return;
    }
    document.getElementById('rest-math-error')?.classList.add('hidden');
    document.getElementById('rest-gate-step')?.classList.add('hidden');
    document.getElementById('rest-settings-step')?.classList.remove('hidden');
  };

  document.getElementById('btn-rest-guard-pill')?.addEventListener('click', openRestSettingsModal);
  document.getElementById('btn-rest-lock-parent')?.addEventListener('click', openRestSettingsModal);
  document.getElementById('btn-rest-settings-cancel')?.addEventListener('click', () => {
    document.getElementById('modal-rest-settings')?.classList.add('hidden');
  });
  document.getElementById('btn-rest-settings-close')?.addEventListener('click', () => {
    document.getElementById('modal-rest-settings')?.classList.add('hidden');
  });
  document.getElementById('btn-rest-math-verify')?.addEventListener('click', verifyParentAnswer);
  document.getElementById('input-rest-math-answer')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') verifyParentAnswer();
  });

  document.querySelectorAll('.rest-preset-btn[data-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('input-rest-play-min').value = btn.getAttribute('data-play');
    });
  });
  document.querySelectorAll('.rest-preset-btn[data-rest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('input-rest-duration-min').value = btn.getAttribute('data-rest');
    });
  });

  document.getElementById('btn-rest-reset-timer')?.addEventListener('click', () => {
    restGuard.resetPlayTimer();
    renderRestUI(restGuard.getSnapshot());
  });
  document.getElementById('btn-rest-unlock-now')?.addEventListener('click', () => {
    restGuard.endRestEarly();
    document.getElementById('modal-rest-settings')?.classList.add('hidden');
    renderRestUI(restGuard.getSnapshot());
  });
  document.getElementById('btn-rest-settings-save')?.addEventListener('click', () => {
    const enabled = !!document.getElementById('input-rest-enabled')?.checked;
    const playLimitMin = Number(document.getElementById('input-rest-play-min')?.value || 20);
    const restDurationMin = Number(document.getElementById('input-rest-duration-min')?.value || 15);
    restGuard.updateSettings({ enabled, playLimitMin, restDurationMin });
    document.getElementById('modal-rest-settings')?.classList.add('hidden');
    renderRestUI(restGuard.getSnapshot());
  });

  syncRestState(restGuard.getSnapshot());
  setInterval(() => {
    const visible = typeof document !== 'undefined' ? document.visibilityState === 'visible' : true;
    restGuard.tick(1, Date.now(), visible);
  }, 1000);

  const enterMaze = () => {
    deactivateAll();
    mazeApp.activate();
  };

  const enterTank = () => {
    deactivateAll();
    tankApp.activate();
  };

  const enterParking = () => {
    deactivateAll();
    parkingApp.activate();
  };

  const enterWaterSort = () => {
    deactivateAll();
    waterSortApp.activate();
  };

  const enterThunder = () => {
    deactivateAll();
    thunderApp.activate();
  };

  const enterDino = () => {
    deactivateAll();
    dinoApp.activate();
  };

  const enterDetective = () => {
    deactivateAll();
    detectiveApp.activate();
  };

  const enterSketch = () => {
    deactivateAll();
    sketchApp.activate();
  };

  const enterSlingshot = () => {
    deactivateAll();
    slingshotApp.activate();
  };

  const enterRope = () => {
    deactivateAll();
    ropeApp.activate();
  };

  const enterBubble = () => {
    deactivateAll();
    bubbleApp.activate();
  };

  const enterBrick = () => {
    deactivateAll();
    brickApp.activate();
  };

  document.getElementById('btn-hub-maze')?.addEventListener('click', enterMaze);
  document.getElementById('btn-hub-tank')?.addEventListener('click', enterTank);
  document.getElementById('btn-hub-parking')?.addEventListener('click', enterParking);
  document.getElementById('btn-hub-watersort')?.addEventListener('click', enterWaterSort);
  document.getElementById('btn-hub-thunder')?.addEventListener('click', enterThunder);
  document.getElementById('btn-hub-dino')?.addEventListener('click', enterDino);
  document.getElementById('btn-hub-detective')?.addEventListener('click', enterDetective);
  document.getElementById('btn-hub-sketch')?.addEventListener('click', enterSketch);
  document.getElementById('btn-hub-slingshot')?.addEventListener('click', enterSlingshot);
  document.getElementById('btn-hub-rope')?.addEventListener('click', enterRope);
  document.getElementById('btn-hub-bubble')?.addEventListener('click', enterBubble);
  document.getElementById('btn-hub-brick')?.addEventListener('click', enterBrick);

  const params = new URLSearchParams(window.location.search);
  const game = params.get('game');
  const room = params.get('room');
  if (game === 'rope' || game === 'cuttherope') {
    enterRope();
  } else if (game === 'bubble' || game === 'bubbles') {
    enterBubble();
  } else if (game === 'brick' || game === 'breaker' || game === 'arkanoid') {
    enterBrick();
  } else if (game === 'slingshot' || game === 'birds') {
    enterSlingshot();
  } else if (game === 'sketch' || game === 'draw') {
    enterSketch();
  } else if (game === 'detective') {
    enterDetective();
  } else if (game === 'dino') {
    enterDino();
  } else if (game === 'thunder') {
    enterThunder();
  } else if (game === 'parking') {
    enterParking();
  } else if (game === 'watersort') {
    enterWaterSort();
  } else if (game === 'tank') {
    enterTank();
  } else if (game === 'maze' || (room && /^\d{4}$/.test(room))) {
    enterMaze();
  } else {
    showHub();
  }
});
