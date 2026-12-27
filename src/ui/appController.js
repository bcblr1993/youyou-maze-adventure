import QRCode from 'qrcode';
import { YOUYOU_COSTUMES, BABA_COSTUMES, GUN_TIERS } from '../core/constants.js';
import { createDefaultSave, GameStorage } from '../core/storage.js';
import { GameEngine } from '../core/gameEngine.js';
import { LEVELS } from '../levels/levels.js';
import { generateEndlessLevel } from '../levels/endlessGenerator.js';
import { SoundFX } from '../audio/soundFx.js';
import { BgmPlayer } from '../audio/bgmPlayer.js';
import { VoiceGuide } from '../audio/voiceGuide.js';
import { MazeRenderer, drawCharacterPreview } from '../render/mazeRenderer.js';
import { renderLevelMap } from './mapView.js';
import { LanClient } from '../net/lanClient.js';
import { isNativeAppRuntime, resolveShareJoinUrl } from '../net/runtimeConfig.js';

import { globalAudioSettings } from '../core/audioSettings.js';

export class AppController {
  constructor({ deferInitialScreen = false, onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = !deferInitialScreen;
    this.storage = new GameStorage();
    this.saveData = this.storage.load();

    this.sfx = new SoundFX();
    this.bgm = new BgmPlayer(this.sfx);
    this.voiceToastTimer = null;
    this.voice = new VoiceGuide((text) => this._showVoiceToast(text));

    this.canvas = document.getElementById('game-canvas');
    this.renderer = new MazeRenderer(this.canvas);
    this.engine = new GameEngine((type, payload) => this._handleEngineEvent(type, payload));

    this.lan = new LanClient({
      onCreated: (msg) => this._onLanCreated(msg),
      onJoined: (msg) => this._onLanJoined(msg),
      onRejoined: (msg) => this._onLanRejoined(msg),
      onReady: (msg) => this._onLanReady(msg),
      onRelay: (payload) => this._onLanRelay(payload),
      onPeerReconnecting: (msg) => this._onLanPeerReconnecting(msg),
      onPeerBack: (msg) => this._onLanPeerBack(msg),
      onPeerLeft: (msg) => this._onLanPeerLeft(msg),
      onReconnecting: (code) => this._onLanReconnecting(code),
      onError: (message) => this._onLanError(message),
      onClose: () => this._onLanClosed()
    });

    this.currentScreen = 'home';
    this.selectedMode = '1p';
    this.currentLevelIndex = 0;
    this.endlessRound = 1;
    this.isEndless = false;
    this.currentEndlessLevel = null;
    this.zoomFollow = false;
    this.zoomUserOverridden = false;
    this.localActiveActor = 'youyou';

    this.lanPreferredRole = 'youyou';
    this.lanActive = false;
    this.lanPeerReconnecting = false;
    this.lanSyncAccum = 0;
    this._lastSyncSig = '';

    // 高精度全屏触屏操控状态（智能寻路、跟指滑行）
    this.walkQueue = [];
    this.walkTarget = null;
    this.walkAccum = 0;
    this.walkWaitTicks = 0;
    this.pointerState = null;

    this.lastTime = 0;
    this._rafId = null;

    this._bindUI();
    this._applyResponsiveZoomDefault();
    this._bindInput();
    this._syncCostumeLabels();
    this._syncParentToggle();
    this._syncMuteButton();
    this._syncBgmButton();
    if (this.active) {
      this.activate();
    }
  }

  activate() {
    this.active = true;
    this.lastTime = 0;
    this.showScreen('home');
    const openedFromUrl = this._checkUrlRoomParam();
    if (!openedFromUrl) {
      this.lan.tryRestoreSession();
    }
    this._startLoop();
  }

  deactivate() {
    this.active = false;
    if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
    }
    this._rafId = null;
    this.lastTime = 0;
    this._clearWalkQueue();
    this._leaveLanIfActive();
  }

  _showVoiceToast(text) {
    const banner = document.getElementById('voice-banner');
    const el = document.getElementById('voice-text');
    if (el) el.textContent = text;
    if (!banner) return;
    banner.classList.add('voice-toast--visible');
    if (this.voiceToastTimer) clearTimeout(this.voiceToastTimer);
    this.voiceToastTimer = setTimeout(() => {
      banner.classList.remove('voice-toast--visible');
    }, 2600);
  }

  _unlockAudio() {
    this.sfx.unlock();
    this.voice.unlock();
    if (this.saveData.bgmEnabled && !this.saveData.muted) {
      this.bgm.start();
    }
  }

  _isLanGuest() {
    return this.lanActive && !this.lan.isHost;
  }

  _isLanHost() {
    return this.lanActive && this.lan.peerReady && this.lan.isHost;
  }

  _getActiveActor() {
    if (this.lanActive && this.lan.myRole) return this.lan.myRole;
    if (this.engine.state?.mode === '2p') return this.localActiveActor || 'youyou';
    return 'youyou';
  }

  _setLocalActiveActor(who) {
    if (who !== 'youyou' && who !== 'baba') return;
    if (this.localActiveActor === who) return;
    this.localActiveActor = who;
    this._clearWalkQueue();
    this._updateHUD();
    if (this.zoomFollow) this.renderer.snapCamera();
    this.sfx.step();
  }

  _clearWalkQueue() {
    this.walkQueue = [];
    this.walkTarget = null;
    this.walkAccum = 0;
    this.walkWaitTicks = 0;
  }

  _handleEngineEvent(type, payload) {
    if (type === 'sfx') {
      const fn = this.sfx[payload.name];
      if (typeof fn === 'function') fn.call(this.sfx, payload.arg);
      if (this._isLanHost()) {
        this.lan.relay({ kind: 'event_fx', fxType: 'sfx', payload });
      }
    } else if (type === 'voice') {
      this.voice.speak(payload.text, payload.opts);
      if (this._isLanHost()) {
        this.lan.relay({ kind: 'event_fx', fxType: 'voice', payload });
      }
    } else if (type === 'hud') {
      this._updateHUD();
    } else if (type === 'victory') {
      this._clearWalkQueue();
      this._onVictory(payload.totalStars);
      if (this._isLanHost()) {
        this.lan.relay({ kind: 'state_sync', snap: this.engine.serializeState() });
        this.lan.relay({ kind: 'event_fx', fxType: 'victory', payload });
      }
    }
  }

