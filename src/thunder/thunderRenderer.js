import { THUNDER_W, THUNDER_H, FIGHTERS, WINGMEN } from './thunderConfig.js';

const STAGE_PALETTES = [
  { top: '#050816', mid: '#0f172a', bot: '#1e1b4b', nebula: 'rgba(56, 189, 248, 0.14)' },
  { top: '#0d041d', mid: '#1e1038', bot: '#311042', nebula: 'rgba(192, 132, 252, 0.16)' },
  { top: '#18060e', mid: '#2b0b19', bot: '#3f111f', nebula: 'rgba(244, 63, 94, 0.16)' },
  { top: '#031515', mid: '#06282a', bot: '#0c3a3e', nebula: 'rgba(45, 212, 191, 0.15)' },
  { top: '#171103', mid: '#291e07', bot: '#3b2509', nebula: 'rgba(251, 191, 36, 0.15)' }
];

function drawFighterBody(ctx, x, y, fighter, isOD, time, scale = 1, bank = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(bank);

  const primary = isOD ? '#fde047' : fighter.color;
  const accent = isOD ? '#f43f5e' : fighter.accent;

  // Overdrive golden aura halo
  if (isOD) {
    ctx.save();
    const pulse = 0.72 + Math.sin(time * 22) * 0.25;
    const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
    aura.addColorStop(0, `rgba(253, 224, 71, ${0.42 * pulse})`);
    aura.addColorStop(0.55, `rgba(244, 63, 94, ${0.28 * pulse})`);
    aura.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Twin ion afterburner plumes
  const flameH = (isOD ? 26 : 16) + Math.sin(time * 48) * 5;
  for (const ox of [-9, 9]) {
    const fg = ctx.createLinearGradient(ox, 16, ox, 16 + flameH);
    fg.addColorStop(0, '#ffffff');
    fg.addColorStop(0.35, isOD ? '#fde047' : primary);
    fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(ox - 4, 16);
    ctx.lineTo(ox + 4, 16);
    ctx.lineTo(ox, 16 + flameH);
    ctx.closePath();
    ctx.fill();
  }

  // Outer swept delta wings
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(10, -10);
  ctx.lineTo(31, 10);
  ctx.lineTo(25, 19);
  ctx.lineTo(11, 13);
  ctx.lineTo(7, 20);
  ctx.lineTo(-7, 20);
  ctx.lineTo(-11, 13);
  ctx.lineTo(-25, 19);
  ctx.lineTo(-31, 10);
  ctx.lineTo(-10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner metallic wing armor plates
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(14, 8);
  ctx.lineTo(0, 14);
  ctx.lineTo(-14, 8);
  ctx.closePath();
  ctx.fill();

  // Wing stripe highlights
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, 8);
  ctx.lineTo(-10, -4);
  ctx.moveTo(22, 8);
  ctx.lineTo(10, -4);
  ctx.stroke();

  // Cockpit crystal canopy
  const cg = ctx.createLinearGradient(0, -16, 0, 2);
  cg.addColorStop(0, '#e0f2fe');
  cg.addColorStop(0.5, primary);
  cg.addColorStop(1, '#0f172a');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.ellipse(0, -7, 4.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawFighterPreview(canvas, fighterId = 'alien', wingmanId = 'guardian', time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 8, w * 0.5, h * 0.5, w * 0.65);
  bg.addColorStop(0, '#1e293b');
  bg.addColorStop(1, '#090d1a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle holo grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 20) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 20) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  const fighter = FIGHTERS[fighterId] || FIGHTERS.alien;
  const wingman = WINGMEN[wingmanId] || WINGMEN.guardian;
  const hoverY = h * 0.54 + Math.sin(time * 3.2) * 4;

  // Draw twin wingmen
  for (const dir of [-1, 1]) {
    const wx = w * 0.5 + dir * 56;
    const wy = hoverY + 12 + Math.cos(time * 4 + dir) * 3;
    ctx.fillStyle = wingman.color;
    ctx.beginPath();
    ctx.moveTo(wx, wy - 10);
    ctx.lineTo(wx + 8, wy + 7);
    ctx.lineTo(wx - 8, wy + 7);
    ctx.closePath();
    ctx.fill();
  }

  drawFighterBody(ctx, w * 0.5, hoverY, fighter, false, time, 1.35, Math.sin(time * 1.8) * 0.06);
}

export class ThunderRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.stars = Array.from({ length: 72 }, (_, i) => ({
      x: ((i * 73) % THUNDER_W),
      y: ((i * 137) % THUNDER_H),
      size: i % 4 === 0 ? 2.4 : i % 2 === 0 ? 1.6 : 1.0,
      speed: i % 4 === 0 ? 1.85 : i % 2 === 0 ? 1.05 : 0.55,
      alpha: 0.35 + (i % 5) * 0.14
    }));
  }

  resize() {
    const parent = this.canvas?.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const maxW = Math.max(240, rect.width - 4);
    const maxH = Math.max(320, rect.height - 4);

    const aspect = THUNDER_W / THUNDER_H;
    let cssW = maxW;
    let cssH = cssW / aspect;
    if (cssH > maxH) {
      cssH = maxH;
      cssW = cssH * aspect;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(cssW)}px`;
    this.canvas.style.height = `${Math.floor(cssH)}px`;
    this.canvas.width = Math.round(THUNDER_W * this.dpr);
    this.canvas.height = Math.round(THUNDER_H * this.dpr);
  }

  render(state, dt = 0.016) {
    if (!state || !this.ctx) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Camera shake
    if (state.shakeTimer > 0) {
      const mag = state.shakeMag * (state.shakeTimer / 0.5);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this._drawBackdrop(ctx, state, dt);
    this._drawPickups(ctx, state);
    this._drawPlayerBullets(ctx, state);
    this._drawEnemies(ctx, state);
    if (state.boss) this._drawBoss(ctx, state, state.boss);
    this._drawPlayer(ctx, state);
    this._drawEnemyBullets(ctx, state);
    this._drawShockwavesAndParticles(ctx, state);
    if (state.bombAnim) this._drawBombStrike(ctx, state.bombAnim);
    if (state.phase === 'warning') this._drawWarningBanner(ctx, state);
    this._drawPopups(ctx, state);

    // Overdrive neon screen border pulse
    if (state.player.overdriveTimer > 0) {
      const pulse = 0.25 + Math.sin(state.time * 16) * 0.14;
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulse})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, THUNDER_W - 8, THUNDER_H - 8);
    }

    ctx.restore();
  }

  _drawBackdrop(ctx, state, dt) {
    const pal = STAGE_PALETTES[(state.stage - 1) % STAGE_PALETTES.length];
    const grad = ctx.createLinearGradient(0, 0, 0, THUNDER_H);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.55, pal.mid);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, THUNDER_W, THUNDER_H);

    // Drifting nebula bloom
    const ny = (state.time * 28) % (THUNDER_H + 300) - 150;
    const neb = ctx.createRadialGradient(THUNDER_W * 0.35, ny, 20, THUNDER_W * 0.35, ny, 260);
    neb.addColorStop(0, pal.nebula);
    neb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, THUNDER_W, THUNDER_H);

    // Parallax starfield (stretches into warp streaks during overdrive/warp!)
    const isFast = state.player.overdriveTimer > 0 || state.phase === 'warp';
    for (const st of this.stars) {
      st.y = (st.y + state.scrollSpeed * st.speed * dt) % THUNDER_H;
      ctx.fillStyle = isFast ? `rgba(125, 211, 252, ${st.alpha})` : `rgba(241, 245, 249, ${st.alpha})`;
      if (isFast) {
        ctx.fillRect(st.x, st.y - st.speed * 18, st.size, st.speed * 22);
      } else {
        ctx.fillRect(st.x, st.y, st.size, st.size);
      }
    }
  }

  _drawPlayer(ctx, state) {
    const p = state.player;
    const isOD = p.overdriveTimer > 0;
    const blink = p.invulnTimer > 0 && Math.floor(state.time * 24) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.45;

    // Wingmen hovering beside player
    const wing = state.stats.wingman;
    for (const dir of [-1, 1]) {
      const wx = p.x + dir * 44;
      const wy = p.y + 8 + Math.sin(state.time * 9 + dir) * 3;
      ctx.fillStyle = isOD ? '#fde047' : wing.color;
      ctx.beginPath();
      ctx.moveTo(wx, wy - 9);
      ctx.lineTo(wx + 7, wy + 7);
      ctx.lineTo(wx - 7, wy + 7);
      ctx.closePath();
      ctx.fill();
    }

    drawFighterBody(ctx, p.x, p.y, state.stats.fighter, isOD, state.time, 1, p.bankAngle);

    // Classic bullet-hell bright center hitbox core!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.hitboxR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isOD ? '#f43f5e' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Energy shield dome
    if (p.shield) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 2, 36 + Math.sin(state.time * 8) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }

  _drawPlayerBullets(ctx, state) {
    for (const b of state.playerBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const ang = Math.atan2(b.vy, b.vx) + Math.PI * 0.5;
      ctx.rotate(ang);

      if (b.kind === 'crescent' || b.kind === 'guard') {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 1.25, Math.PI * 1.15, Math.PI * 1.85);
        ctx.quadraticCurveTo(0, -b.r * 0.35, -b.r * 1.1, -b.r * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-b.r * 0.55, -b.r * 0.85, b.r * 1.1, 2.5);
      } else if (b.kind === 'beam' || b.kind === 'rail') {
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.r * 0.55, -18, b.r * 1.1, 36);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-b.r * 0.25, -16, b.r * 0.5, 32);
      } else if (b.kind === 'homing' || b.kind === 'missile') {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = b.color;
        ctx.fillRect(-3.5, -11, 7, 22);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1.5, -9, 3, 18);
      }
      ctx.restore();
    }
  }

  _drawEnemies(ctx, state) {
    for (const en of state.enemies) {
      ctx.save();
      ctx.translate(en.x, en.y);
      const hit = en.hitFlash > 0;

      if (en.kind === 'carrier') {
        // Red golden-trimmed power-up transport plane
        ctx.fillStyle = hit ? '#ffffff' : '#ef4444';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 26);
        ctx.lineTo(28, -4);
        ctx.lineTo(14, -22);
        ctx.lineTo(-14, -22);
        ctx.lineTo(-28, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', 0, -1);
      } else if (en.kind === 'gunship') {
        ctx.fillStyle = hit ? '#ffffff' : '#f97316';
        ctx.strokeStyle = '#fed7aa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 28);
        ctx.lineTo(30, 0);
        ctx.lineTo(20, -24);
        ctx.lineTo(-20, -24);
        ctx.lineTo(-30, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (en.kind === 'spinner') {
        ctx.rotate(en.age * 3.5);
        ctx.fillStyle = hit ? '#ffffff' : '#a855f7';
        ctx.strokeStyle = '#e9d5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          const rad = k % 2 === 0 ? 26 : 15;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = hit ? '#ffffff' : en.kind === 'interceptor' ? '#ec4899' : '#64748b';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 18);
        ctx.lineTo(18, -10);
        ctx.lineTo(0, -4);
        ctx.lineTo(-18, -10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Tiny HP bar when damaged
      if (en.hp < en.maxHp) {
        const bw = en.r * 1.5;
        ctx.rotate(0);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(-bw * 0.5, -en.r - 10, bw, 4);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(-bw * 0.5, -en.r - 10, bw * Math.max(0, en.hp / en.maxHp), 4);
      }

      ctx.restore();
    }
  }

  _drawBoss(ctx, state, boss) {
    // Telegraphed vertical laser beam warning / firing
    if (boss.laserTimer > 5.0 && boss.laserTimer <= 7.0) {
      ctx.save();
      if (!boss.laserFiring) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(boss.laserX, boss.y + 30);
        ctx.lineTo(boss.laserX, THUNDER_H);
        ctx.stroke();
      } else {
        const lg = ctx.createLinearGradient(boss.laserX - 18, 0, boss.laserX + 18, 0);
        lg.addColorStop(0, 'rgba(244, 63, 94, 0)');
        lg.addColorStop(0.5, '#ffffff');
        lg.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(boss.laserX - 20, boss.y + 24, 40, THUNDER_H - boss.y);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(boss.x, boss.y);
    const hit = boss.hitFlash > 0;

    // Sweeping dreadnought hull
    ctx.fillStyle = hit ? '#ffffff' : '#1e293b';
    ctx.strokeStyle = boss.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.lineTo(42, 22);
    ctx.lineTo(86, 6);
    ctx.lineTo(74, -34);
    ctx.lineTo(28, -46);
    ctx.lineTo(-28, -46);
    ctx.lineTo(-74, -34);
    ctx.lineTo(-86, 6);
    ctx.lineTo(-42, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glowing turrets & wing plating
    ctx.fillStyle = hit ? '#ffffff' : '#334155';
    ctx.fillRect(-62, -16, 124, 24);
    ctx.fillStyle = boss.secondary;
    ctx.beginPath();
    ctx.arc(-50, 0, 10, 0, Math.PI * 2);
    ctx.arc(50, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    // Central pulsing Boss reactor core
    const cg = ctx.createRadialGradient(0, 2, 2, 0, 2, 24);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.5, boss.core);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 2, 22 + Math.sin(state.time * 12) * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawEnemyBullets(ctx, state) {
    for (const b of state.enemyBullets) {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPickups(ctx, state) {
    for (const pk of state.pickups) {
      ctx.save();
      ctx.translate(pk.x, pk.y);
      const pulse = 1 + Math.sin(pk.age * 10) * 0.08;
      ctx.scale(pulse, pulse);

      if (pk.kind === 'power') {
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', 0, 1);
      } else if (pk.kind === 'shield' || pk.kind === 'heal' || pk.kind === 'bomb' || pk.kind === 'chest') {
        const badge = pk.kind === 'shield' ? 'S' : pk.kind === 'heal' ? '+' : pk.kind === 'bomb' ? 'B' : '箱';
        const col = pk.kind === 'shield' ? '#0ea5e9' : pk.kind === 'heal' ? '#10b981' : pk.kind === 'bomb' ? '#ec4899' : '#eab308';
        ctx.fillStyle = col;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, 0, 1);
      } else {
        // Golden score crystal gem
        const sz = pk.kind === 'gem_l' ? 9 : pk.kind === 'gem_m' ? 7 : 5;
        ctx.fillStyle = pk.kind === 'gem_l' ? '#38bdf8' : '#fde047';
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.85, 0);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.85, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawShockwavesAndParticles(ctx, state) {
    for (const sw of state.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawBombStrike(ctx, anim) {
    const t = 1 - anim.timer / anim.max;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    // Twin orbital energy pillars sweeping upward
    const grad = ctx.createLinearGradient(0, THUNDER_H, 0, 0);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
    grad.addColorStop(0.5, 'rgba(224, 242, 254, 0.85)');
    grad.addColorStop(1, 'rgba(192, 132, 252, 0.9)');
    ctx.fillStyle = grad;
    const beamW = 86 * (1 - t * 0.5);
    ctx.fillRect(THUNDER_W * 0.25 - beamW * 0.5, 0, beamW, THUNDER_H);
    ctx.fillRect(THUNDER_W * 0.75 - beamW * 0.5, 0, beamW, THUNDER_H);
    ctx.restore();
  }

  _drawWarningBanner(ctx, state) {
    const flash = 0.55 + Math.sin(state.time * 18) * 0.35;
    ctx.save();
    ctx.fillStyle = `rgba(220, 38, 38, ${flash * 0.38})`;
    ctx.fillRect(0, 295, THUNDER_W, 132);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 295);
    ctx.lineTo(THUNDER_W, 295);
    ctx.moveTo(0, 427);
    ctx.lineTo(THUNDER_W, 427);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠️ WARNING ⚠️', THUNDER_W * 0.5, 344);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(state.warningBoss?.name || 'BOSS 接近中!', THUNDER_W * 0.5, 382);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(state.warningBoss?.subtitle || '', THUNDER_W * 0.5, 408);
    ctx.restore();
  }

  _drawPopups(ctx, state) {
    for (const pp of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pp.life * 1.4);
      ctx.font = `900 ${Math.round(16 * pp.scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.lineWidth = 4;
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }
  }
}
