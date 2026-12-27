import { DETECTIVE_CASES, DETECTIVE_RANKS } from './detectiveConfig.js';

export function getDetectiveRank(solvedCount = 0) {
  let current = DETECTIVE_RANKS[0];
  let next = null;
  for (let i = 0; i < DETECTIVE_RANKS.length; i += 1) {
    if (solvedCount >= DETECTIVE_RANKS[i].minSolved) {
      current = DETECTIVE_RANKS[i];
      next = DETECTIVE_RANKS[i + 1] || null;
    }
  }
  return { current, next, solvedCount };
}

export class DetectiveEngine {
  constructor(cases = DETECTIVE_CASES) {
    this.cases = cases;
    this.state = null;
    this.loadCase(0);
  }

  loadCase(caseIdx = 0) {
    const safeIdx = Math.max(0, Math.min(this.cases.length - 1, caseIdx));
    const currentCase = this.cases[safeIdx];
    this.state = {
      caseIdx: safeIdx,
      currentCase,
      eliminatedSuspectIds: [],
      wrongAttempts: 0,
      hintCount: 0,
      solved: false,
      starsEarned: 0
    };
    return this.getSnapshot();
  }

  chooseSuspect(suspectId) {
    if (!this.state || this.state.solved) return null;
    const suspect = this.state.currentCase.suspects.find((s) => s.id === suspectId);
    if (!suspect) return null;
    if (this.state.eliminatedSuspectIds.includes(suspectId)) {
      return {
        alreadyEliminated: true,
        correct: false,
        suspect,
        alibiSpeech: suspect.alibiSpeech
      };
    }

    if (suspect.isCulprit) {
      this.state.solved = true;
      const stars = this.state.wrongAttempts === 0 ? 3 : this.state.wrongAttempts === 1 ? 2 : 1;
      this.state.starsEarned = stars;
      return {
        correct: true,
        suspect,
        stars,
        confessSpeech: suspect.confessSpeech,
        revealSummary: this.state.currentCase.revealSummary
      };
    }

    this.state.wrongAttempts += 1;
    this.state.eliminatedSuspectIds.push(suspectId);
    return {
      correct: false,
      suspect,
      alibiSpeech: suspect.alibiSpeech,
      wrongAttempts: this.state.wrongAttempts
    };
  }

  questionSuspect(suspectId) {
    if (!this.state) return null;
    const suspect = this.state.currentCase.suspects.find((s) => s.id === suspectId);
    if (!suspect) return null;
    const testimonySpeech =
      this.state.solved && suspect.isCulprit
        ? suspect.confessSpeech
        : suspect.testimonySpeech || suspect.alibiSpeech || '我才不是小调皮呢，你仔细看看我的样子吧！';
    return {
      suspect,
      testimonySpeech,
      alreadyEliminated: this.state.eliminatedSuspectIds.includes(suspectId)
    };
  }

  requestHint() {
    if (!this.state || this.state.solved) return null;
    this.state.hintCount += 1;

    const remainingDistractor = this.state.currentCase.suspects.find(
      (s) => !s.isCulprit && !this.state.eliminatedSuspectIds.includes(s.id)
    );
    if (remainingDistractor) {
      this.state.eliminatedSuspectIds.push(remainingDistractor.id);
      return {
        kind: 'eliminate',
        suspect: remainingDistractor,
        speech: `小熊帮排除：${remainingDistractor.name}不是小调皮哦，再仔细观察画面吧！`
      };
    }

    return {
      kind: 'nudge',
      speech: '就剩最后一位小家伙啦，点一下它就能破案咯！'
    };
  }

  getSnapshot() {
    if (!this.state) return null;
    return {
      caseIdx: this.state.caseIdx,
      currentCase: this.state.currentCase,
      eliminatedSuspectIds: [...this.state.eliminatedSuspectIds],
      wrongAttempts: this.state.wrongAttempts,
      hintCount: this.state.hintCount,
      solved: this.state.solved,
      starsEarned: this.state.starsEarned
    };
  }
}
