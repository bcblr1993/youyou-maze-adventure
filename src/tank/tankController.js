import QRCode from 'qrcode';
import { TANK_STORAGE_KEY } from './tankConstants.js';
import { TANK_STAGES, generateEndlessTankStage } from './tankLevels.js';
import { TankEngine } from './tankEngine.js';
import { TankRenderer } from './tankRenderer.js';
import { SoundFX } from '../audio/soundFx.js';
import { VoiceGuide } from '../audio/voiceGuide.js';
import { LanClient } from '../net/lanClient.js';
import { isNativeAppRuntime, resolveShareJoinUrl } from '../net/runtimeConfig.js';
import { resolveVirtualJoystick, getDirectionKnobOffset } from './tankInput.js';

function defaultTankSave() {
  return {
    unlockedStage: 1,
    starsByStage: {},
    parentUnlock: false,
    muted: false,
    autoFire: true
  };
}

import { globalAudioSettings } from '../core/audioSettings.js';

export class TankController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.saveData = this._loadSave();

    this.sfx = new SoundFX();
    this.voiceToastTimer = null;
    this.voice = new VoiceGuide((txt) => this._showToast(txt));

    this.canvas = document.getElementById('tank-canvas');
    this.renderer = new TankRenderer(this.canvas);
    this.engine = new TankEngine((type, payload) => this._onEngineEvent(type, payload));

    this.lan = new LanClient(
      {
        onCreated: (m) => this._onLanCreated(m),
        onJoined: (m) => this._onLanJoined(m),
        onRejoined: (m) => this._onLanRejoined(m),
        onReady: () => this._onLanReady(),
        onRelay: (p) => this._onLanRelay(p),
        onPeerReconnecting: () => {
          this.lanPeerReconnecting = true;
          this._syncLanBar();
        },
        onPeerBack: () => {
          this.lanPeerReconnecting = false;
          this._syncLanBar();
          if (this.lan.isHost && this.screen === 'tank-game' && this.engine.state) {
            this.lan.relay({ kind: 'start_stage', snap: this.engine.serializeState(), resumed: true });
          }
        },
        onPeerLeft: async (m) => {
          this.lanPeerReconnecting = false;
          if (m?.promotedToHost && this.lan.roomCode) await this._populateLanHost(this.lan.roomCode);
          this._syncLanBar();
          this.voice.speak(`伙伴暂时离开，房间 ${this.lan.roomCode || ''} 保持开启！`, { priority: true });
        },
        onReconnecting: () => this._syncLanBar(),
        onError: (msg) => {
          document.getElementById('tank-lan-host-status').textContent = msg;
          document.getElementById('tank-lan-join-status').textContent = msg;
        },
        onClose: () => {
          this.lanActive = false;
          this._syncLanBar();
        }
      },
      { sessionKey: 'youyou_tank_session_v1' }
    );

    this.screen = 'tank-home';
    this.selectedMode = '1p';
    this.stageIdx = 0;
    this.endlessRound = 1;
    this.isEndless = false;
    this.localActor = 'youyou';

    this.lanPreferredRole = 'youyou';
    this.lanActive = false;
    this.lanPeerReconnecting = false;
    this.syncAccum = 0;

    this.heldKeys = new Set();
    this.touchDir = null;
    this.dpadPointerId = null;
    this.firePointerId = null;
    this.holdFireAccum = 0;
    this.autoFireAccum = 0;
    this.lastTime = 0;
    this._rafId = null;
    this.canvasSwipe = null;
    this.joyEl = null;
    this.joyKnobEl = null;
    this.joySectorEl = null;
    this._lastVisualDir = undefined;

    this._bindUI();
    this._bindInput();
    this._syncSettingsUI();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(TANK_STORAGE_KEY);
      if (!raw) return defaultTankSave();
      return { ...defaultTankSave(), ...JSON.parse(raw) };
    } catch {
      return defaultTankSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(TANK_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore
    }
  }

  _showToast(txt) {
    const b = document.getElementById('tank-voice-banner');
    const el = document.getElementById('tank-voice-text');
    if (el) el.textContent = txt;
    if (!b) return;
    b.classList.add('voice-toast--visible');
    if (this.voiceToastTimer) clearTimeout(this.voiceToastTimer);
    this.voiceToastTimer = setTimeout(() => b.classList.remove('voice-toast--visible'), 2500);
  }

  activate() {
    this.active = true;
    this.showScreen('tank-home');
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (params.get('game') === 'tank' && code && /^\d{4}$/.test(code)) {
      this._openLanModal('join');
      document.getElementById('input-tank-lan-code').value = code;
      document.getElementById('tank-lan-join-status').textContent = `已填入房间号 ${code}，点击“加入房间”一起打坦克！`;
    } else {
      this.lan.tryRestoreSession();
    }
  }

  deactivate() {
    this.active = false;
    this._stopLoop();
    this.touchDir = null;
    this.dpadPointerId = null;
    this.firePointerId = null;
    this.holdFireAccum = 0;
    this.canvasSwipe = null;
    this.joyEl?.classList.remove('tank-joystick--active');
    document.getElementById('btn-tank-fire-btn')?.classList.remove('tank-fire-btn--active');
    this._syncJoystickUI(null, 0, 0);
    this.heldKeys.clear();
    if (this.lanActive || this.lan.roomCode) {
      this.lan.leaveRoom();
      this.lanActive = false;
    }
  }

  _syncJoystickUI(activeDir, knobX = null, knobY = null) {
    document.querySelectorAll('.tank-joy-arrow[data-tank-dir]').forEach((btn) => {
      btn.classList.toggle('tank-joy-arrow--active', !!activeDir && btn.dataset.tankDir === activeDir);
    });
    if (this.joySectorEl) {
      this.joySectorEl.classList.toggle('tank-joy-sector--active', !!activeDir);
      this.joySectorEl.dataset.dir = activeDir || '';
    }
    if (this.joyKnobEl) {
      let kx = knobX;
      let ky = knobY;
      if (kx === null || ky === null) {
        const rect = this.joyEl?.getBoundingClientRect?.();
        const visualRadius = rect && rect.width > 0 ? Math.round(rect.width * 0.2) : 22;
        const off = getDirectionKnobOffset(activeDir, visualRadius);
        kx = off.x;
        ky = off.y;
      }
      this.joyKnobEl.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;
    }
    this._lastVisualDir = activeDir || null;
  }

  showScreen(id) {
    this.screen = id;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    if (id === 'tank-home') {
      this._stopLoop();
      this.touchDir = null;
      this.dpadPointerId = null;
      this.firePointerId = null;
      this.holdFireAccum = 0;
      this.canvasSwipe = null;
      this.joyEl?.classList.remove('tank-joystick--active');
      document.getElementById('btn-tank-fire-btn')?.classList.remove('tank-fire-btn--active');
      this._syncJoystickUI(null, 0, 0);
      const startBtn = document.getElementById('btn-tank-start-1p');
      if (startBtn) {
        const nextStage = Math.min(TANK_STAGES.length, Math.max(1, this.saveData.unlockedStage || 1));
        const cleared = Object.keys(this.saveData.starsByStage || {}).length;
        const strongEl = startBtn.querySelector('strong');
        const smallEl = startBtn.querySelector('small');
        if (strongEl && (nextStage > 1 || cleared > 0)) {
          strongEl.textContent = `继续第 ${nextStage} 关守卫老鹰（1P 金色战车）`;
        }
        if (smallEl && cleared > 0) {
          smallEl.textContent = `已通关 ${cleared}/${TANK_STAGES.length} 关 · 自动保存战绩，随时接着玩`;
        }
      }
    } else if (id === 'tank-game') {
      if (this.engine.state) {
        this.renderer.resizeForGrid(this.engine.state.size);
      }
      this._ensureLoop();
    }
  }

  syncGlobalAudio() {
    this._syncSettingsUI();
  }

  _syncSettingsUI() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.sfx.setMuted(this.saveData.muted);
    this.voice.setMuted(this.saveData.muted);
    const muteBtn = document.getElementById('btn-tank-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔈';
    const afBtn = document.getElementById('btn-tank-autofire');
    if (afBtn) {
      afBtn.textContent = this.saveData.autoFire ? '⚡连射开' : '⚡连射关';
      afBtn.classList.toggle('btn-zoom--active', !!this.saveData.autoFire);
    }
    const unlock = document.getElementById('toggle-tank-unlock');
    if (unlock) unlock.checked = !!this.saveData.parentUnlock;
  }

  _bindUI() {
    document.getElementById('btn-tank-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-tank-home')?.addEventListener('click', () => this.showScreen('tank-home'));
    document.getElementById('btn-tank-test-audio')?.addEventListener('click', () => {
      this.sfx.unlock();
      this.voice.unlock();
      this.sfx.tankIntro();
      this.voice.speak('90坦克经典开场音！准备保卫老鹰大本营！', { priority: true });
    });

    const openGuide = () => document.getElementById('modal-tank-guide')?.classList.remove('hidden');
    document.getElementById('btn-tank-guide')?.addEventListener('click', openGuide);
    document.getElementById('btn-tank-home-guide')?.addEventListener('click', openGuide);
    document.getElementById('btn-tank-guide-close')?.addEventListener('click', () => {
      document.getElementById('modal-tank-guide')?.classList.add('hidden');
    });

    document.getElementById('btn-tank-start-1p')?.addEventListener('click', () => {
      this._leaveLanIfActive();
      this.selectedMode = '1p';
      this.isEndless = false;
      this.startStage(Math.min(TANK_STAGES.length - 1, Math.max(0, this.saveData.unlockedStage - 1)));
    });
    document.getElementById('btn-tank-start-2p')?.addEventListener('click', () => {
      this._leaveLanIfActive();
      this.selectedMode = '2p';
      this.isEndless = false;
      this.startStage(Math.min(TANK_STAGES.length - 1, Math.max(0, this.saveData.unlockedStage - 1)));
    });
    document.getElementById('btn-tank-endless')?.addEventListener('click', () => {
      this.isEndless = true;
      this.endlessRound = 1;
      if (this.lanActive && this.lan.isHost) this.selectedMode = '2p';
      this.startEndless();
    });

    const openLevels = () => {
      this._renderStagePicker();
      document.getElementById('modal-tank-levels').classList.remove('hidden');
    };
    document.getElementById('btn-tank-open-levels')?.addEventListener('click', openLevels);
    document.getElementById('btn-tank-levels-in-game')?.addEventListener('click', openLevels);
    document.getElementById('btn-tank-levels-close')?.addEventListener('click', () => {
      document.getElementById('modal-tank-levels').classList.add('hidden');
    });

    document.getElementById('toggle-tank-unlock')?.addEventListener('change', (e) => {
      this.saveData.parentUnlock = e.target.checked;
      this._save();
    });

    document.getElementById('btn-tank-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncSettingsUI();
    });
    document.getElementById('btn-tank-autofire')?.addEventListener('click', () => {
      this.saveData.autoFire = !this.saveData.autoFire;
      this._save();
      this._syncSettingsUI();
    });
    document.getElementById('btn-tank-restart')?.addEventListener('click', () => this._triggerRestart());
    document.getElementById('btn-tank-skip')?.addEventListener('click', () => this._triggerSkipStage());
    document.getElementById('btn-tank-leave-lan')?.addEventListener('click', () => {
      this._leaveLanIfActive();
      this.showScreen('tank-home');
    });

    document.getElementById('btn-tank-touch-actor')?.addEventListener('click', () => {
      if (this.engine.state?.mode === '2p' && !this.lanActive) {
        this.localActor = this.localActor === 'youyou' ? 'baba' : 'youyou';
        this._updateHUD();
        this.sfx.step();
      }
    });

    document.getElementById('btn-tank-result-replay')?.addEventListener('click', () => {
      document.getElementById('modal-tank-result').classList.add('hidden');
      this._triggerRestart();
    });
    document.getElementById('btn-tank-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-tank-result').classList.add('hidden');
      this._triggerNext();
    });
    document.getElementById('btn-tank-result-levels')?.addEventListener('click', () => {
      document.getElementById('modal-tank-result').classList.add('hidden');
      openLevels();
    });

    // 联机弹窗
    document.getElementById('btn-tank-open-lan')?.addEventListener('click', () => this._openLanModal('create'));
    document.getElementById('btn-tank-lan-close')?.addEventListener('click', () => {
      document.getElementById('modal-tank-lan').classList.add('hidden');
    });
    document.getElementById('tab-tank-lan-create')?.addEventListener('click', () => this._switchLanTab('create'));
    document.getElementById('tab-tank-lan-join')?.addEventListener('click', () => this._switchLanTab('join'));
    document.getElementById('btn-tank-role-youyou')?.addEventListener('click', () => {
      this.lanPreferredRole = 'youyou';
      document.getElementById('btn-tank-role-youyou').classList.add('mode-tab--active');
      document.getElementById('btn-tank-role-baba').classList.remove('mode-tab--active');
    });
    document.getElementById('btn-tank-role-baba')?.addEventListener('click', () => {
      this.lanPreferredRole = 'baba';
      document.getElementById('btn-tank-role-baba').classList.add('mode-tab--active');
      document.getElementById('btn-tank-role-youyou').classList.remove('mode-tab--active');
    });
    document.getElementById('btn-tank-lan-create')?.addEventListener('click', async () => {
      document.getElementById('tank-lan-host-status').textContent = '正在创建联机房间…';
      try {
        await this.lan.createRoom({ role: this.lanPreferredRole, costume: 'tank' });
      } catch {
        document.getElementById('tank-lan-host-status').textContent = '无法连接在线联机服务！';
      }
    });
    document.getElementById('btn-tank-lan-join')?.addEventListener('click', async () => {
      const code = document.getElementById('input-tank-lan-code').value.trim();
      if (!/^\d{4}$/.test(code)) {
        document.getElementById('tank-lan-join-status').textContent = '请输入 4 位数字房间号！';
        return;
      }
      document.getElementById('tank-lan-join-status').textContent = '正在加入房间…';
      try {
        await this.lan.joinRoom({ code, costume: 'tank' });
      } catch {
        document.getElementById('tank-lan-join-status').textContent = '加入房间失败，请核对房间号！';
      }
    });
    document.getElementById('btn-tank-lan-copy-url')?.addEventListener('click', () => {
      const url = document.getElementById('tank-lan-join-url').textContent;
      if (url && navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
      this.sfx.star(1);
    });
    document.getElementById('btn-tank-lan-start-play')?.addEventListener('click', () => {
      document.getElementById('modal-tank-lan').classList.add('hidden');
      this.selectedMode = '2p';
      this.isEndless = false;
      this.startStage(Math.min(TANK_STAGES.length - 1, Math.max(0, this.saveData.unlockedStage - 1)));
    });
    document.getElementById('tank-lan-bar')?.addEventListener('click', () => {
      if (this.lanActive && this.lan.isHost && this.lan.roomCode) {
        this._openLanModal('create');
      }
    });
  }

  _bindInput() {
    window.addEventListener('keydown', (e) => {
      if (!this.active || this.screen !== 'tank-game') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      this.heldKeys.add(e.key);
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'j') {
        this._triggerFireInput();
      }
    });
    window.addEventListener('keyup', (e) => {
      this.heldKeys.delete(e.key);
    });

    // 底部虚拟摇杆（setPointerCapture + 死区/防抖动顺滑控向）与街机开炮按键
    const joyEl = document.getElementById('tank-joystick');
    this.joyEl = joyEl;
    this.joyKnobEl = document.getElementById('tank-joy-knob');
    this.joySectorEl = document.getElementById('tank-joy-sector');

    const updateJoystickFromPointer = (clientX, clientY) => {
      if (!joyEl) return;
      const rect = joyEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxRadius = Math.max(24, rect.width * 0.3);
      const res = resolveVirtualJoystick(clientX - cx, clientY - cy, maxRadius, this.touchDir);
      this.touchDir = res.dir;
      this._syncJoystickUI(res.dir, res.knobX, res.knobY);
    };

    if (joyEl) {
      joyEl.addEventListener('pointerdown', (e) => {
        if (!this.active || this.screen !== 'tank-game') return;
        e.preventDefault();
        this.sfx.unlock();
        this.voice.unlock();
        this.dpadPointerId = e.pointerId;
        joyEl.classList.add('tank-joystick--active');
        try { joyEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        updateJoystickFromPointer(e.clientX, e.clientY);
      });
      joyEl.addEventListener('pointermove', (e) => {
        if (this.dpadPointerId !== e.pointerId) return;
        e.preventDefault();
        updateJoystickFromPointer(e.clientX, e.clientY);
      });
      const stopJoy = (e) => {
        if (this.dpadPointerId !== e.pointerId) return;
        this.dpadPointerId = null;
        joyEl.classList.remove('tank-joystick--active');
        try {
          if (joyEl.hasPointerCapture?.(e.pointerId)) joyEl.releasePointerCapture(e.pointerId);
        } catch { /* ignore */ }
        this.touchDir = null;
        this._syncJoystickUI(null, 0, 0);
      };
      joyEl.addEventListener('pointerup', stopJoy);
      joyEl.addEventListener('pointercancel', stopJoy);
      joyEl.addEventListener('lostpointercapture', stopJoy);
    }

    const fireBtn = document.getElementById('btn-tank-fire-btn');
    if (fireBtn) {
      fireBtn.addEventListener('pointerdown', (e) => {
        if (!this.active || this.screen !== 'tank-game') return;
        e.preventDefault();
        this.sfx.unlock();
        this.voice.unlock();
        this.firePointerId = e.pointerId;
        this.holdFireAccum = 0;
        try { fireBtn.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        fireBtn.classList.add('tank-fire-btn--active');
        this._triggerFireInput();
      });
      const stopFire = (e) => {
        if (this.firePointerId !== e.pointerId) return;
        this.firePointerId = null;
        this.holdFireAccum = 0;
        fireBtn.classList.remove('tank-fire-btn--active');
        try {
          if (fireBtn.hasPointerCapture?.(e.pointerId)) fireBtn.releasePointerCapture(e.pointerId);
        } catch { /* ignore */ }
      };
      fireBtn.addEventListener('pointerup', stopFire);
      fireBtn.addEventListener('pointercancel', stopFire);
      fireBtn.addEventListener('lostpointercapture', stopFire);
    }

    // 画布相对跟手滑动控制方向 + 轻点开炮（setPointerCapture + 跟随锚点秒转向）
    this.canvas?.addEventListener('pointerdown', (e) => {
      if (!this.active || this.screen !== 'tank-game') return;
      e.preventDefault();
      this.sfx.unlock();
      this.voice.unlock();
      try { this.canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      this.canvasSwipe = {
        id: e.pointerId,
        anchorX: e.clientX,
        anchorY: e.clientY,
        moved: false
      };
    });
    this.canvas?.addEventListener('pointermove', (e) => {
      const sw = this.canvasSwipe;
      if (!sw || e.pointerId !== sw.id) return;
      e.preventDefault();
      const dx = e.clientX - sw.anchorX;
      const dy = e.clientY - sw.anchorY;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) return;
      sw.moved = true;
      this.touchDir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      const trailRadius = 20;
      if (dist > trailRadius) {
        const scale = trailRadius / dist;
        sw.anchorX = e.clientX - dx * scale;
        sw.anchorY = e.clientY - dy * scale;
      }
    });
    const endSwipe = (e) => {
      const sw = this.canvasSwipe;
      if (!sw || e.pointerId !== sw.id) return;
      this.canvasSwipe = null;
      try {
        if (this.canvas?.hasPointerCapture?.(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
      } catch { /* ignore */ }
      if (!sw.moved) this._triggerFireInput();
      else this.touchDir = null;
    };
    this.canvas?.addEventListener('pointerup', endSwipe);
    this.canvas?.addEventListener('pointercancel', endSwipe);
    this.canvas?.addEventListener('lostpointercapture', endSwipe);

    window.addEventListener('resize', () => {
      if (this.active && this.screen === 'tank-game' && this.engine.state) {
        this.renderer.resizeForGrid(this.engine.state.size);
      }
    });
  }

  _renderStagePicker() {
    const grid = document.getElementById('tank-levels-grid');
    if (!grid) return;
    grid.innerHTML = '';
    TANK_STAGES.forEach((st, idx) => {
      const unlocked = this.saveData.parentUnlock || st.id <= this.saveData.unlockedStage;
      const stars = this.saveData.starsByStage[st.id] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = !unlocked;
      btn.className = `level-medallion ${stars > 0 ? 'level-medallion--cleared' : ''}`;
      btn.innerHTML = `
        <span class="medallion-badge">${st.id}</span>
        <span class="medallion-name">${st.name}</span>
        <span class="medallion-stars">${unlocked ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒'}</span>
      `;
      btn.addEventListener('click', () => {
        document.getElementById('modal-tank-levels').classList.add('hidden');
        this.isEndless = false;
        this.startStage(idx);
      });
      grid.appendChild(btn);
    });
  }

  startStage(idx) {
    this.isEndless = false;
    this.stageIdx = Math.max(0, Math.min(TANK_STAGES.length - 1, idx));
    this._launchStage(TANK_STAGES[this.stageIdx]);
  }

  startEndless() {
    this.isEndless = true;
    this._launchStage(generateEndlessTankStage(this.endlessRound));
  }

  _launchStage(stageDef) {
    if (this.lanActive) this.selectedMode = '2p';
    this.localActor = 'youyou';
    this.engine.loadStage(stageDef, { mode: this.selectedMode });
    document.getElementById('modal-tank-result').classList.add('hidden');
    this.showScreen('tank-game');
    this.renderer.resizeForGrid(this.engine.state.size);
    this._syncLanBar();
    this._updateHUD();
    document.getElementById('tank-hud-stage').textContent = stageDef.isEndless
      ? stageDef.name
      : `第 ${stageDef.id} 关`;

    if (this.lanActive && this.lan.peerReady && this.lan.isHost) {
      this.lan.relay({ kind: 'start_stage', snap: this.engine.serializeState() });
    }
    this.sfx.tankIntro();
    this.voice.speak(stageDef.introVoice || '守卫老鹰大本营！', { priority: true });
  }

  _triggerRestart() {
    if (this.lanActive && !this.lan.isHost) {
      this.lan.relay({ kind: 'tank_action', action: 'restart' });
      return;
    }
    if (this.isEndless) this.startEndless();
    else this.startStage(this.stageIdx);
  }

  _triggerNext() {
    if (this.lanActive && !this.lan.isHost) {
      this.lan.relay({ kind: 'tank_action', action: 'next' });
      return;
    }
    if (this.isEndless) {
      this.endlessRound += 1;
      this.startEndless();
    } else if (this.stageIdx + 1 < TANK_STAGES.length) {
      this.startStage(this.stageIdx + 1);
    } else {
      this.showScreen('tank-home');
    }
  }

  _triggerSkipStage() {
    if (this.lanActive && !this.lan.isHost) {
      this.lan.relay({ kind: 'tank_action', action: 'skip' });
      return;
    }
    document.getElementById('modal-tank-result').classList.add('hidden');
    if (this.isEndless) {
      this.endlessRound += 1;
      this.startEndless();
      return;
    }
    if (this.stageIdx + 1 < TANK_STAGES.length) {
      const nextStage = TANK_STAGES[this.stageIdx + 1];
      if (nextStage.id > this.saveData.unlockedStage) {
        this.saveData.unlockedStage = nextStage.id;
        this._save();
      }
      this.startStage(this.stageIdx + 1);
      this.voice.speak(`已跳过当前阵地，直接进入第 ${nextStage.id} 关！`, { priority: true });
    } else {
      this.showScreen('tank-home');
    }
  }

  _triggerFireInput() {
    const s = this.engine.state;
    if (!s || s.won || s.lost) return;
    if (this.lanActive && !this.lan.isHost) {
      this.lan.relay({ kind: 'tank_input', dir: this.touchDir, fire: true });
      return;
    }
    const actor = this.lanActive ? this.lan.myRole : s.mode === '2p' ? this.localActor : 'youyou';
    this.engine.setPlayerInput(actor, null, true);
  }

  _onEngineEvent(type, payload) {
    if (type === 'sfx') {
      const fn = this.sfx[payload.name];
      if (typeof fn === 'function') fn.call(this.sfx, payload.arg);
      if (this.lanActive && this.lan.peerReady && this.lan.isHost) {
        this.lan.relay({ kind: 'tank_fx', fxType: 'sfx', payload });
      }
    } else if (type === 'voice') {
      this.voice.speak(payload.text, payload.opts);
    } else if (type === 'hud') {
      this._updateHUD();
    } else if (type === 'victory') {
      this._showResult(true, payload.stars || 3);
      if (this.lanActive && this.lan.peerReady && this.lan.isHost) {
        this.lan.relay({ kind: 'tank_sync', snap: this.engine.serializeState() });
        this.lan.relay({ kind: 'tank_fx', fxType: 'victory', payload });
      }
    } else if (type === 'defeat') {
      this._showResult(false, 0, payload.reason);
      if (this.lanActive && this.lan.peerReady && this.lan.isHost) {
        this.lan.relay({ kind: 'tank_sync', snap: this.engine.serializeState() });
        this.lan.relay({ kind: 'tank_fx', fxType: 'defeat', payload });
      }
    }
  }

  _showResult(won, stars = 3, reason = '', totalScore = null) {
    const s = this.engine.state;
    const score =
      totalScore ?? ((s?.youyou?.score || 0) + (s?.baba?.score || 0));
    if (won && s && !s.stage.isEndless) {
      const prev = this.saveData.starsByStage[s.stage.id] || 0;
      this.saveData.starsByStage[s.stage.id] = Math.max(prev, stars);
      if (s.stage.id >= this.saveData.unlockedStage && s.stage.id < TANK_STAGES.length) {
        this.saveData.unlockedStage = s.stage.id + 1;
      }
      this._save();
    }
    document.getElementById('tank-result-stars').textContent = won
      ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars)
      : '🦅';
    document.getElementById('tank-result-title').textContent = won
      ? '大获全胜！守住老鹰大本营！'
      : 'GAME OVER · 再战一局！';
    document.getElementById('tank-result-desc').textContent = won
      ? `总得分 ${score} 分 · 成功消灭全部敌军坦克，获得 ${stars} 颗荣誉星！`
      : `${reason || '老鹰基地被攻破啦，再来一局守好围墙！'}（本局得分：${score} 分）`;
    document.getElementById('btn-tank-result-next').classList.toggle('hidden', !won);
    setTimeout(() => {
      if (this.active && this.screen === 'tank-game') {
        document.getElementById('modal-tank-result').classList.remove('hidden');
      }
    }, 350);
  }

  _updateHUD() {
    const s = this.engine.state;
    if (!s) return;
    const yBoat = s.youyou.hasBoat ? '🚢' : '';
    document.getElementById('tank-hud-youyou').textContent = `1P ❤️${s.youyou.lives} ★${s.youyou.level}${yBoat}`;
    const bEl = document.getElementById('tank-hud-baba');
    if (s.mode === '2p') {
      bEl.classList.remove('hidden');
      const bBoat = s.baba.hasBoat ? '🚢' : '';
      bEl.textContent = `2P ❤️${s.baba.lives} ★${s.baba.level}${bBoat}`;
    } else {
      bEl.classList.add('hidden');
    }
    const left = s.enemyQueue.length + (s.pendingSpawns?.length || 0) + s.enemies.length;
    document.getElementById('tank-hud-enemies').textContent = `敌 ${left}`;
    const scEl = document.getElementById('tank-hud-score');
    if (scEl) scEl.textContent = `🏆 ${(s.youyou.score || 0) + (s.baba.score || 0)}`;
    const swBtn = document.getElementById('btn-tank-touch-actor');
    if (swBtn) {
      const showSwitch = s.mode === '2p' && !this.lanActive;
      swBtn.classList.toggle('hidden', !showSwitch);
      swBtn.textContent = this.localActor === 'youyou' ? '1P 佑佑(点切换)' : '2P 爸爸(点切换)';
    }
  }

  // ==================== 在线房间管理 ====================
  _openLanModal(tab = 'create') {
    document.getElementById('modal-tank-lan').classList.remove('hidden');
    this._switchLanTab(tab);
  }

  _switchLanTab(tab) {
    const c = tab === 'create';
    document.getElementById('tab-tank-lan-create').classList.toggle('mode-tab--active', c);
    document.getElementById('tab-tank-lan-join').classList.toggle('mode-tab--active', !c);
    document.getElementById('panel-tank-lan-create').classList.toggle('hidden', !c);
    document.getElementById('panel-tank-lan-join').classList.toggle('hidden', c);
  }

  async _populateLanHost(code) {
    document.getElementById('tank-lan-created-box').classList.remove('hidden');
    document.getElementById('tank-lan-room-code').textContent = code;
    const isLocalLoopback =
      !isNativeAppRuntime() &&
      ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
    const lanInfo = isLocalLoopback ? await this.lan.fetchLanInfo() : null;
    const url = resolveShareJoinUrl({
      game: 'tank',
      code,
      lanInfo,
      defaultPort: '4173'
    });
    document.getElementById('tank-lan-join-url').textContent = url;
    try {
      document.getElementById('tank-lan-qr-img').src = await QRCode.toDataURL(url, { width: 172, margin: 1 });
    } catch {
      // ignore
    }
  }

  async _onLanCreated(msg) {
    this.lanActive = true;
    await this._populateLanHost(msg.code);
    if (msg.lastSnap) {
      document.getElementById('modal-tank-lan').classList.add('hidden');
      this.engine.applySnapshot(msg.lastSnap);
      this.showScreen('tank-game');
      this._syncLanBar();
      return;
    }
    document.getElementById('tank-lan-host-status').textContent = '等待伙伴扫码或输入房间号加入…';
    document.getElementById('btn-tank-lan-start-play').disabled = true;
    this._syncLanBar();
  }

  _onLanJoined(msg) {
    this.lanActive = true;
    if (msg.lastSnap) {
      document.getElementById('modal-tank-lan').classList.add('hidden');
      this.engine.applySnapshot(msg.lastSnap);
      this.showScreen('tank-game');
      this._syncLanBar();
      return;
    }
    const label = msg.role === 'youyou' ? '👦 佑佑' : '👨 爸爸';
    document.getElementById('tank-lan-join-status').textContent = `已加入房间 ${msg.code}（操控 ${label}），等待房主开战！`;
    this._syncLanBar();
  }

  _onLanRejoined(msg) {
    this.lanActive = true;
    if (msg.lastSnap && !this.lan.isHost) {
      document.getElementById('modal-tank-lan').classList.add('hidden');
      this.engine.applySnapshot(msg.lastSnap);
      this.showScreen('tank-game');
    }
    this._syncLanBar();
  }

  _onLanReady() {
    this.lanActive = true;
    this._syncLanBar();
    if (this.lan.isHost && this.screen === 'tank-game' && this.engine.state) {
      document.getElementById('modal-tank-lan').classList.add('hidden');
      this.lan.relay({ kind: 'start_stage', snap: this.engine.serializeState() });
      return;
    }
    if (this.lan.isHost) {
      document.getElementById('tank-lan-host-status').textContent = '🎉 伙伴已就位，点击下方按钮立刻出发！';
      document.getElementById('btn-tank-lan-start-play').disabled = false;
    } else {
      document.getElementById('tank-lan-join-status').textContent = '🎉 已就位！等待房主开启战场…';
    }
  }

  _onLanRelay(payload) {
    if (!payload) return;
    if (payload.kind === 'start_stage' && !this.lan.isHost) {
      document.getElementById('modal-tank-lan').classList.add('hidden');
      document.getElementById('modal-tank-result').classList.add('hidden');
      this.engine.applySnapshot(payload.snap);
      this.showScreen('tank-game');
      document.getElementById('tank-hud-stage').textContent = payload.snap.stage.isEndless
        ? payload.snap.stage.name
        : `第 ${payload.snap.stage.id} 关`;
      this._syncLanBar();
      return;
    }
    if (payload.kind === 'tank_sync' && !this.lan.isHost) {
      this.engine.applySnapshot(payload.snap);
      return;
    }
    if (payload.kind === 'tank_fx' && !this.lan.isHost) {
      if (payload.fxType === 'sfx') {
        const fn = this.sfx[payload.payload.name];
        if (typeof fn === 'function') fn.call(this.sfx, payload.payload.arg);
      } else if (payload.fxType === 'victory') {
        this._showResult(true, payload.payload.stars || 3);
      } else if (payload.fxType === 'defeat') {
        this._showResult(false, 0, payload.payload.reason);
      }
      return;
    }
    if (payload.kind === 'tank_input' && this.lan.isHost) {
      const guestRole = this.lan.myRole === 'youyou' ? 'baba' : 'youyou';
      this.engine.setPlayerInput(guestRole, payload.dir || null, !!payload.fire);
      return;
    }
    if (payload.kind === 'tank_action' && this.lan.isHost) {
      document.getElementById('modal-tank-result').classList.add('hidden');
      if (payload.action === 'restart') this._triggerRestart();
      else if (payload.action === 'next') this._triggerNext();
      else if (payload.action === 'skip') this._triggerSkipStage();
    }
  }

  _leaveLanIfActive() {
    if (this.lanActive || this.lan.roomCode) {
      this.lan.leaveRoom();
      this.lanActive = false;
      this._syncLanBar();
    }
  }

  _syncLanBar() {
    const bar = document.getElementById('tank-lan-bar');
    const txt = document.getElementById('tank-lan-bar-text');
    const leaveBtn = document.getElementById('btn-tank-leave-lan');
    if (this.lanActive && this.lan.roomCode) {
      txt.textContent = !this.lan.connected || this.lanPeerReconnecting
        ? `🟡 ${this.lan.roomCode} 重连中`
        : this.lan.peerReady
          ? `📡 ${this.lan.roomCode}`
          : `📡 ${this.lan.roomCode} · 等伙伴`;
      bar.classList.remove('hidden');
      leaveBtn.classList.remove('hidden');
    } else {
      bar.classList.add('hidden');
      leaveBtn.classList.add('hidden');
    }
  }

  _readKeyboardInput() {
    const s = this.engine.state;
    if (!s) return;

    const readArrowDir = () => {
      if (this.heldKeys.has('ArrowUp')) return 'up';
      if (this.heldKeys.has('ArrowDown')) return 'down';
      if (this.heldKeys.has('ArrowLeft')) return 'left';
      if (this.heldKeys.has('ArrowRight')) return 'right';
      return null;
    };
    const readWasdDir = () => {
      if (this.heldKeys.has('w') || this.heldKeys.has('W')) return 'up';
      if (this.heldKeys.has('s') || this.heldKeys.has('S')) return 'down';
      if (this.heldKeys.has('a') || this.heldKeys.has('A')) return 'left';
      if (this.heldKeys.has('d') || this.heldKeys.has('D')) return 'right';
      return null;
    };

    let visualDir = null;
    if (this.lanActive) {
      const dir = this.touchDir || readArrowDir() || readWasdDir();
      visualDir = dir;
      if (this.lan.isHost) {
        this.engine.setPlayerInput(this.lan.myRole || 'youyou', dir, false);
      } else if (dir !== this._lastSentGuestDir) {
        this._lastSentGuestDir = dir;
        this.lan.relay({ kind: 'tank_input', dir, fire: false });
      }
    } else if (s.mode === '2p') {
      const kbY = readArrowDir();
      const kbB = readWasdDir();
      const yDir = kbY || (this.localActor === 'youyou' ? this.touchDir : null);
      const bDir = kbB || (this.localActor === 'baba' ? this.touchDir : null);
      visualDir = this.localActor === 'youyou' ? yDir : bDir;
      this.engine.setPlayerInput('youyou', yDir, false);
      this.engine.setPlayerInput('baba', bDir, false);
    } else {
      const dir = this.touchDir || readArrowDir() || readWasdDir();
      visualDir = dir;
      this.engine.setPlayerInput('youyou', dir, false);
    }

    if (this.dpadPointerId === null && (visualDir || null) !== this._lastVisualDir) {
      this._syncJoystickUI(visualDir || null);
    }
  }

  _ensureLoop() {
    if (!this.active || this.screen !== 'tank-game' || this._rafId !== null) return;
    this.lastTime = 0;
    const tick = (now) => {
      if (!this.active || this.screen !== 'tank-game') {
        this._rafId = null;
        return;
      }
      const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
      this.lastTime = now;

      if (this.engine.state) {
        const s = this.engine.state;
        if (!s.won && !s.lost) {
          this._readKeyboardInput();
          if (this.firePointerId !== null) {
            this.holdFireAccum += dt;
            if (this.holdFireAccum >= 0.22) {
              this.holdFireAccum = 0;
              this._triggerFireInput();
            }
          }
          if (this.saveData.autoFire && ('ontouchstart' in window || navigator.maxTouchPoints > 0 || this.touchDir)) {
            this.autoFireAccum += dt;
            if (this.autoFireAccum >= 0.42) {
              this.autoFireAccum = 0;
              if (this.lanActive && !this.lan.isHost) {
                this.lan.relay({ kind: 'tank_input', dir: this.touchDir, fire: true });
              } else {
                const actor = this.lanActive ? this.lan.myRole : s.mode === '2p' ? this.localActor : 'youyou';
                this.engine.setPlayerInput(actor, null, true);
              }
            }
          }
        }

        if (this.lanActive && !this.lan.isHost) {
          this.engine.updateVisualsOnly(dt);
        } else {
          this.engine.update(dt);
          if (this.lanActive && this.lan.peerReady && this.lan.isHost) {
            this.syncAccum += dt;
            if (this.syncAccum >= 0.08) {
              this.syncAccum = 0;
              this.lan.relay({ kind: 'tank_sync', snap: this.engine.serializeState() });
            }
          }
        }
        this.renderer.render(this.engine.state, now);
      }

      if (this.active && this.screen === 'tank-game') {
        this._rafId = requestAnimationFrame(tick);
      } else {
        this._rafId = null;
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this.lastTime = 0;
  }
}
