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
      discoveredClueIds: [],
      eliminatedSuspectIds: [],
      wrongAttempts: 0,
      hintCount: 0,
      activeHintClueId: null,
      solved: false,
      starsEarned: 0
    };
    return this.getSnapshot();
  }

  inspectPoint(nx, ny, { radiusBonus = 0.035 } = {}) {
    if (!this.state || this.state.solved) return { hit: false };
    const x = Number(nx);
    const y = Number(ny);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return { hit: false };

    const clues = this.state.currentCase.clues || [];
    for (const clue of clues) {
      const dx = x - clue.x;
      // Scene is 16:9, so scale dy slightly for balanced circular feel
      const dy = (y - clue.y) * (9 / 16);
      const dist = Math.hypot(dx, dy);
      const threshold = (clue.r || 0.11) + radiusBonus;
      if (dist <= threshold) {
        const alreadyFound = this.state.discoveredClueIds.includes(clue.id);
        if (!alreadyFound) {
          this.state.discoveredClueIds.push(clue.id);
          if (this.state.activeHintClueId === clue.id) {
            this.state.activeHintClueId = null;
          }
          return {
            hit: true,
            newlyFound: true,
            clue,
            discoveredCount: this.state.discoveredClueIds.length,
            totalClues: clues.length
          };
        }
        return {
          hit: true,
          newlyFound: false,
          clue,
          discoveredCount: this.state.discoveredClueIds.length,
          totalClues: clues.length
        };
      }
    }
    return { hit: false };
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
      this.state.activeHintClueId = null;
      // Reveal all clues on victory so the child sees the full explanation
      for (const clue of this.state.currentCase.clues) {
        if (!this.state.discoveredClueIds.includes(clue.id)) {
          this.state.discoveredClueIds.push(clue.id);
        }
      }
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

  requestHint() {
    if (!this.state || this.state.solved) return null;
    this.state.hintCount += 1;

    const undiscovered = this.state.currentCase.clues.find(
      (c) => !this.state.discoveredClueIds.includes(c.id)
    );
    if (undiscovered) {
      this.state.activeHintClueId = undiscovered.id;
      return {
        kind: 'clue',
        clue: undiscovered,
        speech: `小熊提示：放大镜移到发光的圆圈那里看看「${undiscovered.label}」吧！`
      };
    }

    const remainingDistractor = this.state.currentCase.suspects.find(
      (s) => !s.isCulprit && !this.state.eliminatedSuspectIds.includes(s.id)
    );
    if (remainingDistractor) {
      this.state.eliminatedSuspectIds.push(remainingDistractor.id);
      return {
        kind: 'eliminate',
        suspect: remainingDistractor,
        speech: `小熊帮排除：${remainingDistractor.name}不是小调皮哦，再看看剩下的几位吧！`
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
      discoveredClueIds: [...this.state.discoveredClueIds],
      eliminatedSuspectIds: [...this.state.eliminatedSuspectIds],
      wrongAttempts: this.state.wrongAttempts,
      hintCount: this.state.hintCount,
      activeHintClueId: this.state.activeHintClueId,
      solved: this.state.solved,
      starsEarned: this.state.starsEarned
    };
  }
}
