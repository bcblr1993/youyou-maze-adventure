import { globalAudioSettings } from '../core/audioSettings.js';

/**
 * 温暖原声绘本风音效系统（木琴 / 钢片琴 / 竖琴 / 柔和气泡，无刺耳锯齿与方波）
 */
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.muted = false;
    this._unsubGlobal = globalAudioSettings.subscribe(() => {
      this._applyMasterGain();
    });
  }

  _isMuted() {
    return this.muted || !globalAudioSettings.isSoundAllowed();
  }

  _applyMasterGain() {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this._isMuted() ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  unlock() {
    if (this._isMuted()) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(3.5, this.ctx.currentTime);

      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(this._isMuted() ? 0 : 0.85, this.ctx.currentTime);

      // 温暖低通滤波 + 柔和回声空间，去掉刺耳高频毛刺
      const warmFilter = this.ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.setValueAtTime(2600, this.ctx.currentTime);

      const delay = this.ctx.createDelay();
      delay.delayTime.setValueAtTime(0.13, this.ctx.currentTime);
      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.setValueAtTime(1400, this.ctx.currentTime);
      const echoGain = this.ctx.createGain();
      echoGain.gain.setValueAtTime(0.16, this.ctx.currentTime);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.setValueAtTime(1.0, this.ctx.currentTime);

      this.sfxBus.connect(warmFilter);
      warmFilter.connect(this.master);

      this.sfxBus.connect(delay);
      delay.connect(echoFilter);
      echoFilter.connect(echoGain);
      echoGain.connect(this.master);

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
    this._applyMasterGain();
  }

  _playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.16, gain = 0.28, delay = 0, harmonic = 0.2 }) {
    if (this._isMuted()) return;
    this.unlock();
    if (!this.ctx || !this.sfxBus) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(45, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + duration + 0.03);

    // 添加温柔八度泛音（像钢片琴/木琴质感）
    if (harmonic > 0 && freq * 2 < 2800) {
      const over = this.ctx.createOscillator();
      const overVol = this.ctx.createGain();
      over.type = 'sine';
      over.frequency.setValueAtTime(freq * 2, now);
      if (endFreq !== null) {
        over.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq * 2), now + duration * 0.65);
      }
      overVol.gain.setValueAtTime(0.0001, now);
      overVol.gain.linearRampToValueAtTime(gain * harmonic, now + 0.01);
      overVol.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.65);
      over.connect(overVol);
      overVol.connect(this.sfxBus);
      over.start(now);
      over.stop(now + duration * 0.7);
    }
  }

  _playSoftNoise({ duration = 0.25, gain = 0.18, centerFreq = 900, q = 1.1, delay = 0 }) {
    if (this._isMuted()) return;
    this.unlock();
    if (!this.ctx || !this.sfxBus) return;

    const sampleRate = this.ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frameCount, 1.4);
    }

    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, now);
    filter.Q.setValueAtTime(q, now);

    const vol = this.ctx.createGain();
    vol.gain.setValueAtTime(0.001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.02);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(vol);
    vol.connect(this.sfxBus);
    src.start(now);
  }

  step() {
    this._playTone({ freq: 240, endFreq: 170, type: 'sine', duration: 0.055, gain: 0.14, harmonic: 0 });
  }

  bump() {
    this._playTone({ freq: 195, endFreq: 135, type: 'sine', duration: 0.11, gain: 0.2, harmonic: 0 });
  }

  waterRefill() {
    this._playTone({ freq: 360, endFreq: 680, type: 'sine', duration: 0.12, gain: 0.24, harmonic: 0.15 });
    this._playTone({ freq: 480, endFreq: 920, type: 'sine', duration: 0.14, gain: 0.24, delay: 0.07, harmonic: 0.15 });
    this._playTone({ freq: 620, endFreq: 1180, type: 'sine', duration: 0.16, gain: 0.22, delay: 0.14, harmonic: 0.1 });
    this._playSoftNoise({ duration: 0.16, gain: 0.12, centerFreq: 850, q: 1.4 });
  }

  splash() {
    this._playTone({ freq: 420, endFreq: 720, type: 'sine', duration: 0.11, gain: 0.2, harmonic: 0.1 });
    this._playSoftNoise({ duration: 0.14, gain: 0.11, centerFreq: 950, q: 1.3 });
  }

  extinguish() {
    this._playSoftNoise({ duration: 0.38, gain: 0.24, centerFreq: 950, q: 0.9 });
    // 清新治愈的和弦叮咚 (C5-E5-G5-D6)
    [523.25, 659.25, 783.99, 1174.66].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.28, gain: 0.18, delay: 0.08 + i * 0.055, harmonic: 0.2 });
    });
  }

  star(count = 1) {
    const scale = [523.25, 659.25, 783.99, 987.77, 1046.5];
    const shift = Math.pow(1.06, Math.max(0, count - 1));
    scale.slice(0, 4).forEach((f, i) => {
      this._playTone({ freq: f * shift, type: 'sine', duration: 0.24, gain: 0.24, delay: i * 0.06, harmonic: 0.25 });
    });
  }

  switchClick() {
    this._playTone({ freq: 392, endFreq: 523.25, type: 'triangle', duration: 0.08, gain: 0.2, harmonic: 0.15 });
    this._playTone({ freq: 783.99, type: 'sine', duration: 0.22, gain: 0.24, delay: 0.055, harmonic: 0.25 });
    this._playTone({ freq: 1046.5, type: 'sine', duration: 0.26, gain: 0.22, delay: 0.11, harmonic: 0.2 });
  }

  portalCharge() {
    this._playTone({ freq: 523.25, type: 'sine', duration: 0.18, gain: 0.16, harmonic: 0.18 });
    this._playTone({ freq: 659.25, type: 'sine', duration: 0.22, gain: 0.16, delay: 0.09, harmonic: 0.18 });
  }

  portal() {
    [440, 587.33, 783.99, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.16, gain: 0.2, delay: i * 0.045, harmonic: 0.2 });
    });
  }

  boing() {
    this._playTone({ freq: 260, endFreq: 540, type: 'sine', duration: 0.16, gain: 0.26, harmonic: 0.1 });
    this._playTone({ freq: 520, endFreq: 310, type: 'sine', duration: 0.14, gain: 0.2, delay: 0.1, harmonic: 0 });
  }

  bombTick() {
    this._playTone({ freq: 740, endFreq: 680, type: 'sine', duration: 0.06, gain: 0.15, harmonic: 0.15 });
  }

  bombPop() {
    this._playTone({ freq: 170, endFreq: 55, type: 'sine', duration: 0.22, gain: 0.34, harmonic: 0 });
    this._playSoftNoise({ duration: 0.24, gain: 0.2, centerFreq: 520, q: 0.8 });
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.22, gain: 0.18, delay: 0.07 + i * 0.045, harmonic: 0.2 });
    });
  }

  drillBreak() {
    this._playSoftNoise({ duration: 0.18, gain: 0.2, centerFreq: 680, q: 1.0 });
    [392, 523.25, 659.25].forEach((f, i) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.14, gain: 0.2, delay: i * 0.04, harmonic: 0.2 });
    });
  }

  dirtBreak() {
    this._playSoftNoise({ duration: 0.16, gain: 0.18, centerFreq: 460, q: 1.1 });
    [330, 440, 587.33].forEach((f, i) => {
      this._playTone({ freq: f, type: 'triangle', duration: 0.13, gain: 0.18, delay: i * 0.035, harmonic: 0.18 });
    });
  }

  superDrillBreak() {
    this._playSoftNoise({ duration: 0.24, gain: 0.24, centerFreq: 1100, q: 0.9 });
    [523.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.22, gain: 0.22, delay: i * 0.045, harmonic: 0.25 });
    });
  }

  superFuse() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.28, gain: 0.25, delay: i * 0.065, harmonic: 0.28 });
    });
  }

  pickupGun() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.2, gain: 0.24, delay: idx * 0.065, harmonic: 0.25 });
    });
  }

  shoot(level = 1) {
    const start = 480 + level * 95;
    const end = 260 + level * 70;
    this._playTone({ freq: start, endFreq: end, type: 'sine', duration: 0.14, gain: 0.24, harmonic: 0.22 });
    if (level >= 3) {
      this._playTone({ freq: start * 1.25, endFreq: end * 1.3, type: 'triangle', duration: 0.16, gain: 0.18, delay: 0.03, harmonic: 0.15 });
    }
  }

  monsterHit() {
    this._playTone({ freq: 392, endFreq: 587, type: 'sine', duration: 0.1, gain: 0.22, harmonic: 0.2 });
  }

  monsterPoof() {
    [523.25, 783.99, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.22, gain: 0.24, delay: i * 0.055, harmonic: 0.22 });
    });
  }

  rescue() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.28, gain: 0.25, delay: i * 0.085, harmonic: 0.25 });
    });
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.6, 0.74];
    notes.forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.34, gain: 0.26, delay: delays[i], harmonic: 0.28 });
    });
  }

  _playChip({ freq = 440, endFreq = null, type = 'square', duration = 0.09, gain = 0.14, delay = 0 }) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.sfxBus) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(45, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.006);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tankIntro() {
    // 经典 FC《坦克大战》开场进行曲（柔和 8-bit 方波）
    const notes = [
      [261.63, 0.0, 0.11],
      [329.63, 0.11, 0.11],
      [392.0, 0.22, 0.11],
      [261.63, 0.34, 0.11],
      [329.63, 0.45, 0.11],
      [392.0, 0.56, 0.11],
      [440.0, 0.68, 0.11],
      [392.0, 0.80, 0.12],
      [349.23, 0.94, 0.12],
      [329.63, 1.08, 0.12],
      [293.66, 1.22, 0.12],
      [261.63, 1.36, 0.28]
    ];
    for (const [f, d, dur] of notes) {
      this._playChip({ freq: f, type: 'square', duration: dur, gain: 0.14, delay: d });
    }
  }

  tankShot(level = 1) {
    const start = 580 + level * 90;
    const end = 175 + level * 25;
    this._playChip({ freq: start, endFreq: end, type: 'square', duration: 0.085, gain: 0.15 });
  }

  brickBreak() {
    this._playSoftNoise({ duration: 0.09, gain: 0.2, centerFreq: 480, q: 0.9 });
    this._playChip({ freq: 210, endFreq: 95, type: 'square', duration: 0.07, gain: 0.13 });
  }

  steelClang() {
    this._playChip({ freq: 1180, endFreq: 860, type: 'square', duration: 0.08, gain: 0.14 });
    this._playTone({ freq: 940, endFreq: 680, type: 'triangle', duration: 0.09, gain: 0.12, harmonic: 0.1 });
  }

  tankBoom() {
    this._playChip({ freq: 185, endFreq: 48, type: 'square', duration: 0.24, gain: 0.18 });
    this._playSoftNoise({ duration: 0.26, gain: 0.24, centerFreq: 380, q: 0.7 });
  }

  powerup() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this._playChip({ freq: f, type: 'square', duration: 0.09, gain: 0.14, delay: i * 0.05 });
    });
  }

  tank1Up() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
      this._playChip({ freq: f, type: 'square', duration: 0.09, gain: 0.15, delay: i * 0.065 });
    });
  }

  freezeClock() {
    [1046.5, 987.77, 880, 1174.66].forEach((f, i) => {
      this._playChip({ freq: f, type: 'square', duration: 0.1, gain: 0.14, delay: i * 0.06 });
    });
  }

  shovelFortify() {
    [392, 523.25, 659.25, 783.99].forEach((f, i) => {
      this._playChip({ freq: f, type: 'square', duration: 0.1, gain: 0.14, delay: i * 0.05 });
    });
  }

  baseAlert() {
    [392.0, 349.23, 329.63, 293.66, 261.63].forEach((f, i) => {
      this._playChip({ freq: f, type: 'square', duration: 0.18, gain: 0.16, delay: i * 0.13 });
    });
  }

  carSelect() {
    this._playTone({ freq: 420, endFreq: 560, type: 'sine', duration: 0.065, gain: 0.14, harmonic: 0.12 });
  }

  carSlide(cells = 1, streak = 0) {
    const stepBoost = Math.min(4, Math.max(0, (cells || 1) - 1)) * 22 + Math.min(5, Math.max(0, streak || 0)) * 18;
    this._playSoftNoise({ duration: 0.11, gain: 0.14, centerFreq: 640 + stepBoost * 1.4, q: 1.2 });
    this._playTone({ freq: 210 + stepBoost, endFreq: 320 + stepBoost * 1.25, type: 'sine', duration: 0.095, gain: 0.15, harmonic: 0.08 });
  }

  carBump() {
    this._playSoftNoise({ duration: 0.08, gain: 0.13, centerFreq: 320, q: 1.0 });
    this._playTone({ freq: 150, endFreq: 85, type: 'sine', duration: 0.11, gain: 0.2, harmonic: 0 });
  }

  carHorn(type = 'hero') {
    if (type === 'police') {
      this._playTone({ freq: 540, endFreq: 760, type: 'sine', duration: 0.11, gain: 0.18, harmonic: 0.12 });
      this._playTone({ freq: 760, endFreq: 540, type: 'sine', duration: 0.12, gain: 0.18, delay: 0.11, harmonic: 0.12 });
    } else if (type === 'firetruck') {
      this._playTone({ freq: 210, endFreq: 205, type: 'triangle', duration: 0.22, gain: 0.22, harmonic: 0.14 });
      this._playTone({ freq: 265, endFreq: 258, type: 'triangle', duration: 0.22, gain: 0.18, delay: 0.02, harmonic: 0.12 });
    } else if (type === 'ambulance') {
      this._playTone({ freq: 659.25, type: 'sine', duration: 0.13, gain: 0.2, harmonic: 0.15 });
      this._playTone({ freq: 523.25, type: 'sine', duration: 0.16, gain: 0.2, delay: 0.13, harmonic: 0.15 });
    } else if (type === 'icecream') {
      [783.99, 987.77, 1174.66].forEach((f, i) => {
        this._playTone({ freq: f, type: 'sine', duration: 0.16, gain: 0.18, delay: i * 0.075, harmonic: 0.24 });
      });
    } else if (type === 'excavator' || type === 'truck') {
      this._playTone({ freq: 185, endFreq: 175, type: 'triangle', duration: 0.14, gain: 0.22, harmonic: 0.1 });
      this._playTone({ freq: 220, endFreq: 210, type: 'triangle', duration: 0.16, gain: 0.2, delay: 0.11, harmonic: 0.1 });
    } else if (type === 'schoolbus' || type === 'rainbowbus') {
      this._playTone({ freq: 392, endFreq: 410, type: 'triangle', duration: 0.1, gain: 0.2, harmonic: 0.14 });
      this._playTone({ freq: 493.88, endFreq: 515, type: 'triangle', duration: 0.12, gain: 0.2, delay: 0.11, harmonic: 0.14 });
    } else {
      this._playTone({ freq: 480, endFreq: 495, type: 'triangle', duration: 0.085, gain: 0.2, harmonic: 0.15 });
      this._playTone({ freq: 587.33, endFreq: 605, type: 'triangle', duration: 0.11, gain: 0.22, delay: 0.1, harmonic: 0.15 });
    }
  }

  comboChime(streak = 2) {
    const scale = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.5];
    const idx = Math.min(scale.length - 1, Math.max(0, streak - 1));
    const base = scale[idx];
    this._playTone({ freq: base, type: 'sine', duration: 0.18, gain: 0.2, harmonic: 0.24 });
    this._playTone({ freq: base * 1.25, type: 'sine', duration: 0.22, gain: 0.2, delay: 0.06, harmonic: 0.24 });
  }

  exitClearChime() {
    [523.25, 659.25, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.2, gain: 0.2, delay: i * 0.065, harmonic: 0.22 });
    });
  }

  helicopterLift() {
    for (let i = 0; i < 4; i++) {
      this._playSoftNoise({ duration: 0.08, gain: 0.12, centerFreq: 520 + i * 90, q: 1.4, delay: i * 0.085 });
    }
    [440, 587.33, 783.99, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.18, gain: 0.18, delay: 0.1 + i * 0.07, harmonic: 0.2 });
    });
  }

  carExit() {
    this._playSoftNoise({ duration: 0.22, gain: 0.18, centerFreq: 780, q: 1.0 });
    [329.63, 440.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.26, gain: 0.24, delay: i * 0.07, harmonic: 0.25 });
    });
  }

  bottlePick() {
    this._playTone({ freq: 880, type: 'sine', duration: 0.1, gain: 0.18, harmonic: 0.2 });
    this._playTone({ freq: 1318.5, type: 'sine', duration: 0.14, gain: 0.16, delay: 0.04, harmonic: 0.15 });
  }

  waterPour(layers = 1, targetFillAfter = 2) {
    const count = Math.max(1, Math.min(4, layers));
    const fillBoost = 1 + Math.max(0, targetFillAfter - 1) * 0.085;
    this._playSoftNoise({ duration: 0.28 + count * 0.09, gain: 0.14, centerFreq: 860 * fillBoost, q: 1.5 });
    const baseNotes = [392.0, 466.16, 554.37, 659.25, 783.99, 880.0];
    const drops = count + 2;
    for (let i = 0; i < drops; i++) {
      const f = baseNotes[Math.min(baseNotes.length - 1, i)] * fillBoost;
      this._playTone({
        freq: f,
        endFreq: f * 1.24,
        type: 'sine',
        duration: 0.095,
        gain: 0.16,
        delay: 0.06 + i * 0.065,
        harmonic: 0.14
      });
    }
  }

  corkPop() {
    this._playTone({ freq: 185, endFreq: 560, type: 'sine', duration: 0.09, gain: 0.28, harmonic: 0.1 });
    [659.25, 880, 1046.5, 1318.5].forEach((f, i) => {
      this._playTone({ freq: f, type: 'sine', duration: 0.24, gain: 0.2, delay: 0.05 + i * 0.05, harmonic: 0.24 });
    });
  }
}
