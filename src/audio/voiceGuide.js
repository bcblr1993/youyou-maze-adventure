export class VoiceGuide {
  constructor(onSubtitle = () => {}) {
    this.onSubtitle = onSubtitle;
    this.muted = false;
    this.lastText = '欢迎来到佑佑救爸爸大冒险！先去水池打水吧！';
    this.lastSpokenAt = 0;
    this.lastKeyAt = {};
    this.zhVoice = null;
    this._initVoices();
  }

  _initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      this.zhVoice =
        voices.find((v) => /zh[-_]?CN/i.test(v.lang) && /Ting|Mei|Ya|Xiaoxiao|Google|Microsoft/i.test(v.name)) ||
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
    if (this.muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  unlock() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.paused) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // ignore
      }
    }
  }

  speak(text, { priority = false, key = null, cooldownMs = 2600 } = {}) {
    if (!text) return;
    const now = Date.now();
    if (key && this.lastKeyAt[key] && now - this.lastKeyAt[key] < cooldownMs && !priority) {
      return;
    }
    if (!priority && now - this.lastSpokenAt < 900) {
      return;
    }
    if (key) {
      this.lastKeyAt[key] = now;
    }
    this.lastSpokenAt = now;
    this.lastText = text;
    this.onSubtitle(text);

    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (priority || window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      if (this.zhVoice) utter.voice = this.zhVoice;
      utter.rate = 1.04;
      utter.pitch = 1.15;
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  }

  repeatLast() {
    if (!this.lastText) return;
    this.speak(this.lastText, { priority: true });
  }
}
