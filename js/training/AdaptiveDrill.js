import { WORD_BANK, STANDARD_TEXTS } from '../config/wordBanks.js';

export class AdaptiveDrill {
  static generateDrill(storageData) {
    const weakKeys = [];
    for (const [k, v] of Object.entries(storageData.keyStats || {})) {
      if (v.total >= 3 && Math.round((v.correct / v.total) * 100) < 85) {
        weakKeys.push(k.toLowerCase());
      }
    }

    const weakBigrams = [];
    for (const [bg, v] of Object.entries(storageData.bigramStats || {})) {
      if (v.total >= 2 && Math.round((v.correct / v.total) * 100) < 85) {
        weakBigrams.push(bg.toLowerCase().trim());
      }
    }

    const slowTransitions = [];
    for (const [trans, v] of Object.entries(storageData.transitionStats || {})) {
      if (v.count >= 2 && (v.totalMs / v.count) > 220) {
        const pair = trans.replace('→', '').toLowerCase().trim();
        if (pair.length === 2) slowTransitions.push(pair);
      }
    }

    const targetTokens = Array.from(new Set([...weakKeys, ...weakBigrams, ...slowTransitions])).filter(t => t.length > 0);

    if (targetTokens.length === 0) {
      return {
        text: STANDARD_TEXTS[Math.floor(Math.random() * STANDARD_TEXTS.length)],
        prescription: "No critical weaknesses detected. Practicing standard flow text."
      };
    }

    const scoredWords = WORD_BANK.map(word => {
      let score = 0;
      targetTokens.forEach(token => {
        if (word.includes(token)) score += (token.length * 2);
      });
      return { word, score };
    });

    scoredWords.sort((a, b) => b.score - a.score);
    const topWords = scoredWords.slice(0, 15).map(w => w.word);

    const drillWords = [];
    for (let i = 0; i < 26; i++) {
      drillWords.push(topWords[Math.floor(Math.random() * topWords.length)]);
    }

    const displayTargets = targetTokens.slice(0, 4).map(t => `[${t.toUpperCase()}]`).join(', ');

    return {
      text: drillWords.join(' '),
      prescription: `Targeting weaknesses: ${displayTargets}. Focus on rhythm without hesitation.`
    };
  }
}
