import { VoiceGuide } from '../audio/voiceGuide.js';
import { globalAudioSettings } from '../core/audioSettings.js';

export class DetectiveAudio {
  constructor(onSubtitle = () => {}) {
    this.muted = false;
    this.ctx = null;
    this.voice = new VoiceGuide(onSubtitle);
  }

  _isMuted() {
    return this.muted || !globalAudioSettings.isSoundAllowed();
  }

  _ensureCtx() {
    if (this._isMuted() || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = !!muted;
    this.voice.setMuted(this.muted);
  }

  unlock() {
    this._ensureCtx();
    this.voice.unlock();
  }

  speak(text, opts = {}) {
    if (this._isMuted() || !text) return;
    this.voice.speak(text, opts);
  }

  stopVoice() {
    this.voice._stopAllAudio?.();
  }

  _tone(freq, { start = 0, duration = 0.14, gain = 0.08, type = 'sine', endFreq = null } = {}) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  playPageFlip() {
    this._tone(340, { duration: 0.09, gain: 0.04, type: 'triangle', endFreq: 520 });
  }

  playClueFound() {
    this._tone(1046.5, { start: 0, duration: 0.14, gain: 0.09, type: 'triangle' });
    this._tone(1318.5, { start: 0.08, duration: 0.16, gain: 0.09, type: 'triangle' });
    this._tone(1567.98, { start: 0.16, duration: 0.24, gain: 0.1, type: 'sine' });
  }

  playHint() {
    this._tone(784, { start: 0, duration: 0.14, gain: 0.07, type: 'sine' });
    this._tone(987.77, { start: 0.09, duration: 0.2, gain: 0.08, type: 'sine' });
  }

  playWrong() {
    this._tone(440, { start: 0, duration: 0.13, gain: 0.06, type: 'sine', endFreq: 350 });
    this._tone(330, { start: 0.12, duration: 0.16, gain: 0.05, type: 'sine', endFreq: 280 });
  }

  playStamp() {
    this._tone(150, { start: 0, duration: 0.12, gain: 0.14, type: 'triangle', endFreq: 68 });
    this._tone(520, { start: 0.02, duration: 0.07, gain: 0.06, type: 'sine', endFreq: 260 });
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this._tone(f, {
        start: idx * 0.09,
        duration: idx === notes.length - 1 ? 0.34 : 0.14,
        gain: 0.09,
        type: 'triangle'
      });
    });
  }
}
