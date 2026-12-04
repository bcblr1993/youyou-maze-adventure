import { YOUYOU_COSTUMES, BABA_COSTUMES, GUN_TIERS } from '../core/constants.js';
import { createDefaultSave, GameStorage } from '../core/storage.js';
import { GameEngine } from '../core/gameEngine.js';
import { LEVELS } from '../levels/levels.js';
import { generateEndlessLevel } from '../levels/endlessGenerator.js';
import { SoundFX } from '../audio/soundFx.js';
import { VoiceGuide } from '../audio/voiceGuide.js';
import { MazeRenderer, drawCharacterPreview } from '../render/mazeRenderer.js';
import { renderLevelMap } from './mapView.js';

export class AppController {
  constructor() {
    this.storage = new GameStorage();
    this.saveData = this.storage.load();

    this.sfx = new SoundFX();
    this.voice = new VoiceGuide((text) => {
      const el = document.getElementById('voice-text');
      if (el) el.textContent = text;
    });

    this.canvas = document.getElementById('game-canvas');
    this.renderer = new MazeRenderer(this.canvas);
    this.engine = new GameEngine((type, payload) => this._handleEngineEvent(type, payload));

    this.currentScreen = 'home';
    this.selectedMode = '1p';
    this.currentLevelIndex = 0;
    this.endlessRound = 1;
    this.isEndless = false;
    this.currentEndlessLevel = null;
    this.showTouchPads = this._isTouchDevice();

    this.lastTime = 0;
    this.touchStart = null;

    this._bindUI();
    this._bindInput();
    this._syncCostumeLabels();
    this._syncParentToggle();
    this._syncMuteButton();
    this._startLoop();
  }

