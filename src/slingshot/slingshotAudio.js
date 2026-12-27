import { globalAudioSettings } from '../core/audioSettings.js';

const MELODY = [
  523.25, 0, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
  440.0, 523.25, 659.25, 0, 587.33, 0, 0, 0,
  523.25, 0, 659.25, 880.0, 783.99, 659.25, 587.33, 0,
  523.25, 587.33, 659.25, 523.25, 392.0, 0, 0, 0
];

export class SlingshotAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.lastHitTs = 0;
    this.lastStretchTs = 0;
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
      const freq = MELODY[this.bgmStep % MELODY.length];
      this.bgmStep = (this.bgmStep + 1) % MELODY.length;
      if (freq > 0) this._tone(freq, 0.24, 'triangle', 0.022);
    }, 340);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  play(name, extra = null) {
    if (this._isMuted()) return;
    this.unlock();
    if (!this.ctx) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();

    if (name === 'stretch') {
      if (now - this.lastStretchTs < 120) return;
      this.lastStretchTs = now;
      this._tone(160 + (Number(extra) || 0) * 140, 0.045, 'triangle', 0.022, 120);
    } else if (name === 'launch') {
      this._tone(210, 0.14, 'triangle', 0.08, 560);
      setTimeout(() => {
        const pitch = extra === 'blue' ? 920 : extra === 'yellow' ? 760 : extra === 'bomb' ? 320 : extra === 'white' ? 680 : 620;
        this._tone(pitch, 0.12, 'sine', 0.06, pitch * 1.35);
      }, 45);
    } else if (name === 'ability') {
      if (extra === 'dash') {
        this._tone(520, 0.16, 'triangle', 0.085, 1180);
      } else if (extra === 'split') {
        [680, 920, 1160].forEach((f, i) => setTimeout(() => this._tone(f, 0.09, 'sine', 0.06), i * 32));
      } else if (extra === 'eggDrop') {
        this._tone(880, 0.09, 'sine', 0.07, 420);
        setTimeout(() => this._tone(520, 0.12, 'triangle', 0.07, 1080), 55);
      } else {
        this._tone(240, 0.2, 'sawtooth', 0.08, 65);
      }
    } else if (name === 'woodHit') {
      if (now - this.lastHitTs < 75) return;
      this.lastHitTs = now;
      this._tone(190 + Math.random() * 50, 0.06, 'triangle', 0.035, 95);
    } else if (name === 'woodBreak') {
      this._tone(175, 0.1, 'triangle', 0.065, 72);
      this._noise(0.08, 0.04, 650);
    } else if (name === 'iceBreak') {
      this._tone(1480, 0.08, 'sine', 0.05, 2240);
      setTimeout(() => this._tone(1860, 0.07, 'sine', 0.04, 1320), 25);
    } else if (name === 'stoneHit') {
      if (now - this.lastHitTs < 75) return;
      this.lastHitTs = now;
      this._tone(115, 0.08, 'triangle', 0.05, 62);
    } else if (name === 'pigPop') {
      this._tone(360, 0.07, 'sine', 0.075, 880);
      setTimeout(() => this._tone(640, 0.12, 'triangle', 0.065, 1080), 40);
    } else if (name === 'tntBoom' || name === 'explode') {
      this._noise(0.28, 0.11, 280);
      this._tone(140, 0.28, 'sawtooth', 0.095, 36);
    } else if (name === 'bonus') {
      this._tone(660, 0.09, 'triangle', 0.06, 990);
      setTimeout(() => this._tone(990, 0.14, 'sine', 0.065), 65);
    } else if (name === 'victory') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this._tone(f, 0.22, 'triangle', 0.08), idx * 105);
      });
    } else if (name === 'fail') {
      [340, 290, 230].forEach((f, idx) => {
        setTimeout(() => this._tone(f, 0.16, 'triangle', 0.06, f * 0.78), idx * 120);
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

  _noise(dur = 0.15, vol = 0.06, freq = 500) {
    if (!this.ctx || this._isMuted()) return;
    try {
      const sr = this.ctx.sampleRate;
      const n = Math.max(1, Math.floor(sr * dur));
      const buf = this.ctx.createBuffer(1, n, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < n; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.8);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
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
