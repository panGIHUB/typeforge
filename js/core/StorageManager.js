import { STORAGE_KEY } from '../config/constants.js';

export class StorageManager {
  static getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  static load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    const today = this.getTodayKey();
    const defaultData = {
      bestNet: 0,
      xp: 0,
      streak: 0,
      lastActiveDate: null,
      sessions: [],
      keyStats: {},
      bigramStats: {},
      transitionStats: {},
      dailyMissions: {
        date: today,
        testsCompleted: 0,
        precisionDone: false,
        speedDone: false
      }
    };

    if (!raw) return defaultData;

    try {
      const parsed = JSON.parse(raw);
      if (!parsed.keyStats) parsed.keyStats = {};
      if (!parsed.bigramStats) parsed.bigramStats = {};
      if (!parsed.transitionStats) parsed.transitionStats = {};
      if (typeof parsed.xp !== 'number') parsed.xp = 0;
      if (typeof parsed.streak !== 'number') parsed.streak = 0;

      if (!parsed.dailyMissions || parsed.dailyMissions.date !== today) {
        parsed.dailyMissions = {
          date: today,
          testsCompleted: 0,
          precisionDone: false,
          speedDone: false
        };
      }
      return parsed;
    } catch (e) {
      return defaultData;
    }
  }

  static updateStreak(data) {
    const today = this.getTodayKey();
    if (!data.lastActiveDate) {
      data.streak = 1;
      data.lastActiveDate = today;
      return;
    }
    if (data.lastActiveDate === today) return;

    const last = new Date(data.lastActiveDate);
    const cur = new Date(today);
    const diffDays = Math.round((cur - last) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) data.streak += 1;
    else if (diffDays > 1) data.streak = 1;

    data.lastActiveDate = today;
  }

  static saveSession(session, keySessionStats, bigramSessionStats, transitionSessionStats) {
    const data = this.load();
    data.sessions.unshift(session);
    if (session.netWpm > data.bestNet) data.bestNet = session.netWpm;
    if (data.sessions.length > 50) data.sessions = data.sessions.slice(0, 50);

    // Calculate XP
    const gainedXP = Math.round((session.netWpm * 1.5) + (session.accuracy * 2));
    data.xp += gainedXP;

    // Merge Single Key stats
    for (const [k, v] of Object.entries(keySessionStats)) {
      if (!data.keyStats[k]) data.keyStats[k] = { total: 0, correct: 0 };
      data.keyStats[k].total += v.total;
      data.keyStats[k].correct += v.correct;
    }

    // Merge Bigrams
    for (const [bg, v] of Object.entries(bigramSessionStats)) {
      if (!data.bigramStats[bg]) data.bigramStats[bg] = { total: 0, correct: 0 };
      data.bigramStats[bg].total += v.total;
      data.bigramStats[bg].correct += v.correct;
    }

    // Merge Latencies
    for (const [trans, v] of Object.entries(transitionSessionStats)) {
      if (!data.transitionStats[trans]) data.transitionStats[trans] = { totalMs: 0, count: 0 };
      data.transitionStats[trans].totalMs += v.totalMs;
      data.transitionStats[trans].count += v.count;
    }

    this.updateStreak(data);
    data.dailyMissions.testsCompleted += 1;
    if (session.accuracy >= 96) data.dailyMissions.precisionDone = true;
    if (session.netWpm >= 50) data.dailyMissions.speedDone = true;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return gainedXP;
  }

  static clear() {
    localStorage.removeItem(STORAGE_KEY);
  }
}
