import {
  DINO_W,
  DINO_H,
  DINO_LANES,
  DINO_COLS,
  DINO_GRID,
  DINO_UNITS,
  DINO_ENEMIES
} from './dinoConfig.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class DinoEngine {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.state = null;
  }

  cellCenter(lane, col) {
    return {
      x: DINO_GRID.x + (col + 0.5) * DINO_GRID.cellW,
      y: DINO_GRID.y + (lane + 0.5) * DINO_GRID.cellH
    };
  }

  screenToCell(x, y) {
    const col = Math.floor((x - DINO_GRID.x) / DINO_GRID.cellW);
    const lane = Math.floor((y - DINO_GRID.y) / DINO_GRID.cellH);
    if (lane < 0 || lane >= DINO_LANES || col < 0 || col >= DINO_COLS) return null;
    return { lane, col };
  }

  loadLevel(levelDef, { unlockedUnits = null } = {}) {
    const cooldowns = {};
    for (const key of Object.keys(DINO_UNITS)) cooldowns[key] = 0;

    this.state = {
      level: levelDef,
      theme: levelDef.theme || 'valley',
      time: 0,
      speedMult: 1,
      paused: false,
      won: false,
      lost: false,
      energy: levelDef.startEnergy || 250,
      score: 0,
      ultimateGauge: 25,
      selectedUnitId: 'solar',
      shovelMode: false,
      unlockedUnits:
        unlockedUnits ||
        Object.keys(DINO_UNITS).filter((id) => DINO_UNITS[id].unlockLevel <= (Number(levelDef.id) || 30)),
      cooldowns,

      // Grid of placed Dino Mechs: null or unit object
      grid: Array.from({ length: DINO_LANES }, () => Array(DINO_COLS).fill(null)),
      sweepers: Array.from({ length: DINO_LANES }, (_, lane) => ({
        lane,
        active: false,
        used: false,
        x: DINO_GRID.x - 44,
        y: DINO_GRID.y + (lane + 0.5) * DINO_GRID.cellH
      })),

      enemies: [],
      projectiles: [],
      orbs: [],
      particles: [],
      shockwaves: [],
      arcs: [],
      smoke: [],
      craters: [],
      meteors: [],
      popups: [],
      flashAlpha: 0,

      // Wave director
      waveIndex: 0,
      spawnQueue: [],
      waveDelay: levelDef.id === 1 ? 5.5 : 4.2,
      skyOrbTimer: 3.5,
      bannerTimer: 2.0,
      bannerText: `${levelDef.name} · 准备迎敌!`,
      shakeTimer: 0,
      shakeMag: 0
    };

    this.onEvent('hud', this.getHudSnapshot());
    return this.state;
  }

  getHudSnapshot() {
    const s = this.state;
    if (!s) return null;
    return {
      energy: s.energy,
      score: s.score,
      waveIndex: s.waveIndex,
      totalWaves: s.level.waves.length,
      ultimateGauge: Math.min(100, Math.floor(s.ultimateGauge)),
      speedMult: s.speedMult,
      selectedUnitId: s.selectedUnitId,
      shovelMode: s.shovelMode,
      cooldowns: { ...s.cooldowns },
      won: s.won,
      lost: s.lost,
      paused: s.paused
    };
  }

  setPaused(flag) {
    if (!this.state) return;
    this.state.paused = !!flag;
    this.onEvent('hud', this.getHudSnapshot());
  }

  setSpeed(mult) {
    if (!this.state) return;
    this.state.speedMult = mult === 2 ? 2 : 1;
    this.onEvent('hud', this.getHudSnapshot());
  }

  selectUnit(unitId) {
    if (!this.state || !DINO_UNITS[unitId]) return;
    this.state.selectedUnitId = unitId;
    this.state.shovelMode = false;
    this.onEvent('hud', this.getHudSnapshot());
  }

  toggleShovel(forceVal = null) {
    if (!this.state) return;
    this.state.shovelMode = forceVal !== null ? !!forceVal : !this.state.shovelMode;
    this.onEvent('hud', this.getHudSnapshot());
  }

  getPlaceBlockReason(unitId, lane, col) {
    const s = this.state;
    if (!s || s.won || s.lost) return 'ended';
    const def = DINO_UNITS[unitId];
    if (!def) return 'invalid';
    if (lane < 0 || lane >= DINO_LANES || col < 0 || col >= DINO_COLS) return 'bounds';
    if (s.unlockedUnits && !s.unlockedUnits.includes(unitId)) return 'locked';
    if (s.grid[lane][col]) return 'occupied';
    if ((s.cooldowns[unitId] || 0) > 0.05) return 'cooldown';
    if (s.energy < def.cost) return 'energy';
    return null;
  }

  _pushOverlappingEnemies(lane, posX, role) {
    const s = this.state;
    const clearance = role === 'tank' ? 46 : 38;
    let pushed = false;
    for (const en of s.enemies) {
      if (en.lane !== lane) continue;
      if (en.x >= posX - 24 && en.x < posX + clearance) {
        en.x = Math.min(DINO_W - 10, posX + clearance + 4);
        en.hitSquish = 0.55;
        pushed = true;
      }
    }
    if (pushed) {
      const cy = DINO_GRID.y + (lane + 0.5) * DINO_GRID.cellH;
      this._addShockwave(posX + clearance * 0.7, cy, '#38bdf8', 50);
      this._spawnParticles(posX + clearance * 0.7, cy, '#93c5fd', 10, 130);
    }
  }

  placeUnit(unitId, lane, col, { showFeedback = false } = {}) {
    const s = this.state;
    const reason = this.getPlaceBlockReason(unitId, lane, col);
    if (reason) {
      if (showFeedback && lane >= 0 && lane < DINO_LANES && col >= 0 && col < DINO_COLS) {
        const pos = this.cellCenter(lane, col);
        if (reason === 'energy') {
          this._spawnPopup(pos.x, pos.y - 20, `🔋 电量不足 (需${DINO_UNITS[unitId].cost})`, '#f87171', 0.95);
          this.onEvent('blocked', { reason, unitId });
        } else if (reason === 'cooldown') {
          this._spawnPopup(pos.x, pos.y - 20, `⏳ 冷却中 ${(s.cooldowns[unitId] || 0).toFixed(1)}s`, '#fbbf24', 0.95);
          this.onEvent('blocked', { reason, unitId });
        } else if (reason === 'occupied') {
          this._spawnPopup(pos.x, pos.y - 20, '此处已驻守，可拖动换位', '#93c5fd', 0.9);
        }
      }
      return false;
    }

    const def = DINO_UNITS[unitId];
    const pos = this.cellCenter(lane, col);
    s.energy -= def.cost;
    s.cooldowns[unitId] = def.cooldown;
    s.grid[lane][col] = {
      id: unitId,
      def,
      lane,
      col,
      x: pos.x,
      y: pos.y,
      visualX: pos.x,
      visualY: pos.y,
      glideFromX: pos.x,
      glideFromY: pos.y,
      glideT: 0.18,
      glideDur: 0.18,
      hp: def.hp,
      maxHp: def.hp,
      actionTimer: def.role === 'eco' ? 2.2 : 0.25,
      recoil: 0,
      spawnPop: 0.36,
      dropStart: -34,
      dropT: 0,
      dropDur: 0.34,
      dropY: -34,
      hitFlash: 0,
      shieldFlash: 0,
      attackAnim: 0,
      beamActive: false,
      beamEndX: pos.x + 120,
      beamTick: 0,
      magmaActive: false,
      moveCd: 0
    };

    this._pushOverlappingEnemies(lane, pos.x, def.role);
    this._addShockwave(pos.x, pos.y, def.color, 56);
    this._spawnParticles(pos.x, pos.y + 14, def.color, 14, 135);
    this._spawnSmoke(pos.x, pos.y + 20, 4, 'rgba(226, 232, 240, 0.38)');
    this.onEvent('sfx', { name: 'dinoDeploy' });
    this.onEvent('hud', this.getHudSnapshot());
    return true;
  }

  moveUnit(fromLane, fromCol, toLane, toCol) {
    const s = this.state;
    if (!s || s.won || s.lost) return false;
    if (
      fromLane < 0 || fromLane >= DINO_LANES || fromCol < 0 || fromCol >= DINO_COLS ||
      toLane < 0 || toLane >= DINO_LANES || toCol < 0 || toCol >= DINO_COLS
    ) {
      return false;
    }
    if (fromLane === toLane && fromCol === toCol) return false;
    const unit = s.grid[fromLane][fromCol];
    if (!unit) return false;
    if (unit.moveCd > 0.05) {
      this._spawnPopup(unit.x, unit.y - 22, `⏳ 换位冷却 ${unit.moveCd.toFixed(1)}s`, '#fbbf24', 0.9);
      return false;
    }
    if (s.grid[toLane][toCol]) return false;

    const oldX = unit.visualX ?? unit.x;
    const oldY = unit.visualY ?? unit.y;
    const pos = this.cellCenter(toLane, toCol);

    s.grid[fromLane][fromCol] = null;
    unit.lane = toLane;
    unit.col = toCol;
    unit.x = pos.x;
    unit.y = pos.y;
    unit.visualX = oldX;
    unit.visualY = oldY;
    unit.glideFromX = oldX;
    unit.glideFromY = oldY;
    unit.glideT = 0;
    unit.glideDur = 0.18;
    unit.spawnPop = 0.28;
    unit.dropStart = -18;
    unit.dropT = 0;
    unit.dropDur = 0.26;
    unit.dropY = -18;
    unit.beamActive = false;
    unit.magmaActive = false;
    unit.moveCd = 1.5;
    s.grid[toLane][toCol] = unit;

    this._pushOverlappingEnemies(toLane, pos.x, unit.def.role);

    this._addArc(oldX, oldY, pos.x, pos.y, '#38bdf8', 0.24);
    this._addShockwave(oldX, oldY, '#94a3b8', 36);
    this._addShockwave(pos.x, pos.y, '#38bdf8', 52);
    this._spawnParticles(pos.x, pos.y, unit.def.color, 12, 120);
    this._spawnPopup(pos.x, pos.y - 22, '⚡ 战术换位!', '#38bdf8', 0.95);
    this.onEvent('sfx', { name: 'dinoDeploy' });
    this.onEvent('hud', this.getHudSnapshot());
    return true;
  }

  removeUnit(lane, col) {
    const s = this.state;
    if (!s || lane < 0 || lane >= DINO_LANES || col < 0 || col >= DINO_COLS) return false;
    const unit = s.grid[lane][col];
    if (!unit) return false;
    s.grid[lane][col] = null;
    const refund = Math.round(unit.def.cost * 0.5);
    s.energy += refund;
    this._spawnParticles(unit.x, unit.y, '#4ade80', 12, 115);
    this._spawnPopup(unit.x, unit.y - 20, `♻️ +${refund}🔋`, '#4ade80');
    this.onEvent('sfx', { name: 'dinoOrb' });
    this.onEvent('hud', this.getHudSnapshot());
    return true;
  }

  collectOrbAt(x, y, radius = 64) {
    const s = this.state;
    if (!s || s.won || s.lost) return 0;
    let count = 0;
    for (const orb of s.orbs) {
      if (!orb.collecting && Math.hypot(orb.x - x, orb.y - y) <= radius) {
        orb.collecting = true;
        orb.collectStartX = orb.x;
        orb.collectStartY = orb.y;
        orb.collectT = 0;
        count += 1;
      }
    }
    if (count > 0) this.onEvent('sfx', { name: 'dinoOrb' });
    return count;
  }

  triggerMeteorUltimate() {
    const s = this.state;
    if (!s || s.paused || s.won || s.lost) return false;
    if (s.ultimateGauge < 100) return false;

    s.ultimateGauge = 0;
    s.bannerTimer = 0;
    s.shakeTimer = 0.65;
    s.shakeMag = 11;
    s.flashAlpha = 0.28;
    this.onEvent('sfx', { name: 'dinoMeteor' });
    this._spawnPopup(DINO_W * 0.5, 112, '☄️ 陨石天降 · 灭世清场!', '#fde047', 1.35);

    const targets = [...s.enemies]
      .sort((a, b) => b.hp - a.hp)
      .slice(0, 6);

    for (let i = 0; i < 6; i++) {
      const t = targets[i];
      const tx = t ? t.x : 400 + (i % 3) * 170;
      const ty = t ? t.y : DINO_GRID.y + ((i % DINO_LANES) + 0.5) * DINO_GRID.cellH;
      s.meteors.push({
        x: tx,
        y: ty,
        curX: tx + 115,
        curY: -65 - i * 45,
        timer: 0.35 + i * 0.06,
        detonated: false
      });
    }

    this.onEvent('hud', this.getHudSnapshot());
    return true;
  }

  update(rawDt) {
    const s = this.state;
    if (!s || s.paused || s.won || s.lost) return;
    const stepDt = Math.min(0.05, Math.max(0.001, rawDt)) * s.speedMult;
    s.time += stepDt;

    if (s.bannerTimer > 0) s.bannerTimer = Math.max(0, s.bannerTimer - stepDt);
    if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - stepDt);
    if (s.flashAlpha > 0) s.flashAlpha = Math.max(0, s.flashAlpha - stepDt * 0.9);

    for (const k of Object.keys(s.cooldowns)) {
      if (s.cooldowns[k] > 0) s.cooldowns[k] = Math.max(0, s.cooldowns[k] - stepDt);
    }

    // Orbital supply pod energy battery drops
    s.skyOrbTimer -= stepDt;
    if (s.skyOrbTimer <= 0) {
      s.skyOrbTimer = 7.5;
      const ox = DINO_GRID.x + 80 + Math.random() * (DINO_COLS - 2) * DINO_GRID.cellW;
      const targetY = DINO_GRID.y + (0.9 + Math.random() * 3.4) * DINO_GRID.cellH;
      s.orbs.push({
        kind: 'drop',
        x: ox,
        y: 26,
        vx: 0,
        targetY,
        vy: 110,
        rot: (Math.random() - 0.5) * 0.28,
        value: 50,
        life: 14,
        autoCollectTimer: 1.35,
        collecting: false,
        collectT: 0
      });
    }

    this._updateWaveDirector(stepDt);
    this._updateUnits(stepDt);
    this._updateProjectiles(stepDt);
    this._updateEnemies(stepDt);
    this._updateSweepers(stepDt);
    this._updateMeteors(stepDt);
    this._updateOrbs(stepDt);
    this._updateEffects(stepDt);

    // Check Win!
    if (!s.won && !s.lost && s.waveIndex >= s.level.waves.length && s.spawnQueue.length === 0 && s.enemies.length === 0) {
      s.won = true;
      this.onEvent('sfx', { name: 'dinoVictory' });
      this.onEvent('victory', { levelId: s.level.id, score: s.score });
    }

    if (Math.floor(s.time * 10) !== Math.floor((s.time - stepDt) * 10)) {
      this.onEvent('hud', this.getHudSnapshot());
    }
  }

  _updateWaveDirector(dt) {
    const s = this.state;
    for (let i = s.spawnQueue.length - 1; i >= 0; i--) {
      const item = s.spawnQueue[i];
      item.delay -= dt;
      if (item.delay <= 0) {
        s.spawnQueue.splice(i, 1);
        this._spawnEnemy(item.type, item.lane);
      }
    }

    if (s.waveIndex < s.level.waves.length && s.spawnQueue.length === 0) {
      if (s.enemies.length === 0 && s.waveIndex > 0) {
        s.waveDelay = Math.min(s.waveDelay, 1.4);
      }
      s.waveDelay -= dt;
      if (s.waveDelay <= 0) {
        const wave = s.level.waves[s.waveIndex];
        s.waveIndex += 1;
        s.spawnQueue.push(...wave.spawns.map((sp) => ({ ...sp })));
        s.waveDelay = 12.5;
        if (wave.isBigWave) {
          s.bannerText = s.level.hasBoss ? '⚠️ 警报！机械暴君 Boss 压境!' : '🚨 最后一大波机械军团来袭!';
          s.bannerTimer = 2.6;
          this.onEvent('sfx', { name: 'dinoWave' });
        }
      }
    }
  }

  _spawnEnemy(type, lane) {
    const s = this.state;
    const def = DINO_ENEMIES[type] || DINO_ENEMIES.grunt;
    const hp = Math.round(def.hp * (s.level.hpMult || 1));
    const y = DINO_GRID.y + (lane + 0.5) * DINO_GRID.cellH;
    s.enemies.push({
      id: type,
      def,
      lane,
      x: DINO_W + 32,
      y,
      hp,
      maxHp: hp,
      speed: def.speed,
      attackTimer: 0,
      attackAnim: 0,
      slowTimer: 0,
      freezeTimer: 0,
      freezeCd: 0,
      burnTimer: 0,
      burnTick: 0,
      hitFlash: 0,
      hitSquish: 0,
      walkPhase: Math.random() * 6,
      _smokeFxAcc: (s.enemies.length * 0.23) % 1
    });
  }

  _consumeEmission(entity, key, ratePerSec, dt) {
    if (entity[key] === undefined) entity[key] = 0;
    entity[key] += ratePerSec * dt;
    let count = 0;
    while (entity[key] >= 1) {
      entity[key] -= 1;
      count += 1;
    }
    return count;
  }

  _updateUnits(dt) {
    const s = this.state;
    for (let lane = 0; lane < DINO_LANES; lane++) {
      for (let col = 0; col < DINO_COLS; col++) {
        const u = s.grid[lane][col];
        if (!u) continue;
        if (u.recoil > 0) u.recoil = Math.max(0, u.recoil - dt * 4.5);
        if (u.spawnPop > 0) u.spawnPop = Math.max(0, u.spawnPop - dt * 1.4);
        if (u.glideDur > 0 && u.glideT < u.glideDur) {
          u.glideT = Math.min(u.glideDur, u.glideT + dt);
          const gp = u.glideT / u.glideDur;
          const ease = 1 - Math.pow(1 - gp, 3);
          u.visualX = u.glideFromX + (u.x - u.glideFromX) * ease;
          u.visualY = u.glideFromY + (u.y - u.glideFromY) * ease;
        } else {
          u.visualX = u.x;
          u.visualY = u.y;
        }
        if (u.dropDur > 0 && u.dropT < u.dropDur) {
          u.dropT = Math.min(u.dropDur, u.dropT + dt);
          const dp = u.dropT / u.dropDur;
          const dropStart = u.dropStart ?? -34;
          if (dp < 0.62) {
            const t1 = dp / 0.62;
            u.dropY = dropStart * (1 - t1 * t1);
          } else if (dp < 1) {
            const t2 = (dp - 0.62) / 0.38;
            u.dropY = -Math.sin(t2 * Math.PI) * Math.abs(dropStart) * 0.24;
          } else {
            u.dropY = 0;
          }
        } else if (u.dropY < 0) {
          u.dropY = Math.min(0, u.dropY + dt * 140);
        }
        if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt);
        if (u.shieldFlash > 0) u.shieldFlash = Math.max(0, u.shieldFlash - dt);
        if (u.attackAnim > 0) u.attackAnim = Math.max(0, u.attackAnim - dt * 4.2);
        if (u.moveCd > 0) u.moveCd = Math.max(0, u.moveCd - dt);

        if (u.def.role === 'eco') {
          u.actionTimer -= dt;
          if (u.actionTimer <= 0) {
            u.actionTimer = 7.5;
            u.recoil = 0.28;
            u.attackAnim = 1.0;
            this._addShockwave(u.x, u.y - 12, '#34d399', 40);
            this._spawnParticles(u.x, u.y - 20, '#34d399', 8, 85);
            this._addArc(u.x - 16, u.y - 20, u.x + 16, u.y - 26, '#4ade80', 0.22);
            s.orbs.push({
              kind: 'reactor',
              x: u.x,
              y: u.y - 20,
              vx: (Math.random() - 0.5) * 44,
              targetY: u.y + 16,
              vy: -86,
              rot: (Math.random() - 0.5) * 0.4,
              value: 50,
              life: 14,
              autoCollectTimer: 1.0,
              collecting: false,
              collectT: 0
            });
          }
        } else if (u.def.role === 'beam') {
          // 霸王龙：持续高能射线！锁定本路最前 1-2 个目标持续贯穿灼烧
          const targets = s.enemies
            .filter((en) => en.lane === lane && en.x >= u.x - 6)
            .sort((a, b) => a.x - b.x);
          if (targets.length > 0) {
            const front = targets[0];
            const second = targets[1] && targets[1].x - front.x <= 120 ? targets[1] : null;
            const endTarget = second || front;
            u.beamActive = true;
            u.beamEndX = endTarget.x;
            u.recoil = 0.14;
            u.beamTick = (u.beamTick || 0) - dt;
            const doPopup = u.beamTick <= 0;
            if (doPopup) {
              u.beamTick = u.def.fireRate || 0.4;
              this.onEvent('sfx', { name: 'dinoShoot' });
            }
            const beamSparks = this._consumeEmission(u, '_beamFxAcc', 42, dt);
            if (beamSparks > 0) {
              this._spawnParticles(endTarget.x, u.y - 8, '#38bdf8', beamSparks, 95);
            }
            const fIdx = s.enemies.indexOf(front);
            if (fIdx >= 0) {
              this._damageEnemy(fIdx, u.def.atk * dt, '#38bdf8', doPopup ? Math.round(u.def.atk * 0.4) : 0);
            }
            if (second) {
              const sIdx = s.enemies.indexOf(second);
              if (sIdx >= 0) {
                this._damageEnemy(sIdx, u.def.atk * 0.55 * dt, '#7dd3fc', 0);
              }
            }
          } else {
            u.beamActive = false;
          }
        } else if (u.def.role === 'magma') {
          // 熔岩喷射龙：持续喷射岩浆流，让怪物持续燃烧！
          const hasCloseTarget = s.enemies.some(
            (en) => en.lane === lane && en.x >= u.x - 10 && en.x <= u.x + 460
          );
          u.magmaActive = hasCloseTarget;
          u.actionTimer -= dt;
          if (hasCloseTarget && u.actionTimer <= 0) {
            u.actionTimer = u.def.fireRate;
            u.recoil = 0.22;
            u.attackAnim = 0.85;
            this._fireUnitProjectile(u);
          } else if (!hasCloseTarget && u.actionTimer < 0) {
            u.actionTimer = 0.12;
          }
        } else if (u.def.fireRate > 0) {
          u.actionTimer -= dt;
          if (u.actionTimer <= 0) {
            const hasTarget =
              u.def.role === 'bomb_lob'
                ? s.enemies.length > 0
                : s.enemies.some((en) => en.lane === lane && en.x >= u.x - 10);
            if (hasTarget) {
              u.actionTimer = u.def.fireRate;
              u.recoil = 0.36;
              u.attackAnim = 1.0;
              this._fireUnitProjectile(u);
            } else {
              u.actionTimer = 0.18;
            }
          }
        }
      }
    }
  }

  _fireUnitProjectile(u) {
    const s = this.state;
    const role = u.def.role;
    const sx = u.x + 28;
    const sy = u.y - 6;

    if (role === 'bomb_lob') {
      // 翼龙轰炸机：抛物线精准投掷炸弹
      if (s.enemies.length === 0) return;
      const target = s.enemies.reduce((best, cur) => (cur.x < best.x ? cur : best), s.enemies[0]);
      this._spawnSmoke(sx - 8, sy + 6, 2, 'rgba(226, 232, 240, 0.36)', 7);
      s.projectiles.push({
        kind: 'bomb',
        lane: target.lane,
        startX: sx,
        startY: sy - 10,
        x: sx,
        y: sy - 10,
        targetX: target.x,
        targetY: target.y,
        t: 0,
        flightDur: 0.72,
        arcH: 135,
        rot: 0,
        dmg: u.def.atk,
        splashR: 112,
        color: '#f97316',
        trail: []
      });
      this.onEvent('sfx', { name: 'dinoShoot' });
      return;
    }

    if (role === 'magma') {
      // 熔岩流火团
      this._spawnParticles(sx, sy + 6, '#fb923c', 3, 85);
      s.projectiles.push({
        kind: 'magma',
        lane: u.lane,
        x: sx,
        y: sy + 6,
        maxX: u.x + 470,
        trail: [{ x: sx, y: sy + 6 }],
        vx: 375,
        vy: (Math.random() - 0.5) * 32,
        dmg: u.def.atk,
        color: '#f97316'
      });
      if (s.projectiles.length > 160) s.projectiles.shift();
      this.onEvent('sfx', { name: 'dinoShoot' });
      return;
    }

    // 冰霜剑龙：冰冻长矛
    this._spawnParticles(sx, sy, u.def.color, 6, 95);
    s.projectiles.push({
      kind: 'frost',
      lane: u.lane,
      x: sx,
      y: sy,
      trail: [{ x: sx, y: sy }],
      vx: 500,
      vy: 0,
      dmg: u.def.atk,
      frost: true,
      color: u.def.color
    });
    if (s.projectiles.length > 160) s.projectiles.shift();
    this.onEvent('sfx', { name: 'dinoFrost' });
  }

  _updateProjectiles(dt) {
    const s = this.state;
    for (let i = s.projectiles.length - 1; i >= 0; i--) {
      const pr = s.projectiles[i];

      if (pr.kind === 'bomb') {
        pr.t += dt / (pr.flightDur || 0.72);
        const t = clamp(pr.t, 0, 1);
        pr.x = pr.startX + (pr.targetX - pr.startX) * t;
        pr.y = pr.startY + (pr.targetY - pr.startY) * t - Math.sin(t * Math.PI) * pr.arcH;
        pr.rot += dt * 9;
        const bombSparks = this._consumeEmission(pr, '_trailFxAcc', 45, dt);
        if (bombSparks > 0) {
          this._spawnParticles(pr.x, pr.y - 12, '#fde047', bombSparks, 55);
        }
        if (pr.t >= 1) {
          this._addCrater(pr.targetX, pr.targetY + 12, 44);
          this._addShockwave(pr.targetX, pr.targetY, '#ffffff', pr.splashR * 0.55);
          this._addShockwave(pr.targetX, pr.targetY, '#f97316', pr.splashR);
          this._spawnParticles(pr.targetX, pr.targetY, '#fb923c', 20, 195);
          this._spawnSmoke(pr.targetX, pr.targetY, 6, 'rgba(30, 41, 59, 0.52)', 11);
          s.shakeTimer = Math.max(s.shakeTimer, 0.22);
          s.shakeMag = Math.max(s.shakeMag, 4.5);
          this.onEvent('sfx', { name: 'dinoBoom' });
          for (let e = s.enemies.length - 1; e >= 0; e--) {
            if (Math.hypot(s.enemies[e].x - pr.targetX, s.enemies[e].y - pr.targetY) <= pr.splashR) {
              this._damageEnemy(e, pr.dmg, '#fb923c');
            }
          }
          s.projectiles.splice(i, 1);
        }
        continue;
      }

      pr.trail.push({ x: pr.x, y: pr.y });
      if (pr.trail.length > 6) pr.trail.shift();

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.x > DINO_W + 40 || (pr.maxX && pr.x > pr.maxX) || pr.y < 0 || pr.y > DINO_H) {
        s.projectiles.splice(i, 1);
        continue;
      }

      let hitIdx = -1;
      for (let e = 0; e < s.enemies.length; e++) {
        const en = s.enemies[e];
        if (en.lane !== pr.lane) continue;
        if (Math.hypot(en.x - pr.x, en.y - pr.y) <= 28) {
          hitIdx = e;
          break;
        }
      }

      if (hitIdx >= 0) {
        const en = s.enemies[hitIdx];
        if (pr.kind === 'magma' && en) {
          en.burnTimer = Math.max(en.burnTimer, 4.5);
          this._spawnParticles(pr.x, pr.y, '#fb923c', 7, 120);
          this._damageEnemy(hitIdx, pr.dmg, '#f97316', pr.dmg);
        } else {
          if (pr.frost && en) {
            en.slowTimer = Math.max(en.slowTimer, 4.2);
            if ((en.freezeCd || 0) <= 0) {
              en.freezeTimer = en.id === 'boss' ? 1.2 : 2.5;
              en.freezeCd = 5.2;
              this._addShockwave(en.x, en.y, '#67e8f9', 56);
              this._spawnPopup(en.x, en.y - 36, '❄️ 冰封!', '#67e8f9', 1.0);
            }
            this._spawnParticles(pr.x, pr.y, '#67e8f9', 9, 120);
          }
          this._damageEnemy(hitIdx, pr.dmg, '#67e8f9');
        }
        s.projectiles.splice(i, 1);
      }
    }
  }

  _damageEnemy(idx, dmg, numColor = '#fde047', displayDmg = null) {
    const s = this.state;
    const en = s.enemies[idx];
    if (!en) return;
    en.hp -= dmg;
    en.hitFlash = 0.08;
    en.hitSquish = Math.max(en.hitSquish, 0.75);

    const shown = displayDmg !== null ? displayDmg : (dmg >= 14 ? Math.round(dmg) : 0);
    if (shown > 0) {
      this._spawnPopup(
        en.x + (Math.random() - 0.5) * 16,
        en.y - (en.def.size || 76) * 0.45,
        `-${shown}`,
        numColor,
        shown >= 90 ? 1.08 : 0.78
      );
    }

    if (en.hp <= 0) {
      s.enemies.splice(idx, 1);
      s.score += en.def.score;
      s.ultimateGauge = Math.min(100, s.ultimateGauge + en.def.ultCharge);

      this._addShockwave(en.x, en.y, '#ffffff', en.def.size * 0.52);
      this._addShockwave(en.x, en.y, '#fde047', en.def.size * 0.88);
      this._spawnParticles(en.x, en.y, '#f97316', 16, 195);
      if (en.freezeTimer > 0) this._spawnParticles(en.x, en.y, '#a5f3fc', 14, 165);
      this._spawnParticles(en.x, en.y, '#38bdf8', 6, 135);
      this._spawnSmoke(en.x, en.y, 4, 'rgba(30, 41, 59, 0.48)');

      s.orbs.push({
        kind: 'salvage',
        x: en.x,
        y: en.y - 10,
        vx: (Math.random() - 0.5) * 52,
        targetY: en.y + 12,
        vy: -95,
        rot: (Math.random() - 0.5) * 0.35,
        value: en.def.batteryDrop || 25,
        life: 14,
        autoCollectTimer: 0.85,
        collecting: false,
        collectT: 0
      });

      this.onEvent('sfx', { name: 'dinoBotDown' });
    }
  }

  _updateEnemies(dt) {
    const s = this.state;
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const en = s.enemies[i];
      if (!en) continue;
      if (en.hitFlash > 0) en.hitFlash = Math.max(0, en.hitFlash - dt);
      if (en.hitSquish > 0) en.hitSquish = Math.max(0, en.hitSquish - dt * 6.5);
      if (en.attackAnim > 0) en.attackAnim = Math.max(0, en.attackAnim - dt * 4.2);
      if (en.slowTimer > 0) en.slowTimer = Math.max(0, en.slowTimer - dt);
      if (en.freezeCd > 0) en.freezeCd = Math.max(0, en.freezeCd - dt);

      // Burning magma DoT effect!
      if (en.burnTimer > 0) {
        en.burnTimer = Math.max(0, en.burnTimer - dt);
        en.burnTick = (en.burnTick || 0) - dt;
        const doBurnNum = en.burnTick <= 0;
        if (doBurnNum) {
          en.burnTick = 0.5;
          this._spawnParticles(en.x, en.y - 12, '#fb923c', 3, 75);
          this._spawnSmoke(en.x, en.y - 22, 1, 'rgba(51, 65, 85, 0.35)', 7);
        }
        this._damageEnemy(i, 28 * dt, '#fb923c', doBurnNum ? 14 : 0);
        if (!s.enemies[i] || s.enemies[i] !== en) continue;
      }

      // Frozen solid inside ice cube -> immobilized & cannot attack!
      if (en.freezeTimer > 0) {
        en.freezeTimer = Math.max(0, en.freezeTimer - dt);
        if (en.freezeTimer <= 0) {
          this._spawnParticles(en.x, en.y, '#a5f3fc', 10, 120);
        }
        continue;
      }

      en.walkPhase += dt * (en.slowTimer > 0 ? 4.5 : 8.5);

      let blockingUnit = null;
      let stopX = en.x;
      for (let c = DINO_COLS - 1; c >= 0; c--) {
        const u = s.grid[en.lane][c];
        if (!u) continue;
        const offset = u.def.role === 'tank' ? 46 : 38;
        if (en.x >= u.x - 16 && en.x <= u.x + offset) {
          blockingUnit = u;
          stopX = u.x + offset;
          break;
        }
      }

      if (blockingUnit) {
        if (en.x < stopX - 4) {
          en.x = Math.min(stopX, en.x + 120 * dt);
        } else {
          en.x = stopX;
        }
        en.attackTimer -= dt;
        if (en.attackTimer <= 0) {
          en.attackTimer = en.def.attackCd;
          en.attackAnim = 1.0;
          blockingUnit.hp -= en.def.dmg;
          blockingUnit.hitFlash = 0.1;
          this._spawnParticles(blockingUnit.x + 28, blockingUnit.y, '#fbbf24', 5, 95);

          if (blockingUnit.def.role === 'tank') {
            blockingUnit.shieldFlash = 0.26;
            this._addArc(blockingUnit.x + 26, blockingUnit.y - 6, en.x - 10, en.y - 4, '#38bdf8', 0.22);
            this._spawnParticles(blockingUnit.x + 32, blockingUnit.y, '#38bdf8', 7, 125);
            this._damageEnemy(i, blockingUnit.def.atk, '#38bdf8');
          }
          if (blockingUnit.hp <= 0) {
            s.grid[blockingUnit.lane][blockingUnit.col] = null;
            this._addShockwave(blockingUnit.x, blockingUnit.y, '#94a3b8', 50);
            this._spawnSmoke(blockingUnit.x, blockingUnit.y, 4, 'rgba(71, 85, 105, 0.48)');
            this._spawnParticles(blockingUnit.x, blockingUnit.y, '#94a3b8', 12, 130);
          }
        }
      } else {
        const spd = en.speed * (en.slowTimer > 0 ? 0.55 : 1.0);
        en.x -= spd * dt;
        if (en.id !== 'drone') {
          const puffs = this._consumeEmission(en, '_smokeFxAcc', 4.8, dt);
          if (puffs > 0) {
            this._spawnSmoke(en.x + 12, en.y + 24, puffs, 'rgba(255, 255, 255, 0.16)', 5);
          }
        }
      }

      // Reached left base line -> trigger Sweeper or Lose!
      if (s.enemies[i] && en.x <= DINO_GRID.x + 8) {
        const sw = s.sweepers[en.lane];
        if (sw && !sw.used && !sw.active) {
          sw.active = true;
          this._spawnPopup(DINO_GRID.x + 56, sw.y - 20, '⚡ 防线救援车出击!', '#38bdf8', 1.2);
          this.onEvent('sfx', { name: 'dinoSweeper' });
        } else if (!sw || (sw.used && !sw.active)) {
          s.lost = true;
          this.onEvent('sfx', { name: 'dinoLose' });
          this.onEvent('defeat', { levelId: s.level.id, score: s.score });
          return;
        }
      }
    }
  }

  _updateSweepers(dt) {
    const s = this.state;
    for (const sw of s.sweepers) {
      if (!sw.active) continue;
      sw.x += 650 * dt;
      const swTicks = this._consumeEmission(sw, '_fxAcc', 60, dt);
      if (swTicks > 0) {
        this._spawnParticles(sw.x - 18, sw.y, '#38bdf8', Math.min(9, swTicks * 3), 85);
        this._spawnSmoke(sw.x - 24, sw.y + 6, Math.min(3, swTicks), 'rgba(226, 232, 240, 0.35)', 7);
      }
      for (let i = s.enemies.length - 1; i >= 0; i--) {
        const en = s.enemies[i];
        if (en.lane === sw.lane && Math.abs(en.x - sw.x) <= 46) {
          this._damageEnemy(i, en.id === 'boss' ? 750 : 99999, '#38bdf8');
        }
      }
      if (sw.x > DINO_W + 40) {
        sw.active = false;
        sw.used = true;
      }
    }
  }

  _updateMeteors(dt) {
    const s = this.state;
    for (let i = s.meteors.length - 1; i >= 0; i--) {
      const m = s.meteors[i];
      if (!m.detonated) {
        m.timer -= dt;
        const frac = clamp(1 - m.timer / 0.4, 0, 1);
        m.curX = m.x + (1 - frac) * 120;
        m.curY = -60 + frac * (m.y + 60);
        const meteorSmoke = this._consumeEmission(m, '_smokeFxAcc', 42, dt);
        if (meteorSmoke > 0) {
          this._spawnSmoke(m.curX, m.curY, meteorSmoke, 'rgba(251, 146, 60, 0.42)', 10);
        }
        if (m.timer <= 0) {
          m.detonated = true;
          this._addCrater(m.x, m.y + 12, 54);
          this._addShockwave(m.x, m.y, '#ffffff', 75);
          this._addShockwave(m.x, m.y, '#f97316', 135);
          this._spawnParticles(m.x, m.y, '#fde047', 18, 200);
          this._spawnSmoke(m.x, m.y, 5, 'rgba(51, 65, 85, 0.48)');
          this._addArc(m.x - 45, m.y - 35, m.x + 45, m.y + 20, '#fde047', 0.24);
          for (let e = s.enemies.length - 1; e >= 0; e--) {
            if (Math.hypot(s.enemies[e].x - m.x, s.enemies[e].y - m.y) <= 125) {
              this._damageEnemy(e, 320, '#fde047');
            }
          }
          s.meteors.splice(i, 1);
        }
      }
    }
  }

  _updateOrbs(dt) {
    const s = this.state;
    const targetBadgeX = DINO_W * 0.5;
    const targetBadgeY = 16;

    for (let i = s.orbs.length - 1; i >= 0; i--) {
      const orb = s.orbs[i];

      if (!orb.collecting) {
        orb.autoCollectTimer = (orb.autoCollectTimer ?? 1.1) - dt;
        if (orb.autoCollectTimer <= 0) {
          orb.collecting = true;
          orb.collectStartX = orb.x;
          orb.collectStartY = orb.y;
          orb.collectT = 0;
          this.onEvent('sfx', { name: 'dinoOrb' });
        }
      }

      if (orb.collecting) {
        orb.collectT = (orb.collectT || 0) + dt / 0.4;
        const t = clamp(orb.collectT, 0, 1);
        const sx = orb.collectStartX ?? orb.x;
        const sy = orb.collectStartY ?? orb.y;
        const ctrlX = (sx + targetBadgeX) * 0.5 + (sx < targetBadgeX ? -70 : 70);
        const ctrlY = Math.min(sy, targetBadgeY) - 65;
        const omt = 1 - t;
        orb.x = omt * omt * sx + 2 * omt * t * ctrlX + t * t * targetBadgeX;
        orb.y = omt * omt * sy + 2 * omt * t * ctrlY + t * t * targetBadgeY;
        orb.rot = (orb.rot || 0) + dt * 5;

        const orbSparks = this._consumeEmission(orb, '_trailFxAcc', 43.2, dt);
        if (orbSparks > 0) {
          this._spawnParticles(orb.x, orb.y, '#4ade80', orbSparks, 35);
        }

        if (t >= 1) {
          s.energy += orb.value;
          s.score += 15;
          s.orbs.splice(i, 1);
          this._spawnParticles(targetBadgeX, 24, '#4ade80', 5, 75);
          this._spawnPopup(targetBadgeX, 34, `+${orb.value}🔋`, '#4ade80', 0.92);
          this.onEvent('hud', this.getHudSnapshot());
        }
      } else {
        if (orb.y < orb.targetY || orb.vy < 0) {
          orb.x += (orb.vx || 0) * dt;
          orb.vy += 190 * dt;
          orb.y = orb.y + orb.vy * dt;
          if (orb.y >= orb.targetY && orb.vy > 0) {
            orb.y = orb.targetY;
            orb.vx = 0;
          }
        }
        orb.life -= dt;
        if (orb.life <= 0) s.orbs.splice(i, 1);
      }
    }
  }

  _spawnParticles(x, y, color, count, speed) {
    const s = this.state;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      s.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.5 + Math.random() * 3.5,
        color,
        life: 0.25 + Math.random() * 0.3,
        maxLife: 0.55
      });
    }
    if (s.particles.length > 240) s.particles.splice(0, s.particles.length - 240);
  }

  _spawnSmoke(x, y, count = 3, color = 'rgba(226, 232, 240, 0.38)', baseR = 9) {
    const s = this.state;
    for (let i = 0; i < count; i++) {
      s.smoke.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 26,
        vy: -12 - Math.random() * 24,
        r: baseR + Math.random() * 6,
        color,
        life: 0.4 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }
    if (s.smoke.length > 90) s.smoke.splice(0, s.smoke.length - 90);
  }

  _addArc(x1, y1, x2, y2, color = '#38bdf8', life = 0.22) {
    this.state.arcs.push({
      x1,
      y1,
      x2,
      y2,
      color,
      life,
      maxLife: life,
      seed: Math.random() * 100
    });
  }

  _addCrater(x, y, r = 52) {
    this.state.craters.push({ x, y, r, life: 3.8, maxLife: 3.8 });
    if (this.state.craters.length > 14) this.state.craters.shift();
  }

  _addShockwave(x, y, color, maxR) {
    this.state.shockwaves.push({ x, y, r: 6, maxR, color, life: 0.34, maxLife: 0.34 });
  }

  _spawnPopup(x, y, text, color = '#fde047', scale = 1) {
    this.state.popups.push({ x, y, text, color, scale, life: 1.05, maxLife: 1.05 });
  }

  _updateEffects(dt) {
    const s = this.state;
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) s.particles.splice(i, 1);
    }
    for (let i = s.smoke.length - 1; i >= 0; i--) {
      const sm = s.smoke[i];
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.r += dt * 16;
      sm.life -= dt;
      if (sm.life <= 0) s.smoke.splice(i, 1);
    }
    for (let i = s.arcs.length - 1; i >= 0; i--) {
      s.arcs[i].life -= dt;
      if (s.arcs[i].life <= 0) s.arcs.splice(i, 1);
    }
    for (let i = s.craters.length - 1; i >= 0; i--) {
      s.craters[i].life -= dt;
      if (s.craters[i].life <= 0) s.craters.splice(i, 1);
    }
    for (let i = s.shockwaves.length - 1; i >= 0; i--) {
      const sw = s.shockwaves[i];
      sw.life -= dt;
      sw.r = sw.maxR * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) s.shockwaves.splice(i, 1);
    }
    for (let i = s.popups.length - 1; i >= 0; i--) {
      const pp = s.popups[i];
      pp.y -= 28 * dt;
      pp.life -= dt;
      if (pp.life <= 0) s.popups.splice(i, 1);
    }
  }
}
