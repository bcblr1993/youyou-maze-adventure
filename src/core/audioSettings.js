export const GLOBAL_AUDIO_STORAGE_KEY = 'youyou_global_audio_v1';

export function defaultGlobalAudioState() {
  return {
    soundEnabled: true,
    musicEnabled: true
  };
}

export class GlobalAudioSettings {
  constructor({ storage = typeof localStorage !== 'undefined' ? localStorage : null } = {}) {
    this.storage = storage;
    this.listeners = new Set();
    this.state = this._load();
  }

  _load() {
    if (!this.storage) return defaultGlobalAudioState();
    try {
      const raw = this.storage.getItem(GLOBAL_AUDIO_STORAGE_KEY);
      if (!raw) return defaultGlobalAudioState();
      const parsed = JSON.parse(raw);
      return {
        soundEnabled: parsed.soundEnabled !== false,
        musicEnabled: parsed.musicEnabled !== false
      };
    } catch {
      return defaultGlobalAudioState();
    }
  }

  _save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(GLOBAL_AUDIO_STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore storage quota errors
    }
  }

  _notify() {
    const snap = this.getState();
    for (const fn of this.listeners) {
      try {
        fn(snap);
      } catch {
        // ignore subscriber errors
      }
    }
  }

  getState() {
    const soundEnabled = !!this.state.soundEnabled;
    const musicEnabled = !!this.state.musicEnabled;
    return {
      soundEnabled,
      musicEnabled,
      allMuted: !soundEnabled,
      musicEffective: soundEnabled && musicEnabled
    };
  }

  isSoundAllowed() {
    return !!this.state.soundEnabled;
  }

  isMusicAllowed() {
    return !!this.state.soundEnabled && !!this.state.musicEnabled;
  }

  update({ soundEnabled, musicEnabled } = {}) {
    const nextSound = soundEnabled !== undefined ? !!soundEnabled : this.state.soundEnabled;
    const nextMusic = musicEnabled !== undefined ? !!musicEnabled : this.state.musicEnabled;
    const changed = nextSound !== this.state.soundEnabled || nextMusic !== this.state.musicEnabled;
    this.state = {
      soundEnabled: nextSound,
      musicEnabled: nextMusic
    };
    this._save();
    if (changed) this._notify();
    return this.getState();
  }

  setSoundEnabled(enabled) {
    return this.update({ soundEnabled: !!enabled });
  }

  setMusicEnabled(enabled) {
    return this.update({ musicEnabled: !!enabled });
  }

  muteAll() {
    return this.update({ soundEnabled: false, musicEnabled: false });
  }

  sfxOnly() {
    return this.update({ soundEnabled: true, musicEnabled: false });
  }

  enableAll() {
    return this.update({ soundEnabled: true, musicEnabled: true });
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const globalAudioSettings = new GlobalAudioSettings();
