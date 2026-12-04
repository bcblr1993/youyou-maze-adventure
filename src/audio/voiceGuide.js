export class VoiceGuide {
  constructor(onSubtitle = () => {}) {
    this.onSubtitle = onSubtitle;
    this.muted = false;
    this.lastText = '欢迎来到佑佑救爸爸大冒险！先去水池打水吧！';
    this.lastClipKey = 'welcome';
    this.lastSpokenAt = 0;
    this.lastKeyAt = {};
    this.zhVoice = null;
    this.currentUtterance = null;
    this.speakTimer = null;
    this.fallbackTimer = null;
    this.audioEl = null;
    this._initVoices();
  }

  _initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      this.zhVoice =
        voices.find((v) => /zh[-_]?CN/i.test(v.lang) && /Ting|Mei|Ya|Flo|Xiaoxiao|Google|Microsoft/i.test(v.name)) ||
        voices.find((v) => /zh/i.test(v.lang)) ||
        null;
    };
    pick();
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.muted) {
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
    if (this.muted || !clipKey || typeof Audio === 'undefined') return;
    try {
      if (!this.audioEl) {
        this.audioEl = new Audio();
      }
      this.audioEl.src = `./audio/voice/${clipKey}.m4a`;
      this.audioEl.volume = 0.95;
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

    if (this.muted || typeof window === 'undefined') return;

    this._stopAllAudio();

    const hasSpeech = 'speechSynthesis' in window;
    if (!hasSpeech) {
      this._playClipFallback(clipKey || this.lastClipKey);
      return;
    }

    // cancel() 后稍等 55ms 再 speak()，避免 macOS Chrome / Safari 吞掉语音
    this.speakTimer = setTimeout(() => {
      if (this.muted) return;
      try {
        const utter = new SpeechSynthesisUtterance(text);
        this.currentUtterance = utter; // 防止 Chrome GC 回收导致无声
        utter.lang = 'zh-CN';
        if (this.zhVoice) utter.voice = this.zhVoice;
        utter.rate = 1.02;
        utter.pitch = 1.12;
        utter.volume = 1.0;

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

        // 若浏览器不支持中文 TTS 或未在 420ms 内开始朗读，则自动播放内置中文配音
        if (clipKey) {
          this.fallbackTimer = setTimeout(() => {
            if (!started && !this.muted) {
              try {
                window.speechSynthesis.cancel();
              } catch {
                // ignore
              }
              this._playClipFallback(clipKey);
            }
          }, 420);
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
