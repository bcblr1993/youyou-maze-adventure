import {
  WORLD_W,
  WORLD_H,
  BALL_RADIUS,
  STROKE_THICKNESS,
  SKETCH_PENS
} from './sketchConfig.js';

export class SketchRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.dpr = 1;
    this.viewW = WORLD_W;
    this.viewH = WORLD_H;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    this._paperCache = null;
    this._paperCacheKey = '';
  }

  _roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || WORLD_W));
    const h = Math.max(220, Math.round(rect.height || WORLD_H));
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    this.dpr = dpr;
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    const sx = w / WORLD_W;
    const sy = h / WORLD_H;
    this.scale = Math.min(sx, sy);
    this.offsetX = (w - WORLD_W * this.scale) * 0.5;
    this.offsetY = (h - WORLD_H * this.scale) * 0.5;

    this._ensurePaperCache();
  }

  clientToWorld(clientX, clientY) {
    if (!this.canvas) return { x: 0, y: 0 };
    const rect = this.canvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    return {
      x: (lx - this.offsetX) / (this.scale || 1),
      y: (ly - this.offsetY) / (this.scale || 1)
    };
  }

  _ensurePaperCache() {
    const key = `${this.viewW}x${this.viewH}@${this.dpr}`;
    if (this._paperCache && this._paperCacheKey === key) return;
    if (typeof document === 'undefined') return;

    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(this.viewW * this.dpr));
    c.height = Math.max(1, Math.round(this.viewH * this.dpr));
    const pctx = c.getContext('2d');
    if (!pctx) return;

    pctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    // Outer desk margin
    pctx.fillStyle = '#EFE6D2';
    pctx.fillRect(0, 0, this.viewW, this.viewH);

    // Logical drafting sheet
    pctx.save();
    pctx.translate(this.offsetX, this.offsetY);
    pctx.scale(this.scale, this.scale);

    this._roundRectPath(pctx, 4, 4, WORLD_W - 8, WORLD_H - 8, 16);
    pctx.fillStyle = '#FCF8EE';
    pctx.fill();
    pctx.lineWidth = 2;
    pctx.strokeStyle = '#DFD3BA';
    pctx.stroke();

    // Subtle engineering dot-grid (every 32px)
    pctx.fillStyle = '#DDD2BC';
    for (let gx = 32; gx < WORLD_W - 16; gx += 32) {
      for (let gy = 32; gy < WORLD_H - 16; gy += 32) {
        pctx.fillRect(gx - 1, gy - 1, 2, 2);
      }
    }

    // Notebook spiral/margin vertical rule
    pctx.strokeStyle = '#F2D8CA';
    pctx.lineWidth = 1.5;
    pctx.beginPath();
    pctx.moveTo(42, 12);
    pctx.lineTo(42, WORLD_H - 12);
    pctx.stroke();

    pctx.restore();
    this._paperCache = c;
    this._paperCacheKey = key;
  }

  render(state, extra = {}) {
    const ctx = this.ctx;
    if (!ctx || !state) return;

    this._ensurePaperCache();

    if (this._paperCache) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this._paperCache, 0, 0);
    } else {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.fillStyle = '#FCF8EE';
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }

    ctx.save();
    ctx.setTransform(
      this.dpr * this.scale,
      0,
      0,
      this.dpr * this.scale,
      this.dpr * this.offsetX,
      this.dpr * this.offsetY
    );

    // Clip to sheet interior
    this._roundRectPath(ctx, 6, 6, WORLD_W - 12, WORLD_H - 12, 14);
    ctx.clip();

    this._drawFans(ctx, state.fans, state.time);
    this._drawSwitchWires(ctx, state.switches, state.gates);
    this._drawGhostStrokes(ctx, state.ghostStrokes);
    if (state.hintVisible) {
      this._drawHintStrokes(ctx, state.level?.hintStrokes || [], state.hintAnimTime);
    }
    this._drawPlatforms(ctx, state.platforms);
    this._drawHazards(ctx, state.hazards, state.time);
    this._drawGates(ctx, state.gates);
    this._drawSwitches(ctx, state.switches);
    this._drawSeesaws(ctx, state.seesaws);
    this._drawPortals(ctx, state.portals);
    this._drawBumpers(ctx, state.bumpers);
    this._drawGoal(ctx, state.goal, state.time);
    this._drawStars(ctx, state.stars, state.time);
    this._drawBoulders(ctx, state.boulders);
    this._drawStrokes(ctx, state.strokes, state.time);
    if (state.activeStroke) {
      this._drawActiveStroke(ctx, state.activeStroke);
    }
    this._drawHeroes(ctx, state.heroes, state.winMode, state.time, state);
    this._drawParticles(ctx, state.particles);
    this._drawFloatingTexts(ctx, state.floatingTexts);

    if (extra.sandboxPreview) {
      this._drawSandboxCursor(ctx, extra.sandboxPreview);
    }

    ctx.restore();
  }

  _drawFans(ctx, fans, time) {
    for (const f of fans) {
      ctx.save();
      ctx.fillStyle = 'rgba(59, 154, 225, 0.08)';
      ctx.strokeStyle = 'rgba(59, 154, 225, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      this._roundRectPath(ctx, f.x - f.w * 0.5, f.y - f.h * 0.5, f.w, f.h, 14);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Wind streaks
      const mag = Math.hypot(f.dirX, f.dirY) || 1;
      const ux = f.dirX / mag;
      const uy = f.dirY / mag;
      ctx.strokeStyle = 'rgba(27, 94, 158, 0.42)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i += 1) {
        const phase = ((time * 1.1 + i * 0.25) % 1);
        const span = Math.min(f.w, f.h) * 0.72;
        const ox = (i - 1.5) * 26 * (-uy);
        const oy = (i - 1.5) * 26 * ux;
        const sx = f.x - ux * span * 0.45 + ox + ux * phase * span * 0.65;
        const sy = f.y - uy * span * 0.45 + oy + uy * phase * span * 0.65;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + ux * 26, sy + uy * 26);
        ctx.stroke();
      }

      // Fan badge
      const fx = f.x - ux * f.w * 0.36;
      const fy = f.y - uy * f.h * 0.36;
      ctx.translate(fx, fy);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E1B18';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(f.bladePhase);
      ctx.fillStyle = '#3B9AE1';
      for (let b = 0; b < 3; b += 1) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.ellipse(6, 0, 6, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1E1B18';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawSwitchWires(ctx, switches, gates) {
    for (const sw of switches) {
      const gate = gates.find((g) => g.id === sw.targetGateId);
      if (!gate) continue;
      ctx.save();
      ctx.strokeStyle = sw.pressed ? '#10B981' : '#94A3B8';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sw.x, sw.y);
      ctx.lineTo(sw.x, gate.y + gate.h * 0.35);
      ctx.lineTo(gate.x, gate.y + gate.h * 0.35);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawPlatforms(ctx, platforms) {
    for (const p of platforms) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle || 0);

      this._roundRectPath(ctx, -p.w * 0.5, -p.h * 0.5, p.w, p.h, 7);
      ctx.fillStyle = '#D9C5A0';
      ctx.fill();

      // Top grass/drafting accent strip on wide platforms
      if (p.w >= p.h * 1.5) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#70A24B';
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, Math.min(7, p.h * 0.32));
        ctx.restore();
      }

      this._roundRectPath(ctx, -p.w * 0.5, -p.h * 0.5, p.w, p.h, 7);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#1E1B18';
      ctx.stroke();

      // Decorative bolt dots at ends
      if (p.w >= 70) {
        ctx.fillStyle = '#7A684C';
        ctx.beginPath();
        ctx.arc(-p.w * 0.5 + 10, 0, 2.2, 0, Math.PI * 2);
        ctx.arc(p.w * 0.5 - 10, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawHazards(ctx, hazards, time) {
    for (const hz of hazards) {
      ctx.save();
      const left = hz.x - hz.w * 0.5;
      const top = hz.y - hz.h * 0.5;
      if (hz.kind === 'lava') {
        this._roundRectPath(ctx, left, top, hz.w, hz.h, 6);
        ctx.fillStyle = '#EA580C';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#7C2D12';
        ctx.stroke();
        // Little lava bubbles
        ctx.fillStyle = '#FDBA74';
        const count = Math.max(3, Math.floor(hz.w / 36));
        for (let i = 0; i < count; i += 1) {
          const bx = left + ((i + 0.5) * hz.w) / count;
          const by = top + 5 + Math.sin(time * 4 + i * 1.7) * 3;
          ctx.beginPath();
          ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const toothW = 18;
        const count = Math.max(2, Math.floor(hz.w / toothW));
        const actualW = hz.w / count;
        ctx.fillStyle = '#DC2626';
        ctx.strokeStyle = '#1E1B18';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          const sx = left + i * actualW;
          ctx.moveTo(sx, top + hz.h);
          ctx.lineTo(sx + actualW * 0.5, top);
          ctx.lineTo(sx + actualW, top + hz.h);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawGates(ctx, gates) {
    for (const g of gates) {
      const lift = (g.openAnim || 0) * (g.h - 10);
      ctx.save();
      ctx.translate(g.x, g.y - lift);
      this._roundRectPath(ctx, -g.w * 0.5, -g.h * 0.5, g.w, g.h, 6);
      ctx.fillStyle = g.isOpen ? '#86EFAC' : '#F97316';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#1E1B18';
      ctx.stroke();
      // Stripes
      ctx.strokeStyle = 'rgba(30, 27, 24, 0.35)';
      ctx.lineWidth = 2;
      for (let sy = -g.h * 0.35; sy < g.h * 0.35; sy += 16) {
        ctx.beginPath();
        ctx.moveTo(-g.w * 0.35, sy);
        ctx.lineTo(g.w * 0.35, sy + 6);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawSwitches(ctx, switches) {
    for (const sw of switches) {
      ctx.save();
      const pressShift = sw.pressed ? 6 : 0;
      this._roundRectPath(
        ctx,
        sw.x - sw.w * 0.5,
        sw.y - sw.h * 0.5 + pressShift,
        sw.w,
        sw.h - pressShift * 0.5,
        6
      );
      ctx.fillStyle = sw.pressed ? '#22C55E' : '#10B981';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#1E1B18';
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawSeesaws(ctx, seesaws) {
    for (const s of seesaws) {
      const angle = s.body ? s.body.angle : s.angle || 0;
      const cx = s.body ? s.body.position.x : s.x;
      const cy = s.body ? s.body.position.y : s.y;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      this._roundRectPath(ctx, -s.len * 0.5, -s.thickness * 0.5, s.len, s.thickness, 7);
      ctx.fillStyle = '#E09F5A';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#1E1B18';
      ctx.stroke();
      ctx.restore();

      // Fulcrum triangle + brass pin
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#1E1B18';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - 16, s.y + 24);
      ctx.lineTo(s.x + 16, s.y + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawPortals(ctx, portals) {
    for (const pt of portals) {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.fillStyle = pt.color === '#EA580C' ? 'rgba(234, 88, 12, 0.16)' : 'rgba(37, 99, 235, 0.16)';
      ctx.beginPath();
      ctx.arc(0, 0, pt.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(pt.spin || 0);
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, pt.r - 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(-(pt.spin || 0) * 1.8);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, pt.r * 0.54, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawBumpers(ctx, bumpers) {
    for (const bm of bumpers) {
      const scale = 1 + (bm.pulse || 0) * 0.22;
      ctx.save();
      ctx.translate(bm.x, bm.y);
      ctx.scale(scale, scale);
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#1E1B18';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, bm.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, bm.r * 0.56, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, 0, bm.r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawGoal(ctx, goal, time) {
    if (!goal) return;
    ctx.save();
    ctx.translate(goal.x, goal.y);

    const pulse = 1 + Math.sin(time * 3.5) * 0.06;
    ctx.strokeStyle = 'rgba(217, 95, 40, 0.42)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, goal.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Flagpole & pennant
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 22);
    ctx.lineTo(-10, -24);
    ctx.stroke();

    ctx.fillStyle = '#D95F28';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -24);
    ctx.lineTo(22, -12 + Math.sin(time * 5) * 2.2);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Base pad
    this._roundRectPath(ctx, -20, 18, 28, 7, 3.5);
    ctx.fillStyle = '#D95F28';
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i += 1) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  _drawStars(ctx, stars, time) {
    for (let i = 0; i < stars.length; i += 1) {
      const st = stars[i];
      if (st.collected) continue;
      const bob = Math.sin(time * 3.2 + i * 1.1) * 3;
      ctx.save();
      this._drawStarPath(ctx, st.x, st.y + bob, 5, 14, 6.5);
      ctx.fillStyle = '#FBBF24';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#92400E';
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawBoulders(ctx, boulders) {
    for (const b of boulders) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle || 0);
      ctx.fillStyle = '#64748B';
      ctx.strokeStyle = '#1E1B18';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rock cracks
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-b.r * 0.45, -b.r * 0.25);
      ctx.lineTo(0, -b.r * 0.05);
      ctx.lineTo(b.r * 0.35, -b.r * 0.4);
      ctx.moveTo(-b.r * 0.2, b.r * 0.3);
      ctx.lineTo(b.r * 0.3, b.r * 0.45);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawGhostStrokes(ctx, ghostStrokes) {
    if (!ghostStrokes || ghostStrokes.length === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = STROKE_THICKNESS;
    ctx.strokeStyle = 'rgba(30, 27, 24, 0.16)';
    ctx.setLineDash([8, 8]);
    for (const g of ghostStrokes) {
      if (!g.points || g.points.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(g.points[0][0], g.points[0][1]);
      for (let i = 1; i < g.points.length; i += 1) {
        ctx.lineTo(g.points[i][0], g.points[i][1]);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawHintStrokes(ctx, hintStrokes, animTime) {
    if (!hintStrokes || hintStrokes.length === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -(animTime * 48);

    for (const hs of hintStrokes) {
      if (!hs.points || hs.points.length < 2) continue;
      const pen = SKETCH_PENS[hs.pen] || SKETCH_PENS.wood;
      ctx.lineWidth = STROKE_THICKNESS + 2;
      ctx.strokeStyle = pen.color;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(hs.points[0][0], hs.points[0][1]);
      for (let i = 1; i < hs.points.length; i += 1) {
        ctx.lineTo(hs.points[i][0], hs.points[i][1]);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawPolyline(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
  }

  _drawStrokes(ctx, strokes, time) {
    for (const s of strokes) {
      if (!s.points || s.points.length < 2) continue;
      const pen = SKETCH_PENS[s.pen] || SKETCH_PENS.wood;
      ctx.save();
      if (s.body && s.originPos) {
        ctx.translate(s.body.position.x, s.body.position.y);
        ctx.rotate(s.body.angle - (s.originAngle || 0));
        ctx.translate(-s.originPos.x, -s.originPos.y);
      }

      if (s.pen === 'jelly' && s.wobble > 0) {
        const wob = Math.sin(time * 42) * s.wobble * 3.5;
        ctx.translate(0, wob);
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Outer ink outline
      this._drawPolyline(ctx, s.points);
      ctx.lineWidth = STROKE_THICKNESS + 4;
      ctx.strokeStyle = pen.stroke;
      ctx.stroke();

      // Main material fill
      this._drawPolyline(ctx, s.points);
      ctx.lineWidth = STROKE_THICKNESS;
      ctx.strokeStyle = pen.color;
      ctx.stroke();

      // Material detail layer
      if (s.pen === 'jelly') {
        this._drawPolyline(ctx, s.points);
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.stroke();
      } else if (s.pen === 'balloon') {
        ctx.fillStyle = '#E0F2FE';
        ctx.strokeStyle = pen.stroke;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < s.points.length; i += 2) {
          const pt = s.points[i];
          ctx.beginPath();
          ctx.arc(pt[0], pt[1] - 3, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Subtle wood dashes
        ctx.strokeStyle = 'rgba(92, 51, 23, 0.35)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 10]);
        this._drawPolyline(ctx, s.points);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    }
  }

  _drawActiveStroke(ctx, active) {
    if (!active.rawPoints || active.rawPoints.length < 1) return;
    const pen = SKETCH_PENS[active.pen] || SKETCH_PENS.wood;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.72;
    if (active.rawPoints.length >= 2) {
      this._drawPolyline(ctx, active.rawPoints);
      ctx.lineWidth = STROKE_THICKNESS + 3;
      ctx.strokeStyle = pen.stroke;
      ctx.stroke();
      this._drawPolyline(ctx, active.rawPoints);
      ctx.lineWidth = STROKE_THICKNESS - 1;
      ctx.strokeStyle = pen.color;
      ctx.stroke();
    }
    const tail = active.rawPoints[active.rawPoints.length - 1];
    ctx.globalAlpha = 1;
    ctx.fillStyle = pen.color;
    ctx.strokeStyle = pen.stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tail[0], tail[1], 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawHeroes(ctx, heroes, winMode, time, state = null) {
    if (winMode === 'reunite' && heroes.length >= 2) {
      const h0 = heroes[0];
      const h1 = heroes[1];
      const dist = Math.hypot(h0.x - h1.x, h0.y - h1.y);
      if (dist < 180) {
        const mx = (h0.x + h1.x) * 0.5;
        const my = (h0.y + h1.y) * 0.5 - 32 - Math.sin(time * 6) * 4;
        ctx.save();
        ctx.fillStyle = '#E11D48';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💖', mx, my);
        ctx.restore();
      }
    }

    for (const h of heroes) {
      const isBaba = h.id === 'baba';
      const isStalledHero =
        state?.phase === 'run' &&
        state?.isStalled &&
        Math.hypot(h.vx || 0, h.vy || 0) < 0.6;
      const canNudge = isStalledHero && (state?.nudgesLeft || 0) > 0;

      if (canNudge) {
        ctx.save();
        ctx.strokeStyle = '#D95F28';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -(time * 24);
        ctx.beginPath();
        ctx.arc(h.x, h.y, BALL_RADIUS + 8 + Math.sin(time * 7) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(h.x, h.y);
      if ((h.nudgeAnim || 0) > 0) {
        const s = h.nudgeAnim * 0.14;
        ctx.scale(1 + s, 1 - s * 0.85);
      }
      ctx.rotate(h.angle || 0);

      // Ball body
      ctx.fillStyle = isBaba ? '#60A5FA' : '#FBBF24';
      ctx.strokeStyle = '#1E1B18';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cap / hair band
      ctx.fillStyle = isBaba ? '#1D4ED8' : '#D95F28';
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, Math.PI * 1.12, Math.PI * 1.88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eyes
      const lookX = Math.max(-2.5, Math.min(2.5, (h.vx || 0) * 0.4));
      const lookY = Math.max(-2, Math.min(2, (h.vy || 0) * 0.3));
      if (h.expression === 'oops') {
        ctx.strokeStyle = '#1E1B18';
        ctx.lineWidth = 2;
        [-6, 6].forEach((ex) => {
          ctx.beginPath();
          ctx.moveTo(ex - 2.5, -3);
          ctx.lineTo(ex + 2.5, 2);
          ctx.moveTo(ex + 2.5, -3);
          ctx.lineTo(ex - 2.5, 2);
          ctx.stroke();
        });
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-6, -1, 4.4, 0, Math.PI * 2);
        ctx.arc(6, -1, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E1B18';
        ctx.beginPath();
        ctx.arc(-6 + lookX, -1 + lookY, 2.2, 0, Math.PI * 2);
        ctx.arc(6 + lookX, -1 + lookY, 2.2, 0, Math.PI * 2);
        ctx.fill();
        if (h.expression === 'puzzled') {
          ctx.strokeStyle = '#1E1B18';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-10, -7);
          ctx.lineTo(-3, -6);
          ctx.moveTo(3, -6);
          ctx.lineTo(10, -8);
          ctx.stroke();
        }
        if (isBaba) {
          ctx.strokeStyle = '#1E1B18';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(-6, -1, 5.2, 0, Math.PI * 2);
          ctx.moveTo(-0.8, -1);
          ctx.lineTo(0.8, -1);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(6, -1, 5.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Mouth
      ctx.strokeStyle = '#1E1B18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (h.expression === 'excited' || h.expression === 'happy') {
        ctx.arc(0, 6, 4.5, 0, Math.PI);
      } else if (h.expression === 'oops') {
        ctx.arc(0, 9, 3.2, Math.PI, Math.PI * 2);
      } else if (h.expression === 'puzzled') {
        ctx.arc(0, 7, 2.6, 0, Math.PI * 2);
      } else {
        ctx.arc(0, 6, 4, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();

      ctx.restore();

      if (isStalledHero) {
        ctx.save();
        const label = (state?.nudgesLeft || 0) > 0 ? '点我推一下' : '?';
        ctx.font = 'bold 12px "PingFang SC", system-ui, sans-serif';
        const textW = Math.max(22, ctx.measureText(label).width);
        const pw = textW + 14;
        const ph = 22;
        const px = h.x - pw * 0.5;
        const py = h.y - BALL_RADIUS - 26 - ph * 0.5;
        this._roundRectPath(ctx, px, py, pw, ph, 11);
        ctx.fillStyle = '#FFFDF7';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = canNudge ? '#D95F28' : '#1E1B18';
        ctx.stroke();
        ctx.fillStyle = canNudge ? '#9A3412' : '#1E1B18';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, h.x, py + ph * 0.5 + 0.5);
        ctx.restore();
      }
    }
  }

  _drawParticles(ctx, particles) {
    for (const p of particles) {
      const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife || 0.75)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawFloatingTexts(ctx, texts) {
    if (!texts || texts.length === 0) return;
    ctx.save();
    ctx.font = '900 16px "PingFang SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of texts) {
      const alpha = Math.max(0, Math.min(1, ft.life / (ft.maxLife || 0.72)));
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFDF7';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = '#D95F28';
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  _drawSandboxCursor(ctx, preview) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = '#D95F28';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(preview.x, preview.y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
