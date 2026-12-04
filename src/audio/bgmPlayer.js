/**
 * 温柔童话风八音盒背景音乐生成器（零外部音频依赖）
 */
const MELODY_NOTES = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 659.25, 523.25, 0,
  659.25, 783.99, 880.0, 783.99,
  659.25, 587.33, 523.25, 0
];

const BASS_NOTES = [
  261.63, 0, 196.0, 0,
  220.0, 0, 196.0, 0,
  261.63, 0, 220.0, 0,
  196.0, 0, 261.63, 0
];

export class BgmPlayer {
  constructor(sfxInstance) {
    this.sfx = sfxInstance;
    this.enabled = true;
    this.muted = false;
    this.playing = false;
    this.stepIdx = 0;
    this.timerId = null;
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
    if (!this.enabled) {
      this.stop();
    } else if (!this.muted) {
      this.start();
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.muted) {
      this.stop();
    } else if (this.enabled) {
      this.start();
    }
  }

  start() {
    if (!this.enabled || this.muted || this.playing || typeof window === 'undefined') return;
    const ctx = this.sfx.unlock();
    if (!ctx) return;
    this.playing = true;
    this._scheduleNext();
  }

  stop() {
    this.playing = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  _scheduleNext() {
    if (!this.playing || !this.enabled || this.muted) return;
    const ctx = this.sfx.ctx;
    if (ctx && ctx.state === 'running' && this.sfx.master) {
      const mFreq = MELODY_NOTES[this.stepIdx % MELODY_NOTES.length];
      const bFreq = BASS_NOTES[this.stepIdx % BASS_NOTES.length];
      if (mFreq > 0) this._playSoftNote(mFreq, 0.34, 0.085, 'sine');
      if (bFreq > 0) this._playSoftNote(bFreq, 0.45, 0.06, 'triangle');
      this.stepIdx = (this.stepIdx + 1) % MELODY_NOTES.length;
    }
    this.timerId = setTimeout(() => this._scheduleNext(), 420);
  }

  _playSoftNote(freq, duration, peak, type) {
    const ctx = this.sfx.ctx;
    if (!ctx || !this.sfx.master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfx.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}
