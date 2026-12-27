import { globalAudioSettings } from '../core/audioSettings.js';

const XYLOPHONE = [
  523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 0,
  587.33, 698.46, 880.0, 698.46, 783.99, 659.25, 523.25, 0,
  659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33, 0,
  523.25, 587.33, 659.25, 783.99, 523.25, 0, 0, 0
];

export class BubbleAudio {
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
      const freq = XYLOPHONE[this.bgmStep % XYLOPHONE.length];
      this.bgmStep = (this.bgmStep + 1) % XYLOPHONE.length;
      if (freq > 0) this._tone(freq, 0.16, 'sine', 0.018);
    }, 300);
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

    if (name === 'shoot') {
      this._tone(320, 0.09, 'sine', 0.06, 740);
    } else if (name === 'bounce') {
      this._tone(520, 0.04, 'triangle', 0.035, 360);
    } else if (name === 'stick') {
      this._tone(240, 0.05, 'sine', 0.04, 180);
    } else if (name === 'swap') {
      this._tone(440, 0.06, 'sine', 0.045, 660);
    } else if (name === 'iceCrack') {
      this._tone(1320, 0.08, 'sine', 0.055, 1980);
    } else if (name === 'pop') {
      const n = Math.min(8, Math.max(1, Number(extra) || 3));
      for (let i = 0; i < Math.min(n, 5); i += 1) {
        setTimeout(() => this._tone(560 + i * 110, 0.065, 'sine', 0.065, 920 + i * 120), i * 36);
      }
    } else if (name === 'drop') {
      this._tone(720, 0.12, 'triangle', 0.055, 360);
      setTimeout(() => this._tone(920, 0.12, 'sine', 0.05, 1280), 50);
    } else if (name === 'bomb') {
      this._tone(160, 0.22, 'sawtooth', 0.09, 42);
    } else if (name === 'victory') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => this._tone(f, 0.22, 'triangle', 0.075), i * 95);
      });
    } else if (name === 'fail') {
      [340, 290, 220].forEach((f, i) => {
        setTimeout(() => this._tone(f, 0.18, 'triangle', 0.06, f * 0.78), i * 110);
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
