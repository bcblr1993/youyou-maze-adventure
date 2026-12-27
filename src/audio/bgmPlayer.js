import { globalAudioSettings } from '../core/audioSettings.js';

/**
 * 采样级前瞻调度器的柔和木琴/卡林巴童话伴奏
 */
const STEP_SEC = 0.36;

// 32 拍柔和亲子摇篮冒险旋律（C 大调五声 + 温柔 F/G 过渡）
const MELODY = [
  523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
  440.0, 0, 523.25, 659.25, 587.33, 0, 0, 0,
  523.25, 0, 659.25, 880.0, 783.99, 0, 659.25, 587.33,
  523.25, 659.25, 587.33, 0, 523.25, 0, 0, 0
];

const BASS = [
  261.63, 0, 392.0, 0, 261.63, 0, 392.0, 0,
  220.0, 0, 329.63, 0, 196.0, 0, 293.66, 0,
  174.61, 0, 261.63, 0, 196.0, 0, 293.66, 0,
  261.63, 0, 196.0, 0, 261.63, 0, 0, 0
];

export class BgmPlayer {
  constructor(sfxInstance) {
    this.sfx = sfxInstance;
    this.enabled = true;
    this.muted = false;
    this.playing = false;
    this.stepIdx = 0;
    this.nextNoteTime = 0;
    this.timerId = null;
    this.bgmBus = null;
    this._unsubGlobal = globalAudioSettings.subscribe(() => {
      if (!this._canPlay()) {
        this.stop();
      }
    });
  }

  _canPlay() {
    return this.enabled && !this.muted && globalAudioSettings.isMusicAllowed();
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
    if (!this._canPlay()) {
      this.stop();
    } else {
      this.start();
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (!this._canPlay()) {
      this.stop();
    } else {
      this.start();
    }
  }

  _ensureBus() {
    const ctx = this.sfx.unlock();
    if (!ctx || !this.sfx.master) return null;
    if (!this.bgmBus) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1950, ctx.currentTime);
      lp.connect(this.sfx.master);
      this.bgmBus = lp;
    }
    return ctx;
  }

  start() {
    if (!this._canPlay() || this.playing || typeof window === 'undefined') return;
    const ctx = this._ensureBus();
    if (!ctx) return;
    this.playing = true;
    this.nextNoteTime = ctx.currentTime + 0.08;
    this._tick();
  }

  stop() {
    this.playing = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  _tick() {
    if (!this.playing || !this._canPlay()) {
      this.stop();
      return;
    }
    const ctx = this.sfx.ctx;
    if (ctx && ctx.state === 'running' && this.bgmBus) {
      while (this.nextNoteTime < ctx.currentTime + 0.25) {
        const idx = this.stepIdx % MELODY.length;
        const mFreq = MELODY[idx];
        const bFreq = BASS[idx];
        if (mFreq > 0) this._schedulePluck(mFreq, this.nextNoteTime, 0.52, 0.075);
        if (bFreq > 0) this._schedulePluck(bFreq, this.nextNoteTime, 0.65, 0.055);
        this.nextNoteTime += STEP_SEC;
        this.stepIdx = (this.stepIdx + 1) % MELODY.length;
      }
    }
    this.timerId = setTimeout(() => this._tick(), 90);
  }

  _schedulePluck(freq, time, duration, peak) {
    const ctx = this.sfx.ctx;
    if (!ctx || !this.bgmBus) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain);
    gain.connect(this.bgmBus);
    osc.start(time);
    osc.stop(time + duration + 0.03);
  }
}
