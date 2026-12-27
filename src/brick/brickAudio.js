import { globalAudioSettings } from '../core/audioSettings.js';

const MARIMBA = [
  523.25, 0, 659.25, 783.99, 659.25, 0, 523.25, 0,
  587.33, 0, 739.99, 880.0, 739.99, 0, 587.33, 0,
  659.25, 0, 783.99, 1046.5, 880.0, 783.99, 659.25, 0,
  587.33, 659.25, 783.99, 659.25, 523.25, 0, 0, 0
];

export class BrickAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this._unsubGlobal = globalAudioSettings.subscribe(() => {
      if (!this._canPlayBgm()) this.stopBgm();
    });
  }

  _isMuted() {
    return this.muted || !globalAudioSettings.isSoundAllowed();
  }

  _canPlayBgm() {
    return !this.muted && globalAudioSettings.isMusicAllowed();
  }

  unlock() {
    if (this._isMuted()) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(flag) {
    this.muted = !!flag;
    if (this.muted) this.stopBgm();
  }

  startBgm() {
    if (!this._canPlayBgm() || this.bgmTimer || typeof setInterval === 'undefined') return;
    this.unlock();
    this.bgmTimer = setInterval(() => {
      if (!this._canPlayBgm() || !this.ctx) {
        if (!this._canPlayBgm()) this.stopBgm();
        return;
      }
      const freq = MARIMBA[this.bgmStep % MARIMBA.length];
      this.bgmStep = (this.bgmStep + 1) % MARIMBA.length;
      if (freq > 0) this._tone(freq, 0.14, 'triangle', 0.02);
    }, 240);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  play(name, extra = 0) {
    if (this._isMuted()) return;
    this.unlock();
    if (!this.ctx) return;

    if (name === 'paddle') {
      this._tone(340, 0.06, 'triangle', 0.065, 520);
    } else if (name === 'wall') {
      this._tone(240, 0.04, 'sine', 0.035, 190);
    } else if (name === 'hit') {
      this._tone(420 + (Number(extra) || 0) * 45, 0.06, 'triangle', 0.055, 620);
    } else if (name === 'break') {
      const pitch = Math.min(1200, 520 + (Number(extra) || 0) * 45);
      this._tone(pitch, 0.08, 'sine', 0.065, pitch * 1.4);
    } else if (name === 'gold') {
      this._tone(1040, 0.06, 'triangle', 0.045, 880);
    } else if (name === 'tnt') {
      this._tone(150, 0.24, 'sawtooth', 0.09, 38);
    } else if (name === 'portal') {
      this._tone(440, 0.12, 'sine', 0.055, 1180);
    } else if (name === 'powerup') {
      [587.33, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this._tone(f, 0.1, 'sine', 0.065), i * 40));
    } else if (name === 'laser') {
      this._tone(1280, 0.07, 'sawtooth', 0.025, 420);
    } else if (name === 'shield') {
      this._tone(260, 0.12, 'triangle', 0.07, 720);
    } else if (name === 'loseLife') {
      this._tone(320, 0.2, 'sawtooth', 0.06, 110);
    } else if (name === 'victory') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this._tone(f, 0.22, 'triangle', 0.08), i * 95));
    } else if (name === 'fail') {
      [330, 277.18, 220].forEach((f, i) => setTimeout(() => this._tone(f, 0.18, 'triangle', 0.06, f * 0.78), i * 115));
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
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // ignore audio node errors
    }
  }
}
