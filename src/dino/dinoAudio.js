import { globalAudioSettings } from '../core/audioSettings.js';

export class DinoAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastShotTs = 0;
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

  play(name) {
    if (this._isMuted()) return;
    this.unlock();
    if (!this.ctx) return;
    const now = performance.now();

    if (name === 'dinoShoot') {
      if (now - this.lastShotTs < 80) return;
      this.lastShotTs = now;
      this._tone(680, 0.06, 'triangle', 0.04, 340);
    } else if (name === 'dinoFrost') {
      if (now - this.lastShotTs < 80) return;
      this.lastShotTs = now;
      this._tone(1040, 0.07, 'sine', 0.045, 760);
    } else if (name === 'dinoDeploy') {
      this._tone(240, 0.08, 'triangle', 0.08, 480);
      setTimeout(() => this._tone(520, 0.1, 'sine', 0.07, 680), 60);
    } else if (name === 'dinoOrb') {
      this._tone(784, 0.07, 'sine', 0.07, 1175);
    } else if (name === 'dinoBotDown' || name === 'dinoBoom') {
      this._tone(150, 0.18, 'sawtooth', 0.07, 45);
    } else if (name === 'dinoSweeper' || name === 'dinoMeteor') {
      [220, 330, 440, 160].forEach((f, idx) => {
        setTimeout(() => this._tone(f, 0.16, 'sawtooth', 0.08, 60), idx * 70);
      });
    } else if (name === 'dinoWave') {
      [392, 523].forEach((f, idx) => setTimeout(() => this._tone(f, 0.16, 'triangle', 0.07), idx * 140));
    } else if (name === 'dinoVictory') {
      [523, 659, 784, 1046].forEach((f, idx) => setTimeout(() => this._tone(f, 0.22, 'triangle', 0.08), idx * 110));
    } else if (name === 'dinoLose') {
      [330, 262, 196].forEach((f, idx) => setTimeout(() => this._tone(f, 0.24, 'sawtooth', 0.07, 90), idx * 160));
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
