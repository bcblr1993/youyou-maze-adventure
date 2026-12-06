import './styles/main.css';
import { AppController } from './ui/appController.js';
import { TankController } from './tank/tankController.js';
import { ParkingController } from './parking/parkingController.js';
import { WaterSortController } from './watersort/waterSortController.js';
import { ThunderController } from './thunder/thunderController.js';
import { DinoController } from './dino/dinoController.js';
import { DetectiveController } from './detective/detectiveController.js';
import { RestGuard } from './core/restGuard.js';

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

  const deactivateAll = () => {
    mazeApp?.deactivate();
    tankApp?.deactivate();
    parkingApp?.deactivate();
    waterSortApp?.deactivate();
    thunderApp?.deactivate();
    dinoApp?.deactivate();
    detectiveApp?.deactivate();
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

  window.__mazeApp = mazeApp;
  window.__tankApp = tankApp;
  window.__parkingApp = parkingApp;
  window.__waterSortApp = waterSortApp;
  window.__thunderApp = thunderApp;
  window.__dinoApp = dinoApp;
  window.__detectiveApp = detectiveApp;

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
    } catch { /* ignore */ }
  };

  const renderRestUI = (snap) => {
    const pill = document.getElementById('btn-rest-guard-pill');
    const pillText = document.getElementById('rest-pill-text');
    if (pill && pillText) {
      pill.classList.remove('rest-guard-pill--warning', 'rest-guard-pill--off');
      if (!snap.enabled) {
        pill.classList.add('rest-guard-pill--off');
        pillText.textContent = '🌙 护眼定时已关闭 · 点击设置';
      } else if (snap.status === 'resting') {
        pill.classList.add('rest-guard-pill--warning');
        pillText.textContent = `🌙 休息中 · 还剩 ${RestGuard.formatTime(snap.restRemainingSec)}`;
      } else {
        if (snap.remainingSec <= 120) pill.classList.add('rest-guard-pill--warning');
        pillText.textContent = `🛡️ 护眼中 · 剩余 ${RestGuard.formatTime(snap.remainingSec)}`;
      }
    }

    const lockModal = document.getElementById('modal-rest-lock');
    if (lockModal) {
      if (snap.status === 'resting') {
        lockModal.classList.remove('hidden');
        const countdownEl = document.getElementById('rest-lock-countdown');
        if (countdownEl) countdownEl.textContent = RestGuard.formatTime(snap.restRemainingSec);
        const barEl = document.getElementById('rest-lock-progress-bar');
        if (barEl && snap.restTotalSec > 0) {
          const pct = Math.max(0, Math.min(100, Math.round((snap.restRemainingSec / snap.restTotalSec) * 100)));
          barEl.style.width = `${pct}%`;
        }
        const tipEl = document.getElementById('rest-lock-tip');
        if (tipEl) {
          const idx = Math.floor(snap.restRemainingSec / 12) % REST_TIPS.length;
          tipEl.textContent = REST_TIPS[idx];
        }
      } else {
        lockModal.classList.add('hidden');
      }
    }

    const statusBanner = document.getElementById('rest-settings-status');
    if (statusBanner) {
      if (!snap.enabled) {
        statusBanner.textContent = '当前状态：护眼防沉迷已关闭';
      } else if (snap.status === 'resting') {
        statusBanner.textContent = `当前状态：强制护眼休息中 · 还剩 ${RestGuard.formatTime(snap.restRemainingSec)}`;
      } else {
        statusBanner.textContent = `当前状态：游玩守护中 · 距离下次休息还有 ${RestGuard.formatTime(snap.remainingSec)}`;
      }
    }

    const unlockNowBtn = document.getElementById('btn-rest-unlock-now');
    if (unlockNowBtn) {
      unlockNowBtn.classList.toggle('hidden', snap.status !== 'resting');
    }
  };

  const restGuard = new RestGuard({
    onUpdate: renderRestUI,
    onEarlyWarning: (remainingSec) => {
      const msg = `还有 ${Math.ceil(remainingSec / 60)} 分钟就要休息小眼睛啦，先把这一小关玩完吧！`;
      [mazeApp, tankApp, parkingApp, waterSortApp, detectiveApp].forEach((app) => {
        if (app?.active && !app.saveData?.muted) {
          app.voice?.speak?.(msg, { priority: true });
        }
      });
    },
    onRestStart: (restDurationMin) => {
      pauseAllGamesForRest();
      const activeApp = [mazeApp, tankApp, parkingApp, waterSortApp, detectiveApp].find((app) => app?.active);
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

  renderRestUI(restGuard.getSnapshot());
  setInterval(() => {
    const visible = typeof document !== 'undefined' ? document.visibilityState === 'visible' : true;
    const snap = restGuard.tick(1, Date.now(), visible);
    renderRestUI(snap);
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

  document.getElementById('btn-hub-maze')?.addEventListener('click', enterMaze);
  document.getElementById('btn-hub-tank')?.addEventListener('click', enterTank);
  document.getElementById('btn-hub-parking')?.addEventListener('click', enterParking);
  document.getElementById('btn-hub-watersort')?.addEventListener('click', enterWaterSort);
  document.getElementById('btn-hub-thunder')?.addEventListener('click', enterThunder);
  document.getElementById('btn-hub-dino')?.addEventListener('click', enterDino);
  document.getElementById('btn-hub-detective')?.addEventListener('click', enterDetective);

  const params = new URLSearchParams(window.location.search);
  const game = params.get('game');
  const room = params.get('room');
  if (game === 'detective') {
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
