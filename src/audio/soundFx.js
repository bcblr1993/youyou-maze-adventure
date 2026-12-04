export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  unlock() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(this.muted ? 0 : 0.88, this.ctx.currentTime);
      this.master.connect(compressor);
      compressor.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, this.ctx.currentTime, 0.02);
    }
  }

  _playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.16, gain = 0.34, delay = 0 }) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.master) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    vol.gain.setValueAtTime(0.001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(vol);
    vol.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  _playNoise({ duration = 0.25, gain = 0.32, highpass = 600, delay = 0 }) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.master) return;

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
    vol.connect(this.master);
    src.start(now);
  }

  step() {
    this._playTone({ freq: 330, endFreq: 420, type: 'triangle', duration: 0.065, gain: 0.22 });
  }

  bump() {
    this._playTone({ freq: 210, endFreq: 120, type: 'sine', duration: 0.12, gain: 0.28 });
  }

  waterRefill() {
    this._playTone({ freq: 440, endFreq: 820, type: 'sine', duration: 0.14, gain: 0.36 });
    this._playTone({ freq: 587, endFreq: 1046, type: 'triangle', duration: 0.16, gain: 0.3, delay: 0.07 });
    this._playNoise({ duration: 0.15, gain: 0.18, highpass: 1000, delay: 0.02 });
  }

  splash() {
    this._playTone({ freq: 400, endFreq: 680, type: 'sine', duration: 0.12, gain: 0.28 });
    this._playNoise({ duration: 0.14, gain: 0.2, highpass: 900 });
  }

  extinguish() {
    this._playNoise({ duration: 0.38, gain: 0.42, highpass: 1100 });
    this._playTone({ freq: 640, endFreq: 300, type: 'triangle', duration: 0.26, gain: 0.28 });
  }

  star(count = 1) {
    const base = 523.25 * Math.pow(1.12, Math.max(0, count - 1));
    this._playTone({ freq: base, endFreq: base * 1.25, type: 'triangle', duration: 0.15, gain: 0.38 });
    this._playTone({ freq: base * 1.5, endFreq: base * 1.8, type: 'sine', duration: 0.22, gain: 0.36, delay: 0.08 });
  }

  switchClick() {
    this._playTone({ freq: 360, endFreq: 700, type: 'square', duration: 0.09, gain: 0.22 });
    this._playTone({ freq: 760, endFreq: 1060, type: 'triangle', duration: 0.14, gain: 0.32, delay: 0.06 });
  }

  boing() {
    this._playTone({ freq: 240, endFreq: 560, type: 'sine', duration: 0.19, gain: 0.38 });
    this._playTone({ freq: 480, endFreq: 260, type: 'sine', duration: 0.16, gain: 0.28, delay: 0.12 });
  }

  bombTick() {
    this._playTone({ freq: 920, endFreq: 840, type: 'square', duration: 0.06, gain: 0.18 });
  }

  bombPop() {
    this._playNoise({ duration: 0.32, gain: 0.45, highpass: 220 });
    this._playTone({ freq: 260, endFreq: 70, type: 'sawtooth', duration: 0.26, gain: 0.34 });
    this._playTone({ freq: 540, endFreq: 820, type: 'triangle', duration: 0.16, gain: 0.26, delay: 0.1 });
  }

  pickupGun() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.13, gain: 0.32, delay: idx * 0.06 });
    });
  }

  shoot(level = 1) {
    const start = 500 + level * 110;
    const end = 240 + level * 90;
    this._playTone({
      freq: start,
      endFreq: end,
      type: level >= 3 ? 'sawtooth' : 'triangle',
      duration: 0.14 + level * 0.02,
      gain: 0.3
    });
    if (level >= 4) {
      this._playTone({ freq: 1040, endFreq: 520, type: 'sine', duration: 0.2, gain: 0.28, delay: 0.03 });
    }
  }

  monsterHit() {
    this._playTone({ freq: 360, endFreq: 540, type: 'square', duration: 0.09, gain: 0.24 });
  }

  monsterPoof() {
    this._playTone({ freq: 500, endFreq: 1020, type: 'triangle', duration: 0.18, gain: 0.36 });
    this._playTone({ freq: 760, endFreq: 1240, type: 'sine', duration: 0.18, gain: 0.32, delay: 0.06 });
  }

  rescue() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.2, gain: 0.36, delay: i * 0.09 });
    });
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
    notes.forEach((f, i) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.24, gain: 0.38, delay: delays[i] });
    });
  }
}
