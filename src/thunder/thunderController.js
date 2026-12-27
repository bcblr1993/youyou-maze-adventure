import {
  THUNDER_W,
  THUNDER_H,
  THUNDER_STORAGE_KEY,
  BOOSTER_COSTS,
  createDefaultThunderSave,
  computeLoadoutStats,
  getSlotCatalog,
  getUpgradeCost,
  upgradeEquipment
} from './thunderConfig.js';
import { ThunderEngine } from './thunderEngine.js';
import { ThunderRenderer, drawFighterPreview } from './thunderRenderer.js';
import { ThunderAudio } from './thunderAudio.js';

import { globalAudioSettings } from '../core/audioSettings.js';

export class ThunderController {
  constructor({ onBackToHub = null } = {}) {
    this.onBackToHub = onBackToHub;
    this.active = false;
    this.screen = 'thunder-home';
    this.saveData = this._loadSave();
    this.selectedBoosters = { fireStart: false, startShield: false, extraBombs: false };
    this.hangarTab = 'fighter';

    this.audio = new ThunderAudio();
    this.canvas = document.getElementById('thunder-canvas');
    this.previewCanvas = document.getElementById('thunder-home-preview');
    this.renderer = this.canvas ? new ThunderRenderer(this.canvas) : null;
    this.engine = new ThunderEngine((type, payload) => this._onEngineEvent(type, payload));

    this.dragPointerId = null;
    this.lastClientX = 0;
    this.lastClientY = 0;
    this._lastMoveTime = 0;
    this.lastTime = 0;
    this._rafId = null;
    this._hudBarReset = false;

    this._syncAudioSettings();
    this._bindUI();
    this._bindInput();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(THUNDER_STORAGE_KEY);
      if (!raw) return createDefaultThunderSave();
      const parsed = JSON.parse(raw);
      const def = createDefaultThunderSave();
      return {
        ...def,
        ...parsed,
        loadout: { ...def.loadout, ...(parsed.loadout || {}) },
        unlocked: { ...def.unlocked, ...(parsed.unlocked || {}) },
        levels: {
          fighter: { ...def.levels.fighter, ...(parsed.levels?.fighter || {}) },
          armor: { ...def.levels.armor, ...(parsed.levels?.armor || {}) },
          sub: { ...def.levels.sub, ...(parsed.levels?.sub || {}) },
          wingman: { ...def.levels.wingman, ...(parsed.levels?.wingman || {}) }
        }
      };
    } catch {
      return createDefaultThunderSave();
    }
  }

  _save() {
    try {
      localStorage.setItem(THUNDER_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage errors
    }
  }

  activate() {
    this.active = true;
    this.showScreen('thunder-home');
    this._startLoop();
  }

  deactivate() {
    this.active = false;
    this._stopLoop();
    this.dragPointerId = null;
    this.audio.stopBgm();
    if (this.engine.state && !this.engine.state.gameOver) {
      this.engine.setPaused(true);
    }
  }

  pauseForRest() {
    this.dragPointerId = null;
    this.engine.heldDirs?.clear?.();
    this.audio.stopBgm();
    if (this.engine.state && !this.engine.state.gameOver) {
      this.engine.setPaused(true);
    }
  }

  showScreen(id) {
    this.screen = id;
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById(`screen-${id}`)?.classList.add('screen--active');
    if (id === 'thunder-home') {
      this.audio.stopBgm();
      this._renderHome();
    } else if (id === 'thunder-game') {
      this.renderer?.resize();
    }
  }

  syncGlobalAudio() {
    this._syncAudioSettings();
    if (this.active && this.screen === 'thunder-game' && !this.engine.state?.paused) {
      if (globalAudioSettings.isMusicAllowed() && !this.saveData.muted) {
        this.audio.startBgm();
      } else {
        this.audio.stopBgm();
      }
    }
  }

  _syncAudioSettings() {
    const effectiveMuted = this.saveData.muted || !globalAudioSettings.isSoundAllowed();
    this.audio.setMuted(this.saveData.muted);
    this.audio.setBgmEnabled(this.saveData.bgmEnabled);
    const muteBtn = document.getElementById('btn-thunder-mute');
    if (muteBtn) muteBtn.textContent = effectiveMuted ? '🔇' : '🔊';
  }

  _renderHome() {
    const stats = computeLoadoutStats(this.saveData);
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('thunder-home-gold', `🪙 ${this.saveData.gold}`);
    set('thunder-home-power', `⚡ 战力 ${stats.combatPower}`);
    set('thunder-home-best', `🏆 最高 ${this.saveData.highScore.toLocaleString()}`);
    set('thunder-home-stage', `🌌 最远第 ${this.saveData.bestStage} 宙域`);

    set('thunder-slot-fighter', `${stats.fighter.name} Lv.${stats.fighterLevel}`);
    set('thunder-slot-armor', `${stats.armor.name} Lv.${stats.armorLevel}`);
    set('thunder-slot-sub', `${stats.sub.name} Lv.${stats.subLevel}`);
    set('thunder-slot-wingman', `${stats.wingman.name} Lv.${stats.wingmanLevel}`);

    document.querySelectorAll('[data-thunder-booster]').forEach((btn) => {
      const key = btn.getAttribute('data-thunder-booster');
      const cost = BOOSTER_COSTS[key] || 0;
      const on = !!this.selectedBoosters[key];
      btn.classList.toggle('thunder-booster--active', on);
      btn.disabled = !on && this.saveData.gold < cost;
    });
  }

  _renderHangar() {
    const goldEl = document.getElementById('thunder-hangar-gold');
    if (goldEl) goldEl.textContent = `🪙 金币 ${this.saveData.gold}`;
    const stats = computeLoadoutStats(this.saveData);
    const cpEl = document.getElementById('thunder-hangar-cp');
    if (cpEl) cpEl.textContent = `⚡ 总战力 ${stats.combatPower}`;

    document.querySelectorAll('[data-hangar-tab]').forEach((tab) => {
      tab.classList.toggle('mode-tab--active', tab.getAttribute('data-hangar-tab') === this.hangarTab);
    });

    const list = document.getElementById('thunder-hangar-list');
    if (!list) return;
    list.innerHTML = '';

    const slot = this.hangarTab;
    const catalog = getSlotCatalog(slot);
    const unlocked = this.saveData.unlocked[slot] || [];
    const equippedId = this.saveData.loadout[slot];

    for (const item of Object.values(catalog)) {
      const isUnlocked = unlocked.includes(item.id);
      const isEquipped = equippedId === item.id;
      const level = this.saveData.levels[slot]?.[item.id] || 1;
      const cost = isUnlocked ? getUpgradeCost(level) : item.unlockCost;
      const canAfford = this.saveData.gold >= cost;

      const card = document.createElement('div');
      card.className = `thunder-equip-card ${isEquipped ? 'thunder-equip-card--equipped' : ''}`;
      card.innerHTML = `
        <div class="thunder-equip-top">
          <div>
            <div class="thunder-equip-name" style="color:${item.color}">${item.name} ${isUnlocked ? `<span>Lv.${level}</span>` : ''}</div>
            <div class="thunder-equip-sub">${item.subtitle}</div>
          </div>
          ${isEquipped ? '<span class="thunder-equipped-tag">出战中</span>' : ''}
        </div>
        <p class="thunder-equip-desc">${item.desc}</p>
        <div class="thunder-equip-actions">
          ${
            isUnlocked
              ? `<button type="button" class="btn btn-secondary btn-sm thunder-btn-equip" ${isEquipped ? 'disabled' : ''}>${isEquipped ? '已装备' : '装备出战'}</button>
                 <button type="button" class="btn btn-warm btn-sm thunder-btn-upgrade" ${!canAfford || level >= 60 ? 'disabled' : ''}>${level >= 60 ? '已满级' : `升级 🪙${cost}`}</button>`
              : `<button type="button" class="btn btn-hero btn-hero--youyou btn-sm thunder-btn-upgrade" ${!canAfford ? 'disabled' : ''}>解锁 🪙${cost}</button>`
          }
        </div>
      `;

      card.querySelector('.thunder-btn-equip')?.addEventListener('click', () => {
        this.saveData.loadout[slot] = item.id;
        this._save();
        this.audio.play('thunderPowerUp');
        this._renderHangar();
        this._renderHome();
      });

      card.querySelector('.thunder-btn-upgrade')?.addEventListener('click', () => {
        const res = upgradeEquipment(this.saveData, slot, item.id);
        if (res.ok) {
          this._save();
          this.audio.play('thunderPowerUp');
          this._renderHangar();
          this._renderHome();
        }
      });

      list.appendChild(card);
    }
  }

  startSortie() {
    this.audio.unlock();
    let boosterCost = 0;
    const activeBoosters = {};
    for (const [k, on] of Object.entries(this.selectedBoosters)) {
      if (on && this.saveData.gold >= boosterCost + BOOSTER_COSTS[k]) {
        boosterCost += BOOSTER_COSTS[k];
        activeBoosters[k] = true;
      }
    }
    this.saveData.gold -= boosterCost;
    this.saveData.totalRuns += 1;
    this._save();

    document.getElementById('modal-thunder-pause')?.classList.add('hidden');
    document.getElementById('modal-thunder-result')?.classList.add('hidden');
    this.showScreen('thunder-game');
    this.engine.startRun(this.saveData, { boosters: activeBoosters });
    this.audio.startBgm();
  }

  _bindUI() {
    document.getElementById('btn-thunder-back-hub')?.addEventListener('click', () => this.onBackToHub?.());
    document.getElementById('btn-thunder-start')?.addEventListener('click', () => this.startSortie());

    document.getElementById('btn-thunder-open-hangar')?.addEventListener('click', () => {
      this._renderHangar();
      document.getElementById('modal-thunder-hangar')?.classList.remove('hidden');
    });
    document.getElementById('btn-thunder-hangar-close')?.addEventListener('click', () => {
      document.getElementById('modal-thunder-hangar')?.classList.add('hidden');
      this._renderHome();
    });

    document.querySelectorAll('[data-hangar-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.hangarTab = btn.getAttribute('data-hangar-tab');
        this._renderHangar();
      });
    });

    document.querySelectorAll('[data-thunder-booster]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-thunder-booster');
        this.selectedBoosters[k] = !this.selectedBoosters[k];
        this._renderHome();
      });
    });

    document.getElementById('btn-thunder-bomb')?.addEventListener('click', () => {
      this.audio.unlock();
      this.engine.triggerBomb();
    });

    document.getElementById('btn-thunder-mute')?.addEventListener('click', () => {
      if (!globalAudioSettings.isSoundAllowed()) {
        this.saveData.muted = false;
        globalAudioSettings.setSoundEnabled(true);
      } else {
        this.saveData.muted = !this.saveData.muted;
      }
      this._save();
      this._syncAudioSettings();
      if (!this.saveData.muted && globalAudioSettings.isMusicAllowed() && this.active && this.screen === 'thunder-game' && !this.engine.state?.paused) {
        this.audio.startBgm();
      }
    });

    const togglePause = () => {
      const s = this.engine.state;
      if (!s || s.gameOver) return;
      const next = !s.paused;
      this.engine.setPaused(next);
      if (next) {
        this.audio.stopBgm();
        document.getElementById('modal-thunder-pause')?.classList.remove('hidden');
      } else {
        document.getElementById('modal-thunder-pause')?.classList.add('hidden');
        this.audio.startBgm();
      }
    };

    document.getElementById('btn-thunder-pause')?.addEventListener('click', togglePause);
    document.getElementById('btn-thunder-resume')?.addEventListener('click', togglePause);
    document.getElementById('btn-thunder-pause-quit')?.addEventListener('click', () => {
      document.getElementById('modal-thunder-pause')?.classList.add('hidden');
      this._commitRunLoot();
      this.showScreen('thunder-home');
    });

    document.getElementById('btn-thunder-result-replay')?.addEventListener('click', () => this.startSortie());
    document.getElementById('btn-thunder-result-home')?.addEventListener('click', () => {
      document.getElementById('modal-thunder-result')?.classList.add('hidden');
      this.showScreen('thunder-home');
    });

    window.addEventListener('resize', () => {
      if (this.active && this.screen === 'thunder-game') {
        this.renderer?.resize();
      }
    });
  }

  _bindInput() {
    this.canvas?.addEventListener(
      'pointerdown',
      (e) => {
        if (!this.active || this.screen !== 'thunder-game') return;
        e.preventDefault();
        this.audio.unlock();
        if (!this.saveData.muted) this.audio.startBgm();
        this.dragPointerId = e.pointerId;
        this.lastClientX = e.clientX;
        this.lastClientY = e.clientY;
        this._lastMoveTime = performance.now();
        this.canvas.setPointerCapture?.(e.pointerId);
      },
      { passive: false }
    );

    this.canvas?.addEventListener(
      'touchmove',
      (e) => {
        if (this.active && this.screen === 'thunder-game') {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    this.canvas?.addEventListener('pointermove', (e) => {
      if (this.dragPointerId !== e.pointerId || !this.active || this.screen !== 'thunder-game') return;
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const now = performance.now();
      const dtHint = (now - (this._lastMoveTime || now)) / 1000;
      this._lastMoveTime = now;
      const dx = ((e.clientX - this.lastClientX) * THUNDER_W) / rect.width;
      const dy = ((e.clientY - this.lastClientY) * THUNDER_H) / rect.height;
      this.lastClientX = e.clientX;
      this.lastClientY = e.clientY;
      this.engine.moveBy(dx, dy, dtHint);
    });

    const release = (e) => {
      if (this.dragPointerId === e.pointerId) {
        this.dragPointerId = null;
        this.canvas.releasePointerCapture?.(e.pointerId);
      }
    };
    this.canvas?.addEventListener('pointerup', release);
    this.canvas?.addEventListener('pointercancel', release);

    const keyMap = {
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down'
    };

    window.addEventListener('keydown', (e) => {
      if (!this.active || this.screen !== 'thunder-game') return;
      if (keyMap[e.key]) {
        e.preventDefault();
        this.engine.setKeyState(keyMap[e.key], true);
      } else if (e.key === ' ' || e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        this.engine.triggerBomb();
      } else if (e.key === 'p' || e.key === 'P') {
        document.getElementById('btn-thunder-pause')?.click();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (keyMap[e.key]) this.engine.setKeyState(keyMap[e.key], false);
    });
  }

  _commitRunLoot() {
    const s = this.engine.state;
    if (!s || s._lootCommitted) return;
    s._lootCommitted = true;
    const earned = Math.max(0, Math.floor(s.goldEarned + s.score * 0.015));
    this.saveData.gold += earned;
    this.saveData.highScore = Math.max(this.saveData.highScore, Math.floor(s.score));
    this.saveData.bestStage = Math.max(this.saveData.bestStage, s.stage);
    this.saveData.bestBosses = Math.max(this.saveData.bestBosses, s.bossesDefeated);
    this.saveData.chestsOpened += s.chestsEarned;
    this._save();
    return earned;
  }

  _onEngineEvent(type, payload) {
    if (type === 'sfx') {
      this.audio.play(payload.name);
    } else if (type === 'hud') {
      this._updateHUD(payload);
    } else if (type === 'gameover') {
      this.audio.stopBgm();
      const totalGold = this._commitRunLoot() || 0;
      const set = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = v;
      };
      set('thunder-res-score', `${payload.score.toLocaleString()}`);
      set('thunder-res-stage', `第 ${payload.stage} 宙域 (击破 ${payload.bossesDefeated} Boss)`);
      set('thunder-res-graze', `${payload.grazeCount} 次擦弹`);
      set('thunder-res-gold', `+${totalGold} 金币 (当前总金币 ${this.saveData.gold})`);
      document.getElementById('modal-thunder-result')?.classList.remove('hidden');
    }
  }

  _updateHUD(snap) {
    if (!snap) return;
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    set('thunder-hud-score', `${snap.score.toLocaleString()}`);
    set('thunder-hud-stage', `第 ${snap.stage} 宙域`);
    set('thunder-hud-gold', `🪙 ${snap.gold}`);
    set('thunder-bomb-count', `${snap.bombs}`);
    const bombBtn = document.getElementById('btn-thunder-bomb');
    if (bombBtn) bombBtn.disabled = snap.bombs <= 0;

    const hpBar = document.getElementById('thunder-hp-fill');
    const odBar = document.getElementById('thunder-od-fill');
    const bf = document.getElementById('thunder-boss-fill');
    if (!this._hudBarReset) {
      this._hudBarReset = true;
      if (hpBar) hpBar.style.width = '100%';
      if (odBar) odBar.style.width = '100%';
      if (bf) bf.style.width = '100%';
    }

    if (hpBar) {
      const hpRatio = Math.max(0, Math.min(1, snap.hp / snap.maxHp));
      hpBar.style.transform = `scaleX(${hpRatio.toFixed(4)})`;
    }

    const odLabel = document.getElementById('thunder-od-label');
    if (odBar && odLabel) {
      if (snap.overdriveTimer > 0) {
        const odRatio = Math.max(0, Math.min(1, snap.overdriveTimer / 7.5));
        odBar.style.transform = `scaleX(${odRatio.toFixed(4)})`;
        odBar.classList.add('thunder-od-fill--active');
        odLabel.textContent = `⚡ 暴走 ${snap.overdriveTimer.toFixed(1)}s`;
      } else {
        const gaugeRatio = Math.max(0, Math.min(1, snap.overdriveGauge / 100));
        odBar.style.transform = `scaleX(${gaugeRatio.toFixed(4)})`;
        odBar.classList.remove('thunder-od-fill--active');
        odLabel.textContent = `Lv.${snap.weaponLevel} · 充能 ${Math.floor(snap.overdriveGauge)}%`;
      }
    }

    const bossBox = document.getElementById('thunder-boss-bar');
    if (bossBox) {
      if (snap.boss) {
        bossBox.classList.remove('hidden');
        set('thunder-boss-name', `${snap.boss.name} (${snap.boss.phase}/${snap.boss.phases})`);
        if (bf) {
          const bossRatio = Math.max(0, Math.min(1, snap.boss.hp / snap.boss.maxHp));
          bf.style.transform = `scaleX(${bossRatio.toFixed(4)})`;
        }
      } else {
        bossBox.classList.add('hidden');
      }
    }
  }

  _stopLoop() {
    if (this._rafId != null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _startLoop() {
    if (this._rafId != null || !this.active) return;
    this.lastTime = 0;
    const tick = (now) => {
      if (!this.active) {
        this._rafId = null;
        return;
      }
      const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
      this.lastTime = now;
      if (this.screen === 'thunder-home' && this.previewCanvas) {
        drawFighterPreview(
          this.previewCanvas,
          this.saveData.loadout.fighter,
          this.saveData.loadout.wingman,
          now / 1000
        );
      } else if (this.screen === 'thunder-game' && this.engine.state) {
        this.engine.update(dt);
        this.renderer?.render(this.engine.state);
      }
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }
}
