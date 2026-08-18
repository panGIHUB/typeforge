import { THRESHOLDS } from '../config/constants.js';

export class BigramTracker {
  constructor() {
    this.sessionKeyStats = {};
    this.sessionBigramStats = {};
  }

  reset() {
    this.sessionKeyStats = {};
    this.sessionBigramStats = {};
  }

  recordKey(targetChar, isCorrect, lastChar) {
    const keyNorm = targetChar.toLowerCase();
    if (!this.sessionKeyStats[keyNorm]) {
      this.sessionKeyStats[keyNorm] = { total: 0, correct: 0 };
    }
    this.sessionKeyStats[keyNorm].total++;
    if (isCorrect) this.sessionKeyStats[keyNorm].correct++;

    if (lastChar !== null) {
      const bg = (lastChar + targetChar).toLowerCase();
      if (!this.sessionBigramStats[bg]) {
        this.sessionBigramStats[bg] = { total: 0, correct: 0 };
      }
      this.sessionBigramStats[bg].total++;
      if (isCorrect) this.sessionBigramStats[bg].correct++;
    }
  }

  static getDiagnostics(data) {
    const weakKeys = [];
    for (const [k, v] of Object.entries(data.keyStats || {})) {
      if (v.total >= THRESHOLDS.WEAK_KEY_MIN_SAMPLES) {
        const acc = Math.round((v.correct / v.total) * 100);
        if (acc < THRESHOLDS.WEAK_KEY_ACCURACY) {
          weakKeys.push({ key: k === ' ' ? 'SPACE' : k.toUpperCase(), acc });
        }
      }
    }

    const weakBigrams = [];
    for (const [bg, v] of Object.entries(data.bigramStats || {})) {
      if (v.total >= THRESHOLDS.WEAK_BIGRAM_MIN_SAMPLES) {
        const acc = Math.round((v.correct / v.total) * 100);
        if (acc < THRESHOLDS.WEAK_BIGRAM_ACCURACY) {
          weakBigrams.push({ bg: bg.replace(' ', '␣').toUpperCase(), acc });
        }
      }
    }

    const slowTransitions = [];
    for (const [trans, v] of Object.entries(data.transitionStats || {})) {
      if (v.count >= THRESHOLDS.SLOW_TRANSITION_MIN_COUNT) {
        const avg = Math.round(v.totalMs / v.count);
        if (avg > THRESHOLDS.SLOW_TRANSITION_MS) {
          slowTransitions.push({ trans: trans.replace(/ /g, '␣').toUpperCase(), avg });
        }
      }
    }

    return {
      weakKeys: weakKeys.sort((a, b) => a.acc - b.acc),
      weakBigrams: weakBigrams.sort((a, b) => a.acc - b.acc).slice(0, 6),
      slowTransitions: slowTransitions.sort((a, b) => b.avg - a.avg).slice(0, 6)
    };
  }
}
