import {
  THUNDER_W,
  THUNDER_H,
  BOSS_ROSTER,
  computeLoadoutStats
} from './thunderConfig.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class ThunderEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
    this.heldDirs = new Set();
  }

  startRun(saveData, { boosters = {} } = {}) {
    const stats = computeLoadoutStats(saveData);
    const fireStart = !!boosters.fireStart;
    const startShield = !!boosters.startShield;
    const extraBombs = !!boosters.extraBombs;

    this.state = {
      running: true,
      paused: false,
      gameOver: false,
      time: 0,
      stage: 1,
      waveInStage: 0,
      score: 0,
      goldEarned: 0,
      chestsEarned: 0,
      bossesDefeated: 0,
      enemiesDestroyed: 0,
      grazeCount: 0,
      combo: 0,
      comboTimer: 0,
      maxCombo: 0,
      stats,

      // Player
      player: {
        x: THUNDER_W * 0.5,
        y: THUNDER_H - 135,
        hitboxR: 4.5,
        grazeR: 27,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        weaponLevel: fireStart ? 4 : 1,
        overdriveTimer: fireStart ? 6.5 : 0,
        overdriveMax: 7.5,
        overdriveGauge: 0, // 0..100 auto triggers at 100
        shield: startShield,
        invulnTimer: fireStart ? 6.5 : 1.5,
        goldenCooldown: 0,
        bombs: 2 + (extraBombs ? 2 : 0),
        maxBombs: 6,
        fireCd: 0,
        subCd: 0,
        wingCd: 0,
        hitFlash: 0,
        bankAngle: 0,
        targetBank: 0,
        bankHoldTimer: 0,
        trailPoints: [],
        _trailAcc: 0
      },

      // Endless Director
      phase: fireStart ? 'warp' : 'waves', // 'waves' | 'warp' | 'warning' | 'boss'
      warpTimer: fireStart ? 4.8 : 0,
      waveTimer: fireStart ? 0.5 : 0.4,
      warningTimer: 0,
      warningBoss: null,
      boss: null,

      // Entities
      playerBullets: [],
      enemyBullets: [],
      enemies: [],
      pickups: [],
      particles: [],
      shockwaves: [],
      popups: [],
      bombAnim: null,

      // Camera FX & Scroll State
      shakeTimer: 0,
      shakeMag: 0,
      hitStopTimer: 0,
      chromaticFlash: null,
      scrollSpeed: fireStart ? 640 : 140,
      bgScroll: 0,
      cloudScroll: 0,
      starScroll: 0
    };

    if (fireStart) {
      this._spawnPopup(THUNDER_W * 0.5, 340, '🔥 烈火冲刺 · 暴走起步!', '#fde047', 1.4);
      this.onEvent('sfx', { name: 'thunderOverdrive' });
    }
    this.onEvent('hud', this.getHudSnapshot());
    return this.state;
  }

  getHudSnapshot() {
    const s = this.state;
    if (!s) return null;
    return {
      stage: s.stage,
      score: Math.floor(s.score),
      gold: s.goldEarned,
      hp: Math.ceil(s.player.hp),
      maxHp: s.player.maxHp,
      weaponLevel: s.player.weaponLevel,
      overdriveTimer: s.player.overdriveTimer,
      overdriveGauge: s.player.overdriveGauge,
      bombs: s.player.bombs,
      shield: s.player.shield,
      grazeCount: s.grazeCount,
      bossesDefeated: s.bossesDefeated,
      boss: s.boss
        ? {
            name: s.boss.name,
            hp: Math.max(0, Math.ceil(s.boss.hp)),
            maxHp: s.boss.maxHp,
            phase: s.boss.phase,
            phases: s.boss.phases
          }
        : null,
      gameOver: s.gameOver,
      paused: s.paused
    };
  }

  setPaused(flag) {
    if (!this.state || this.state.gameOver) return;
    this.state.paused = !!flag;
    this.onEvent('hud', this.getHudSnapshot());
  }

  setKeyState(dir, down) {
    if (down) this.heldDirs.add(dir);
    else this.heldDirs.delete(dir);
  }

  moveBy(dx, dy, dtHint = null) {
    const s = this.state;
    if (!s || s.paused || s.gameOver) return;
    const p = s.player;
    const prevX = p.x;
    p.x = clamp(p.x + dx, 24, THUNDER_W - 24);
    p.y = clamp(p.y + dy, 66, THUNDER_H - 36);
    const actualDx = p.x - prevX;
    if (Math.abs(actualDx) > 0.01) {
      const effDt = clamp(dtHint || 0.016, 0.004, 0.05);
      const vx = actualDx / effDt;
      p.targetBank = clamp(vx * 0.00105, -0.36, 0.36);
      p.bankHoldTimer = 0.045;
    }
  }

  triggerOverdrive(duration = 7.5) {
    const s = this.state;
    if (!s || s.gameOver) return;
    const p = s.player;
    const wasOD = p.overdriveTimer > 0;
    p.weaponLevel = 4;
    p.overdriveTimer = Math.max(p.overdriveTimer, duration);
    p.overdriveGauge = 0;
    this._addShockwave(p.x, p.y, '#f43f5e', 165);
    if (!wasOD) {
      this._spawnPopup(p.x, p.y - 42, '⚡ 暴走 OVERDRIVE!!', '#fde047', 1.35);
      this.onEvent('sfx', { name: 'thunderOverdrive' });
    } else {
      s.score += 1500;
      this._spawnPopup(p.x, p.y - 42, '🔥 暴走续燃 +1500!', '#f472b6', 1.15);
    }
  }

  triggerBomb() {
    const s = this.state;
    if (!s || s.paused || s.gameOver) return false;
    const p = s.player;
    if (p.bombs <= 0) return false;

    p.bombs -= 1;
    p.invulnTimer = Math.max(p.invulnTimer, 2.0);
    s.shakeTimer = 0.55;
    s.shakeMag = 11;
    s.bombAnim = { timer: 1.05, max: 1.05, originY: p.y };
    this._addShockwave(p.x, p.y, '#38bdf8', 520);
    this._spawnPopup(THUNDER_W * 0.5, p.y - 60, '💥 核能脉冲全屏清场!', '#67e8f9', 1.35);
    this.onEvent('sfx', { name: 'thunderBomb' });

    // Convert every enemy bullet into magnetized gold score crystals
    for (const eb of s.enemyBullets) {
      this._spawnPickup('gem_s', eb.x, eb.y, true);
      this._spawnParticles(eb.x, eb.y, '#fde047', 3, 70);
    }
    s.enemyBullets.length = 0;

    // Massive orbital strike damage to all enemies and active Boss
    const bombDmg = s.stats.fighterAtk * 26 + 420;
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      this._damageEnemy(i, bombDmg, true);
    }
    if (s.boss) {
      this._damageBoss(bombDmg * 1.15);
    }

    this.onEvent('hud', this.getHudSnapshot());
    return true;
  }

  update(dt) {
    const s = this.state;
    if (!s || s.paused || s.gameOver) return;
    const stepDt = Math.min(0.05, Math.max(0.001, dt));

    if (s.hitStopTimer > 0) {
      s.hitStopTimer = Math.max(0, s.hitStopTimer - stepDt);
      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - stepDt);
      if (s.chromaticFlash) {
        s.chromaticFlash.timer = Math.max(0, s.chromaticFlash.timer - stepDt);
        if (s.chromaticFlash.timer <= 0) s.chromaticFlash = null;
      }
      return;
    }

    s.time += stepDt;

    const p = s.player;
    // Keyboard movement
    const kSpeed = 355;
    let kx = 0;
    let ky = 0;
    if (this.heldDirs.has('left')) kx -= 1;
    if (this.heldDirs.has('right')) kx += 1;
    if (this.heldDirs.has('up')) ky -= 1;
    if (this.heldDirs.has('down')) ky += 1;
    if (kx !== 0 || ky !== 0) {
      const norm = Math.hypot(kx, ky);
      this.moveBy((kx / norm) * kSpeed * stepDt, (ky / norm) * kSpeed * stepDt, stepDt);
    }

    // dt-invariant exponential smoothing for wing banking
    if (p.bankHoldTimer > 0) {
      p.bankHoldTimer = Math.max(0, p.bankHoldTimer - stepDt);
      const bankAlpha = 1 - Math.exp(-15 * stepDt);
      p.bankAngle += (p.targetBank - p.bankAngle) * bankAlpha;
    } else {
      p.targetBank = 0;
      const returnAlpha = 1 - Math.exp(-10 * stepDt);
      p.bankAngle += (0 - p.bankAngle) * returnAlpha;
      if (Math.abs(p.bankAngle) < 0.0005) p.bankAngle = 0;
    }

    // Timers & passives
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - stepDt);
    if (p.goldenCooldown > 0) p.goldenCooldown = Math.max(0, p.goldenCooldown - stepDt);
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - stepDt);
    if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - stepDt);
    if (s.chromaticFlash) {
      s.chromaticFlash.timer = Math.max(0, s.chromaticFlash.timer - stepDt);
      if (s.chromaticFlash.timer <= 0) s.chromaticFlash = null;
    }
    if (s.comboTimer > 0) {
      s.comboTimer -= stepDt;
      if (s.comboTimer <= 0) s.combo = 0;
    }

    if (p.overdriveTimer > 0) {
      p.overdriveTimer = Math.max(0, p.overdriveTimer - stepDt);
    }
    const targetScroll = s.phase === 'warp' ? 680 : (p.overdriveTimer > 0 ? 440 : 140);
    const scrollAlpha = 1 - Math.exp(-5.2 * stepDt);
    s.scrollSpeed += (targetScroll - s.scrollSpeed) * scrollAlpha;

    // Advance background scroll deterministically inside update() so pausing freezes scroll
    s.bgScroll += s.scrollSpeed * 0.44 * stepDt;
    s.cloudScroll += s.scrollSpeed * stepDt;
    s.starScroll += s.scrollSpeed * stepDt;

    // Emit fighter wingtip trails at a dt-invariant cadence
    p._trailAcc += stepDt;
    while (p._trailAcc >= 0.016) {
      p._trailAcc -= 0.016;
      const cosB = Math.cos(p.bankAngle);
      const sinB = Math.sin(p.bankAngle);
      const wingSpan = 30;
      const wingRear = 14;
      p.trailPoints.push({
        lx: p.x - wingSpan * cosB - wingRear * sinB,
        ly: p.y - wingSpan * sinB + wingRear * cosB,
        rx: p.x + wingSpan * cosB - wingRear * sinB,
        ry: p.y + wingSpan * sinB + wingRear * cosB,
        life: 0.22,
        maxLife: 0.22,
        isOD: p.overdriveTimer > 0
      });
      if (p.trailPoints.length > 18) p.trailPoints.shift();
    }

    if (s.bombAnim) {
      s.bombAnim.timer -= stepDt;
      if (s.bombAnim.timer <= 0) s.bombAnim = null;
    }

    // Armor passive regeneration (e.g., Dragon scales +1.8%/s)
    if (s.stats.armor.regenRate > 0 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + p.maxHp * s.stats.armor.regenRate * stepDt);
    }

    // Endless progression score
    s.score += stepDt * (45 + s.stage * 20) * (p.overdriveTimer > 0 ? 1.5 : 1);

    this._updateDirector(stepDt);
    this._firePlayerWeapons(stepDt);
    this._updatePlayerBullets(stepDt);
    this._updateEnemies(stepDt);
    this._updateBoss(stepDt);
    this._updateEnemyBullets(stepDt);
    this._updatePickups(stepDt);
    this._updateEffects(stepDt);

    if (Math.floor(s.time * 12) !== Math.floor((s.time - stepDt) * 12)) {
      this.onEvent('hud', this.getHudSnapshot());
    }
  }

  _updateDirector(dt) {
    const s = this.state;
    if (s.phase === 'warp') {
      s.warpTimer -= dt;
      s.scrollSpeed = 680;
      s.waveTimer -= dt;
      if (s.waveTimer <= 0) {
        s.waveTimer = 0.48;
        this._spawnWave(true);
      }
      if (s.warpTimer <= 0) {
        s.phase = 'waves';
        s.waveInStage = Math.max(s.waveInStage, 3);
        s.waveTimer = 1.0;
      }
      return;
    }

    if (s.phase === 'waves') {
      s.waveTimer -= dt;
      if (s.waveTimer <= 0) {
        if (s.waveInStage < 4) {
          this._spawnWave(false);
          s.waveInStage += 1;
          s.waveTimer = Math.max(2.0, 3.6 - s.stage * 0.12);
        } else if (s.enemies.length === 0) {
          this._beginBossWarning();
        } else {
          s.waveTimer = 0.4;
        }
      }
      return;
    }

    if (s.phase === 'warning') {
      s.warningTimer -= dt;
      if (s.warningTimer <= 0) {
        s.phase = 'boss';
        this._spawnBoss(s.stage);
      }
    }
  }

  _beginBossWarning() {
    const s = this.state;
    const bossDef = BOSS_ROSTER[(s.stage - 1) % BOSS_ROSTER.length];
    s.phase = 'warning';
    s.warningTimer = 2.3;
    s.warningBoss = bossDef;
    this.onEvent('sfx', { name: 'thunderWarning' });
    this.onEvent('warning', { boss: bossDef, stage: s.stage });
  }

  _spawnWave(isWarp) {
    const s = this.state;
    const waveKind = (s.waveInStage + s.stage) % 5;
    const hpScale = 1 + (s.stage - 1) * 0.52;

    if (waveKind === 0 || isWarp) {
      // V-formation scouts
      const count = 5;
      for (let i = 0; i < count; i++) {
        const offset = i - 2;
        this._addEnemy('scout', THUNDER_W * 0.5 + offset * 74, -40 - Math.abs(offset) * 34, hpScale, {
          vx: Math.sin(s.stage + i) * 18,
          vy: isWarp ? 210 : 125
        });
      }
    } else if (waveKind === 1) {
      // Sweeping interceptors + guaranteed carrier
      for (let i = 0; i < 4; i++) {
        const fromLeft = i % 2 === 0;
        this._addEnemy('interceptor', fromLeft ? 70 + i * 35 : THUNDER_W - 70 - i * 35, -45 - i * 48, hpScale, {
          phaseOffset: i * 0.9
        });
      }
      this._addEnemy('carrier', THUNDER_W * 0.5, -90, hpScale * 1.4);
    } else if (waveKind === 2) {
      // Twin gunships + escorts
      this._addEnemy('gunship', 120, -60, hpScale * 1.3);
      this._addEnemy('gunship', THUNDER_W - 120, -60, hpScale * 1.3);
      this._addEnemy('scout', THUNDER_W * 0.5, -120, hpScale, { vx: 0, vy: 115 });
    } else if (waveKind === 3) {
      // Ring spinners + red carrier
      this._addEnemy('spinner', 110, -55, hpScale * 1.15);
      this._addEnemy('spinner', THUNDER_W - 110, -55, hpScale * 1.15);
      this._addEnemy('carrier', THUNDER_W * 0.5, -110, hpScale * 1.5);
    } else {
      // Full diagonal barrage + gunship
      for (let i = 0; i < 5; i++) {
        this._addEnemy('scout', 68 + i * 86, -40 - i * 28, hpScale, { vx: 0, vy: 130 });
      }
      this._addEnemy('gunship', THUNDER_W * 0.5, -95, hpScale * 1.45);
    }
  }

  _addEnemy(kind, x, y, hpScale, extra = {}) {
    const s = this.state;
    const baseHpByKind = {
      scout: 75,
      interceptor: 115,
      spinner: 240,
      gunship: 390,
      carrier: 260
    };
    const rByKind = { scout: 19, interceptor: 22, spinner: 28, gunship: 34, carrier: 30 };
    const hp = Math.round((baseHpByKind[kind] || 90) * hpScale);
    s.enemies.push({
      kind,
      x,
      y,
      r: rByKind[kind] || 22,
      hp,
      maxHp: hp,
      vx: extra.vx || 0,
      vy: extra.vy || (kind === 'gunship' ? 68 : kind === 'spinner' ? 75 : 108),
      age: 0,
      fireCd: 0.7 + Math.random() * 0.7,
      phaseOffset: extra.phaseOffset || 0,
      hitFlash: 0
    });
  }

  _spawnBoss(stage) {
    const s = this.state;
    const def = BOSS_ROSTER[(stage - 1) % BOSS_ROSTER.length];
    const hp = Math.round(5200 * Math.pow(1.42, stage - 1));
    s.boss = {
      ...def,
      x: THUNDER_W * 0.5,
      y: -110,
      targetY: 148,
      w: 176,
      h: 96,
      r: 68,
      hp,
      maxHp: hp,
      phase: 1,
      phases: 3,
      age: 0,
      fireCd: 1.0,
      spiralAngle: 0,
      laserTimer: 0,
      laserX: THUNDER_W * 0.5,
      laserFiring: false,
      hitFlash: 0
    };
  }

  _firePlayerWeapons(dt) {
    const s = this.state;
    const p = s.player;
    const isOD = p.overdriveTimer > 0;
    const lv = isOD ? 4 : p.weaponLevel;
    const rateMult = isOD ? 1.55 : 1.0;
    const dmgMult = isOD ? 1.78 : 1.0;

    // 1. Main Fighter
    p.fireCd -= dt * rateMult;
    if (p.fireCd <= 0) {
      p.fireCd = 1 / s.stats.fighter.fireRate;
      const f = s.stats.fighter;
      const dmg = Math.round((s.stats.fighterAtk * dmgMult) * (0.85 + lv * 0.14));
      this._emitMainShots(f, lv, isOD, dmg);
      if (Math.random() < 0.35) this.onEvent('sfx', { name: 'thunderShoot' });
    }

    // 2. Sub-Weapon
    p.subCd -= dt * (isOD ? 1.45 : 1.0);
    if (p.subCd <= 0) {
      p.subCd = s.stats.sub.cooldown;
      const sub = s.stats.sub;
      const dmg = Math.round(s.stats.subAtk * dmgMult * (0.9 + lv * 0.1));
      this._emitSubShots(sub, lv, isOD, dmg);
    }

    // 3. Wingmen
    p.wingCd -= dt * (isOD ? 1.45 : 1.0);
    if (p.wingCd <= 0) {
      p.wingCd = s.stats.wingman.cooldown;
      const w = s.stats.wingman;
      const dmg = Math.round(s.stats.wingmanAtk * dmgMult * (0.88 + lv * 0.1));
      this._emitWingmanShots(w, lv, isOD, dmg);
    }
  }

  _emitMainShots(f, lv, isOD, dmg) {
    const s = this.state;
    const p = s.player;
    const speed = -920;
    const color = isOD ? '#fde047' : f.color;

    if (f.special === 'pierce') {
      const lanes = lv === 1 ? [-8, 8] : lv === 2 ? [-16, 0, 16] : lv === 3 ? [-22, -7, 7, 22] : [-30, -14, 0, 14, 30];
      for (const ox of lanes) {
        s.playerBullets.push({
          kind: 'crescent', x: p.x + ox, y: p.y - 24,
          vx: ox * 1.4, vy: speed, dmg, r: isOD ? 11 : 8,
          pierce: isOD ? 3 : 2, hitSet: new Set(), color, isOD
        });
      }
    } else if (f.special === 'laser') {
      const lanes = lv <= 2 ? [-10, 10] : lv === 3 ? [-18, -5, 5, 18] : [-24, -10, 0, 10, 24];
      for (const ox of lanes) {
        s.playerBullets.push({
          kind: 'beam', x: p.x + ox, y: p.y - 26,
          vx: 0, vy: -1080, dmg: Math.round(dmg * 1.1), r: isOD ? 7 : 5,
          pierce: 1, color, isOD
        });
      }
    } else if (f.special === 'spread') {
      const count = 3 + lv * 2; // 5..11 wide spread
      const mid = (count - 1) / 2;
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI / 2 + (i - mid) * (isOD ? 0.12 : 0.105);
        s.playerBullets.push({
          kind: 'crescent', x: p.x, y: p.y - 22,
          vx: Math.cos(ang) * 860, vy: Math.sin(ang) * 860,
          dmg: Math.round(dmg * 0.78), r: isOD ? 9 : 7,
          pierce: 1, color, isOD
        });
      }
    } else {
      // phoenix flame
      const lanes = lv <= 2 ? [-11, 11] : [-20, -6, 6, 20];
      for (const ox of lanes) {
        s.playerBullets.push({
          kind: 'flame', x: p.x + ox, y: p.y - 24,
          vx: ox * 0.8, vy: -960, dmg: Math.round(dmg * 1.05), r: isOD ? 10 : 7.5,
          pierce: isOD ? 2 : 1, hitSet: new Set(), color, isOD
        });
      }
    }
  }

  _emitSubShots(sub, lv, isOD, dmg) {
    const s = this.state;
    const p = s.player;
    if (sub.id === 'piercer') {
      const offsets = lv >= 3 || isOD ? [-22, 22] : [0];
      for (const ox of offsets) {
        s.playerBullets.push({
          kind: 'rail', x: p.x + ox, y: p.y - 16,
          vx: 0, vy: -820, dmg: Math.round(dmg * 1.25), r: 7,
          pierce: 3, hitSet: new Set(), color: '#60a5fa', isOD
        });
      }
    } else if (sub.id === 'blast') {
      const offsets = lv >= 3 || isOD ? [-24, 24] : [0];
      for (const ox of offsets) {
        s.playerBullets.push({
          kind: 'missile', x: p.x + ox, y: p.y - 14,
          vx: ox * 1.1, vy: -640, dmg: Math.round(dmg * 1.4), r: 9,
          blastR: isOD ? 95 : 72, pierce: 1, color: '#fb923c', isOD
        });
      }
    } else {
      // lightning homing orbs
      const count = isOD || lv >= 4 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const vx = (i - (count - 1) / 2) * 140;
        s.playerBullets.push({
          kind: 'homing', x: p.x + vx * 0.15, y: p.y - 12,
          vx, vy: -520, dmg: Math.round(dmg * 1.05), r: 8,
          pierce: 1, homing: true, color: '#c084fc', isOD
        });
      }
    }
  }

  _emitWingmanShots(w, lv, isOD, dmg) {
    const s = this.state;
    const p = s.player;
    const wingOffsets = [-44, 44];
    for (const wx of wingOffsets) {
      if (w.cancelsBullets) {
        // Guardian defensive crescent arcs that erase enemy bullets!
        s.playerBullets.push({
          kind: 'guard', x: p.x + wx, y: p.y + 4,
          vx: 0, vy: -560, dmg: Math.round(dmg * 1.15), r: isOD ? 16 : 13,
          pierce: 2, cancelsBullets: true, hitSet: new Set(),
          color: '#2dd4bf', isOD
        });
      } else if (w.id === 'plasma') {
        s.playerBullets.push({
          kind: 'beam', x: p.x + wx, y: p.y + 4,
          vx: 0, vy: -1020, dmg: Math.round(dmg * 1.35), r: isOD ? 10 : 6.5,
          pierce: isOD ? 3 : 2, hitSet: new Set(), color: '#e879f9', isOD
        });
      } else {
        const spread = wx < 0 ? -75 : 75;
        s.playerBullets.push({
          kind: 'vulcan', x: p.x + wx, y: p.y + 4,
          vx: spread, vy: -780, dmg, r: 5.5, pierce: 1, color: '#fbbf24', isOD
        });
        if (lv >= 3 || isOD) {
          s.playerBullets.push({
            kind: 'vulcan', x: p.x + wx, y: p.y + 4,
            vx: 0, vy: -820, dmg, r: 5.5, pierce: 1, color: '#fbbf24', isOD
          });
        }
      }
    }
  }

  _updatePlayerBullets(dt) {
    const s = this.state;
    for (let i = s.playerBullets.length - 1; i >= 0; i--) {
      const b = s.playerBullets[i];
      if (b.homing) {
        const target = this._findNearestTarget(b.x, b.y);
        if (target) {
          const desired = Math.atan2(target.y - b.y, target.x - b.x);
          const cur = Math.atan2(b.vy, b.vx);
          let diff = desired - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextAng = cur + clamp(diff, -5.2 * dt, 5.2 * dt);
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(nextAng) * spd;
          b.vy = Math.sin(nextAng) * spd;
        }
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.y < -40 || b.y > THUNDER_H + 40 || b.x < -40 || b.x > THUNDER_W + 40) {
        s.playerBullets.splice(i, 1);
        continue;
      }

      // Guardian wingman cancels enemy bullets on contact
      if (b.cancelsBullets) {
        for (let k = s.enemyBullets.length - 1; k >= 0; k--) {
          const eb = s.enemyBullets[k];
          if (Math.hypot(eb.x - b.x, eb.y - b.y) <= b.r + eb.r + 4) {
            this._spawnParticles(eb.x, eb.y, '#2dd4bf', 4, 80);
            s.enemyBullets.splice(k, 1);
            s.score += 35;
          }
        }
      }

      let consumed = false;
      // Check enemies
      for (let eIdx = s.enemies.length - 1; eIdx >= 0; eIdx--) {
        const en = s.enemies[eIdx];
        if (b.hitSet?.has(en)) continue;
        if (Math.hypot(en.x - b.x, en.y - b.y) <= en.r + b.r) {
          b.hitSet?.add(en);
          if (b.blastR) {
            this._triggerBlast(b.x, b.y, b.blastR, b.dmg);
          } else {
            this._damageEnemy(eIdx, b.dmg, false);
          }
          this._spawnParticles(b.x, b.y, b.color, 3, 95);
          b.pierce -= 1;
          if (b.pierce <= 0) {
            consumed = true;
            break;
          }
        }
      }
      if (consumed) {
        s.playerBullets.splice(i, 1);
        continue;
      }

      // Check Boss
      if (s.boss && !b.hitSet?.has(s.boss)) {
        const boss = s.boss;
        if (Math.abs(b.x - boss.x) <= boss.w * 0.48 + b.r && Math.abs(b.y - boss.y) <= boss.h * 0.48 + b.r) {
          b.hitSet?.add(boss);
          this._damageBoss(b.blastR ? b.dmg * 1.15 : b.dmg);
          this._spawnParticles(b.x, b.y, b.color, b.blastR ? 8 : 3, 120);
          s.score += 18;
          s.playerBullets.splice(i, 1);
        }
      }
    }
  }

  _findNearestTarget(x, y) {
    const s = this.state;
    let best = s.boss ? { x: s.boss.x, y: s.boss.y, d: Math.hypot(s.boss.x - x, s.boss.y - y) } : null;
    for (const en of s.enemies) {
      const d = Math.hypot(en.x - x, en.y - y);
      if (!best || d < best.d) best = { x: en.x, y: en.y, d };
    }
    return best;
  }

  _triggerBlast(bx, by, blastR, dmg) {
    const s = this.state;
    this._addShockwave(bx, by, '#fb923c', blastR);
    this._spawnParticles(bx, by, '#fb923c', 12, 160);
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const en = s.enemies[i];
      if (Math.hypot(en.x - bx, en.y - by) <= blastR + en.r) {
        this._damageEnemy(i, dmg, true);
      }
    }
  }

  _damageEnemy(eIdx, dmg, fromExplosion) {
    const s = this.state;
    const en = s.enemies[eIdx];
    if (!en) return;
    en.hp -= dmg;
    en.hitFlash = 0.08;
    if (en.hp <= 0) {
      s.enemies.splice(eIdx, 1);
      s.enemiesDestroyed += 1;
      s.combo += 1;
      s.comboTimer = 2.5;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      s.score += (en.kind === 'gunship' ? 420 : en.kind === 'carrier' ? 500 : 140) * (1 + Math.min(2, s.combo * 0.04));

      this._addShockwave(en.x, en.y, en.kind === 'carrier' ? '#fbbf24' : '#38bdf8', en.r * 2.1);
      this._spawnParticles(en.x, en.y, '#fbbf24', 10, 170);
      if (!fromExplosion && Math.random() < 0.45) this.onEvent('sfx', { name: 'thunderExplode' });

      this._dropEnemyLoot(en);
    }
  }

  _dropEnemyLoot(en) {
    const s = this.state;
    if (en.kind === 'carrier') {
      // Guaranteed weapon upgrade crystal + occasional shield / bomb
      this._spawnPickup('power', en.x, en.y);
      if (Math.random() < 0.35) this._spawnPickup('shield', en.x + 18, en.y + 8);
      if (Math.random() < 0.25) this._spawnPickup('bomb', en.x - 18, en.y + 8);
      return;
    }

    const roll = Math.random();
    if (en.kind === 'gunship') {
      this._spawnPickup('gem_m', en.x - 10, en.y);
      this._spawnPickup('gem_m', en.x + 10, en.y);
      if (roll < 0.42) this._spawnPickup('power', en.x, en.y - 8);
      else if (roll < 0.56) this._spawnPickup('heal', en.x, en.y - 8);
    } else {
      this._spawnPickup('gem_s', en.x, en.y);
      if (roll < 0.08) this._spawnPickup('power', en.x, en.y);
      else if (roll < 0.115) this._spawnPickup('shield', en.x, en.y);
    }
  }

  _damageBoss(dmg) {
    const s = this.state;
    const boss = s.boss;
    if (!boss) return;
    boss.hp -= dmg;
    boss.hitFlash = 0.06;

    const pct = boss.hp / boss.maxHp;
    const nextPhase = pct > 0.66 ? 1 : pct > 0.33 ? 2 : 3;
    if (nextPhase > boss.phase) {
      boss.phase = nextPhase;
      s.hitStopTimer = 0.065;
      s.shakeTimer = 0.38;
      s.shakeMag = 10;
      s.chromaticFlash = { timer: 0.44, max: 0.44, x: boss.x, y: boss.y, color: boss.secondary };
      this._addShockwave(boss.x, boss.y, boss.secondary, 260);
      this._addShockwave(boss.x, boss.y, '#ffffff', 175);
      this._spawnParticles(boss.x, boss.y, boss.secondary, 24, 220);
      this._spawnPopup(boss.x, boss.y + 40, `⚠️ 狂暴阶段 ${boss.phase}/3!`, '#fda4af', 1.25);
      // Clear brief bullets & reward phase gems
      for (const eb of s.enemyBullets) {
        this._spawnPickup('gem_s', eb.x, eb.y, true);
      }
      s.enemyBullets.length = 0;
    }

    if (boss.hp <= 0) {
      this._defeatBoss();
    }
  }

  _defeatBoss() {
    const s = this.state;
    const boss = s.boss;
    s.boss = null;
    s.bossesDefeated += 1;
    s.chestsEarned += 1;
    s.score += 3500 * s.stage;
    s.shakeTimer = 0.85;
    s.shakeMag = 14;
    s.chromaticFlash = { timer: 0.55, max: 0.55, x: boss.x, y: boss.y, color: '#fde047' };
    this.onEvent('sfx', { name: 'thunderBossBoom' });

    // Convert bullets to gems + burst loot fountain
    for (const eb of s.enemyBullets) {
      this._spawnPickup('gem_s', eb.x, eb.y, true);
    }
    s.enemyBullets.length = 0;

    for (let k = 0; k < 4; k++) {
      this._addShockwave(
        boss.x + (Math.random() - 0.5) * 90,
        boss.y + (Math.random() - 0.5) * 60,
        k % 2 === 0 ? '#fde047' : '#f43f5e',
        180 + k * 55
      );
    }
    this._spawnParticles(boss.x, boss.y, '#fde047', 45, 240);

    // Fountain of crystals + guaranteed chest + power crystal
    for (let i = 0; i < 24; i++) {
      this._spawnPickup(i % 4 === 0 ? 'gem_l' : 'gem_m', boss.x, boss.y, true);
    }
    this._spawnPickup('chest', boss.x, boss.y, true);
    this._spawnPickup('power', boss.x - 24, boss.y, true);

    this._spawnPopup(THUNDER_W * 0.5, boss.y + 20, `🏆 击破 ${boss.name}! 第 ${s.stage + 1} 宙域突入!`, '#fde047', 1.35);

    s.stage += 1;
    s.waveInStage = 0;
    s.phase = 'waves';
    s.waveTimer = 2.4;
    this.onEvent('boss_defeated', { stage: s.stage - 1, bossesDefeated: s.bossesDefeated });
  }

  _updateEnemies(dt) {
    const s = this.state;
    const bulletMult = 1 + (s.stage - 1) * 0.08;
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const en = s.enemies[i];
      en.age += dt;
      if (en.hitFlash > 0) en.hitFlash = Math.max(0, en.hitFlash - dt);

      if (en.kind === 'interceptor') {
        en.vx = Math.sin(en.age * 2.8 + en.phaseOffset) * 145;
      }
      en.x = clamp(en.x + en.vx * dt, en.r + 6, THUNDER_W - en.r - 6);
      en.y += en.vy * dt;

      if (en.y > THUNDER_H + 60) {
        s.enemies.splice(i, 1);
        continue;
      }

      // Enemy firing patterns
      en.fireCd -= dt;
      if (en.fireCd <= 0 && en.y > 40 && en.y < THUNDER_H - 180) {
        if (en.kind === 'scout') {
          en.fireCd = 2.1 / bulletMult;
          this._aimedBullet(en.x, en.y + 14, 210 * bulletMult, '#fb7185', 5.5);
        } else if (en.kind === 'interceptor') {
          en.fireCd = 1.65 / bulletMult;
          this._aimedBullet(en.x - 8, en.y + 12, 235 * bulletMult, '#f472b6', 5.5);
          this._aimedBullet(en.x + 8, en.y + 12, 235 * bulletMult, '#f472b6', 5.5);
        } else if (en.kind === 'spinner') {
          en.fireCd = 1.5 / bulletMult;
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + en.age * 1.4;
            this._spawnEnemyBullet(en.x, en.y, Math.cos(ang) * 175 * bulletMult, Math.sin(ang) * 175 * bulletMult, '#c084fc', 6);
          }
        } else if (en.kind === 'gunship') {
          en.fireCd = 1.7 / bulletMult;
          const baseAng = Math.atan2(s.player.y - en.y, s.player.x - en.x);
          for (let k = -1; k <= 1; k++) {
            const ang = baseAng + k * 0.24;
            this._spawnEnemyBullet(en.x, en.y + 16, Math.cos(ang) * 235 * bulletMult, Math.sin(ang) * 235 * bulletMult, '#fb923c', 6.5);
          }
        }
      }

      // Collision with player body
      const p = s.player;
      if (Math.hypot(en.x - p.x, en.y - p.y) <= en.r + p.hitboxR + 8) {
        this._damageEnemy(i, 99999, true);
        this._hitPlayer(55);
      }
    }
  }

  _updateBoss(dt) {
    const s = this.state;
    const boss = s.boss;
    if (!boss) return;
    boss.age += dt;
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);

    // Smooth entry & figure-eight drift
    if (boss.y < boss.targetY) {
      boss.y += 140 * dt;
    } else {
      boss.x = THUNDER_W * 0.5 + Math.sin(boss.age * 1.05) * 118;
      boss.y = boss.targetY + Math.sin(boss.age * 2.1) * 18;
    }

    const rateScale = (1 + (boss.phase - 1) * 0.32) * (1 + (s.stage - 1) * 0.08);
    boss.fireCd -= dt * rateScale;

    if (boss.fireCd <= 0) {
      boss.fireCd = boss.phase === 1 ? 0.72 : boss.phase === 2 ? 0.52 : 0.42;
      boss.spiralAngle += 0.42;

      if (boss.phase === 1) {
        // Fan spread + rotating side pods
        const base = Math.atan2(s.player.y - boss.y, s.player.x - boss.x);
        for (let k = -2; k <= 2; k++) {
          const ang = base + k * 0.2;
          this._spawnEnemyBullet(boss.x, boss.y + 30, Math.cos(ang) * 230, Math.sin(ang) * 230, boss.primary, 6.5);
        }
      } else if (boss.phase === 2) {
        // Double spiral + aimed pair
        const arms = 6;
        for (let i = 0; i < arms; i++) {
          const ang = boss.spiralAngle + (i * Math.PI * 2) / arms;
          this._spawnEnemyBullet(boss.x, boss.y + 18, Math.cos(ang) * 205, Math.sin(ang) * 205, boss.secondary, 6.5);
        }
      } else {
        // Phase 3 bullet curtain ring + aimed fan
        const arms = 8;
        for (let i = 0; i < arms; i++) {
          const ang = -boss.spiralAngle * 1.15 + (i * Math.PI * 2) / arms;
          this._spawnEnemyBullet(boss.x, boss.y + 18, Math.cos(ang) * 225, Math.sin(ang) * 225, boss.core, 7);
        }
        const base = Math.atan2(s.player.y - boss.y, s.player.x - boss.x);
        for (let k = -1; k <= 1; k++) {
          const ang = base + k * 0.14;
          this._spawnEnemyBullet(boss.x, boss.y + 34, Math.cos(ang) * 280, Math.sin(ang) * 280, '#fda4af', 6.5);
        }
      }
    }

    // Telegraphed vertical hyper-laser in phase 2/3
    if (boss.phase >= 2) {
      boss.laserTimer += dt;
      if (boss.laserTimer > 5.0 && boss.laserTimer <= 6.2) {
        // Lock telegraph near player
        if (boss.laserTimer < 5.1) boss.laserX = clamp(s.player.x, 48, THUNDER_W - 48);
        boss.laserFiring = false;
      } else if (boss.laserTimer > 6.2 && boss.laserTimer <= 7.0) {
        boss.laserFiring = true;
        if (Math.abs(s.player.x - boss.laserX) < 20 && s.player.y > boss.y) {
          this._hitPlayer(70);
        }
      } else if (boss.laserTimer > 7.0) {
        boss.laserTimer = 0;
        boss.laserFiring = false;
      }
    }
  }

  _aimedBullet(x, y, speed, color, r) {
    const s = this.state;
    const ang = Math.atan2(s.player.y - y, s.player.x - x);
    this._spawnEnemyBullet(x, y, Math.cos(ang) * speed, Math.sin(ang) * speed, color, r);
  }

  _spawnEnemyBullet(x, y, vx, vy, color, r = 6) {
    this.state.enemyBullets.push({ x, y, vx, vy, color, r, grazed: false });
  }

  _updateEnemyBullets(dt) {
    const s = this.state;
    const p = s.player;
    for (let i = s.enemyBullets.length - 1; i >= 0; i--) {
      const b = s.enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -30 || b.x > THUNDER_W + 30 || b.y < -30 || b.y > THUNDER_H + 30) {
        s.enemyBullets.splice(i, 1);
        continue;
      }

      const dist = Math.hypot(b.x - p.x, b.y - p.y);
      if (dist <= p.hitboxR + b.r * 0.65) {
        s.enemyBullets.splice(i, 1);
        this._hitPlayer(55 + s.stage * 8);
        continue;
      }

      // Graze detection (classic bullet-hell 擦分!)
      if (!b.grazed && dist <= p.grazeR + b.r) {
        b.grazed = true;
        s.grazeCount += 1;
        const gMult = s.stats.armor.grazeBonus || 1;
        const pts = Math.round(120 * gMult);
        s.score += pts;
        const charge = 5 * (s.stats.armor.odChargeMult || 1);
        p.overdriveGauge = Math.min(100, p.overdriveGauge + charge);
        this._spawnParticles((b.x + p.x) * 0.5, (b.y + p.y) * 0.5, '#38bdf8', 3, 90);
        if (s.grazeCount % 3 === 1) {
          this._spawnPopup(p.x, p.y - 26, `擦分 +${pts}`, '#67e8f9', 0.85);
        }
        if (p.overdriveGauge >= 100 && p.overdriveTimer <= 0) {
          this.triggerOverdrive(7.5);
        }
      }
    }
  }

  _hitPlayer(dmg) {
    const s = this.state;
    const p = s.player;
    if (p.invulnTimer > 0 || s.gameOver) return;

    if (p.shield) {
      p.shield = false;
      p.invulnTimer = 1.6;
      s.shakeTimer = 0.25;
      s.shakeMag = 6;
      this._addShockwave(p.x, p.y, '#38bdf8', 175);
      this._spawnPopup(p.x, p.y - 36, '🛡️ 护盾抵消伤害!', '#7dd3fc', 1.15);
      this.onEvent('sfx', { name: 'thunderShieldBreak' });
      // Clear close bullets on shield break
      s.enemyBullets = s.enemyBullets.filter((eb) => Math.hypot(eb.x - p.x, eb.y - p.y) > 155);
      return;
    }

    p.hp = Math.max(0, p.hp - dmg);
    p.hitFlash = 0.25;
    p.invulnTimer = 1.6;
    p.weaponLevel = Math.max(1, p.weaponLevel - 1);
    s.combo = 0;
    s.shakeTimer = 0.35;
    s.shakeMag = 9;
    this._spawnParticles(p.x, p.y, '#ef4444', 18, 180);
    this.onEvent('sfx', { name: 'thunderHit' });

    if (p.hp <= 0) {
      s.gameOver = true;
      s.running = false;
      this.onEvent('sfx', { name: 'thunderBossBoom' });
      this.onEvent('gameover', this.getHudSnapshot());
      return;
    }

    // Golden armor counter-overdrive on hull hit!
    if (s.stats.armor.counterOverdrive && p.goldenCooldown <= 0) {
      p.goldenCooldown = 8.0;
      this.triggerOverdrive(6.5);
      this._spawnPopup(p.x, p.y - 54, '👑 黄金圣甲反击暴走!', '#fde047', 1.2);
    }

    this.onEvent('hud', this.getHudSnapshot());
  }

  _spawnPickup(kind, x, y, burst = true) {
    const angle = burst ? -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9 : -Math.PI * 0.5;
    const speed = burst ? 110 + Math.random() * 140 : 60;
    this.state.pickups.push({
      kind,
      x: clamp(x, 22, THUNDER_W - 22),
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: kind === 'power' || kind === 'chest' ? 16 : kind === 'gem_s' ? 9 : 13,
      age: 0,
      magnetized: false
    });
  }

  _updatePickups(dt) {
    const s = this.state;
    const p = s.player;
    const magnetR = p.overdriveTimer > 0 || p.y < 210 ? 480 : 145;

    for (let i = s.pickups.length - 1; i >= 0; i--) {
      const pk = s.pickups[i];
      pk.age += dt;
      const dist = Math.hypot(p.x - pk.x, p.y - pk.y);

      if (dist <= magnetR) pk.magnetized = true;

      if (pk.magnetized) {
        if (!pk.trail) pk.trail = [];
        pk.trail.push({ x: pk.x, y: pk.y });
        if (pk.trail.length > 6) pk.trail.shift();

        const ang = Math.atan2(p.y - pk.y, p.x - pk.x);
        pk.magnetSpeed = Math.min(760, (pk.magnetSpeed || 420) + 1450 * dt);
        const steer = 1 - Math.exp(-16 * dt);
        const tvx = Math.cos(ang) * pk.magnetSpeed;
        const tvy = Math.sin(ang) * pk.magnetSpeed;
        pk.vx += (tvx - pk.vx) * steer;
        pk.vy += (tvy - pk.vy) * steer;
      } else {
        pk.vx *= Math.exp(-2.4 * dt);
        pk.vy = Math.min(135, pk.vy + 220 * dt);
        // Gentle screen boundary bounce
        if (pk.x < 18 || pk.x > THUNDER_W - 18) pk.vx *= -0.8;
      }

      pk.x += pk.vx * dt;
      pk.y += pk.vy * dt;

      if (pk.y > THUNDER_H + 40) {
        s.pickups.splice(i, 1);
        continue;
      }

      if (dist <= 26) {
        s.pickups.splice(i, 1);
        this._collectPickup(pk.kind, pk.x, pk.y);
      }
    }
  }

  _collectPickup(kind, x, y) {
    const s = this.state;
    const p = s.player;
    if (kind === 'power') {
      if (p.weaponLevel < 4) {
        p.weaponLevel += 1;
        s.score += 500;
        this._spawnPopup(x, y - 16, `⬆️ 火力 Lv.${p.weaponLevel}`, '#fde047', 1.15);
        this.onEvent('sfx', { name: 'thunderPowerUp' });
      } else {
        this.triggerOverdrive(7.5);
      }
    } else if (kind === 'overdrive') {
      this.triggerOverdrive(7.5);
    } else if (kind === 'shield') {
      p.shield = true;
      s.score += 300;
      this._spawnPopup(x, y - 16, '🛡️ 高能护盾展开!', '#38bdf8', 1.1);
      this.onEvent('sfx', { name: 'thunderPowerUp' });
    } else if (kind === 'heal') {
      const heal = Math.round(p.maxHp * 0.28);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      this._spawnPopup(x, y - 16, `💚 生命 +${heal}`, '#4ade80', 1.05);
      this.onEvent('sfx', { name: 'thunderPowerUp' });
    } else if (kind === 'bomb') {
      if (p.bombs < p.maxBombs) p.bombs += 1;
      s.score += 400;
      this._spawnPopup(x, y - 16, '💣 高能爆弹 +1', '#f472b6', 1.1);
      this.onEvent('sfx', { name: 'thunderPowerUp' });
    } else if (kind === 'chest') {
      s.goldEarned += 180;
      s.score += 2000;
      this._spawnPopup(x, y - 18, '🧰 装备宝箱 +180 金币!', '#fde047', 1.25);
      this.onEvent('sfx', { name: 'thunderPowerUp' });
    } else if (kind === 'gem_l') {
      s.goldEarned += 25;
      s.score += 320;
      this.onEvent('sfx', { name: 'thunderGem' });
    } else if (kind === 'gem_m') {
      s.goldEarned += 10;
      s.score += 140;
      this.onEvent('sfx', { name: 'thunderGem' });
    } else {
      s.goldEarned += 3;
      s.score += 65;
      p.overdriveGauge = Math.min(100, p.overdriveGauge + 1.5);
      this.onEvent('sfx', { name: 'thunderGem' });
    }
  }

  _spawnParticles(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.5,
        color,
        life: 0.25 + Math.random() * 0.3,
        maxLife: 0.55
      });
    }
  }

  _addShockwave(x, y, color, maxR) {
    this.state.shockwaves.push({ x, y, r: 8, maxR, color, life: 0.36, maxLife: 0.36 });
  }

  _spawnPopup(x, y, text, color = '#fde047', scale = 1) {
    this.state.popups.push({
      x: clamp(x, 70, THUNDER_W - 70),
      y,
      text,
      color,
      scale,
      life: 1.05,
      maxLife: 1.05
    });
  }

  _updateEffects(dt) {
    const s = this.state;
    const trailDrift = s.scrollSpeed * 0.55 * dt;
    const trails = s.player.trailPoints;
    for (let i = trails.length - 1; i >= 0; i--) {
      const tp = trails[i];
      tp.ly += trailDrift;
      tp.ry += trailDrift;
      tp.life -= dt;
      if (tp.life <= 0) trails.splice(i, 1);
    }
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) s.particles.splice(i, 1);
    }
    for (let i = s.shockwaves.length - 1; i >= 0; i--) {
      const sw = s.shockwaves[i];
      sw.life -= dt;
      sw.r = sw.maxR * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) s.shockwaves.splice(i, 1);
    }
    for (let i = s.popups.length - 1; i >= 0; i--) {
      const pp = s.popups[i];
      pp.y -= 32 * dt;
      pp.life -= dt;
      if (pp.life <= 0) s.popups.splice(i, 1);
    }
  }
}
