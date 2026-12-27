import { globalAudioSettings } from '../core/audioSettings.js';

export class ThunderAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmEnabled = true;
    this.lastShotTs = 0;
    this.lastGemTs = 0;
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
    return !this.muted && this.bgmEnabled && globalAudioSettings.isMusicAllowed();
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
    if (this.muted) this.stopBgm();
  }

  setBgmEnabled(flag) {
    this.bgmEnabled = !!flag;
    if (!this.bgmEnabled) this.stopBgm();
  }

  startBgm() {
    if (!this._canPlayBgm() || this.bgmTimer) return;
    this.unlock();
    const bassNotes = [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8];
    this.bgmTimer = setInterval(() => {
      if (!this._canPlayBgm() || !this.ctx) {
        this.stopBgm();
        return;
      }
      const freq = bassNotes[this.bgmStep % bassNotes.length];
      this.bgmStep += 1;
      this._tone(freq, 0.14, 'sawtooth', 0.045, freq * 0.92);
      if (this.bgmStep % 4 === 0) {
        this._tone(freq * 2, 0.11, 'triangle', 0.035, freq * 2.5);
      }
    }, 185);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  play(name) {
    if (this._isMuted()) return;
    this.unlock();
    if (!this.ctx) return;
    const now = performance.now();

    if (name === 'thunderShoot') {
      if (now - this.lastShotTs < 65) return;
      this.lastShotTs = now;
      this._tone(720, 0.045, 'square', 0.025, 290);
    } else if (name === 'thunderGem') {
      if (now - this.lastGemTs < 55) return;
      this.lastGemTs = now;
      this._tone(980, 0.06, 'sine', 0.045, 1360);
    } else if (name === 'thunderExplode') {
      this._tone(160, 0.14, 'sawtooth', 0.06, 48);
    } else if (name === 'thunderPowerUp') {
      this._tone(523, 0.09, 'triangle', 0.08);
      setTimeout(() => this._tone(659, 0.09, 'triangle', 0.08), 75);
      setTimeout(() => this._tone(784, 0.16, 'triangle', 0.09), 150);
    } else if (name === 'thunderOverdrive') {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => this._tone(f, 0.18, 'sawtooth', 0.075), i * 65);
      });
    } else if (name === 'thunderWarning') {
      [0, 280, 560].forEach((delay) => {
        setTimeout(() => this._tone(640, 0.18, 'sawtooth', 0.08, 440), delay);
      });
    } else if (name === 'thunderBomb') {
      this._tone(210, 0.45, 'sawtooth', 0.11, 42);
      setTimeout(() => this._tone(480, 0.35, 'triangle', 0.08, 120), 90);
    } else if (name === 'thunderBossBoom') {
      [0, 120, 260].forEach((delay) => {
        setTimeout(() => this._tone(135, 0.25, 'sawtooth', 0.1, 38), delay);
      });
    } else if (name === 'thunderHit' || name === 'thunderShieldBreak') {
      this._tone(240, 0.18, 'square', 0.08, 90);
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