  _isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
  }

  _unlockAudio() {
    this.sfx.unlock();
    this.voice.unlock();
  }

  _handleEngineEvent(type, payload) {
    if (type === 'sfx') {
      const fn = this.sfx[payload.name];
      if (typeof fn === 'function') fn.call(this.sfx, payload.arg);
    } else if (type === 'voice') {
      this.voice.speak(payload.text, payload.opts);
    } else if (type === 'hud') {
      this._updateHUD();
    } else if (type === 'victory') {
      this._onVictory(payload.totalStars);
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
      this.selectedMode = '1p';
      this.isEndless = false;
      const targetIdx = Math.min(LEVELS.length - 1, Math.max(0, this.saveData.unlockedLevel - 1));
      this.startLevel(targetIdx);
    });

    document.getElementById('btn-start-2p').addEventListener('click', () => {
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
      this.startEndlessRound();
    });

    document.getElementById('btn-home-voice').addEventListener('click', () => {
      this.voice.speak(
        '欢迎来到佑佑救爸爸大冒险！火山挡路时要去水池打水浇灭它，收集星星能多装水桶和升级玩具手枪！单人模式佑佑去救泡泡里的爸爸，双人模式爸爸和佑佑一起冲向终点！',
        { priority: true }
      );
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

    document.getElementById('btn-game-home').addEventListener('click', () => this.showScreen('home'));
    document.getElementById('btn-game-levels').addEventListener('click', () => this.showScreen('levels'));
    document.getElementById('btn-hint').addEventListener('click', () => this.engine.triggerHint());
    document.getElementById('btn-replay-voice').addEventListener('click', () => this.voice.repeatLast());
    document.getElementById('btn-toggle-mute').addEventListener('click', () => {
      this.saveData.muted = !this.saveData.muted;
      this.storage.save(this.saveData);
      this._syncMuteButton();
    });
    document.getElementById('btn-toggle-pads').addEventListener('click', () => {
      this.showTouchPads = !this.showTouchPads;
      this._syncTouchPads();
    });
    document.getElementById('btn-restart-level').addEventListener('click', () => {
      if (this.isEndless) this.startEndlessRound(true);
      else this.startLevel(this.currentLevelIndex);
    });

    document.getElementById('btn-tutorial-voice').addEventListener('click', () => this.voice.repeatLast());
    document.getElementById('btn-tutorial-ok').addEventListener('click', () => {
      document.getElementById('modal-tutorial').classList.add('hidden');
      const s = this.engine.state;
      if (s && s.level.introVoice) {
        this.voice.speak(s.level.introVoice, { priority: true });
      }
    });

    document.getElementById('btn-victory-replay').addEventListener('click', () => {
      document.getElementById('modal-victory').classList.add('hidden');
      if (this.isEndless) this.startEndlessRound(true);
      else this.startLevel(this.currentLevelIndex);
    });

    document.getElementById('btn-victory-next').addEventListener('click', () => {
      document.getElementById('modal-victory').classList.add('hidden');
      if (this.isEndless) {
        this.endlessRound += 1;
        this.startEndlessRound();
      } else if (this.currentLevelIndex + 1 < LEVELS.length) {
        this.startLevel(this.currentLevelIndex + 1);
      } else {
        this.showScreen('levels');
      }
    });

    document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.engine.tryMovePlayer(btn.dataset.player, btn.dataset.dir);
      });
    });

    document.getElementById('btn-fire-youyou').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.engine.fireBlaster('youyou');
    });
    document.getElementById('btn-fire-baba').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.engine.fireBlaster('baba');
    });
  }

  _bindInput() {
    window.addEventListener('keydown', (e) => {
      const s = this.engine.state;
      if (this.currentScreen !== 'game' || !s || s.won) return;
      const modalOpen =
        !document.getElementById('modal-tutorial').classList.contains('hidden') ||
        !document.getElementById('modal-victory').classList.contains('hidden');
      if (modalOpen) return;

      const key = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'ArrowUp') this.engine.tryMovePlayer('youyou', 'up');
      else if (key === 'ArrowDown') this.engine.tryMovePlayer('youyou', 'down');
      else if (key === 'ArrowLeft') this.engine.tryMovePlayer('youyou', 'left');
      else if (key === 'ArrowRight') this.engine.tryMovePlayer('youyou', 'right');
      else if (key === ' ' || key === 'Enter') this.engine.fireBlaster('youyou');

      const lower = key.toLowerCase();
      const target = s.mode === '2p' ? 'baba' : 'youyou';
      if (lower === 'w') this.engine.tryMovePlayer(target, 'up');
      else if (lower === 's') this.engine.tryMovePlayer(target, 'down');
      else if (lower === 'a') this.engine.tryMovePlayer(target, 'left');
      else if (lower === 'd') this.engine.tryMovePlayer(target, 'right');
      else if (lower === 'e' || key === 'Shift') this.engine.fireBlaster(target);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const s = this.engine.state;
      if (this.currentScreen !== 'game' || !s || s.won) return;
      this.touchStart = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const s = this.engine.state;
      if (this.currentScreen !== 'game' || !s || s.won || !this.touchStart) return;
      const dx = e.clientX - this.touchStart.x;
      const dy = e.clientY - this.touchStart.y;
      const dist = Math.hypot(dx, dy);
      this.touchStart = null;

      if (dist > 26) {
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        this.engine.tryMovePlayer('youyou', dir);
        return;
      }

      const tile = this.renderer.screenToTile(e.clientX, e.clientY);
      if (tile.r < 0 || tile.r >= s.rows || tile.c < 0 || tile.c >= s.cols) return;

      const clickedMonster = s.monsters.find((m) => m.hp > 0 && m.r === tile.r && m.c === tile.c);
      if (clickedMonster && s.youyou.hasGun) {
        this.engine.fireBlaster('youyou', clickedMonster);
        return;
      }
      this.engine.stepTowardTile('youyou', tile.r, tile.c);
    });

    window.addEventListener('resize', () => {
      if (this.currentScreen === 'game' && this.engine.state) {
        this.renderer.resizeForGrid(this.engine.state.rows, this.engine.state.cols);
      }
    });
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

  _syncMuteButton() {
    this.sfx.setMuted(this.saveData.muted);
    this.voice.setMuted(this.saveData.muted);
    document.getElementById('btn-toggle-mute').textContent = this.saveData.muted ? '🔇 已静音' : '🔈 声音开';
  }

  _syncLevelModeTabs() {
    document.getElementById('btn-levels-mode-1p').classList.toggle('mode-tab--active', this.selectedMode === '1p');
    document.getElementById('btn-levels-mode-2p').classList.toggle('mode-tab--active', this.selectedMode === '2p');
  }

  _syncTouchPads() {
    const s = this.engine.state;
    const show = this.showTouchPads;
    document.getElementById('pad-youyou').classList.toggle('hidden', !show);
    document.getElementById('pad-baba').classList.toggle('hidden', !(show && s && s.mode === '2p'));
  }

  _renderLevels() {
    renderLevelMap(document.getElementById('levels-container'), this.saveData, (idx) => {
      this.isEndless = false;
      this.startLevel(idx);
    });
  }

  showScreen(name) {
    this.currentScreen = name;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${name}`).classList.add('screen--active');
    if (name === 'levels') {
      this._syncLevelModeTabs();
      this._renderLevels();
    } else if (name === 'game' && this.engine.state) {
      this.renderer.resizeForGrid(this.engine.state.rows, this.engine.state.cols);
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
    const state = this.engine.loadLevel(levelDef, {
      mode: this.selectedMode,
      youyouCostume: this.saveData.youyouCostume,
      babaCostume: this.saveData.babaCostume
    });

    document.getElementById('modal-victory').classList.add('hidden');
    document.getElementById('modal-tutorial').classList.add('hidden');
    this.showScreen('game');
    this.renderer.resizeForGrid(state.rows, state.cols);
    this._syncTouchPads();
    this._updateHUD();

    document.getElementById('hud-level-badge').textContent = levelDef.isEndless
      ? levelDef.name
      : `第 ${levelDef.id} 关 · ${levelDef.name}`;

    document.getElementById('control-hint-strip').textContent =
      this.selectedMode === '2p'
        ? '双人模式：佑佑用方向键+空格，爸爸用 WASD+E，两人要同时站上彩虹终点门哦！'
        : '单人模式：方向键或点击格子移动佑佑（有手枪时按空格发射），先救爸爸再一起去终点！';

    const chap = state.chapter;
    if (!levelDef.isEndless && !this.saveData.seenChapters[chap.id]) {
      this.saveData.seenChapters[chap.id] = true;
      this.storage.save(this.saveData);
      document.getElementById('tutorial-emoji').textContent = chap.tutorial.emoji;
      document.getElementById('tutorial-title').textContent = chap.tutorial.title;
      document.getElementById('tutorial-desc').textContent = chap.tutorial.desc;
      document.getElementById('modal-tutorial').classList.remove('hidden');
      this.voice.speak(`${chap.tutorial.title} ${chap.tutorial.desc}`, { priority: true });
    } else {
      this.voice.speak(levelDef.introVoice, { priority: true });
    }
  }

  _renderBucketVisual(water, maxWater) {
    const filled = '💧'.repeat(water);
    const empty = '🪣'.repeat(Math.max(0, maxWater - water));
    return `${filled}${empty} ${water}/${maxWater}`;
  }

  _updateHUD() {
    const s = this.engine.state;
    if (!s) return;
    const y = s.youyou;
    const b = s.baba;

    document.getElementById('hud-youyou-stars').textContent = `${'⭐'.repeat(y.stars)}${'☆'.repeat(3 - y.stars)} ${y.stars}/3`;
    document.getElementById('hud-youyou-water').textContent = this._renderBucketVisual(y.water, y.maxWater);

    const yGun = document.getElementById('hud-youyou-gun');
    const yFireBtn = document.getElementById('btn-fire-youyou');
    if (y.hasGun) {
      const tier = GUN_TIERS[Math.min(3, y.stars)];
      yGun.textContent = `🔫 ${tier.name} Lv.${tier.level}`;
      yGun.classList.remove('hidden');
      yFireBtn.classList.remove('hidden');
    } else {
      yGun.classList.add('hidden');
      yFireBtn.classList.add('hidden');
    }

    const bStats = document.getElementById('hud-baba-stats');
    const bRescue = document.getElementById('hud-baba-rescue-msg');
    const bTag = document.getElementById('hud-baba-tag');
    const bFireBtn = document.getElementById('btn-fire-baba');

    if (s.mode === '1p') {
      bStats.classList.add('hidden');
      bFireBtn.classList.add('hidden');
      bRescue.classList.remove('hidden');
      if (s.dadRescued) {
        bTag.textContent = '已救出';
        bRescue.textContent = '🎉 爸爸已跟上佑佑，一起去终点彩虹门吧！';
      } else {
        bTag.textContent = '待营救';
        bRescue.textContent = '🫧 爸爸被困在泡泡里，快去救爸爸！';
      }
    } else {
      bStats.classList.remove('hidden');
      bRescue.classList.add('hidden');
      bTag.textContent = '小队搭档';
      document.getElementById('hud-baba-stars').textContent = `${'⭐'.repeat(b.stars)}${'☆'.repeat(3 - b.stars)} ${b.stars}/3`;
      document.getElementById('hud-baba-water').textContent = this._renderBucketVisual(b.water, b.maxWater);
      const bGun = document.getElementById('hud-baba-gun');
      if (b.hasGun) {
        const tier = GUN_TIERS[Math.min(3, b.stars)];
        bGun.textContent = `🔫 ${tier.name} Lv.${tier.level}`;
        bGun.classList.remove('hidden');
        bFireBtn.classList.remove('hidden');
      } else {
        bGun.classList.add('hidden');
        bFireBtn.classList.add('hidden');
      }
    }
  }

  _onVictory(totalStars) {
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

    setTimeout(() => {
      if (this.currentScreen === 'game' && this.engine.state && this.engine.state.won) {
        document.getElementById('modal-victory').classList.remove('hidden');
      }
    }, 420);
  }

  _startLoop() {
    const tick = (now) => {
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
        this.engine.update(dt);
        this.renderer.render(this.engine.state, now);
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
