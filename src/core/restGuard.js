export const REST_GUARD_STORAGE_KEY = 'youyou_rest_guard_v1';

export function defaultRestConfig() {
  return {
    enabled: true,
    playLimitMin: 20,
    restDurationMin: 15,
    playedSeconds: 0,
    restUntilTs: 0,
    warnedTwoMin: false
  };
}

export class RestGuard {
  constructor({
    storage = typeof localStorage !== 'undefined' ? localStorage : null,
    onEarlyWarning = () => {},
    onRestStart = () => {},
    onRestEnd = () => {},
    onUpdate = () => {}
  } = {}) {
    this.storage = storage;
    this.onEarlyWarning = onEarlyWarning;
    this.onRestStart = onRestStart;
    this.onRestEnd = onRestEnd;
    this.onUpdate = onUpdate;
    this._saveAccum = 0;
    this.state = this._load();
  }

  _load() {
    if (!this.storage) return defaultRestConfig();
    try {
      const raw = this.storage.getItem(REST_GUARD_STORAGE_KEY);
      if (!raw) return defaultRestConfig();
      const parsed = JSON.parse(raw);
      return {
        ...defaultRestConfig(),
        ...parsed,
        playLimitMin: Math.max(1, Math.min(120, Number(parsed.playLimitMin) || 20)),
        restDurationMin: Math.max(1, Math.min(60, Number(parsed.restDurationMin) || 15)),
        playedSeconds: Math.max(0, Number(parsed.playedSeconds) || 0),
        restUntilTs: Math.max(0, Number(parsed.restUntilTs) || 0)
      };
    } catch {
      return defaultRestConfig();
    }
  }

  save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(REST_GUARD_STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore storage quota errors
    }
  }

  isResting(nowTs = Date.now()) {
    return this.state.enabled && this.state.restUntilTs > nowTs;
  }

  getSnapshot(nowTs = Date.now()) {
    const s = this.state;
    const limitSec = s.playLimitMin * 60;
    const restTotalSec = s.restDurationMin * 60;
    if (!s.enabled) {
      return {
        status: 'disabled',
        enabled: false,
        playLimitMin: s.playLimitMin,
        restDurationMin: s.restDurationMin,
        remainingSec: limitSec,
        restRemainingSec: 0,
        restTotalSec
      };
    }
    if (s.restUntilTs > nowTs) {
      return {
        status: 'resting',
        enabled: true,
        playLimitMin: s.playLimitMin,
        restDurationMin: s.restDurationMin,
        remainingSec: 0,
        restRemainingSec: Math.ceil((s.restUntilTs - nowTs) / 1000),
        restTotalSec
      };
    }
    return {
      status: 'playing',
      enabled: true,
      playLimitMin: s.playLimitMin,
      restDurationMin: s.restDurationMin,
      remainingSec: Math.max(0, Math.ceil(limitSec - s.playedSeconds)),
      playedSeconds: s.playedSeconds,
      limitSec,
      restRemainingSec: 0,
      restTotalSec
    };
  }

  tick(deltaSeconds, nowTs = Date.now(), isPageVisible = true) {
    const s = this.state;
    if (!s.enabled) {
      const snap = this.getSnapshot(nowTs);
      this.onUpdate(snap);
      return snap;
    }

    if (s.restUntilTs > nowTs) {
      const snap = this.getSnapshot(nowTs);
      this.onUpdate(snap);
      return snap;
    }

    if (s.restUntilTs > 0 && nowTs >= s.restUntilTs) {
      s.restUntilTs = 0;
      s.playedSeconds = 0;
      s.warnedTwoMin = false;
      this.save();
      this.onRestEnd();
      const snap = { ...this.getSnapshot(nowTs), status: 'rest_ended' };
      this.onUpdate(snap);
      return snap;
    }

    if (isPageVisible && deltaSeconds > 0) {
      s.playedSeconds += deltaSeconds;
      this._saveAccum += deltaSeconds;
      if (this._saveAccum >= 5) {
        this._saveAccum = 0;
        this.save();
      }
    }

    const limitSec = s.playLimitMin * 60;
    const remainingSec = Math.max(0, Math.ceil(limitSec - s.playedSeconds));

    if (s.playLimitMin >= 5 && !s.warnedTwoMin && remainingSec <= 120 && remainingSec > 0) {
      s.warnedTwoMin = true;
      this.save();
      this.onEarlyWarning(remainingSec);
    }

    if (s.playedSeconds >= limitSec) {
      s.playedSeconds = limitSec;
      s.restUntilTs = nowTs + s.restDurationMin * 60 * 1000;
      this.save();
      this.onRestStart(s.restDurationMin);
      const snap = this.getSnapshot(nowTs);
      this.onUpdate(snap);
      return snap;
    }

    const snap = this.getSnapshot(nowTs);
    this.onUpdate(snap);
    return snap;
  }

  updateSettings({ enabled, playLimitMin, restDurationMin }) {
    const s = this.state;
    if (enabled !== undefined) s.enabled = !!enabled;
    if (playLimitMin !== undefined) {
      s.playLimitMin = Math.max(1, Math.min(120, Math.round(Number(playLimitMin) || 20)));
    }
    if (restDurationMin !== undefined) {
      s.restDurationMin = Math.max(1, Math.min(60, Math.round(Number(restDurationMin) || 15)));
    }
    if (!s.enabled) {
      s.restUntilTs = 0;
      s.warnedTwoMin = false;
    } else if (s.playedSeconds >= s.playLimitMin * 60 && s.restUntilTs === 0) {
      s.playedSeconds = 0;
      s.warnedTwoMin = false;
    }
    this.save();
    const snap = this.getSnapshot();
    this.onUpdate(snap);
    return snap;
  }

  resetPlayTimer() {
    this.state.playedSeconds = 0;
    this.state.restUntilTs = 0;
    this.state.warnedTwoMin = false;
    this.save();
    const snap = this.getSnapshot();
    this.onUpdate(snap);
    return snap;
  }

  endRestEarly() {
    const wasResting = this.isResting();
    this.state.restUntilTs = 0;
    this.state.playedSeconds = 0;
    this.state.warnedTwoMin = false;
    this.save();
    if (wasResting) this.onRestEnd();
    const snap = this.getSnapshot();
    this.onUpdate(snap);
    return snap;
  }

  generateParentChallenge(randFn = Math.random) {
    const a = 6 + Math.floor(randFn() * 4); // 6..9
    const b = 6 + Math.floor(randFn() * 4); // 6..9
    return {
      prompt: `${a} × ${b} = ?`,
      answer: a * b
    };
  }

  static formatTime(totalSeconds) {
    const sec = Math.max(0, Math.ceil(totalSeconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
}
