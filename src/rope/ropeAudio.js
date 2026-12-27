import { globalAudioSettings } from '../core/audioSettings.js';

const PIZZ_MELODY = [
  523.25, 0, 659.25, 0, 783.99, 659.25, 523.25, 0,
  587.33, 0, 698.46, 0, 880.0, 698.46, 587.33, 0,
  523.25, 0, 659.25, 783.99, 1046.5, 0, 880.0, 0,
  783.99, 659.25, 587.33, 523.25, 392.0, 0, 0, 0
];

export class RopeAudio {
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
      const freq = PIZZ_MELODY[this.bgmStep % PIZZ_MELODY.length];
      this.bgmStep = (this.bgmStep + 1) % PIZZ_MELODY.length;
      if (freq > 0) this._tone(freq, 0.14, 'triangle', 0.02);
    }, 280);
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

    if (name === 'cut') {
      this._tone(980, 0.06, 'triangle', 0.065, 220);
      this._noise(0.06, 0.05, 1900);
    } else if (name === 'hook') {
      this._tone(420, 0.07, 'sine', 0.05, 760);
    } else if (name === 'bubbleCatch') {
      this._tone(340, 0.12, 'sine', 0.065, 860);
    } else if (name === 'bubblePop') {
      this._tone(780, 0.055, 'sine', 0.075, 180);
      this._noise(0.04, 0.04, 2400);
    } else if (name === 'puff') {
      this._noise(0.18, 0.08, 920);
      this._tone(220, 0.14, 'triangle', 0.04, 140);
    } else if (name === 'hat') {
      this._tone(320, 0.1, 'sine', 0.06, 980);
      setTimeout(() => this._tone(640, 0.16, 'triangle', 0.065, 1280), 45);
    } else if (name === 'gravity') {
      this._tone(extra > 0 ? 640 : 280, 0.24, 'sine', 0.065, extra > 0 ? 220 : 720);
    } else if (name === 'star') {
      const pitch = 740 + (Number(extra) || 0) * 140;
      this._tone(pitch, 0.1, 'sine', 0.07, pitch * 1.25);
      setTimeout(() => this._tone(pitch * 1.5, 0.14, 'triangle', 0.06), 45);
    } else if (name === 'chomp') {
      this._tone(240, 0.09, 'sawtooth', 0.07, 110);
      setTimeout(() => this._tone(320, 0.1, 'triangle', 0.075, 140), 95);
    } else if (name === 'victory') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this._tone(f, 0.22, 'triangle', 0.075), idx * 100);
      });
    } else if (name === 'fail') {
      [330, 277.18, 220].forEach((f, idx) => {
        setTimeout(() => this._tone(f, 0.18, 'triangle', 0.06, f * 0.78), idx * 120);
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

  _noise(dur = 0.12, vol = 0.05, freq = 1200) {
    if (!this.ctx || this._isMuted()) return;
    try {
      const sr = this.ctx.sampleRate;
      const n = Math.max(1, Math.floor(sr * dur));
      const buf = this.ctx.createBuffer(1, n, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < n; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.9);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, this.ctx.currentTime);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // ignore audio errors
    }
  }
}