  _bindUI() {
    const unlockOnce = () => this._unlockAudio();
    document.addEventListener('pointerdown', unlockOnce, { passive: true });
    document.addEventListener('keydown', unlockOnce, { passive: true });

    document.getElementById('btn-costume-youyou').addEventListener('click', () => {
      const idx = YOUYOU_COSTUMES.findIndex((c) => c.key === this.saveData.youyouCostume);
      const next = YOUYOU_COSTUMES[(idx + 1) % YOUYOU_COSTUMES.length];
      this.saveData.youyouCostume = next.key;
      this.storage.save(this.saveData);
      this._syncCostumeLabels();
      this.sfx.star(1);
      this.voice.speak(`佑佑换上了${next.name}！`, { priority: true });
    });

    document.getElementById('btn-costume-baba').addEventListener('click', () => {
      const idx = BABA_COSTUMES.findIndex((c) => c.key === this.saveData.babaCostume);
      const next = BABA_COSTUMES[(idx + 1) % BABA_COSTUMES.length];
      this.saveData.babaCostume = next.key;
      this.storage.save(this.saveData);
      this._syncCostumeLabels();
      this.sfx.star(2);
      this.voice.speak(`爸爸换上了${next.name}！`, { priority: true });
    });

    document.getElementById('btn-start-1p').addEventListener('click', () => {
      this._leaveLanIfActive();
      this.selectedMode = '1p';
      this.isEndless = false;
      const targetIdx = Math.min(LEVELS.length - 1, Math.max(0, this.saveData.unlockedLevel - 1));
      this.startLevel(targetIdx);
    });

    document.getElementById('btn-start-2p').addEventListener('click', () => {
      this._leaveLanIfActive();
      this.selectedMode = '2p';
      this.isEndless = false;
      const targetIdx = Math.min(LEVELS.length - 1, Math.max(0, this.saveData.unlockedLevel - 1));
      this.startLevel(targetIdx);
    });

    document.getElementById('btn-open-levels').addEventListener('click', () => {
      this.showScreen('levels');
    });

    document.getElementById('btn-start-endless').addEventListener('click', () => {
      this.isEndless = true;
      this.endlessRound = 1;
      if (this._isLanHost()) this.selectedMode = '2p';
      this.startEndlessRound();
    });

    document.getElementById('btn-test-audio').addEventListener('click', () => {
      this._unlockAudio();
      this.sfx.victory();
      this.bgm.start();
      this.voice.speak('叮咚！声音和背景音乐都已经打开啦，欢迎来到佑佑救爸爸大冒险！', {
        priority: true,
        clipKey: 'welcome'
      });
    });

    document.getElementById('btn-home-voice').addEventListener('click', () => {
      this._unlockAudio();
      this.voice.speak(
        '欢迎来到佑佑救爸爸大冒险！火山挡路时要去拿魔法药水浇灭它，收集星星能多装魔法药水和升级玩具手枪！单人模式佑佑去救泡泡里的爸爸，双人模式爸爸和佑佑一起冲向终点！',
        { priority: true, clipKey: 'welcome' }
      );
    });

    // 局域网联机弹窗
    document.getElementById('btn-open-lan').addEventListener('click', () => this._openLanModal('create'));
    document.getElementById('btn-lan-close').addEventListener('click', () => {
      document.getElementById('modal-lan-room').classList.add('hidden');
    });
    document.getElementById('tab-lan-create').addEventListener('click', () => this._switchLanTab('create'));
    document.getElementById('tab-lan-join').addEventListener('click', () => this._switchLanTab('join'));

    document.getElementById('btn-lan-role-youyou').addEventListener('click', () => {
      this.lanPreferredRole = 'youyou';
      document.getElementById('btn-lan-role-youyou').classList.add('mode-tab--active');
      document.getElementById('btn-lan-role-baba').classList.remove('mode-tab--active');
    });
    document.getElementById('btn-lan-role-baba').addEventListener('click', () => {
      this.lanPreferredRole = 'baba';
      document.getElementById('btn-lan-role-baba').classList.add('mode-tab--active');
      document.getElementById('btn-lan-role-youyou').classList.remove('mode-tab--active');
    });

    document.getElementById('btn-lan-create').addEventListener('click', async () => {
      const costume =
        this.lanPreferredRole === 'youyou' ? this.saveData.youyouCostume : this.saveData.babaCostume;
      document.getElementById('lan-host-status').textContent = '正在创建局域网房间…';
      try {
        await this.lan.createRoom({ role: this.lanPreferredRole, costume });
      } catch {
        this._onLanError('无法连接局域网房间服务，请使用 npm run lan 启动游戏！');
      }
    });

    document.getElementById('btn-lan-join').addEventListener('click', async () => {
      const code = document.getElementById('input-lan-code').value.trim();
      if (!/^\d{4}$/.test(code)) {
        document.getElementById('lan-join-status').textContent = '请输入 4 位数字房间号！';
        return;
      }
      document.getElementById('lan-join-status').textContent = '正在加入房间…';
      try {
        await this.lan.joinRoom({ code, costume: this.saveData.babaCostume });
      } catch {
        document.getElementById('lan-join-status').textContent =
          '连接失败：请确认两台设备在同一个 Wi-Fi 下，并用局域网网址打开！';
      }
    });

    document.getElementById('btn-lan-copy-url').addEventListener('click', () => {
      const urlText = document.getElementById('lan-join-url').textContent;
      if (navigator.clipboard && urlText) {
        navigator.clipboard.writeText(urlText).catch(() => {});
      }
      this.sfx.star(1);
      document.getElementById('btn-lan-copy-url').textContent = '已复制 ✓';
      setTimeout(() => {
        document.getElementById('btn-lan-copy-url').textContent = '复制链接';
      }, 1500);
    });

    document.getElementById('btn-lan-start-play').addEventListener('click', () => {
      if (!this.lan.peerReady) return;
      document.getElementById('modal-lan-room').classList.add('hidden');
      this.selectedMode = '2p';
      this.isEndless = false;
      const targetIdx = Math.min(LEVELS.length - 1, Math.max(0, this.saveData.unlockedLevel - 1));
      this.startLevel(targetIdx);
    });

    document.getElementById('btn-lan-leave').addEventListener('click', () => {
      this._closeMoreMenu();
      this._leaveLanIfActive();
      this.showScreen('home');
    });

    document.getElementById('btn-cheer-heart').addEventListener('click', () => this._sendLanCheer('💖 加油加油！'));
    document.getElementById('lan-bar-text').addEventListener('click', async () => {
      if (!this.lanActive || !this.lan.roomCode) return;
      await this._populateLanHostModal(this.lan.roomCode);
      document.getElementById('lan-host-status').textContent = this.lan.peerReady
        ? `房间 ${this.lan.roomCode} 联机中！伙伴可随时扫码重连。`
        : `伙伴暂时离开，房间 ${this.lan.roomCode} 保持开启，扫码即可回到本局！`;
      document.getElementById('btn-lan-start-play').disabled = !this.lan.peerReady;
      this._openLanModal('create');
    });

    document.getElementById('toggle-parent-unlock').addEventListener('change', (e) => {
      this.saveData.parentUnlock = e.target.checked;
      this.storage.save(this.saveData);
      if (this.currentScreen === 'levels') this._renderLevels();
      this.voice.speak(
        e.target.checked ? '家长模式已开启，所有关卡都可以直接玩啦！' : '已恢复按顺序慢慢解锁关卡！',
        { priority: true }
      );
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      this.saveData = {
        ...createDefaultSave(),
        youyouCostume: this.saveData.youyouCostume,
        babaCostume: this.saveData.babaCostume
      };
      this.storage.save(this.saveData);
      this._syncParentToggle();
      this.voice.speak('闯关记录已经重新开始啦！', { priority: true });
    });

    document.getElementById('btn-levels-back').addEventListener('click', () => this.showScreen('home'));
    document.getElementById('btn-levels-mode-1p').addEventListener('click', () => {
      this.selectedMode = '1p';
      this._syncLevelModeTabs();
    });
    document.getElementById('btn-levels-mode-2p').addEventListener('click', () => {
      this.selectedMode = '2p';
      this._syncLevelModeTabs();
    });

    document.getElementById('btn-maze-back-hub')?.addEventListener('click', () => {
      if (typeof this.onBackToHub === 'function') {
        this.onBackToHub();
      }
    });

    document.getElementById('btn-game-home').addEventListener('click', () => this.showScreen('home'));
    document.getElementById('btn-game-levels').addEventListener('click', () => this.showScreen('levels'));
    document.getElementById('btn-hint').addEventListener('click', () => {
      if (this._isLanGuest()) {
        this.lan.relay({ kind: 'guest_input', action: 'hint' });
      } else {
        this.engine.triggerHint();
        if (this._isLanHost()) {
          this.lan.relay({ kind: 'state_sync', snap: this.engine.serializeState() });
        }
      }
    });

    document.getElementById('btn-more-menu').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('game-more-popover').classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      const pop = document.getElementById('game-more-popover');
      if (!pop.classList.contains('hidden') && !e.target.closest('.more-menu-wrap')) {
        pop.classList.add('hidden');
      }
    });

    document.getElementById('btn-replay-voice').addEventListener('click', () => {
      this._closeMoreMenu();
      this.voice.repeatLast();
    });
    document.getElementById('btn-open-guide')?.addEventListener('click', () => {
      this._closeMoreMenu();
      document.getElementById('modal-guide')?.classList.remove('hidden');
      this.sfx.step();
    });
    document.getElementById('btn-guide-close')?.addEventListener('click', () => {
      document.getElementById('modal-guide')?.classList.add('hidden');
    });
    document.getElementById('hud-youyou')?.addEventListener('click', () => {
      if (this.engine.state?.mode === '2p' && !this.lanActive) {
        this._setLocalActiveActor('youyou');
      }
    });
    document.getElementById('hud-baba')?.addEventListener('click', () => {
      if (this.engine.state?.mode === '2p' && !this.lanActive) {
        this._setLocalActiveActor('baba');
      }
    });
    document.getElementById('btn-toggle-bgm').addEventListener('click', () => {
      if (!globalAudioSettings.isMusicAllowed()) {
        this.saveData.bgmEnabled = true;
        globalAudioSettings.update({ soundEnabled: true, musicEnabled: true });
      } else {
        this.saveData.bgmEnabled = !this.saveData.bgmEnabled;
      }
      this.storage.save(this.saveData);
      this._syncBgmButton();
      this._closeMoreMenu();
    });
    document.getElementById('btn-toggle-mute').addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this.storage.save(this.saveData);
      this._syncMuteButton();
    });
    document.getElementById('btn-toggle-zoom').addEventListener('click', () => {
      this.zoomUserOverridden = true;
      this.zoomFollow = !this.zoomFollow;
      this._syncZoomButton();
      this._resizeCanvas();
      this.sfx.step();
    });
    document.getElementById('btn-restart-level').addEventListener('click', () => {
      this._triggerRestartLevel();
    });
    document.getElementById('btn-skip-level')?.addEventListener('click', () => {
      this._triggerSkipLevel();
    });

    document.getElementById('btn-tutorial-voice').addEventListener('click', () => this.voice.repeatLast());
    document.getElementById('btn-tutorial-ok').addEventListener('click', () => {
      document.getElementById('modal-tutorial').classList.add('hidden');
      const s = this.engine.state;
      if (s && s.level.introVoice) {
        this.voice.speak(s.level.introVoice, { priority: true, clipKey: 'level_start' });
      }
    });

    document.getElementById('btn-victory-replay').addEventListener('click', () => {
      document.getElementById('modal-victory').classList.add('hidden');
      this._triggerRestartLevel();
    });

    document.getElementById('btn-victory-next').addEventListener('click', () => {
      document.getElementById('modal-victory').classList.add('hidden');
      this._triggerNextLevel();
    });
  }

  _closeMoreMenu() {
    document.getElementById('game-more-popover').classList.add('hidden');
  }

  _triggerRestartLevel() {
    if (this._isLanGuest()) {
      this.lan.relay({ kind: 'guest_input', action: 'restart_level' });
      return;
    }
    if (this.isEndless) this.startEndlessRound(true);
    else this.startLevel(this.currentLevelIndex);
  }

  _triggerNextLevel() {
    if (this._isLanGuest()) {
      this.lan.relay({ kind: 'guest_input', action: 'next_level' });
      return;
    }
    if (this.isEndless) {
      this.endlessRound += 1;
      this.startEndlessRound();
    } else if (this.currentLevelIndex + 1 < LEVELS.length) {
      this.startLevel(this.currentLevelIndex + 1);
    } else {
      this.showScreen('levels');
    }
  }

  _triggerSkipLevel() {
    if (this._isLanGuest()) {
      this.lan.relay({ kind: 'guest_input', action: 'skip_level' });
      return;
    }
    document.getElementById('modal-victory').classList.add('hidden');
    document.getElementById('modal-tutorial').classList.add('hidden');
    this._clearWalkQueue();
    if (this.isEndless) {
      this.endlessRound += 1;
      this.sfx.portal();
      this.startEndlessRound();
      this.voice.speak('没关系，换一张全新的无限迷宫继续冒险吧！', { priority: true });
      return;
    }
    if (this.currentLevelIndex + 1 < LEVELS.length) {
      const nextLevel = LEVELS[this.currentLevelIndex + 1];
      if (nextLevel.id > this.saveData.unlockedLevel) {
        this.saveData.unlockedLevel = nextLevel.id;
        this.storage.save(this.saveData);
      }
      this.sfx.portal();
      this.startLevel(this.currentLevelIndex + 1);
      this.voice.speak(`没关系，先跳过这一关，直接挑战第 ${nextLevel.id} 关吧！`, { priority: true });
    } else {
      this.voice.speak('这已经是最后一关啦，去冒险岛选关或玩无限迷宫吧！', { priority: true });
      this.showScreen('levels');
    }
  }

  _handlePlayerMoveInput(playerId, dirName) {
    if (this._isLanGuest()) {
      if (playerId !== this.lan.myRole) return false;
      this.lan.relay({ kind: 'guest_input', action: 'move', dir: dirName });
      return true;
    }
    const moved = this.engine.tryMovePlayer(playerId, dirName);
    if (this._isLanHost()) {
      this.lan.relay({ kind: 'state_sync', snap: this.engine.serializeState() });
    }
    return moved;
  }

  _handlePlayerFireInput(playerId, preferredTarget = null) {
    if (this._isLanGuest()) {
      if (playerId !== this.lan.myRole) return;
      this.lan.relay({ kind: 'guest_input', action: 'fire', preferredTarget });
      return;
    }
    this.engine.fireBlaster(playerId, preferredTarget);
    if (this._isLanHost()) {
      this.lan.relay({ kind: 'state_sync', snap: this.engine.serializeState() });
    }
  }

  _bindInput() {
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      const s = this.engine.state;
      if (this.currentScreen !== 'game' || !s || s.won) return;
      const modalOpen =
        !document.getElementById('modal-tutorial').classList.contains('hidden') ||
        !document.getElementById('modal-victory').classList.contains('hidden') ||
        (document.getElementById('modal-guide') && !document.getElementById('modal-guide').classList.contains('hidden'));
      if (modalOpen) return;

      const key = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
        e.preventDefault();
      }
      this._clearWalkQueue();

      const lower = key.toLowerCase();

      if (this.lanActive && this.lan.myRole) {
        const mine = this.lan.myRole;
        if (key === 'ArrowUp' || lower === 'w') this._handlePlayerMoveInput(mine, 'up');
        else if (key === 'ArrowDown' || lower === 's') this._handlePlayerMoveInput(mine, 'down');
        else if (key === 'ArrowLeft' || lower === 'a') this._handlePlayerMoveInput(mine, 'left');
        else if (key === 'ArrowRight' || lower === 'd') this._handlePlayerMoveInput(mine, 'right');
        else if (key === ' ' || key === 'Enter' || lower === 'e' || key === 'Shift') {
          this._handlePlayerFireInput(mine);
        }
        return;
      }

      if (key === 'ArrowUp') this._handlePlayerMoveInput('youyou', 'up');
      else if (key === 'ArrowDown') this._handlePlayerMoveInput('youyou', 'down');
      else if (key === 'ArrowLeft') this._handlePlayerMoveInput('youyou', 'left');
      else if (key === 'ArrowRight') this._handlePlayerMoveInput('youyou', 'right');
      else if (key === ' ' || key === 'Enter') this._handlePlayerFireInput('youyou');

      const target = s.mode === '2p' ? 'baba' : 'youyou';
      if (lower === 'w') this._handlePlayerMoveInput(target, 'up');
      else if (lower === 's') this._handlePlayerMoveInput(target, 'down');
      else if (lower === 'a') this._handlePlayerMoveInput(target, 'left');
      else if (lower === 'd') this._handlePlayerMoveInput(target, 'right');
      else if (lower === 'e' || key === 'Shift') this._handlePlayerFireInput(target);
    });

    // 高精度 iPad/手机画布触控：角色旁跟指精准走格 + 屏幕任意位置格距比例滑动 + 边缘吸附点走
    this.canvas.addEventListener('pointerdown', (e) => {
      const s = this.engine.state;
      if (this.currentScreen !== 'game' || !s || s.won) return;
      e.preventDefault();
      this._unlockAudio();

      const downPt = this.renderer.screenToPoint(e.clientX, e.clientY);
      if (s.mode === '2p' && !this.lanActive) {
        const gx = downPt.c + downPt.fx;
        const gy = downPt.r + downPt.fy;
        const dy = Math.hypot(s.youyou.vx + 0.5 - gx, s.youyou.vy + 0.5 - gy);
        const db = Math.hypot(s.baba.vx + 0.5 - gx, s.baba.vy + 0.5 - gy);
        if (dy <= 0.65 && dy <= db && this.localActiveActor !== 'youyou') {
          this._setLocalActiveActor('youyou');
        } else if (db <= 0.65 && db < dy && this.localActiveActor !== 'baba') {
          this._setLocalActiveActor('baba');
        }
      }

      const actor = this._getActiveActor();
      const canShoot = !!(s[actor]?.hasGun || this.engine.hasSuperDrill(actor));
      const tappedMonster = this._findTappedMonster(s, e.clientX, e.clientY);
      if (tappedMonster && canShoot) {
        this._clearWalkQueue();
        this.pointerState = null;
        this._handlePlayerFireInput(actor, {
          id: tappedMonster.id,
          r: tappedMonster.r,
          c: tappedMonster.c
        });
        return;
      }

      if (
        canShoot &&
        downPt.r >= 0 &&
        downPt.r < s.rows &&
        downPt.c >= 0 &&
        downPt.c < s.cols &&
        s.grid[downPt.r][downPt.c] === 'C'
      ) {
        this._clearWalkQueue();
        this.pointerState = null;
        this._handlePlayerFireInput(actor, { kind: 'dirt', r: downPt.r, c: downPt.c });
        return;
      }

      try {
        this.canvas.setPointerCapture?.(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      const p = s[actor];
      const startTile = this.renderer.screenToTile(e.clientX, e.clientY);
      const nearPlayer = p && Math.abs(startTile.r - p.r) + Math.abs(startTile.c - p.c) <= 1;

      this.pointerState = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        anchorX: e.clientX,
        anchorY: e.clientY,
        dragged: false,
        directFollow: nearPlayer,
        lastFollowTile: startTile
      };
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const s = this.engine.state;
      if (this.currentScreen !== 'game' || !s || s.won || !this.pointerState) return;
      if (e.pointerId !== this.pointerState.id) return;

      const ps = this.pointerState;
      const ts = this.renderer.tileSize || 54;
      const tapDeadzone = Math.max(16, Math.round(ts * 0.32));

      if (!ps.dragged && Math.hypot(e.clientX - ps.startX, e.clientY - ps.startY) < tapDeadzone) {
        return;
      }

      const actor = this._getActiveActor();
      const p = s[actor];

      // 模式 A：手指从角色身上/旁边出发，严格跟住手指所指的格子走，绝不跑偏或过冲
      if (ps.directFollow) {
        const curTile = this.renderer.screenToTile(e.clientX, e.clientY);
        if (curTile.r < 0 || curTile.r >= s.rows || curTile.c < 0 || curTile.c >= s.cols) return;
        if (curTile.r === p.r && curTile.c === p.c) return;
        if (
          ps.lastFollowTile &&
          curTile.r === ps.lastFollowTile.r &&
          curTile.c === ps.lastFollowTile.c &&
          Math.abs(curTile.r - p.r) + Math.abs(curTile.c - p.c) > 1
        ) {
          return;
        }

        ps.dragged = true;
        ps.lastFollowTile = curTile;
        this._clearWalkQueue();

        const path = this.engine.computeWalkPath(actor, curTile.r, curTile.c);
        if (path && path.length > 0) {
          const next = path[0];
          const dir = this._dirBetween(p, next);
          if (dir) {
            this._handlePlayerMoveInput(actor, dir);
            ps.anchorX = e.clientX;
            ps.anchorY = e.clientY;
          }
        }
        return;
      }

      // 模式 B：在画布空白处滑动，按格子尺寸约 0.68 格触发一次明确步进，清零锚点不累计误触发
      const stepPx = Math.max(30, Math.round(ts * 0.68));
      const dx = e.clientX - ps.anchorX;
      const dy = e.clientY - ps.anchorY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < stepPx) return;

      ps.dragged = true;
      this._clearWalkQueue();

      let dir = null;
      const primaryDir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      if (this._isLanGuest() || !this._isWallInDir(s, p, primaryDir)) {
        dir = primaryDir;
      } else {
        // 遇墙时若次方向已有明显倾斜意图，自动贴墙拐弯
        const secondaryAmt = Math.abs(dx) >= Math.abs(dy) ? Math.abs(dy) : Math.abs(dx);
        if (secondaryAmt >= stepPx * 0.48) {
          const secDir = Math.abs(dx) >= Math.abs(dy) ? (dy > 0 ? 'down' : 'up') : dx > 0 ? 'right' : 'left';
          if (!this._isWallInDir(s, p, secDir)) dir = secDir;
        }
        if (!dir) dir = primaryDir;
      }

      this._handlePlayerMoveInput(actor, dir);
      ps.anchorX = e.clientX;
      ps.anchorY = e.clientY;
    });

    const endCanvasPointer = (e, shouldTap) => {
      const s = this.engine.state;
      const ps = this.pointerState;
      this.pointerState = null;
      if (!shouldTap || !ps || ps.dragged || this.currentScreen !== 'game' || !s || s.won) return;

      const pt = this.renderer.screenToPoint(e.clientX, e.clientY);
      const tile = this._snapTileTarget(s, pt);
      if (!tile) return;

      const actor = this._getActiveActor();
      const canShoot = !!(s[actor]?.hasGun || this.engine.hasSuperDrill(actor));
      const clickedMonster = this._findTappedMonster(s, e.clientX, e.clientY);
      if (clickedMonster && canShoot) {
        this._clearWalkQueue();
        this._handlePlayerFireInput(actor, {
          id: clickedMonster.id,
          r: clickedMonster.r,
          c: clickedMonster.c
        });
        return;
      }
      if (canShoot && s.grid[tile.r]?.[tile.c] === 'C') {
        this._clearWalkQueue();
        this._handlePlayerFireInput(actor, { kind: 'dirt', r: tile.r, c: tile.c });
        return;
      }

      const plan = this.engine.computeWalkPlan(actor, tile.r, tile.c);
      if (!plan || !plan.path || plan.path.length === 0) return;

      // 立即走第一步，剩余步数沿蓝光虚线路径流畅连贯走过去
      this.walkTarget = plan.dest || { r: tile.r, c: tile.c };
      this.walkQueue = plan.path;
      this.walkAccum = 0;
      this.walkWaitTicks = 0;
      this._advanceWalkStep(actor);
    };

    this.canvas.addEventListener('pointerup', (e) => endCanvasPointer(e, true));
    this.canvas.addEventListener('pointercancel', (e) => endCanvasPointer(e, false));

    window.addEventListener('resize', () => {
      this._applyResponsiveZoomDefault();
      if (this.currentScreen === 'game' && this.engine.state) {
        this._resizeCanvas();
      }
    });
  }

  _findTappedMonster(state, clientX, clientY) {
    if (!state || !state.monsters || !state.monsters.length) return null;
    const pt = this.renderer.screenToPoint(clientX, clientY);
    const gx = pt.c + pt.fx;
    const gy = pt.r + pt.fy;
    let best = null;
    let bestDist = 0.95;
    for (const m of state.monsters) {
      if (m.hp <= 0) continue;
      const dist = Math.hypot(m.vx + 0.5 - gx, m.vy + 0.5 - gy);
      if (dist <= bestDist) {
        bestDist = dist;
        best = m;
      }
    }
    return best;
  }

  _dirBetween(from, to) {
    if (to.r < from.r) return 'up';
    if (to.r > from.r) return 'down';
    if (to.c < from.c) return 'left';
    if (to.c > from.c) return 'right';
    return null;
  }

  _isWallInDir(state, p, dir) {
    const map = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
    const d = map[dir];
    if (!d) return false;
    const nr = p.r + d[0];
    const nc = p.c + d[1];
    if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) return true;
    return state.grid[nr][nc] === '#';
  }

  _snapTileTarget(state, pt) {
    const { r, c, fx, fy } = pt;
    if (r < 0 || r >= state.rows || c < 0 || c >= state.cols) return null;
    if (state.grid[r][c] !== '#') return { r, c };

    // 若手指偏了一点点点到墙边，自动吸附到距离边缘最近的通路格
    const candidates = [
      { r: r - 1, c, dist: fy },
      { r: r + 1, c, dist: 1 - fy },
      { r, c: c - 1, dist: fx },
      { r, c: c + 1, dist: 1 - fx }
    ]
      .filter(
        (cand) =>
          cand.dist <= 0.42 &&
          cand.r >= 0 &&
          cand.r < state.rows &&
          cand.c >= 0 &&
          cand.c < state.cols &&
          state.grid[cand.r][cand.c] !== '#'
      )
      .sort((a, b) => a.dist - b.dist);

    return candidates.length ? { r: candidates[0].r, c: candidates[0].c } : { r, c };
  }

  _advanceWalkStep(actor) {
    const s = this.engine.state;
    if (!s || s.won || this.walkQueue.length === 0) {
      this._clearWalkQueue();
      return;
    }

    // 若人物正站在传送门上等待 2 秒传送，先暂停自动寻路，传过去后再继续走剩余路线！
    if (s.portalTransfers && s.portalTransfers[actor]) {
      return;
    }

    const p = s[actor];
    const next = this.walkQueue[0];
    const manhattan = Math.abs(next.r - p.r) + Math.abs(next.c - p.c);
    if (manhattan !== 1) {
      if (this._isLanGuest() && this.walkWaitTicks < 3) {
        this.walkWaitTicks += 1;
        return;
      }
      this._clearWalkQueue();
      return;
    }

    this.walkWaitTicks = 0;
    this.walkQueue.shift();
    const dir = this._dirBetween(p, next);
    if (!dir) {
      this._clearWalkQueue();
      return;
    }

    const prevR = p.r;
    const prevC = p.c;
    const ok = this._handlePlayerMoveInput(actor, dir);
    if (ok && !this._isLanGuest() && p.r === prevR && p.c === prevC && this.walkWaitTicks < 8) {
      this.walkQueue.unshift(next);
      this.walkWaitTicks += 1;
      return;
    }
    if (!ok || this.walkQueue.length === 0) {
      this._clearWalkQueue();
    }
  }

  // ==================== 局域网房间管理 ====================
  _checkUrlRoomParam() {
    const params = new URLSearchParams(window.location.search);
    const game = params.get('game');
    if (game && game !== 'maze') return false;
    const roomCode = params.get('room');
    if (roomCode && /^\d{4}$/.test(roomCode)) {
      this._openLanModal('join');
      document.getElementById('input-lan-code').value = roomCode;
      document.getElementById('lan-join-status').textContent = `已填入房间号 ${roomCode}，点击下方“加入房间”即可一起玩！`;
      return true;
    }
    return false;
  }

  _openLanModal(tab = 'create') {
    document.getElementById('modal-lan-room').classList.remove('hidden');
    this._switchLanTab(tab);
  }

  _switchLanTab(tab) {
    const isCreate = tab === 'create';
    document.getElementById('tab-lan-create').classList.toggle('mode-tab--active', isCreate);
    document.getElementById('tab-lan-join').classList.toggle('mode-tab--active', !isCreate);
    document.getElementById('panel-lan-create').classList.toggle('hidden', !isCreate);
    document.getElementById('panel-lan-join').classList.toggle('hidden', isCreate);
  }

  async _populateLanHostModal(code) {
    document.getElementById('lan-created-box').classList.remove('hidden');
    document.getElementById('lan-room-code').textContent = code;

    const isLocalLoopback =
      !isNativeAppRuntime() &&
      ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
    const lanInfo = isLocalLoopback ? await this.lan.fetchLanInfo() : null;
    const joinUrl = resolveShareJoinUrl({ game: 'maze', code, lanInfo });
    document.getElementById('lan-join-url').textContent = joinUrl;

    try {
      const qrDataUrl = await QRCode.toDataURL(joinUrl, {
        width: 172,
        margin: 1,
        color: { dark: '#2c2a3a', light: '#ffffff' }
      });
      document.getElementById('lan-qr-img').src = qrDataUrl;
    } catch {
      // ignore
    }
  }

  async _onLanCreated(msg) {
    this.lanActive = true;
    this.lanPeerReconnecting = false;
    await this._populateLanHostModal(msg.code);

    if (msg.lastSnap && !this.engine.state) {
      this._restoreSnapIntoGame(msg.lastSnap, true);
      return;
    }

    if (msg.rejoined && this.currentScreen === 'game' && this.engine.state) {
      this._syncLanStatusBar();
      this._resizeCanvas();
      this.voice.speak(`已重新连回房间 ${msg.code}，等待伙伴加入！`, { priority: true });
      return;
    }

    document.getElementById('lan-host-status').textContent = '等待另一台设备扫码或输入房间号加入…';
    document.getElementById('btn-lan-start-play').disabled = true;
    this._syncLanStatusBar();
    this.sfx.star(1);
  }

  _restoreSnapIntoGame(snap, isResume = true) {
    if (!snap) return;
    document.getElementById('modal-lan-room').classList.add('hidden');
    document.getElementById('modal-victory').classList.add('hidden');
    document.getElementById('modal-tutorial').classList.add('hidden');
    this._clearWalkQueue();
    this.selectedMode = '2p';
    this.isEndless = !!snap.level.isEndless;
    if (!this.isEndless && snap.level.id) {
      this.currentLevelIndex = Math.max(0, snap.level.id - 1);
    }
    this.engine.applySnapshot(snap);
    this.showScreen('game');
    this._applyResponsiveZoomDefault();
    this.renderer.snapCamera();
    this._resizeCanvas();
    this._syncLanStatusBar();
    this._updateHUD();
    document.getElementById('hud-level-badge').textContent = snap.level.isEndless
      ? snap.level.name
      : `第 ${snap.level.id} 关`;
    this.voice.speak(
      isResume ? '已无感连回原房间，继续和伙伴闯关啦！' : snap.level.introVoice || '出发啦！',
      { priority: true, clipKey: isResume ? undefined : 'level_start' }
    );
  }

  _onLanJoined(msg) {
    this.lanActive = true;
    this.lanPeerReconnecting = false;
    const roleLabel = msg.role === 'youyou' ? '👦 佑佑' : '👨 爸爸';
    if (msg.lastSnap) {
      this._restoreSnapIntoGame(msg.lastSnap, true);
      return;
    }
    document.getElementById('lan-join-status').textContent = `已加入房间 ${msg.code}！你操控：${roleLabel}，等待房主开始…`;
    this._syncLanStatusBar();
    this.sfx.star(2);
  }

  _onLanRejoined(msg) {
    this.lanActive = true;
    this.lanPeerReconnecting = false;
    this.selectedMode = '2p';
    if (msg.lastSnap && !this.lan.isHost) {
      this._restoreSnapIntoGame(msg.lastSnap, true);
      return;
    }
    this._syncLanStatusBar();
    this._resizeCanvas();
    this.sfx.rescue();
    this.voice.speak(`已无缝连回房间 ${msg.code}！`, { key: 'lan-back', cooldownMs: 2500, priority: true });
  }

  _onLanReady() {
    this.lanActive = true;
    this.lanPeerReconnecting = false;
    this.selectedMode = '2p';
    const myLabel = this.lan.myRole === 'youyou' ? '👦 佑佑' : '👨 爸爸';
    this._syncLanStatusBar();
    this._resizeCanvas();

    if (this.lan.isHost && this.currentScreen === 'game' && this.engine.state) {
      document.getElementById('modal-lan-room').classList.add('hidden');
      this.lan.relay({ kind: 'start_level', snap: this.engine.serializeState(), resumed: true });
      this.sfx.rescue();
      this.voice.speak('欢迎回来！伙伴重新加入房间啦，继续一起闯关吧！', {
        key: 'lan-ready-back',
        cooldownMs: 2500,
        priority: true
      });
      return;
    }

    this.sfx.rescue();
    this.voice.speak(`联机成功啦！你来操控${myLabel}，一起出发吧！`, { priority: true });

    if (this.lan.isHost) {
      document.getElementById('lan-host-status').textContent = '🎉 伙伴已加入！点击下方按钮立即开始！';
      document.getElementById('btn-lan-start-play').disabled = false;
    } else {
      document.getElementById('lan-join-status').textContent = `🎉 已连接！你操控 ${myLabel}，房主正在打开迷宫…`;
    }
  }

  _onLanRelay(payload) {
    if (!payload) return;

    if (payload.kind === 'start_level' && !this.lan.isHost) {
      this._restoreSnapIntoGame(payload.snap, !!payload.resumed);
      return;
    }

    if (payload.kind === 'state_sync' && !this.lan.isHost) {
      this.engine.applySnapshot(payload.snap);
      return;
    }

    if (payload.kind === 'event_fx' && !this.lan.isHost) {
      if (payload.fxType === 'sfx') {
        const fn = this.sfx[payload.payload.name];
        if (typeof fn === 'function') fn.call(this.sfx, payload.payload.arg);
      } else if (payload.fxType === 'voice') {
        this.voice.speak(payload.payload.text, payload.payload.opts);
      } else if (payload.fxType === 'victory') {
        this._clearWalkQueue();
        this._onVictory(payload.payload.totalStars);
      }
      return;
    }

    if (payload.kind === 'guest_input' && this.lan.isHost) {
      const guestRole = this.lan.myRole === 'youyou' ? 'baba' : 'youyou';
      if (payload.action === 'move') {
        this.engine.tryMovePlayer(guestRole, payload.dir);
      } else if (payload.action === 'fire') {
        this.engine.fireBlaster(guestRole, payload.preferredTarget || null);
      } else if (payload.action === 'hint') {
        this.engine.triggerHint();
      } else if (payload.action === 'next_level') {
        document.getElementById('modal-victory').classList.add('hidden');
        this._triggerNextLevel();
        return;
      } else if (payload.action === 'restart_level') {
        document.getElementById('modal-victory').classList.add('hidden');
        this._triggerRestartLevel();
        return;
      } else if (payload.action === 'skip_level') {
        document.getElementById('modal-victory').classList.add('hidden');
        this._triggerSkipLevel();
        return;
      }
      this.lan.relay({ kind: 'state_sync', snap: this.engine.serializeState() });
      return;
    }

    if (payload.kind === 'chat_cheer') {
      this.sfx.star(3);
      this.voice.speak(payload.text, { priority: true });
    }
  }

  _sendLanCheer(text) {
    if (!this.lanActive || !this.lan.peerReady) return;
    this.sfx.star(2);
    this.lan.relay({ kind: 'chat_cheer', text });
  }

  _onLanPeerReconnecting() {
    if (!this.lanActive) return;
    this.lanPeerReconnecting = true;
    this._syncLanStatusBar();
  }

  _onLanPeerBack() {
    if (!this.lanActive) return;
    this.lanPeerReconnecting = false;
    this._syncLanStatusBar();
    if (this.lan.isHost && this.currentScreen === 'game' && this.engine.state) {
      this.lan.relay({ kind: 'start_level', snap: this.engine.serializeState(), resumed: true });
    }
  }

  async _onLanPeerLeft(msg) {
    if (!this.lanActive) return;
    this.lanPeerReconnecting = false;
    this.selectedMode = '2p';
    if (msg?.promotedToHost && this.lan.roomCode) {
      await this._populateLanHostModal(this.lan.roomCode);
    }
    const code = this.lan.roomCode || '';
    document.getElementById('lan-host-status').textContent =
      `伙伴暂时离开，房间 ${code} 保持开启，随时可重新加入！`;
    document.getElementById('btn-lan-start-play').disabled = true;

    this._syncLanStatusBar();
    this._resizeCanvas();
    this.voice.speak(`伙伴暂时离开啦，房间 ${code} 还保留着，随时可以回来继续玩哦！`, { priority: true });
  }

  _onLanReconnecting(code) {
    if (!this.lanActive) return;
    this._syncLanStatusBar();
    this.voice.speak(`网络暂时断开，正在自动重连房间 ${code}…`, {
      key: 'lan-reconnect',
      cooldownMs: 6000,
      priority: true
    });
  }

  _onLanClosed() {
    if (!this.lanActive) return;
    this.lanActive = false;
    this.lanPeerReconnecting = false;
    this._syncLanStatusBar();
    this._resizeCanvas();
    this.voice.speak('房间连接已结束，如要继续联机请重新创建或加入房间。', { priority: true });
  }

  _onLanError(message) {
    document.getElementById('lan-host-status').textContent = message;
    document.getElementById('lan-join-status').textContent = message;
  }

  _leaveLanIfActive() {
    if (this.lanActive || this.lan.roomCode) {
      this.lan.leaveRoom();
      this.lanActive = false;
      this.lanPeerReconnecting = false;
      this._syncLanStatusBar();
    }
  }

  _syncLanStatusBar() {
    const bar = document.getElementById('lan-status-bar');
    const leaveBtn = document.getElementById('btn-lan-leave');
    const barText = document.getElementById('lan-bar-text');
    const cheerBtn = document.getElementById('btn-cheer-heart');
    if (this.lanActive && this.lan.roomCode) {
      if (!this.lan.connected) {
        barText.textContent = `🔄 ${this.lan.roomCode} 重连中`;
      } else if (this.lanPeerReconnecting) {
        barText.textContent = `🟡 ${this.lan.roomCode} 重连中`;
      } else if (!this.lan.peerReady) {
        barText.textContent = `📡 ${this.lan.roomCode} · 等伙伴`;
      } else {
        barText.textContent = `📡 ${this.lan.roomCode}`;
      }
      cheerBtn.classList.toggle('hidden', !this.lan.peerReady);
      bar.classList.remove('hidden');
      leaveBtn.classList.remove('hidden');
    } else {
      bar.classList.add('hidden');
      leaveBtn.classList.add('hidden');
    }
  }

  _syncCostumeLabels() {
    const yObj = YOUYOU_COSTUMES.find((c) => c.key === this.saveData.youyouCostume) || YOUYOU_COSTUMES[0];
    const bObj = BABA_COSTUMES.find((c) => c.key === this.saveData.babaCostume) || BABA_COSTUMES[0];
    document.getElementById('label-costume-youyou').textContent = yObj.name;
    document.getElementById('label-costume-baba').textContent = bObj.name;
  }

  _syncParentToggle() {
    document.getElementById('toggle-parent-unlock').checked = !!this.saveData.parentUnlock;
  }

  syncGlobalAudio() {
    this._syncMuteButton();
    this._syncBgmButton();
  }

  _syncMuteButton() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.sfx.setMuted(this.saveData.muted);
    this.bgm.setMuted(this.saveData.muted);
    this.voice.setMuted(this.saveData.muted);
    const btn = document.getElementById('btn-toggle-mute');
    if (btn) btn.textContent = effectiveMuted ? '🔇' : '🔈';
  }

  _syncBgmButton() {
    this.bgm.setEnabled(this.saveData.bgmEnabled);
    const effectiveOn = this.saveData.bgmEnabled && globalAudioSettings.isMusicAllowed();
    const btn = document.getElementById('btn-toggle-bgm');
    if (btn) btn.textContent = effectiveOn ? '🎵 音乐开' : '🎵 音乐关';
  }

  _syncLevelModeTabs() {
    document.getElementById('btn-levels-mode-1p').classList.toggle('mode-tab--active', this.selectedMode === '1p');
    document.getElementById('btn-levels-mode-2p').classList.toggle('mode-tab--active', this.selectedMode === '2p');
  }

  _shouldDefaultZoomFollow() {
    return false;
  }

  _syncZoomButton() {
    const btn = document.getElementById('btn-toggle-zoom');
    if (btn) btn.classList.toggle('btn-zoom--active', this.zoomFollow);
    this.renderer.setZoomFollow(this.zoomFollow);
  }

  _applyResponsiveZoomDefault() {
    if (this.zoomUserOverridden) return;
    this.zoomFollow = this._shouldDefaultZoomFollow();
    this._syncZoomButton();
  }

  _resizeCanvas() {
    const s = this.engine.state;
    if (!s) return;
    this.renderer.resizeForGrid(s.rows, s.cols);
  }

  _renderLevels() {
    renderLevelMap(document.getElementById('levels-container'), this.saveData, (idx) => {
      this.isEndless = false;
      this.startLevel(idx);
    });
  }

  showScreen(name) {
    this.currentScreen = name;
    this._clearWalkQueue();
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${name}`).classList.add('screen--active');
    if (name === 'home') {
      const startBtn = document.getElementById('btn-start-1p');
      if (startBtn) {
        const nextLvl = Math.min(LEVELS.length, Math.max(1, this.saveData.unlockedLevel || 1));
        const cleared = Object.keys(this.saveData.starsByLevel || {}).length;
        const strongEl = startBtn.querySelector('strong');
        const smallEl = startBtn.querySelector('small');
        if (strongEl && (nextLvl > 1 || cleared > 0)) {
          strongEl.textContent = `继续第 ${nextLvl} 关单人闯关（佑佑救爸爸）`;
        }
        if (smallEl && cleared > 0) {
          smallEl.textContent = `已通关 ${cleared}/${LEVELS.length} 关 · 救出泡泡里的爸爸，下次接着玩`;
        }
      }
    } else if (name === 'levels') {
      this._syncLevelModeTabs();
      this._renderLevels();
    } else if (name === 'game' && this.engine.state) {
      this._applyResponsiveZoomDefault();
      this._resizeCanvas();
    }
  }

  startEndlessRound(keepCurrent = false) {
    this.isEndless = true;
    if (!keepCurrent || !this.currentEndlessLevel) {
      this.currentEndlessLevel = generateEndlessLevel(this.endlessRound);
    }
    this._startWithLevelDef(this.currentEndlessLevel);
  }

  startLevel(levelIdx) {
    this.isEndless = false;
    this.currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
    this._startWithLevelDef(LEVELS[this.currentLevelIndex]);
  }

  _startWithLevelDef(levelDef) {
    if (this.lanActive) {
      this.selectedMode = '2p';
    }
    this.localActiveActor = 'youyou';
    this._lastSyncSig = '';
    this.renderer.clearConfetti();
    this._clearWalkQueue();
    this.engine.loadLevel(levelDef, {
      mode: this.selectedMode,
      youyouCostume: this.saveData.youyouCostume,
      babaCostume: this.saveData.babaCostume
    });

    document.getElementById('modal-victory').classList.add('hidden');
    document.getElementById('modal-tutorial').classList.add('hidden');
    this.showScreen('game');
    this._applyResponsiveZoomDefault();
    this.renderer.snapCamera();
    this._resizeCanvas();
    this._syncLanStatusBar();
    this._updateHUD();

    document.getElementById('hud-level-badge').textContent = levelDef.isEndless
      ? levelDef.name
      : `第 ${levelDef.id} 关`;

    if (this._isLanHost()) {
      this.lan.relay({ kind: 'start_level', snap: this.engine.serializeState() });
    }

    const chap = this.engine.state.chapter;
    if (!levelDef.isEndless && !this.saveData.seenChapters[chap.id]) {
      this.saveData.seenChapters[chap.id] = true;
      this.storage.save(this.saveData);
      document.getElementById('tutorial-emoji').textContent = chap.tutorial.emoji;
      document.getElementById('tutorial-title').textContent = chap.tutorial.title;
      document.getElementById('tutorial-desc').textContent = chap.tutorial.desc;
      document.getElementById('modal-tutorial').classList.remove('hidden');
      this.voice.speak(`${chap.tutorial.title} ${chap.tutorial.desc}`, { priority: true, clipKey: 'level_start' });
    } else {
      this.voice.speak(levelDef.introVoice, { priority: true, clipKey: 'level_start' });
    }
  }

  _renderPotionDropsHtml(water, maxWater) {
    const full = '<span class="hud-drop-dot hud-drop-dot--full"></span>'.repeat(water);
    const empty = '<span class="hud-drop-dot hud-drop-dot--empty"></span>'.repeat(
      Math.max(0, maxWater - water)
    );
    return `<span class="hud-drop-row">${full}${empty}</span>`;
  }

  _updateHUD() {
    const s = this.engine.state;
    if (!s) return;
    const y = s.youyou;
    const b = s.baba;

    document.getElementById('hud-youyou-stars').textContent = `⭐${y.stars}`;
    document.getElementById('hud-youyou-water').innerHTML = this._renderPotionDropsHtml(y.water, y.maxWater);

    const keyBadge = document.getElementById('hud-key-badge');
    if (s.keyItem) {
      keyBadge.classList.remove('hidden');
      keyBadge.classList.toggle('hud-chip--key-unlocked', !!s.hasKey);
      keyBadge.textContent = s.hasKey ? '🔑已解锁' : '🔒找钥匙';
    } else {
      keyBadge.classList.add('hidden');
    }

    const yChip = document.getElementById('hud-youyou');
    const bChip = document.getElementById('hud-baba');
    const showLocalSelect = s.mode === '2p' && !this.lanActive;
    yChip.classList.toggle('hud-chip--selected', showLocalSelect && this.localActiveActor === 'youyou');
    bChip.classList.toggle('hud-chip--selected', showLocalSelect && this.localActiveActor === 'baba');
    yChip.classList.toggle('hud-chip--clickable', showLocalSelect);
    bChip.classList.toggle('hud-chip--clickable', showLocalSelect);

    const teamGunStars = this.engine.getEffectiveGunStars('youyou');
    const yFused = this.engine.hasSuperDrill('youyou');
    const yGun = document.getElementById('hud-youyou-gun');
    const yDrill = document.getElementById('hud-youyou-drill');
    if (yFused) {
      yGun.classList.add('hidden');
      yDrill.textContent = '⚡超级电钻';
      yDrill.classList.add('hud-chip-drill--super');
      yDrill.classList.remove('hidden');
    } else {
      yDrill.classList.remove('hud-chip-drill--super');
      if (y.hasGun) {
        yGun.textContent = teamGunStars >= 3 ? '🔫满级' : '🔫';
        yGun.classList.remove('hidden');
      } else {
        yGun.classList.add('hidden');
      }
      if (y.hasDrill) {
        yDrill.textContent = '🪛电钻';
        yDrill.classList.remove('hidden');
      } else {
        yDrill.classList.add('hidden');
      }
    }

    const bStats = document.getElementById('hud-baba-stats');
    const bTag = document.getElementById('hud-baba-tag');

    if (s.mode === '1p') {
      bStats.classList.add('hidden');
      bTag.classList.remove('hidden');
      bTag.textContent = s.dadRescued ? '🤝已救' : '🫧待救';
    } else {
      bTag.classList.add('hidden');
      bStats.classList.remove('hidden');
      document.getElementById('hud-baba-stars').textContent = `⭐${b.stars}`;
      document.getElementById('hud-baba-water').innerHTML = this._renderPotionDropsHtml(b.water, b.maxWater);
      const bFused = this.engine.hasSuperDrill('baba');
      const bGun = document.getElementById('hud-baba-gun');
      const bDrill = document.getElementById('hud-baba-drill');
      if (bFused) {
        bGun.classList.add('hidden');
        bDrill.textContent = '⚡超级电钻';
        bDrill.classList.add('hud-chip-drill--super');
        bDrill.classList.remove('hidden');
      } else {
        bDrill.classList.remove('hud-chip-drill--super');
        if (b.hasGun) {
          bGun.textContent = teamGunStars >= 3 ? '🔫满级' : '🔫';
          bGun.classList.remove('hidden');
        } else {
          bGun.classList.add('hidden');
        }
        if (b.hasDrill) {
          bDrill.textContent = '🪛电钻';
          bDrill.classList.remove('hidden');
        } else {
          bDrill.classList.add('hidden');
        }
      }
    }
  }

  _computeSyncSig(s) {
    if (!s) return '';
    const mon = (s.monsters || []).map((m) => `${m.r},${m.c},${m.hp}`).join(';');
    const pCount = (s.projectiles || []).length;
    const tCount = Object.keys(s.portalTransfers || {}).length;
    return [
      s.youyou.r,
      s.youyou.c,
      s.youyou.dir,
      s.youyou.water,
      s.youyou.stars,
      s.youyou.hasGun ? 1 : 0,
      s.youyou.hasDrill ? 1 : 0,
      s.baba.r,
      s.baba.c,
      s.baba.dir,
      s.baba.water,
      s.baba.stars,
      s.baba.hasGun ? 1 : 0,
      s.baba.hasDrill ? 1 : 0,
      s.hasKey ? 1 : 0,
      s.redSpikesOff ? 1 : 0,
      s.blueSpikesOff ? 1 : 0,
      s.extinguishedVolcanoes ? s.extinguishedVolcanoes.size : 0,
      s.won ? 1 : 0,
      pCount,
      tCount,
      mon
    ].join('|');
  }

  _onVictory(totalStars) {
    this.renderer.triggerConfetti();
    const s = this.engine.state;
    const shownStars = Math.max(1, totalStars);

    if (!s.level.isEndless) {
      const prev = this.saveData.starsByLevel[s.level.id] || 0;
      this.saveData.starsByLevel[s.level.id] = Math.max(prev, totalStars);
      if (s.level.id >= this.saveData.unlockedLevel && s.level.id < LEVELS.length) {
        this.saveData.unlockedLevel = s.level.id + 1;
      }
      this.storage.save(this.saveData);
    }

    document.getElementById('victory-stars').textContent = '⭐'.repeat(shownStars) + '☆'.repeat(3 - shownStars);
    const isLast = !s.level.isEndless && this.currentLevelIndex + 1 >= LEVELS.length;
    document.getElementById('victory-title').textContent = isLast
      ? '全关卡通关！超级大英雄！'
      : '太棒啦！佑佑和爸爸一起到达终点！';
    document.getElementById('victory-desc').textContent = s.level.isEndless
      ? `你们闯过了随机迷宫第 ${this.endlessRound} 关，一共收集到 ${totalStars} 颗星星！`
      : `本关收集到 ${totalStars} 颗星星，${
          isLast ? '爸爸为佑佑鼓掌！还可以去无限迷宫继续冒险哦！' : '准备去下一关继续大冒险吧！'
        }`;

    document.getElementById('btn-victory-next').textContent = isLast ? '🗺️ 回到地图' : '🚀 下一关';
    document.getElementById('btn-victory-replay').classList.remove('hidden');
    document.getElementById('btn-victory-next').classList.remove('hidden');

    setTimeout(() => {
      if (this.currentScreen === 'game' && this.engine.state && this.engine.state.won) {
        document.getElementById('modal-victory').classList.remove('hidden');
      }
    }, 420);
  }

  _startLoop() {
    if (this._rafId !== null || !this.active) return;
    const tick = (now) => {
      this._rafId = null;
      if (!this.active) {
        this.lastTime = 0;
        return;
      }

      const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
      this.lastTime = now;

      if (this.currentScreen === 'home') {
        drawCharacterPreview(
          document.getElementById('preview-youyou'),
          'youyou',
          this.saveData.youyouCostume,
          now
        );
        drawCharacterPreview(
          document.getElementById('preview-baba'),
          'baba',
          this.saveData.babaCostume,
          now
        );
      } else if (this.currentScreen === 'game' && this.engine.state) {
        if (this.walkQueue.length > 0 && !this.engine.state.won) {
          this.walkAccum += dt;
          if (this.walkAccum >= 0.125) {
            this.walkAccum = 0;
            this._advanceWalkStep(this._getActiveActor());
          }
        }

        if (this._isLanGuest()) {
          this.engine.updateVisualsOnly(dt);
        } else {
          this.engine.update(dt);
          if (this._isLanHost()) {
            this.lanSyncAccum += dt;
            const sNow = this.engine.state;
            const sig = this._computeSyncSig(sNow);
            const activeMotion =
              (sNow.projectiles && sNow.projectiles.length > 0) ||
              Object.keys(sNow.portalTransfers || {}).length > 0;
            const dirty = sig !== this._lastSyncSig || activeMotion;
            if ((dirty && this.lanSyncAccum >= 0.12) || this.lanSyncAccum >= 1.5) {
              this.lanSyncAccum = 0;
              this._lastSyncSig = sig;
              this.lan.relay({ kind: 'state_sync', snap: this.engine.serializeState() });
            }
          }
        }
        this.renderer.render(this.engine.state, now, this.walkTarget, this.walkQueue, this._getActiveActor());
      }

      if (this.active) {
        this._rafId = requestAnimationFrame(tick);
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }
}
