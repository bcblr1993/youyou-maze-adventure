import { globalAudioSettings } from '../core/audioSettings.js';

const ROBOTIC_VOICE_RE = /Flo|Eddy|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley/i;
const PREFERRED_VOICE_RE = /Tingting|Xiaoxiao|Yunxi|Google.*普通话|Meijia|Sinji/i;

export class VoiceGuide {
  constructor(onSubtitle = () => {}) {
    this.onSubtitle = onSubtitle;
    this.muted = false;
    this.lastText = '欢迎来到佑佑救爸爸大冒险！先去拿魔法药水吧！';
    this.lastClipKey = 'welcome';
    this.lastSpokenAt = 0;
    this.lastKeyAt = {};
    this.zhVoice = null;
    this.voicesLoaded = false;
    this.currentUtterance = null;
    this.speakTimer = null;
    this.fallbackTimer = null;
    this.audioEl = null;
    this._unsubGlobal = globalAudioSettings.subscribe(() => {
      if (this._isMuted()) {
        this._stopAllAudio();
      }
    });
    this._initVoices();
  }

  _isMuted() {
    return this.muted || !globalAudioSettings.isSoundAllowed();
  }

  _initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      if (voices.length > 0) this.voicesLoaded = true;
      const naturalZh = voices.filter((v) => /zh/i.test(v.lang) && !ROBOTIC_VOICE_RE.test(v.name));
      this.zhVoice =
        naturalZh.find((v) => /zh[-_]?CN/i.test(v.lang) && PREFERRED_VOICE_RE.test(v.name)) ||
        naturalZh.find((v) => /zh[-_]?CN/i.test(v.lang)) ||
        naturalZh[0] ||
        null;
    };
    pick();
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this._isMuted()) {
      this._stopAllAudio();
    }
  }

  _stopAllAudio() {
    if (this.speakTimer) {
      clearTimeout(this.speakTimer);
      this.speakTimer = null;
    }
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if ('speechSynthesis' in window && window.speechSynthesis.paused) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // ignore
      }
    }
  }

  _playClipFallback(clipKey) {
    if (this._isMuted() || !clipKey || typeof Audio === 'undefined') return;
    try {
      if (!this.audioEl) {
        this.audioEl = new Audio();
      }
      this.audioEl.src = `./audio/voice/${clipKey}.m4a`;
      this.audioEl.volume = 0.92;
      this.audioEl.play().catch(() => {});
    } catch {
      // ignore
    }
  }

  speak(text, { priority = false, key = null, cooldownMs = 2400, clipKey = null } = {}) {
    if (!text) return;
    const now = Date.now();
    if (key && this.lastKeyAt[key] && now - this.lastKeyAt[key] < cooldownMs && !priority) {
      return;
    }
    if (!priority && now - this.lastSpokenAt < 850) {
      return;
    }
    if (key) {
      this.lastKeyAt[key] = now;
    }
    this.lastSpokenAt = now;
    this.lastText = text;
    if (clipKey) this.lastClipKey = clipKey;
    this.onSubtitle(text);

    if (this._isMuted() || typeof window === 'undefined') return;

    this._stopAllAudio();

    const hasSpeech = 'speechSynthesis' in window;
    // 若无可用自然中文人声，直接播放高质量 Tingting 录音，绝不用机械语音
    if (!hasSpeech || (this.voicesLoaded && !this.zhVoice && clipKey)) {
      this._playClipFallback(clipKey || this.lastClipKey);
      return;
    }

    this.speakTimer = setTimeout(() => {
      if (this._isMuted()) return;
      try {
        const utter = new SpeechSynthesisUtterance(text);
        this.currentUtterance = utter;
        utter.lang = 'zh-CN';
        if (this.zhVoice) utter.voice = this.zhVoice;
        utter.rate = 0.96;
        utter.pitch = 1.03;
        utter.volume = 0.95;

        let started = false;
        utter.onstart = () => {
          started = true;
          if (this.fallbackTimer) {
            clearTimeout(this.fallbackTimer);
            this.fallbackTimer = null;
          }
        };
        utter.onend = () => {
          if (this.currentUtterance === utter) this.currentUtterance = null;
        };

        window.speechSynthesis.speak(utter);

        if (clipKey) {
          this.fallbackTimer = setTimeout(() => {
            if (!started && !this._isMuted()) {
              try {
                window.speechSynthesis.cancel();
              } catch {
                // ignore
              }
              this._playClipFallback(clipKey);
            }
          }, 380);
        }
      } catch {
        this._playClipFallback(clipKey);
      }
    }, 55);
  }

  repeatLast() {
    if (!this.lastText) return;
    this.speak(this.lastText, { priority: true, clipKey: this.lastClipKey });
  }
}
