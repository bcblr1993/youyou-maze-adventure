import { globalAudioSettings } from '../core/audioSettings.js';

export class SketchAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastDrawTs = 0;
    this.lastHitTs = 0;
  }

  _isMuted() {
    return this.muted || !globalAudioSettings.isSoundAllowed();
  }

  unlock() {
    if (this._isMuted()) return;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(flag) {
    this.muted = !!flag;
  }

  play(name, extra = null) {
    if (this._isMuted()) return;
    this.unlock();
    if (!this.ctx) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();

    if (name === 'drawTick') {
      if (now - this.lastDrawTs < 55) return;
      this.lastDrawTs = now;
      if (extra === 'jelly') {
        this._tone(540, 0.04, 'sine', 0.025, 660);
      } else if (extra === 'balloon') {
        this._tone(680, 0.045, 'sine', 0.022, 840);
      } else {
        this._tone(340, 0.035, 'triangle', 0.024, 390);
      }
    } else if (name === 'strokeSolidify') {
      if (extra === 'jelly') {
        this._tone(420, 0.09, 'sine', 0.055, 620);
      } else if (extra === 'balloon') {
        this._tone(560, 0.1, 'sine', 0.045, 780);
      } else {
        this._tone(230, 0.07, 'triangle', 0.06, 170);
      }
    } else if (name === 'erase') {
      this._tone(520, 0.08, 'sine', 0.05, 280);
    } else if (name === 'go') {
      this._tone(392, 0.08, 'triangle', 0.06, 523);
      setTimeout(() => this._tone(587, 0.12, 'triangle', 0.065, 784), 70);
    } else if (name === 'woodHit') {
      if (now - this.lastHitTs < 90) return;
      this.lastHitTs = now;
      const intensity = Math.min(1, Math.max(0.2, Number(extra) || 0.5));
      this._tone(180 + intensity * 60, 0.06, 'triangle', 0.025 + intensity * 0.03, 95);
    } else if (name === 'bounceJelly') {
      this._tone(280, 0.11, 'sine', 0.07, 640);
      setTimeout(() => this._tone(520, 0.09, 'sine', 0.045, 360), 55);
    } else if (name === 'bumper') {
      this._tone(660, 0.08, 'triangle', 0.065, 990);
    } else if (name === 'nudge') {
      this._tone(320, 0.09, 'triangle', 0.065, 580);
    } else if (name === 'star') {
      const count = Math.max(1, Math.min(3, Number(extra) || 1));
      const base = 659 + (count - 1) * 130;
      this._tone(base, 0.09, 'sine', 0.065, base * 1.25);
      setTimeout(() => this._tone(base * 1.45, 0.12, 'triangle', 0.055), 65);
    } else if (name === 'switch') {
      this._tone(440, 0.08, 'square', 0.04, 660);
      setTimeout(() => this._tone(660, 0.1, 'triangle', 0.05, 880), 70);
    } else if (name === 'portal') {
      this._tone(520, 0.12, 'sine', 0.055, 980);
      setTimeout(() => this._tone(880, 0.11, 'sine', 0.045, 520), 60);
    } else if (name === 'victory') {
      [523, 659, 784, 1046].forEach((f, idx) => {
        setTimeout(() => this._tone(f, 0.2, 'triangle', 0.075), idx * 105);
      });
    } else if (name === 'oops') {
      [360, 290, 210].forEach((f, idx) => {
        setTimeout(() => this._tone(f, 0.14, 'triangle', 0.055, f * 0.72), idx * 110);
      });
    }
  }

  _tone(freq, dur, type = 'sine', vol = 0.05, endFreq = null) {
    if (!this.ctx || this._isMuted()) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    } catch {
      // ignore audio node errors
    }
  }
}
