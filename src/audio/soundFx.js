export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
  }

  _playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.14, gain = 0.14, delay = 0 }) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    vol.gain.setValueAtTime(0.001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(vol);
    vol.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _playNoise({ duration = 0.25, gain = 0.12, highpass = 600, delay = 0 }) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const sampleRate = this.ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frameCount);
    }

    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(highpass, now);

    const vol = this.ctx.createGain();
    vol.gain.setValueAtTime(gain, now);
    vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(vol);
    vol.connect(this.ctx.destination);
    src.start(now);
  }

  step() {
    this._playTone({ freq: 290, endFreq: 350, type: 'triangle', duration: 0.05, gain: 0.05 });
  }

  bump() {
    this._playTone({ freq: 180, endFreq: 110, type: 'sine', duration: 0.1, gain: 0.09 });
  }

  waterRefill() {
    this._playTone({ freq: 420, endFreq: 760, type: 'sine', duration: 0.12, gain: 0.12 });
    this._playTone({ freq: 560, endFreq: 960, type: 'sine', duration: 0.14, gain: 0.1, delay: 0.07 });
  }

  splash() {
    this._playTone({ freq: 380, endFreq: 620, type: 'sine', duration: 0.1, gain: 0.09 });
    this._playNoise({ duration: 0.12, gain: 0.06, highpass: 900 });
  }

  extinguish() {
    this._playNoise({ duration: 0.34, gain: 0.14, highpass: 1200 });
    this._playTone({ freq: 620, endFreq: 320, type: 'triangle', duration: 0.22, gain: 0.08 });
  }

  star(count = 1) {
    const base = 523.25 * Math.pow(1.12, Math.max(0, count - 1));
    this._playTone({ freq: base, endFreq: base * 1.25, type: 'triangle', duration: 0.14, gain: 0.14 });
    this._playTone({ freq: base * 1.5, endFreq: base * 1.8, type: 'sine', duration: 0.2, gain: 0.13, delay: 0.08 });
  }

  switchClick() {
    this._playTone({ freq: 320, endFreq: 660, type: 'square', duration: 0.08, gain: 0.08 });
    this._playTone({ freq: 720, endFreq: 980, type: 'triangle', duration: 0.12, gain: 0.1, delay: 0.06 });
  }

  boing() {
    this._playTone({ freq: 220, endFreq: 520, type: 'sine', duration: 0.18, gain: 0.14 });
    this._playTone({ freq: 440, endFreq: 240, type: 'sine', duration: 0.16, gain: 0.1, delay: 0.12 });
  }

  bombTick() {
    this._playTone({ freq: 880, endFreq: 820, type: 'square', duration: 0.05, gain: 0.05 });
  }

  bombPop() {
    this._playNoise({ duration: 0.28, gain: 0.16, highpass: 220 });
    this._playTone({ freq: 240, endFreq: 75, type: 'sawtooth', duration: 0.24, gain: 0.13 });
    this._playTone({ freq: 520, endFreq: 780, type: 'triangle', duration: 0.14, gain: 0.08, delay: 0.1 });
  }

  pickupGun() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.11, gain: 0.11, delay: idx * 0.06 });
    });
  }

  shoot(level = 1) {
    const start = 480 + level * 110;
    const end = 220 + level * 90;
    this._playTone({
      freq: start,
      endFreq: end,
      type: level >= 3 ? 'sawtooth' : 'triangle',
      duration: 0.12 + level * 0.02,
      gain: 0.1
    });
    if (level >= 4) {
      this._playTone({ freq: 1040, endFreq: 520, type: 'sine', duration: 0.18, gain: 0.09, delay: 0.03 });
    }
  }

  monsterHit() {
    this._playTone({ freq: 340, endFreq: 520, type: 'square', duration: 0.08, gain: 0.08 });
  }

  monsterPoof() {
    this._playTone({ freq: 480, endFreq: 960, type: 'triangle', duration: 0.16, gain: 0.13 });
    this._playTone({ freq: 720, endFreq: 1180, type: 'sine', duration: 0.16, gain: 0.11, delay: 0.06 });
  }

  rescue() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.18, gain: 0.13, delay: i * 0.09 });
    });
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
    notes.forEach((f, i) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.22, gain: 0.14, delay: delays[i] });
    });
  }
}
