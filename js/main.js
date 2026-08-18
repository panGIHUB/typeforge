// --- TYPE RUSH FULL GAME ENGINE V2 ---
const STORAGE_KEY = 'TYPE_RUSH_V2_DATA';

const STANDARD_TEXTS = [
  "the quick brown fox jumps over the lazy dog and runs across the wide open green meadow with great speed and agility",
  "consistent practice and steady rhythm are the key foundations for breaking through typing speed plateaus from forty to one hundred words per minute",
  "focus on finger placement precision before attempting raw burst speed because accurate keystrokes naturally yield higher net velocity over time",
  "software algorithms and system architectures require high precision in execution just like developing clean muscle memory on a keyboard"
];

const CODE_TEXTS = [
  "function binarySearch(arr, target) { let left = 0, right = arr.length - 1; while (left <= right) { const mid = Math.floor((left + right) / 2); if (arr[mid] === target) return mid; } return -1; }",
  "const debounce = (fn, delay) => { let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; };",
  "interface PriorityQueue<T> { push(item: T, priority: number): void; pop(): T | null; size(): number; isEmpty(): boolean; }"
];

const BURST_WORDS = [
  "quantum", "hyper", "matrix", "vector", "velocity", "protocol", "kernel", 
  "syntax", "dynamic", "compiler", "circuit", "binary", "system", "engine"
];

const ARCADE_WORDS_EASY = ["cat", "dog", "sun", "sky", "run", "fast", "car", "fox", "ball", "tree", "star", "fire", "ship"];
const ARCADE_WORDS_MED = ["rocket", "laser", "shield", "boost", "turbo", "drift", "engine", "cyber", "vector", "driver", "circuit", "runner", "orbit"];
const ARCADE_WORDS_HARD = ["velocity", "matrix", "protocol", "quantum", "dynamic", "compiler", "algorithm", "bandwidth", "frequency", "satellite"];

const FRUIT_TYPES = [
  { name: 'Apple', icon: '🍎', color: '#ff3b30' },
  { name: 'Watermelon', icon: '🍉', color: '#28cd41' },
  { name: 'Orange', icon: '🍊', color: '#ff9500' },
  { name: 'Strawberry', icon: '🍓', color: '#ff2d55' },
  { name: 'Lemon', icon: '🍋', color: '#ffcc00' },
  { name: 'Pineapple', icon: '🍍', color: '#ffd60a' },
  { name: 'Grapes', icon: '🍇', color: '#af52de' }
];

const RANKS = [
  { minXP: 0, title: "Beginner Typist", icon: "🌱" },
  { minXP: 300, title: "Novice Scripter", icon: "⚡" },
  { minXP: 800, title: "Steady Keyer", icon: "⚔️" },
  { minXP: 1600, title: "Speedster", icon: "🏎️" },
  { minXP: 2600, title: "Keyboard Ninja", icon: "🥷" },
  { minXP: 4000, title: "Elite Velocity", icon: "🔥" },
  { minXP: 6000, title: "Grandmaster", icon: "👑" }
];

const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Test', icon: '🎯', desc: 'Complete 1 typing session', check: (d) => d.sessions.length >= 1 },
  { id: 'fifty_wpm', name: 'Speedster 50+', icon: '⚡', desc: 'Reach 50 Net WPM', check: (d) => d.bestNet >= 50 },
  { id: 'century', name: 'Centurion 90+', icon: '🔥', desc: 'Reach 90+ Net WPM', check: (d) => d.bestNet >= 90 },
  { id: 'perfection', name: 'Flawless 100%', icon: '💎', desc: 'Complete test with 100% Acc', check: (d) => d.sessions.some(s => s.accuracy === 100) },
  { id: 'ninja', name: 'Combo Master', icon: '🥷', desc: 'Reach 5000+ Total XP', check: (d) => d.xp >= 5000 },
  { id: 'arcade_king', name: 'Arcade Slayer', icon: '👑', desc: 'Score 1000+ in Arcades', check: (d) => (d.arcadeHighScore || 0) >= 1000 }
];

const KB_LAYOUT = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\''],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
  ['space']
];

const DIFFICULTY_CONFIG = {
  basic: { speedMult: 0.35, spawnRate: 2800, wordPool: ARCADE_WORDS_EASY },
  beginner: { speedMult: 0.65, spawnRate: 2200, wordPool: ARCADE_WORDS_EASY.concat(ARCADE_WORDS_MED) },
  advanced: { speedMult: 1.05, spawnRate: 1600, wordPool: ARCADE_WORDS_MED.concat(ARCADE_WORDS_HARD) },
  pro: { speedMult: 1.5, spawnRate: 1100, wordPool: ARCADE_WORDS_HARD }
};

// --- LEADERBOARD MANAGER ---
class LeaderboardManager {
  static getDailyChallengeText() {
    const d = new Date();
    const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    return STANDARD_TEXTS[seed % STANDARD_TEXTS.length];
  }

  static getLeaderboard() {
    const defaultData = [
      { username: "ApexTypist", wpm: 142, accuracy: 99.2 },
      { username: "SwiftKey", wpm: 135, accuracy: 98.5 },
      { username: "KeyNinja", wpm: 121, accuracy: 97.9 },
      { username: "VelocityPro", wpm: 110, accuracy: 99.0 }
    ];
    const raw = localStorage.getItem('TR_LEADERBOARD');
    if (!raw) {
      localStorage.setItem('TR_LEADERBOARD', JSON.stringify(defaultData));
      return defaultData;
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed.sort((a, b) => b.wpm - a.wpm);
    } catch (e) {
      return defaultData;
    }
  }

  static submitScore(username, wpm, accuracy) {
    let lb = this.getLeaderboard();
    lb.push({ username: username || "You", wpm, accuracy, date: new Date().toISOString() });
    lb = lb.sort((a, b) => b.wpm - a.wpm).slice(0, 50);
    localStorage.setItem('TR_LEADERBOARD', JSON.stringify(lb));
  }
}

// --- AUDIO SYNTHESIZER ---
class SoundEngine {
  constructor() { 
    this.ctx = null; 
    this.enabled = true; 
    this.preset = 'mechanical';
  }
  
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playKey() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();

    if (this.preset === 'mechanical') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.05);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    } else if (this.preset === 'typewriter') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, t);
      osc.frequency.exponentialRampToValueAtTime(280, t + 0.035);
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(750, t);
      osc.frequency.exponentialRampToValueAtTime(200, t + 0.08);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    }

    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.08);
  }

  playSwordSlash() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.14);
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.14);
  }

  playLaser() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(950, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.12);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.12);
  }

  playError() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.linearRampToValueAtTime(90, t + 0.14);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + 0.14);
  }
}

// --- PARTICLE SPARKS FX ---
class SparkEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.sparks = [];
    if (this.canvas) {
      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.loop();
    }
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  emit(x, y, color = '#58a6ff') {
    if (!this.ctx) return;
    for (let i = 0; i < 8; i++) {
      this.sparks.push({
        x, y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5 - 1.5,
        color,
        size: Math.random() * 3 + 1.5,
        life: 20
      });
    }
  }

  loop() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.life--;

      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();

      if (p.life <= 0) this.sparks.splice(i, 1);
    }
    requestAnimationFrame(() => this.loop());
  }
}

// --- STORAGE MANAGER ---
class StorageManager {
  static load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    const def = { bestNet: 0, xp: 0, streak: 0, arcadeHighScore: 0, sessions: [], keyStats: {}, bigramStats: {}, transitionStats: {} };
    if (!raw) return def;
    try { 
      const parsed = JSON.parse(raw);
      if (parsed.sessions && parsed.sessions.length > 0) {
        const realistic = parsed.sessions.filter(s => s.netWpm <= 250);
        parsed.bestNet = realistic.length > 0 ? Math.max(...realistic.map(s => s.netWpm)) : 0;
      }
      return parsed;
    } catch (e) { return def; }
  }

  static save(session, kStats, bgStats, transStats) {
    const d = this.load();
    d.sessions.unshift(session);
    if (session.netWpm > d.bestNet && session.netWpm <= 250) {
      d.bestNet = session.netWpm;
    }
    if (d.sessions.length > 25) d.sessions = d.sessions.slice(0, 25);
    d.xp += Math.round((session.netWpm * 1.5) + (session.accuracy * 2));

    for (const [k, v] of Object.entries(kStats)) {
      if (!d.keyStats[k]) d.keyStats[k] = { total: 0, correct: 0 };
      d.keyStats[k].total += v.total;
      d.keyStats[k].correct += v.correct;
    }
    for (const [bg, v] of Object.entries(bgStats)) {
      if (!d.bigramStats[bg]) d.bigramStats[bg] = { total: 0, correct: 0 };
      d.bigramStats[bg].total += v.total;
      d.bigramStats[bg].correct += v.correct;
    }
    for (const [t, v] of Object.entries(transStats)) {
      if (!d.transitionStats[t]) d.transitionStats[t] = { totalMs: 0, count: 0 };
      d.transitionStats[t].totalMs += v.totalMs;
      d.transitionStats[t].count += v.count;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
  }

  static addArcadeXP(points) {
    const d = this.load();
    d.xp += Math.round(points / 2);
    if (!d.arcadeHighScore || points > d.arcadeHighScore) {
      d.arcadeHighScore = points;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
  }

  static clear() { localStorage.removeItem(STORAGE_KEY); }
}

// --- TRAJECTORY CHART ---
class ChartRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
  }

  draw(sessions) {
    if (!this.canvas || !this.ctx) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padLeft = 40, padRight = 20, padTop = 20, padBottom = 30;
    const plotW = w - padLeft - padRight, plotH = h - padTop - padBottom;
    const maxY = 130;

    ctx.strokeStyle = 'rgba(48, 54, 61, 0.6)';
    ctx.lineWidth = 1;
    ctx.font = '10px "Fira Code", monospace';
    ctx.fillStyle = '#6e7681';

    [0, 25, 50, 75, 100, 125].forEach(val => {
      const y = padTop + plotH - (val / maxY) * plotH;
      ctx.beginPath(); ctx.moveTo(padLeft, y); ctx.lineTo(w - padRight, y); ctx.stroke();
      ctx.fillText(`${val}`, 10, y + 3);
    });

    if (!sessions || sessions.length === 0) {
      ctx.fillStyle = '#6e7681';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Complete tests to render live velocity curves', w / 2, h / 2);
      return;
    }

    const recent = sessions.slice(0, 15).reverse();
    const stepX = recent.length > 1 ? plotW / (recent.length - 1) : plotW / 2;

    const drawLine = (valGetter, color) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      recent.forEach((s, i) => {
        const val = Math.min(maxY, Math.max(0, valGetter(s)));
        const x = recent.length === 1 ? padLeft + plotW / 2 : padLeft + i * stepX;
        const y = padTop + plotH - (val / maxY) * plotH;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      recent.forEach((s, i) => {
        const val = Math.min(maxY, Math.max(0, valGetter(s)));
        const x = recent.length === 1 ? padLeft + plotW / 2 : padLeft + i * stepX;
        const y = padTop + plotH - (val / maxY) * plotH;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
      });
    };

    drawLine(s => s.netWpm, '#3fb950');
    drawLine(s => s.accuracy, '#58a6ff');
    drawLine(s => (s.avgLatency ? s.avgLatency * 0.4 : 0), '#bc8cff');
  }
}

// --- ARCADE MODULES ---
class WordFallSlicer {
  constructor(cId, onScore, playSword) {
    this.canvas = document.getElementById(cId);
    this.ctx = this.canvas.getContext('2d');
    this.active = false;
    this.onScore = onScore;
    this.playSword = playSword;
    this.items = [];
    this.cutFruits = [];
    this.splashes = [];
    this.bladeTrails = [];
    this.score = 0;
    this.currentInput = "";
    this.difficulty = 'beginner';
    this.spawnTimer = null;
  }

  start(difficulty) {
    this.active = true;
    this.difficulty = difficulty || 'beginner';
    this.items = [];
    this.cutFruits = [];
    this.splashes = [];
    this.bladeTrails = [];
    this.score = 0;
    this.currentInput = "";

    this.spawn();
    this.loop();
  }

  stop() {
    this.active = false;
    clearTimeout(this.spawnTimer);
  }

  spawn() {
    if (!this.active) return;
    const cfg = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.beginner;
    const word = cfg.wordPool[Math.floor(Math.random() * cfg.wordPool.length)];
    const fruit = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
    const x = Math.random() * (this.canvas.width - 240) + 100;

    this.items.push({
      x,
      y: 10,
      word,
      fruit,
      speed: (0.35 + Math.random() * 0.25) * cfg.speedMult
    });

    this.spawnTimer = setTimeout(() => this.spawn(), cfg.spawnRate);
  }

  handleInput(char) {
    this.currentInput += char.toLowerCase();
    const idx = this.items.findIndex(item => item.word.toLowerCase() === this.currentInput);
    if (idx !== -1) {
      const item = this.items[idx];
      this.score += 150;
      if (this.onScore) this.onScore(150);
      if (this.playSword) this.playSword();

      this.bladeTrails.push({
        x1: item.x - 20, y1: item.y - 20,
        x2: item.x + item.word.length * 10 + 40, y2: item.y + 40,
        life: 15
      });

      this.cutFruits.push({ icon: item.fruit.icon, x: item.x + 10, y: item.y, vx: -2.5, vy: -1.5, angle: 0, rot: -0.1 });
      this.cutFruits.push({ icon: item.fruit.icon, x: item.x + 30, y: item.y, vx: 2.5, vy: -1.5, angle: 0, rot: 0.1 });

      for (let i = 0; i < 12; i++) {
        this.splashes.push({
          x: item.x + 20, y: item.y + 10,
          vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7,
          color: item.fruit.color, radius: Math.random() * 4 + 2, life: 25
        });
      }

      this.items.splice(idx, 1);
      this.currentInput = "";
      return true;
    }

    if (!this.items.some(i => i.word.toLowerCase().startsWith(this.currentInput))) {
      this.currentInput = char.toLowerCase();
    }
    return true;
  }

  loop() {
    if (!this.active) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0e1219'; ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(248, 81, 73, 0.4)'; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(0, h - 25); ctx.lineTo(w, h - 25); ctx.stroke(); ctx.setLineDash([]);

    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const p = this.splashes[i]; p.x += p.vx; p.y += p.vy; p.life--;
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
      if (p.life <= 0) this.splashes.splice(i, 1);
    }

    for (let i = this.cutFruits.length - 1; i >= 0; i--) {
      const cf = this.cutFruits[i]; cf.x += cf.vx; cf.y += cf.vy; cf.vy += 0.25; cf.angle += cf.rot;
      ctx.save(); ctx.translate(cf.x, cf.y); ctx.rotate(cf.angle); ctx.font = '22px sans-serif'; ctx.fillText(cf.icon, -10, 0); ctx.restore();
      if (cf.y > h + 50) this.cutFruits.splice(i, 1);
    }

    for (let i = this.bladeTrails.length - 1; i >= 0; i--) {
      const bt = this.bladeTrails[i]; bt.life--;
      ctx.strokeStyle = `rgba(255, 255, 255, ${bt.life / 15})`;
      ctx.lineWidth = 3.5; ctx.shadowColor = '#58a6ff'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(bt.x1, bt.y1); ctx.lineTo(bt.x2, bt.y2); ctx.stroke(); ctx.shadowBlur = 0;
      if (bt.life <= 0) this.bladeTrails.splice(i, 1);
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i]; item.y += item.speed;
      ctx.fillStyle = 'rgba(22, 27, 34, 0.9)'; ctx.strokeStyle = item.fruit.color; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(item.x, item.y, item.word.length * 10 + 38, 28, 6); ctx.fill(); ctx.stroke();

      ctx.font = '16px sans-serif'; ctx.fillText(item.fruit.icon, item.x + 6, item.y + 20);
      ctx.font = 'bold 13px "Fira Code", monospace'; ctx.fillStyle = '#c9d1d9';
      ctx.fillText(item.word, item.x + 30, item.y + 19);

      if (this.currentInput && item.word.toLowerCase().startsWith(this.currentInput)) {
        ctx.fillStyle = '#3fb950'; ctx.fillText(item.word.slice(0, this.currentInput.length), item.x + 30, item.y + 19);
      }
      if (item.y >= h - 25) this.items.splice(i, 1);
    }

    ctx.font = '13px "Fira Code", monospace'; ctx.fillStyle = '#c9d1d9'; ctx.textAlign = 'left';
    ctx.fillText(`FRUIT SLICER [${this.difficulty.toUpperCase()}] | SCORE: ${this.score} | BUFFER: [ ${this.currentInput} ]`, 20, 25);

    requestAnimationFrame(() => this.loop());
  }
}

class NitroRacer {
  constructor(cId, onScore) { this.canvas = document.getElementById(cId); this.ctx = this.canvas.getContext('2d'); this.active = false; this.onScore = onScore; this.difficulty = 'beginner'; }
  start(difficulty) {
    this.active = true;
    this.difficulty = difficulty || 'beginner';
    const cfg = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.beginner;
    this.speed = 2.5 * cfg.speedMult;
    this.score = 0;
    this.offset = 0;
    this.wordPool = cfg.wordPool;
    this.nextWord();
    this.loop();
  }
  stop() { this.active = false; }
  nextWord() { this.word = this.wordPool[Math.floor(Math.random() * this.wordPool.length)]; this.prog = ""; }
  handleInput(c) {
    if (c.toLowerCase() === this.word[this.prog.length].toLowerCase()) {
      this.prog += c;
      if (this.prog === this.word) {
        this.score += 100;
        if (this.onScore) this.onScore(100);
        this.speed = Math.min(24, this.speed + 1.6);
        this.nextWord();
      }
      return true;
    } else {
      this.speed = Math.max(2, this.speed - 2);
      return false;
    }
  }
  loop() {
    if (!this.active) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    this.speed = Math.max(2.5, this.speed - 0.012);
    this.offset = (this.offset + this.speed) % 40;
    ctx.fillStyle = '#0a0d14'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#141820'; ctx.fillRect(0, h * 0.25, w, h * 0.5);
    ctx.strokeStyle = '#30363d'; ctx.lineWidth = 3; ctx.setLineDash([20, 20]); ctx.lineDashOffset = -this.offset;
    ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#3fb950'; ctx.beginPath(); ctx.roundRect(80, h * 0.5 - 12, 44, 24, 4); ctx.fill();
    ctx.font = 'bold 20px "Fira Code", monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#8b949e'; ctx.fillText(this.word, w / 2, h * 0.85);
    ctx.fillStyle = '#3fb950'; ctx.fillText(this.prog, w / 2 - (this.word.length * 6) + (this.prog.length * 6), h * 0.85);
    ctx.font = '13px "Fira Code", monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#c9d1d9';
    ctx.fillText(`NITRO RACER [${this.difficulty.toUpperCase()}] | SPEED: ${Math.round(this.speed * 12)} KM/H | SCORE: ${this.score}`, 20, 25);
    requestAnimationFrame(() => this.loop());
  }
}

class TypingInvaders {
  constructor(cId, onScore) { this.canvas = document.getElementById(cId); this.ctx = this.canvas.getContext('2d'); this.active = false; this.onScore = onScore; this.difficulty = 'beginner'; this.spawnTimer = null; }
  start(difficulty) {
    this.active = true;
    this.difficulty = difficulty || 'beginner';
    this.enemies = [];
    this.score = 0;
    this.lives = 3;
    this.target = null;
    this.prog = "";
    this.spawn();
    this.loop();
  }
  stop() { this.active = false; clearTimeout(this.spawnTimer); }
  spawn() {
    if (!this.active) return;
    const cfg = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.beginner;
    this.enemies.push({
      x: Math.random() * (this.canvas.width - 200) + 80,
      y: 20,
      word: cfg.wordPool[Math.floor(Math.random() * cfg.wordPool.length)],
      speed: (0.35 + Math.random() * 0.2) * cfg.speedMult
    });
    this.spawnTimer = setTimeout(() => this.spawn(), cfg.spawnRate);
  }
  handleInput(c) {
    if (!this.target) {
      this.target = this.enemies.find(e => e.word[0].toLowerCase() === c.toLowerCase());
      if (this.target) { this.prog = c; return true; }
      return false;
    } else {
      if (c.toLowerCase() === this.target.word[this.prog.length].toLowerCase()) {
        this.prog += c;
        if (this.prog === this.target.word) {
          this.score += 120;
          if (this.onScore) this.onScore(120);
          this.enemies = this.enemies.filter(e => e !== this.target);
          this.target = null;
          this.prog = "";
        }
        return true;
      }
      return false;
    }
  }
  loop() {
    if (!this.active) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0a0d14'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#58a6ff'; ctx.beginPath(); ctx.moveTo(w / 2, h - 30); ctx.lineTo(w / 2 - 12, h - 10); ctx.lineTo(w / 2 + 12, h - 10); ctx.fill();
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i]; e.y += e.speed;
      ctx.fillStyle = (e === this.target) ? '#d29922' : '#f85149';
      ctx.fillRect(e.x, e.y, 60, 20);
      ctx.font = '13px "Fira Code", monospace'; ctx.fillStyle = '#fff'; ctx.fillText(e.word, e.x, e.y - 4);
      if (e === this.target) { ctx.fillStyle = '#3fb950'; ctx.fillText(this.prog, e.x, e.y - 4); }
      if (e.y >= h - 40) { this.lives--; this.enemies.splice(i, 1); if (this.target === e) { this.target = null; this.prog = ""; } }
    }
    ctx.font = '13px "Fira Code", monospace'; ctx.fillStyle = '#c9d1d9';
    ctx.fillText(`INVADERS [${this.difficulty.toUpperCase()}] | SCORE: ${this.score} | LIVES: ${'❤️'.repeat(Math.max(0, this.lives))}`, 20, 25);
    requestAnimationFrame(() => this.loop());
  }
}

class SlopeRunner {
  constructor(cId, onScore) { this.canvas = document.getElementById(cId); this.ctx = this.canvas.getContext('2d'); this.active = false; this.onScore = onScore; this.difficulty = 'beginner'; this.spawnTimer = null; }
  start(difficulty) {
    this.active = true;
    this.difficulty = difficulty || 'beginner';
    this.lane = 1;
    this.obstacles = [];
    this.score = 0;
    this.cfg = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.beginner;
    this.next();
    this.spawn();
    this.loop();
  }
  stop() { this.active = false; clearTimeout(this.spawnTimer); }
  next() { this.word = this.cfg.wordPool[Math.floor(Math.random() * this.cfg.wordPool.length)]; this.prog = ""; }
  spawn() {
    if (!this.active) return;
    this.obstacles.push({ lane: Math.floor(Math.random() * 3), y: 0 });
    this.spawnTimer = setTimeout(() => this.spawn(), this.cfg.spawnRate);
  }
  handleInput(c) {
    if (c.toLowerCase() === this.word[this.prog.length].toLowerCase()) {
      this.prog += c;
      if (this.prog === this.word) {
        this.score += 120;
        if (this.onScore) this.onScore(120);
        this.lane = (this.lane + 1) % 3;
        this.next();
      }
      return true;
    }
    return false;
  }
  loop() {
    if (!this.active) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height, lw = w / 3;
    ctx.fillStyle = '#0b0f17'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#21262d';
    ctx.beginPath(); ctx.moveTo(lw, 0); ctx.lineTo(lw, h); ctx.moveTo(lw * 2, 0); ctx.lineTo(lw * 2, h); ctx.stroke();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i]; obs.y += 1.4 * this.cfg.speedMult;
      ctx.fillStyle = '#f85149'; ctx.fillRect(obs.lane * lw + lw / 2 - 20, obs.y, 40, 20);
      if (obs.y > h) this.obstacles.splice(i, 1);
    }
    ctx.fillStyle = '#58a6ff'; ctx.beginPath(); ctx.arc(this.lane * lw + lw / 2, h - 35, 14, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 18px "Fira Code", monospace'; ctx.fillStyle = '#3fb950'; ctx.textAlign = 'center';
    ctx.fillText(`SHIFT: ${this.word} (${this.prog})`, w / 2, 40);
    ctx.textAlign = 'left'; ctx.font = '13px "Fira Code", monospace'; ctx.fillStyle = '#c9d1d9';
    ctx.fillText(`SLOPE RUNNER [${this.difficulty.toUpperCase()}] | SCORE: ${this.score}`, 20, 25);
    requestAnimationFrame(() => this.loop());
  }
}

class TypingHangman {
  constructor(cId, onScore) { this.canvas = document.getElementById(cId); this.ctx = this.canvas.getContext('2d'); this.active = false; this.onScore = onScore; this.difficulty = 'beginner'; }
  start(difficulty) {
    this.active = true;
    this.difficulty = difficulty || 'beginner';
    this.cfg = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.beginner;
    this.score = 0;
    this.next();
    this.loop();
  }
  stop() { this.active = false; }
  next() { this.word = this.cfg.wordPool[Math.floor(Math.random() * this.cfg.wordPool.length)].toLowerCase(); this.guessed = new Set(); this.wrong = 0; }
  handleInput(c) {
    c = c.toLowerCase();
    if (this.guessed.has(c)) return false;
    this.guessed.add(c);
    if (this.word.includes(c)) {
      if (this.word.split('').every(ch => this.guessed.has(ch))) {
        this.score += 200;
        if (this.onScore) this.onScore(200);
        setTimeout(() => this.next(), 600);
      }
      return true;
    } else { this.wrong++; return false; }
  }
  loop() {
    if (!this.active) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 0, w, h);
    ctx.font = 'bold 24px "Fira Code", monospace'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    let disp = ""; for (const ch of this.word) disp += (this.guessed.has(ch) ? ch : "_") + " ";
    ctx.fillText(disp.trim(), w / 2, h / 2);
    ctx.font = '13px "Fira Code", monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#c9d1d9';
    ctx.fillText(`HANGMAN [${this.difficulty.toUpperCase()}] | SCORE: ${this.score} | MISTAKES: ${this.wrong}/6`, 20, 25);
    requestAnimationFrame(() => this.loop());
  }
}

class FastMathCrypt {
  constructor(cId, onScore) { this.canvas = document.getElementById(cId); this.ctx = this.canvas.getContext('2d'); this.active = false; this.onScore = onScore; this.difficulty = 'beginner'; }
  start(difficulty) {
    this.active = true;
    this.difficulty = difficulty || 'beginner';
    this.score = 0;
    this.next();
    this.loop();
  }
  stop() { this.active = false; }
  next() {
    let a, b, op = '+';
    if (this.difficulty === 'basic') {
      a = Math.floor(Math.random() * 9) + 1;
      b = Math.floor(Math.random() * 9) + 1;
    } else if (this.difficulty === 'beginner') {
      a = Math.floor(Math.random() * 20) + 5;
      b = Math.floor(Math.random() * 20) + 5;
    } else if (this.difficulty === 'advanced') {
      op = Math.random() > 0.5 ? '*' : '+';
      a = op === '*' ? Math.floor(Math.random() * 12) + 2 : Math.floor(Math.random() * 50) + 15;
      b = op === '*' ? Math.floor(Math.random() * 12) + 2 : Math.floor(Math.random() * 50) + 15;
    } else {
      op = '*';
      a = Math.floor(Math.random() * 25) + 5;
      b = Math.floor(Math.random() * 20) + 5;
    }
    const res = op === '*' ? a * b : a + b;
    this.ans = res.toString();
    this.prompt = `${a} ${op} ${b} =`;
    this.input = "";
  }
  handleInput(c) {
    if (!/[0-9]/.test(c)) return false;
    this.input += c;
    if (this.input === this.ans) {
      this.score += 100;
      if (this.onScore) this.onScore(100);
      this.next();
      return true;
    } else if (!this.ans.startsWith(this.input)) {
      this.input = "";
      return false;
    }
    return true;
  }
  loop() {
    if (!this.active) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0e1219'; ctx.fillRect(0, 0, w, h);
    ctx.font = 'bold 28px "Fira Code", monospace'; ctx.fillStyle = '#58a6ff'; ctx.textAlign = 'center';
    ctx.fillText(`${this.prompt} ${this.input}`, w / 2, h / 2);
    ctx.font = '13px "Fira Code", monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#c9d1d9';
    ctx.fillText(`FAST MATH [${this.difficulty.toUpperCase()}] | SCORE: ${this.score}`, 20, 25);
    requestAnimationFrame(() => this.loop());
  }
}

// --- MASTER CONTROLLER ---
class AppController {
  constructor() {
    this.currentMode = 'sprint';
    this.currentSprintTime = 15;
    this.currentArcade = null;
    this.selectedDifficulty = 'beginner';
    this.timeLimit = 15;
    this.timeLeft = 15;
    this.timer = null;
    this.isRunning = false;

    this.ghostWpm = 55;
    this.ghostProgress = 0;
    this.ghostTimer = null;
    this.customUserText = "";
    this.isZenMode = false;

    this.sound = new SoundEngine();
    this.sparks = new SparkEngine('particle-canvas');
    this.chart = new ChartRenderer('progressChart');

    const handleArcadePoints = (pts) => {
      StorageManager.addArcadeXP(pts);
      this.renderStats();
    };

    const handleSwordAudio = () => {
      this.sound.playSwordSlash();
    };

    this.racer = new NitroRacer('arcadeCanvas', handleArcadePoints);
    this.invaders = new TypingInvaders('arcadeCanvas', handleArcadePoints);
    this.wordfall = new WordFallSlicer('arcadeCanvas', handleArcadePoints, handleSwordAudio);
    this.slope = new SlopeRunner('arcadeCanvas', handleArcadePoints);
    this.hangman = new TypingHangman('arcadeCanvas', handleArcadePoints);
    this.fastmath = new FastMathCrypt('arcadeCanvas', handleArcadePoints);

    this.text = "";
    this.currentIndex = 0;
    this.charStates = [];
    this.totalKeys = 0;
    this.correctKeys = 0;
    this.startTime = null;
    this.lastTime = null;
    this.totalLatencyMs = 0;
    this.latencyCount = 0;
    this.kStats = {};
    this.bgStats = {};
    this.transStats = {};

    this.typeBox = document.getElementById('type-box');
    this.arcadeBox = document.getElementById('arcade-box');
    this.textDisplay = document.getElementById('text-display');
    this.inputEl = document.getElementById('hidden-input');
    this.netWpmEl = document.getElementById('net-wpm');
    this.grossWpmEl = document.getElementById('gross-wpm');
    this.accEl = document.getElementById('acc-val');
    this.liveLatencyEl = document.getElementById('live-latency');
    this.timerEl = document.getElementById('timer-val');
    this.historyBody = document.getElementById('history-body');
    this.coachMessageEl = document.getElementById('coach-message');
    this.soundToggleBtn = document.getElementById('btn-sound-toggle');
    this.zenToggleBtn = document.getElementById('btn-zen-toggle');
    this.soundPresetSelect = document.getElementById('sound-preset-select');
    this.difficultySelect = document.getElementById('difficulty-select');
    this.themeSelect = document.getElementById('theme-select');
    this.exportBtn = document.getElementById('btn-export');
    this.exportCsvBtn = document.getElementById('btn-export-csv');
    this.importInput = document.getElementById('file-import');

    this.modal = document.getElementById('result-modal');
    this.modalModeLabel = document.getElementById('modal-mode-label');
    this.modalNetWpm = document.getElementById('modal-net-wpm');
    this.modalAcc = document.getElementById('modal-accuracy');
    this.modalGrossWpm = document.getElementById('modal-gross-wpm');
    this.modalLatency = document.getElementById('modal-latency');
    this.modalRetryBtn = document.getElementById('modal-btn-retry');
    this.modalShareBtn = document.getElementById('modal-btn-share');
    this.modalCloseBtn = document.getElementById('modal-btn-close');

    // Modals
    this.profileModal = document.getElementById('profile-modal');
    this.leaderboardModal = document.getElementById('leaderboard-modal');
    this.multiplayerModal = document.getElementById('multiplayer-modal');

    this.buildKeyboardUI();
    this.bindEvents();
    this.resetSession();
    this.renderStats();
  }

  buildKeyboardUI() {
    const container = document.getElementById('visual-keyboard');
    if (!container) return;
    container.innerHTML = '';
    KB_LAYOUT.forEach(row => {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';
      row.forEach(key => {
        const keyEl = document.createElement('div');
        keyEl.className = 'kb-key';
        keyEl.dataset.key = key.toLowerCase();
        if (key === 'space') {
          keyEl.classList.add('space');
          keyEl.textContent = 'SPACE';
        } else {
          keyEl.textContent = key.toUpperCase();
        }
        rowEl.appendChild(keyEl);
      });
      container.appendChild(rowEl);
    });
  }

  bindEvents() {
    const unlockAudio = () => {
      this.sound.init();
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('click', unlockAudio);
    window.addEventListener('keydown', unlockAudio);

    this.typeBox.addEventListener('click', () => {
      this.sound.init();
      this.inputEl.focus();
    });

    document.getElementById('btn-reset').addEventListener('click', () => this.resetSession());
    document.getElementById('btn-clear').addEventListener('click', () => {
      if (confirm("Clear typing history?")) {
        StorageManager.clear();
        this.renderStats();
        this.resetSession();
      }
    });

    // Leaderboard button
    const btnLb = document.getElementById('btn-leaderboard');
    if (btnLb) {
      btnLb.addEventListener('click', () => {
        this.renderLeaderboardModal();
        if (this.leaderboardModal) this.leaderboardModal.classList.add('active');
      });
    }

    const btnCloseLb = document.getElementById('modal-btn-lb-close');
    if (btnCloseLb && this.leaderboardModal) {
      btnCloseLb.addEventListener('click', () => this.leaderboardModal.classList.remove('active'));
    }

    // Multiplayer button
    const btnMp = document.getElementById('btn-open-mp');
    if (btnMp && this.multiplayerModal) {
      btnMp.addEventListener('click', () => this.multiplayerModal.classList.add('active'));
    }
    const btnCloseMp = document.getElementById('modal-btn-mp-close');
    if (btnCloseMp && this.multiplayerModal) {
      btnCloseMp.addEventListener('click', () => this.multiplayerModal.classList.remove('active'));
    }

    const btnCreateRoom = document.getElementById('btn-create-room');
    if (btnCreateRoom) {
      btnCreateRoom.addEventListener('click', () => {
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        document.getElementById('room-status-box').textContent = `Room created! Code: ${code} (Waiting for players...)`;
      });
    }

    const btnJoinRoom = document.getElementById('btn-join-room');
    if (btnJoinRoom) {
      btnJoinRoom.addEventListener('click', () => {
        const code = document.getElementById('room-code-input').value.trim();
        if (code) {
          document.getElementById('room-status-box').textContent = `Connected to Room: ${code}! Ready to race.`;
        } else {
          alert("Please enter a valid room code!");
        }
      });
    }

    // Profile button bindings
    const btnOpenProf = document.getElementById('btn-open-profile');
    if (btnOpenProf && this.profileModal) {
      btnOpenProf.addEventListener('click', () => {
        const d = StorageManager.load();
        let rank = RANKS[0]; for (const r of RANKS) if (d.xp >= r.minXP) rank = r;
        document.getElementById('prof-best-wpm').textContent = `${d.bestNet} WPM`;
        const avgA = d.sessions.length > 0 ? Math.round(d.sessions.reduce((a, s) => a + s.accuracy, 0) / d.sessions.length) : 0;
        document.getElementById('prof-avg-acc').textContent = `${avgA}%`;
        document.getElementById('prof-total-tests').textContent = d.sessions.length;
        document.getElementById('profile-rank-title').textContent = `${rank.icon} ${rank.title}`;
        this.profileModal.classList.add('active');
      });
    }

    const btnCloseProf = document.getElementById('modal-btn-profile-close');
    if (btnCloseProf && this.profileModal) {
      btnCloseProf.addEventListener('click', () => this.profileModal.classList.remove('active'));
    }

    const btnCopyLink = document.getElementById('btn-copy-profile-link');
    if (btnCopyLink) {
      btnCopyLink.addEventListener('click', () => {
        navigator.clipboard.writeText(window.location.href + "u/typist_pro");
        alert("Public profile link copied to clipboard!");
      });
    }

    this.soundToggleBtn.addEventListener('click', () => {
      this.sound.init();
      this.sound.enabled = !this.sound.enabled;
      this.soundToggleBtn.textContent = this.sound.enabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
      if (this.sound.enabled) this.sound.playKey();
    });

    if (this.zenToggleBtn) {
      this.zenToggleBtn.addEventListener('click', () => {
        this.isZenMode = !this.isZenMode;
        document.body.classList.toggle('zen-mode', this.isZenMode);
        this.zenToggleBtn.textContent = this.isZenMode ? '🧘 Exit Zen' : '🧘 Zen Focus';
      });
    }

    if (this.themeSelect) {
      this.themeSelect.addEventListener('change', (e) => {
        document.body.setAttribute('data-theme', e.target.value);
      });
    }

    if (this.soundPresetSelect) {
      this.soundPresetSelect.addEventListener('change', (e) => {
        this.sound.preset = e.target.value;
        this.sound.playKey();
      });
    }

    if (this.difficultySelect) {
      this.difficultySelect.addEventListener('change', (e) => {
        this.selectedDifficulty = e.target.value;
        if (this.selectedDifficulty === 'basic') this.ghostWpm = 35;
        else if (this.selectedDifficulty === 'beginner') this.ghostWpm = 55;
        else if (this.selectedDifficulty === 'advanced') this.ghostWpm = 85;
        else this.ghostWpm = 110;
        this.resetSession();
      });
    }

    this.exportBtn.addEventListener('click', () => {
      const data = StorageManager.load();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `typeforge_backup_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
    });

    if (this.exportCsvBtn) {
      this.exportCsvBtn.addEventListener('click', () => {
        const data = StorageManager.load();
        if (!data.sessions || data.sessions.length === 0) {
          alert("No session history to export!");
          return;
        }
        let csv = "Timestamp,Mode,Net WPM,Gross WPM,Accuracy,Avg Latency (ms)\n";
        data.sessions.forEach(s => {
          csv += `"${s.timestamp}","${s.mode}",${s.netWpm},${s.grossWpm},${s.accuracy},${s.avgLatency}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `typeforge_logs_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
      });
    }

    this.importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const imported = JSON.parse(evt.target.result);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(imported));
          this.renderStats();
          this.resetSession();
          alert("Backup successfully restored!");
        } catch (err) {
          alert("Invalid JSON format!");
        }
      };
      reader.readAsText(file);
    });

    if (this.modalRetryBtn) {
      this.modalRetryBtn.addEventListener('click', () => {
        this.modal.classList.remove('active');
        this.resetSession();
      });
    }

    if (this.modalShareBtn) {
      this.modalShareBtn.addEventListener('click', () => {
        const netWpm = this.netWpmEl.textContent;
        const acc = this.accEl.textContent;
        const shareText = `🚀 I just scored ${netWpm} Net WPM with ${acc} accuracy on Type Rush! Can you beat me?`;
        navigator.clipboard.writeText(shareText);
        alert("Result card copied to clipboard for sharing!");
      });
    }

    if (this.modalCloseBtn) {
      this.modalCloseBtn.addEventListener('click', () => {
        this.modal.classList.remove('active');
      });
    }

    document.querySelectorAll('.btn-mode').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.sound.init();
        document.querySelectorAll('.btn-mode').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const type = btn.dataset.type, val = btn.dataset.val;
        if (type === 'sprint') { this.currentMode = 'sprint'; this.timeLimit = parseInt(val); this.currentArcade = null; }
        else if (type === 'burst') { this.currentMode = 'burst'; this.timeLimit = 999; this.currentArcade = null; }
        else if (type === 'code') { this.currentMode = 'code'; this.timeLimit = 60; this.currentArcade = null; }
        else if (type === 'custom') {
          const userPrompt = prompt("Paste custom text to practice:", "High-velocity algorithms drive the future of high-frequency engineering.");
          if (userPrompt && userPrompt.trim().length > 5) {
            this.customUserText = userPrompt.trim();
            this.currentMode = 'custom';
            this.timeLimit = 999;
            this.currentArcade = null;
          } else {
            return;
          }
        }
        else if (type === 'daily') {
          this.currentMode = 'daily';
          this.timeLimit = 60;
          this.currentArcade = null;
        }
        else if (type === 'adaptive') { this.currentMode = 'adaptive'; this.timeLimit = 30; this.currentArcade = null; }
        else if (type === 'arcade') { this.currentMode = 'arcade'; this.currentArcade = val; }
        this.resetSession();
      });
    });

    this.inputEl.addEventListener('keydown', (e) => this.handleKey(e));
    window.addEventListener('keydown', (e) => {
      if (this.modal && this.modal.classList.contains('active')) {
        if (e.key === 'Tab' || e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          this.modal.classList.remove('active');
          this.resetSession();
        }
        return;
      }

      if (this.profileModal && this.profileModal.classList.contains('active')) {
        if (e.key === 'Escape' || e.key === 'Enter') {
          this.profileModal.classList.remove('active');
        }
        return;
      }

      if (this.currentMode === 'arcade' && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        let ok = false;
        if (this.currentArcade === 'racer') ok = this.racer.handleInput(e.key);
        else if (this.currentArcade === 'invaders') ok = this.invaders.handleInput(e.key);
        else if (this.currentArcade === 'wordfall') ok = this.wordfall.handleInput(e.key);
        else if (this.currentArcade === 'slope') ok = this.slope.handleInput(e.key);
        else if (this.currentArcade === 'hangman') ok = this.hangman.handleInput(e.key);
        else if (this.currentArcade === 'fastmath') ok = this.fastmath.handleInput(e.key);
        if (ok) this.sound.playLaser(); else this.sound.playError();
      } else if (e.key === 'Tab' || e.key === 'Escape') {
        e.preventDefault(); 
        this.resetSession();
      }
    });
  }

  stopAll() {
    this.racer.stop(); this.invaders.stop(); this.wordfall.stop(); this.slope.stop(); this.hangman.stop(); this.fastmath.stop();
  }

  resetSession() {
    if (this.modal) this.modal.classList.remove('active');
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.timer = null; this.ghostTimer = null;
    this.isRunning = false; this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0; this.ghostProgress = 0;
    this.startTime = null; this.lastTime = null; this.totalLatencyMs = 0; this.latencyCount = 0;
    this.kStats = {}; this.bgStats = {}; this.transStats = {};
    this.stopAll();

    if (this.currentMode === 'arcade') {
      this.typeBox.style.display = 'none'; this.arcadeBox.style.display = 'block';
      if (this.currentArcade === 'racer') this.racer.start(this.selectedDifficulty);
      else if (this.currentArcade === 'invaders') this.invaders.start(this.selectedDifficulty);
      else if (this.currentArcade === 'wordfall') this.wordfall.start(this.selectedDifficulty);
      else if (this.currentArcade === 'slope') this.slope.start(this.selectedDifficulty);
      else if (this.currentArcade === 'hangman') this.hangman.start(this.selectedDifficulty);
      else if (this.currentArcade === 'fastmath') this.fastmath.start(this.selectedDifficulty);
      this.coachMessageEl.innerHTML = `🎮 <b>Arcade Active:</b> Type letters directly to play! Difficulty: [${this.selectedDifficulty.toUpperCase()}].`;
    } else {
      this.arcadeBox.style.display = 'none'; this.typeBox.style.display = 'block';
      
      if (this.currentMode === 'burst') {
        const shuffled = [...BURST_WORDS].sort(() => 0.5 - Math.random());
        this.text = shuffled.slice(0, 10).join(' ');
        this.coachMessageEl.innerHTML = `⚡ <b>Burst Mode Active:</b> 10 Words Sudden-Death. Raw velocity sprint with 0 backspaces allowed!`;
      } else if (this.currentMode === 'code') {
        this.text = CODE_TEXTS[Math.floor(Math.random() * CODE_TEXTS.length)];
        this.coachMessageEl.innerHTML = `💻 <b>Code Snippet Mode:</b> Practice real syntax, braces, camelCase, and punctuation.`;
      } else if (this.currentMode === 'custom') {
        this.text = this.customUserText || STANDARD_TEXTS[0];
        this.coachMessageEl.innerHTML = `📝 <b>Custom Text Mode:</b> Testing custom input passage.`;
      } else if (this.currentMode === 'daily') {
        this.text = LeaderboardManager.getDailyChallengeText();
        this.coachMessageEl.innerHTML = `📅 <b>Daily Challenge:</b> Same passage for all players worldwide today!`;
      } else {
        this.text = STANDARD_TEXTS[Math.floor(Math.random() * STANDARD_TEXTS.length)];
        this.coachMessageEl.innerHTML = `🤖 <b>AI Coach:</b> Race the Ghost Bot pacing at <b>${this.ghostWpm} WPM</b>!`;
      }

      this.charStates = new Array(this.text.length).fill('pending');
      this.renderText();
    }

    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.liveLatencyEl.textContent = "-- ms";
    this.timerEl.textContent = (this.currentMode === 'burst' || this.currentMode === 'custom') ? 'Live' : `${this.timeLeft}s`;
    this.inputEl.value = ""; this.inputEl.focus();
  }

  renderText() {
    this.textDisplay.innerHTML = "";
    const chars = this.text.split('');
    for (let i = 0; i < chars.length; i++) {
      const span = document.createElement('span');
      span.className = 'char'; span.textContent = chars[i];
      if (i === 0) span.classList.add('current');
      this.textDisplay.appendChild(span);
    }
  }

  handleKey(e) {
    if (this.currentMode === 'arcade') return;
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape'].includes(e.key)) return;

    this.sound.init();

    const kChar = e.key === ' ' ? 'space' : e.key.toLowerCase();
    const keyEl = document.querySelector(`.kb-key[data-key="${kChar}"]`);
    
    if (!this.isRunning && e.key.length === 1) {
      this.isRunning = true;
      this.startTime = performance.now();

      const ghostCharMs = 60000 / (this.ghostWpm * 5);
      this.ghostTimer = setInterval(() => {
        if (this.ghostProgress < this.text.length) {
          this.ghostProgress++;
          this.updateDisplay();
        }
      }, ghostCharMs);

      if (this.currentMode !== 'burst' && this.currentMode !== 'custom') {
        this.timer = setInterval(() => {
          this.timeLeft--;
          if (this.timeLeft <= 0) {
            this.timeLeft = 0;
            this.timerEl.textContent = `0s`;
            this.finishTest();
          } else {
            this.timerEl.textContent = `${this.timeLeft}s`;
            this.updateMetrics();
          }
        }, 1000);
      }
    }

    if (e.key === 'Backspace') {
      if (this.currentMode === 'burst') return;
      if (this.currentIndex > 0) {
        this.currentIndex--;
        this.charStates[this.currentIndex] = 'pending';
        this.updateDisplay();
      }
      return;
    }

    if (e.key.length === 1) {
      const now = performance.now();
      const target = this.text[this.currentIndex];
      const lastChar = this.currentIndex > 0 ? this.text[this.currentIndex - 1] : null;

      if (this.lastTime) {
        const flight = Math.round(now - this.lastTime);
        if (flight < 1500) {
          this.liveLatencyEl.textContent = `${flight} ms`;
          this.totalLatencyMs += flight;
          this.latencyCount++;
          if (lastChar) {
            const pair = `${lastChar}→${target}`.toLowerCase();
            if (!this.transStats[pair]) this.transStats[pair] = { totalMs: 0, count: 0 };
            this.transStats[pair].totalMs += flight;
            this.transStats[pair].count++;
          }
        }
      }
      this.lastTime = now;

      this.totalKeys++;
      const ok = (e.key === target);
      const kNorm = target.toLowerCase();
      if (!this.kStats[kNorm]) this.kStats[kNorm] = { total: 0, correct: 0 };
      this.kStats[kNorm].total++;
      if (ok) this.kStats[kNorm].correct++;

      if (lastChar) {
        const bg = (lastChar + target).toLowerCase();
        if (!this.bgStats[bg]) this.bgStats[bg] = { total: 0, correct: 0 };
        this.bgStats[bg].total++;
        if (ok) this.bgStats[bg].correct++;
      }

      const activeCharSpan = this.textDisplay.children[this.currentIndex];
      if (activeCharSpan) {
        const rect = activeCharSpan.getBoundingClientRect();
        const pRect = this.typeBox.getBoundingClientRect();
        this.sparks.emit(rect.left - pRect.left + 6, rect.top - pRect.top + 16, ok ? '#3fb950' : '#f85149');
      }

      if (ok) {
        this.charStates[this.currentIndex] = 'correct'; 
        this.correctKeys++; 
        this.sound.playKey();
        if (keyEl) {
          keyEl.classList.add('pressed');
          setTimeout(() => keyEl.classList.remove('pressed'), 120);
        }
      } else {
        this.charStates[this.currentIndex] = 'incorrect'; 
        this.sound.playError();
        if (keyEl) {
          keyEl.classList.add('error-pressed');
          setTimeout(() => keyEl.classList.remove('error-pressed'), 140);
        }
      }

      this.currentIndex++;
      this.updateDisplay();
      this.updateMetrics();
      if (this.currentIndex >= this.text.length) this.finishTest();
    }
  }

  updateDisplay() {
    const spans = this.textDisplay.querySelectorAll('.char');
    spans.forEach((s, idx) => {
      s.className = 'char';
      if (this.charStates[idx] === 'correct') s.classList.add('correct');
      if (this.charStates[idx] === 'incorrect') s.classList.add('incorrect');
      if (idx === this.currentIndex) s.classList.add('current');
      if (idx === this.ghostProgress) s.classList.add('ghost-cursor');
    });
  }

  updateMetrics() {
    if (!this.startTime) return;
    const elapsedSec = Math.max(1, (performance.now() - this.startTime) / 1000);
    const mins = elapsedSec / 60;
    
    const gross = Math.round((this.totalKeys / 5) / mins);
    let uncorr = 0; for (let i = 0; i < this.currentIndex; i++) if (this.charStates[i] === 'incorrect') uncorr++;
    const net = Math.max(0, Math.round(((this.totalKeys / 5) - uncorr) / mins));
    const acc = this.totalKeys > 0 ? Math.round((this.correctKeys / this.totalKeys) * 100) : 100;
    
    this.netWpmEl.textContent = net;
    this.grossWpmEl.textContent = gross;
    this.accEl.textContent = `${acc}%`;
  }

  finishTest() {
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false;
    
    let mins;
    if (this.currentMode === 'sprint' || this.currentMode === 'daily') {
      mins = this.timeLimit / 60;
    } else {
      const elapsedSec = Math.max(1.0, (performance.now() - this.startTime) / 1000);
      mins = elapsedSec / 60;
    }

    let uncorr = 0; 
    for (let i = 0; i < this.currentIndex; i++) {
      if (this.charStates[i] === 'incorrect') uncorr++;
    }

    const net = Math.max(0, Math.round(((this.totalKeys / 5) - uncorr) / mins));
    const gross = Math.round((this.totalKeys / 5) / mins);
    const acc = this.totalKeys > 0 ? Math.round((this.correctKeys / this.totalKeys) * 100) : 100;
    const avgLat = this.latencyCount > 0 ? Math.round(this.totalLatencyMs / this.latencyCount) : 140;

    this.netWpmEl.textContent = net;
    this.grossWpmEl.textContent = gross;
    this.accEl.textContent = `${acc}%`;

    let modeLabel;
    if (this.currentMode === 'burst') modeLabel = 'Burst (10W)';
    else if (this.currentMode === 'code') modeLabel = 'Code';
    else if (this.currentMode === 'custom') modeLabel = 'Custom';
    else if (this.currentMode === 'daily') modeLabel = 'Daily Challenge';
    else modeLabel = `${this.timeLimit}s`;

    if (this.totalKeys >= 5) {
      LeaderboardManager.submitScore("Typist Pro", net, acc);
    }

    if (this.modal) {
      this.modalModeLabel.textContent = `Mode: ${modeLabel} | Opponent Pace: ${this.ghostWpm} WPM`;
      this.modalNetWpm.textContent = `${net} WPM`;
      this.modalAcc.textContent = `${acc}%`;
      this.modalGrossWpm.textContent = `${gross}`;
      this.modalLatency.textContent = `${avgLat} ms`;
      this.modal.classList.add('active');
    }

    if (this.totalKeys >= 5) {
      const session = {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: modeLabel,
        netWpm: net,
        grossWpm: gross,
        accuracy: acc,
        avgLatency: avgLat
      };
      StorageManager.save(session, this.kStats, this.bgStats, this.transStats);
      this.renderStats();
    }
  }

  renderLeaderboardModal() {
    const tbody = document.getElementById('leaderboard-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    const lb = LeaderboardManager.getLeaderboard();
    lb.forEach((entry, idx) => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid rgba(48, 54, 61, 0.4)';
      let rankIcon = `#${idx + 1}`;
      if (idx === 0) rankIcon = '🥇 #1';
      else if (idx === 1) rankIcon = '🥈 #2';
      else if (idx === 2) rankIcon = '🥉 #3';

      tr.innerHTML = `
        <td style="padding: 8px; font-weight: bold; color: var(--accent-orange);">${rankIcon}</td>
        <td style="padding: 8px; color: #fff;">${entry.username}</td>
        <td style="padding: 8px; text-align: right; color: var(--accent-green); font-weight: bold;">${entry.wpm} WPM</td>
        <td style="padding: 8px; text-align: right; color: var(--accent-cyan);">${entry.accuracy}%</td>
      `;
      tbody.appendChild(tr);
    });
  }

  renderStats() {
    const d = StorageManager.load();
    document.getElementById('best-net-stat').textContent = `${d.bestNet} WPM`;
    document.getElementById('total-tests-stat').textContent = d.sessions.length;

    if (d.sessions.length > 0) {
      const avgA = Math.round(d.sessions.reduce((a, s) => a + s.accuracy, 0) / d.sessions.length);
      document.getElementById('avg-acc-stat').textContent = `${avgA}%`;

      const validLat = d.sessions.filter(s => s.avgLatency > 0);
      const avgL = validLat.length > 0 ? Math.round(validLat.reduce((a, s) => a + s.avgLatency, 0) / validLat.length) : 0;
      document.getElementById('avg-latency-stat').textContent = `${avgL} ms`;
    }

    let rank = RANKS[0]; for (const r of RANKS) if (d.xp >= r.minXP) rank = r;
    document.getElementById('rank-display').textContent = `${rank.icon} ${rank.title} (${d.xp} XP)`;

    this.historyBody.innerHTML = '';
    d.sessions.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${s.timestamp}</td><td>${s.mode}</td><td style="color:var(--accent-green);font-weight:bold;">${s.netWpm}</td><td>${s.grossWpm}</td><td>${s.accuracy}%</td><td style="color:var(--accent-purple);">${s.avgLatency} ms</td>`;
      this.historyBody.appendChild(tr);
    });

    this.chart.draw(d.sessions);

    const badgeGrid = document.getElementById('badges-matrix');
    if (badgeGrid) {
      badgeGrid.innerHTML = '';
      let unlockedCount = 0;
      ACHIEVEMENTS.forEach(ach => {
        const isUnlocked = ach.check(d);
        if (isUnlocked) unlockedCount++;
        const card = document.createElement('div');
        card.className = `badge-card ${isUnlocked ? 'unlocked' : ''}`;
        card.innerHTML = `
          <div class="badge-icon">${ach.icon}</div>
          <div class="badge-name">${ach.name}</div>
          <div class="badge-desc">${ach.desc}</div>
        `;
        badgeGrid.appendChild(card);
      });
      document.getElementById('unlocked-badge-count').textContent = `${unlockedCount} / ${ACHIEVEMENTS.length} Unlocked`;
    }

    document.querySelectorAll('.kb-key').forEach(el => {
      el.className = 'kb-key' + (el.dataset.key === 'space' ? ' space' : '');
      const stat = d.keyStats[el.dataset.key];
      if (stat && stat.total >= 4) {
        const acc = stat.correct / stat.total;
        if (acc < 0.75) el.classList.add('heat-high');
        else if (acc < 0.88) el.classList.add('heat-mid');
        else el.classList.add('heat-low');
      }
    });

    const weakKeys = [], weakBgs = [], slowTrans = [];
    for (const [k, v] of Object.entries(d.keyStats || {})) {
      if (v.total >= 3 && (v.correct / v.total) < 0.85) weakKeys.push(`${k.toUpperCase()} (${Math.round((v.correct/v.total)*100)}%)`);
    }
    for (const [bg, v] of Object.entries(d.bigramStats || {})) {
      if (v.total >= 2 && (v.correct / v.total) < 0.85) weakBgs.push(`${bg.toUpperCase()} (${Math.round((v.correct/v.total)*100)}%)`);
    }
    for (const [t, v] of Object.entries(d.transitionStats || {})) {
      if (v.count >= 2 && (v.totalMs / v.count) > 220) slowTrans.push({ name: t.toUpperCase(), ms: Math.round(v.totalMs / v.count) });
    }

    slowTrans.sort((a, b) => b.ms - a.ms);

    document.getElementById('weak-keys-list').innerHTML = weakKeys.length > 0
      ? weakKeys.slice(0, 8).map(k => `<span class="chip weak"><b>${k}</b></span>`).join('')
      : '<span style="font-size: 11px; color: var(--text-dim);">No weak keys detected (&gt;85% acc).</span>';

    document.getElementById('weak-bigrams-list').innerHTML = weakBgs.length > 0
      ? weakBgs.slice(0, 8).map(b => `<span class="chip weak"><b>${b}</b></span>`).join('')
      : '<span style="font-size: 11px; color: var(--text-dim);">Smooth bigram transitions.</span>';

    document.getElementById('slow-transitions-list').innerHTML = slowTrans.length > 0
      ? slowTrans.slice(0, 12).map(t => `<span class="chip timing"><b>${t.name}</b> (${t.ms}ms)</span>`).join('')
      : '<span style="font-size: 11px; color: var(--text-dim);">Fast finger transition speeds.</span>';
  }
}

new AppController();

// --- FINGER ANALYTICS & AI COACH ENGINE ---
const FINGER_MAP = {
  'Left Pinky': ['q', 'a', 'z', '1'],
  'Left Ring': ['w', 's', 'x', '2'],
  'Left Middle': ['e', 'd', 'c', '3'],
  'Left Index': ['r', 'f', 'v', 't', 'g', 'b', '4', '5'],
  'Right Index': ['y', 'h', 'n', 'u', 'j', 'm', '6', '7'],
  'Right Middle': ['i', 'k', ',', '8'],
  'Right Ring': ['o', 'l', '.', '9'],
  'Right Pinky': ['p', ';', '/', '0', '[', ']', "'"],
  'Thumbs': ['space']
};

class FingerAnalyticsEngine {
  static computeFingerStats(keyStats) {
    const results = {};
    for (const [finger, keys] of Object.entries(FINGER_MAP)) {
      let total = 0, correct = 0;
      keys.forEach(k => {
        if (keyStats[k]) {
          total += keyStats[k].total;
          correct += keyStats[k].correct;
        }
      });
      const acc = total > 0 ? Math.round((correct / total) * 100) : 100;
      results[finger] = { total, accuracy: acc };
    }
    return results;
  }
}

class AICoachEngine {
  static getSmartRecommendation(keyStats, transStats) {
    let slowest = null;
    let maxMs = 0;
    for (const [t, data] of Object.entries(transStats || {})) {
      const avg = data.totalMs / data.count;
      if (avg > maxMs && data.count >= 2) {
        maxMs = avg;
        slowest = t;
      }
    }

    if (slowest && maxMs > 200) {
      return `🧠 <b>AI Coach Insight:</b> Your transition <b>[${slowest.toUpperCase()}]</b> is averaging <b>${Math.round(maxMs)}ms</b>. Focus on relaxing your fingers between these key pairs!`;
    }
    return `🤖 <b>AI Coach:</b> Rhythm is stable. Push for higher burst velocity on home row keys.`;
  }
}

// Append to AppController.renderStats rendering hook
const originalRenderStats = AppController.prototype.renderStats;
AppController.prototype.renderStats = function() {
  originalRenderStats.call(this);
  
  const d = StorageManager.load();
  const fingerGrid = document.getElementById('finger-analytics-grid');
  if (fingerGrid) {
    fingerGrid.innerHTML = '';
    const fingerStats = FingerAnalyticsEngine.computeFingerStats(d.keyStats || {});
    for (const [finger, stat] of Object.entries(fingerStats)) {
      const card = document.createElement('div');
      card.className = 'profile-stat-box';
      let statusColor = '#3fb950';
      if (stat.accuracy < 75) statusColor = '#f85149';
      else if (stat.accuracy < 88) statusColor = '#d29922';

      card.innerHTML = `
        <div class="lbl" style="font-size:10px;">${finger}</div>
        <div class="val" style="font-size:16px; color:${statusColor};">${stat.accuracy}%</div>
        <div style="font-size:9px; color:var(--text-dim); margin-top:2px;">Hits: ${stat.total}</div>
      `;
      fingerGrid.appendChild(card);
    }
  }

  const coachEl = document.getElementById('coach-message');
  if (coachEl) {
    coachEl.innerHTML = AICoachEngine.getSmartRecommendation(d.keyStats, d.transitionStats);
  }
};

// --- TOUCH-TYPING CURRICULUM ENGINE ---
const CURRICULUM_LEVELS = {
  1: {
    title: "Level 1: Home Row Mastery",
    keys: "asdf jkl;",
    text: "asdf jkl; asdf jkl; sad dad flask half glass fall ask jade salad lads fall glass dad flask sad"
  }
};

// Append Curriculum support to AppController resetSession logic check
const originalResetSession = AppController.prototype.resetSession;
AppController.prototype.resetSession = function() {
  if (this.currentMode === 'curriculum') {
    this.arcadeBox.style.display = 'none'; 
    this.typeBox.style.display = 'block';
    this.text = CURRICULUM_LEVELS[1].text;
    this.coachMessageEl.innerHTML = `📚 <b>Curriculum Level 1:</b> Home Row Mastery (${CURRICULUM_LEVELS[1].keys}). Focuses purely on index and middle resting keys.`;
    this.charStates = new Array(this.text.length).fill('pending');
    this.renderText();
    
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false; 
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0;
    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.inputEl.value = ""; this.inputEl.focus();
    return;
  }
  originalResetSession.call(this);
};

// Update Curriculum Levels to include Level 2
CURRICULUM_LEVELS[2] = {
  title: "Level 2: Top Row Inclusion",
  keys: "qwert yuiop + asdf jkl;",
  text: "power quiet route outer tie port writer tour pure tour quite row tour write poet quote try rope tour"
};

// Update Curriculum mode handler to support level switching
const originalResetSessionForCurr = AppController.prototype.resetSession;
AppController.prototype.resetSession = function() {
  if (this.currentMode === 'curriculum') {
    this.arcadeBox.style.display = 'none'; 
    this.typeBox.style.display = 'block';
    
    // Default to Level 1 or selected level
    const lvl = this.curriculumLevel || 1;
    const levelData = CURRICULUM_LEVELS[lvl] || CURRICULUM_LEVELS[1];
    
    this.text = levelData.text;
    this.coachMessageEl.innerHTML = `📚 <b>Curriculum ${levelData.title}:</b> Focusing on keys [${levelData.keys}]. Build steady muscle memory.`;
    this.charStates = new Array(this.text.length).fill('pending');
    this.renderText();
    
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false; 
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0;
    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.inputEl.value = ""; this.inputEl.focus();
    return;
  }
  originalResetSessionForCurr.call(this);
};

// Add Level 3 to Curriculum Levels
CURRICULUM_LEVELS[3] = {
  title: "Level 3: Bottom Row Integration",
  keys: "zxcv bnm + home & top rows",
  text: "zoom zone civic van bravo curb buzz zinc menu name curve cabin carve zero banner brave civic zone"
};

// Update Curriculum mode handler to support level 3
const originalResetSessionForCurrL3 = AppController.prototype.resetSession;
AppController.prototype.resetSession = function() {
  if (this.currentMode === 'curriculum') {
    this.arcadeBox.style.display = 'none'; 
    this.typeBox.style.display = 'block';
    
    const lvl = this.curriculumLevel || 3;
    const levelData = CURRICULUM_LEVELS[lvl] || CURRICULUM_LEVELS[3];
    
    this.text = levelData.text;
    this.coachMessageEl.innerHTML = `📚 <b>Curriculum ${levelData.title}:</b> Focusing on keys [${levelData.keys}]. Master bottom row dexterity.`;
    this.charStates = new Array(this.text.length).fill('pending');
    this.renderText();
    
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false; 
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0;
    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.inputEl.value = ""; this.inputEl.focus();
    return;
  }
  originalResetSessionForCurrL3.call(this);
};

// Add Level 4 to Curriculum Levels
CURRICULUM_LEVELS[4] = {
  title: "Level 4: Capital Letters & Shift Control",
  keys: "Shift Key + Uppercase Integration",
  text: "The Quick Brown Fox Jumps Over The Lazy Dog. Programming In JavaScript And Python Requires Proper Capitalization and Syntax."
};

// Update Curriculum mode handler to support level 4
const originalResetSessionForCurrL4 = AppController.prototype.resetSession;
AppController.prototype.resetSession = function() {
  if (this.currentMode === 'curriculum') {
    this.arcadeBox.style.display = 'none'; 
    this.typeBox.style.display = 'block';
    
    const lvl = this.curriculumLevel || 4;
    const levelData = CURRICULUM_LEVELS[lvl] || CURRICULUM_LEVELS[4];
    
    this.text = levelData.text;
    this.coachMessageEl.innerHTML = `📚 <b>Curriculum ${levelData.title}:</b> Focusing on [${levelData.keys}]. Master pinky shift coordination.`;
    this.charStates = new Array(this.text.length).fill('pending');
    this.renderText();
    
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false; 
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0;
    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.inputEl.value = ""; this.inputEl.focus();
    return;
  }
  originalResetSessionForCurrL4.call(this);
};

// Add Level 5 to Curriculum Levels
CURRICULUM_LEVELS[5] = {
  title: "Level 5: Numbers & Symbol Row",
  keys: "Number Row (1-0) & Symbols (!@#$)",
  text: "Server 01 responded with status 200 in 45ms. Port 8000 is active, using API v2.4 with 99.8% uptime reliability."
};

// Update Curriculum mode handler to support level 5
const originalResetSessionForCurrL5 = AppController.prototype.resetSession;
AppController.prototype.resetSession = function() {
  if (this.currentMode === 'curriculum') {
    this.arcadeBox.style.display = 'none'; 
    this.typeBox.style.display = 'block';
    
    const lvl = this.curriculumLevel || 5;
    const levelData = CURRICULUM_LEVELS[lvl] || CURRICULUM_LEVELS[5];
    
    this.text = levelData.text;
    this.coachMessageEl.innerHTML = `📚 <b>Curriculum ${levelData.title}:</b> Focusing on [${levelData.keys}]. Master top number reach.`;
    this.charStates = new Array(this.text.length).fill('pending');
    this.renderText();
    
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false; 
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0;
    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.inputEl.value = ""; this.inputEl.focus();
    return;
  }
  originalResetSessionForCurrL5.call(this);
};

// Add Level 6 to Curriculum Levels
CURRICULUM_LEVELS[6] = {
  title: "Level 6: Master Speed Paragraphs",
  keys: "Advanced Fluidity & 100+ WPM Mastery",
  text: "High velocity typing requires absolute synchronization between cognitive thought processes and physical finger muscle memory. Mastering complex technical syntax and sustained rhythmic flow separates elite grandmaster touch typists from casual operators."
};

// Update Curriculum mode handler to support level 6 (Master Level)
const originalResetSessionForCurrL6 = AppController.prototype.resetSession;
AppController.prototype.resetSession = function() {
  if (this.currentMode === 'curriculum') {
    this.arcadeBox.style.display = 'none'; 
    this.typeBox.style.display = 'block';
    
    const lvl = this.curriculumLevel || 6;
    const levelData = CURRICULUM_LEVELS[lvl] || CURRICULUM_LEVELS[6];
    
    this.text = levelData.text;
    this.coachMessageEl.innerHTML = `📚 <b>Curriculum ${levelData.title}:</b> Focusing on [${levelData.keys}]. Push your limits for grandmaster velocity!`;
    this.charStates = new Array(this.text.length).fill('pending');
    this.renderText();
    
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false; 
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0;
    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.inputEl.value = ""; this.inputEl.focus();
    return;
  }
  originalResetSessionForCurrL6.call(this);
};

// --- REAL-WORLD DEVELOPER MODES ENGINE ---
const DEV_MODE_SNIPPETS = {
  javascript: [
    "const calculateAverage = (values) => values.reduce((a, b) => a + b, 0) / values.length;",
    "const filteredUsers = users.filter(u => u.isActive && u.score > 100).map(u => u.name);",
    "async function fetchData(url) { try { const res = await fetch(url); return await res.json(); } catch (err) { console.error(err); } }"
  ],
  terminal: [
    "git checkout -b feature/auth-module && docker compose up -d --build",
    "sudo systemctl restart nginx && tail -f /var/log/nginx/error.log",
    "npm install --save-dev typescript @types/node ts-node jest"
  ],
  sql: [
    "SELECT name, email, score FROM users WHERE status = 'active' ORDER BY score DESC LIMIT 10;",
    "UPDATE accounts SET balance = balance + 500 WHERE account_id = 1042 AND status = 'verified';",
    "CREATE TABLE transactions (id SERIAL PRIMARY KEY, user_id INT, amount DECIMAL(10,2), created_at TIMESTAMP);"
  ]
};

// Append Dev Mode support to AppController resetSession logic
const originalResetSessionForDev = AppController.prototype.resetSession;
AppController.prototype.resetSession = function() {
  if (this.currentMode === 'dev') {
    this.arcadeBox.style.display = 'none'; 
    this.typeBox.style.display = 'block';
    
    // Pick a random category and snippet
    const categories = Object.keys(DEV_MODE_SNIPPETS);
    const cat = categories[Math.floor(Math.random() * categories.length)];
    const snippets = DEV_MODE_SNIPPETS[cat];
    this.text = snippets[Math.floor(Math.random() * snippets.length)];
    
    this.coachMessageEl.innerHTML = `🛠️ <b>Developer Mode [${cat.toUpperCase()}]:</b> Practice real-world syntax, symbols, and formatting.`;
    this.charStates = new Array(this.text.length).fill('pending');
    this.renderText();
    
    clearInterval(this.timer);
    clearInterval(this.ghostTimer);
    this.isRunning = false; 
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0; this.correctKeys = 0; this.currentIndex = 0;
    this.netWpmEl.textContent = "0"; this.grossWpmEl.textContent = "0"; this.accEl.textContent = "100%";
    this.inputEl.value = ""; this.inputEl.focus();
    return;
  }
  originalResetSessionForDev.call(this);
};

// --- CONSISTENCY & ANTI-CHEAT ENGINE ---
class AntiCheatEngine {
  static validateSession(totalKeys, elapsedSec, netWpm, accuracy) {
    // Flag suspicious/bot-like or impossible metrics
    if (netWpm > 250) return { verified: false, reason: "Excessive superhuman velocity" };
    if (accuracy < 20 && totalKeys > 20) return { verified: false, reason: "Abnormal error rate" };
    const cps = totalKeys / Math.max(1, elapsedSec);
    if (cps > 18) return { verified: false, reason: "Impossible keystroke frequency" };
    return { verified: true, reason: "Passed verification" };
  }
}

class ConsistencyEngine {
  static calculateScore(latencies, accuracy) {
    if (!latencies || latencies.length === 0) return accuracy;
    // Calculate standard deviation of latencies to measure rhythm stability
    const mean = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    const variance = latencies.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / latencies.length;
    const stdDev = Math.sqrt(variance);
    
    // Lower standard deviation means higher consistency
    const stabilityPenalty = Math.min(35, stdDev * 0.15);
    const score = Math.max(20, Math.round(accuracy - stabilityPenalty));
    return score;
  }
}

// Append Anti-Cheat & Consistency validation to AppController finishTest
const originalFinishTest = AppController.prototype.finishTest;
AppController.prototype.finishTest = function() {
  const elapsedSec = this.startTime ? (performance.now() - this.startTime) / 1000 : 15;
  const netWpmVal = parseInt(this.netWpmEl.textContent) || 0;
  const accVal = parseInt(this.accEl.textContent) || 100;
  
  const check = AntiCheatEngine.validateSession(this.totalKeys, elapsedSec, netWpmVal, accVal);
  if (!check.verified) {
    this.coachMessageEl.innerHTML = `🛡️ <b>Anti-Cheat Alert:</b> Session unverified (${check.reason}). Score excluded from leaderboard.`;
  } else if (this.totalKeys >= 5) {
    LeaderboardManager.submitScore("Typist Pro ✅", netWpmVal, accVal);
  }
  
  originalFinishTest.call(this);
};

// --- PERSONAL IMPROVEMENT PREDICTION ENGINE ---
class PredictionEngine {
  static estimateTargetDays(sessions, targetWpm) {
    if (!sessions || sessions.length < 5) return "Complete more tests for projection";
    const recent = sessions.slice(0, 10).reverse();
    const firstWpm = recent[0].netWpm;
    const lastWpm = recent[recent.length - 1].netWpm;
    
    if (lastWpm >= targetWpm) return "Target already achieved! 🎉";
    const diff = lastWpm - firstWpm;
    if (diff <= 0) return "Keep practicing to establish an upward trend";
    
    const ratePerTest = diff / recent.length;
    const remainingWpm = targetWpm - lastWpm;
    const testsNeeded = Math.ceil(remainingWpm / Math.max(0.1, ratePerTest));
    
    return `Estimated ~${testsNeeded} more sessions to reach ${targetWpm} WPM`;
  }
}

// Append Prediction insight to profile modal view
const originalOpenProfile = document.getElementById('btn-open-profile');
if (originalOpenProfile) {
  originalOpenProfile.addEventListener('click', () => {
    const d = StorageManager.load();
    const predictionText = PredictionEngine.estimateTargetDays(d.sessions, 110);
    
    // Inject or update prediction box inside profile modal if it exists
    let predBox = document.getElementById('prediction-insight-box');
    if (!predBox) {
      predBox = document.createElement('div');
      predBox.id = 'prediction-insight-box';
      predBox.style.cssText = "margin-top: 14px; font-size: 11px; color: var(--accent-cyan); font-family: var(--font-mono); background: rgba(88, 166, 255, 0.08); padding: 8px; border-radius: 6px; border: 1px dashed var(--accent-cyan);";
      const profileCard = document.querySelector('.profile-modal-card');
      if (profileCard) profileCard.insertBefore(predBox, profileCard.lastElementChild);
    }
    predBox.innerHTML = `🔮 <b>Velocity Projection (110 WPM Target):</b> ${predictionText}`;
  });
}

// --- PWA SERVICE WORKER REGISTRATION ---
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('ServiceWorker registered successfully:', reg.scope))
      .catch(err => console.log('ServiceWorker registration failed:', err));
  });
}

// --- INTERCONNECTED FEATURE LOOPS ---
document.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip.weak');
  if (chip) {
    const text = chip.textContent.trim().split(' ')[0];
    if (text) {
      appInstance.customUserText = `Targeted drill focusing on weak sequence: ${text} ${text} ${text} consistency rhythm precision flow`;
      appInstance.currentMode = 'custom';
      appInstance.resetSession();
      alert(`🎯 AI Drill Activated: Targeting weak sequence [${text}]. Practice session loaded!`);
    }
  }
});

// Enhance renderStats to support paginated session logs
const originalRenderStatsForLogs = AppController.prototype.renderStats;
AppController.prototype.renderStats = function() {
  originalRenderStatsForLogs.call(this);
  
  const d = StorageManager.load();
  const historyBody = document.getElementById('history-body');
  if (historyBody && d.sessions) {
    const rows = historyBody.querySelectorAll('tr');
    if (rows.length > 10) {
      // Keep only last 10 visible by default unless expanded
      rows.forEach((row, idx) => {
        if (idx >= 10) row.style.display = 'none';
      });
      
      let viewAllBtn = document.getElementById('btn-view-all-logs');
      if (!viewAllBtn) {
        viewAllBtn = document.createElement('button');
        viewAllBtn.id = 'btn-view-all-logs';
        viewAllBtn.style.cssText = "background: none; border: none; color: var(--accent-cyan); cursor: pointer; font-size: 11px; margin-top: 8px;";
        viewAllBtn.textContent = `⬇️ View All Sessions (${d.sessions.length})`;
        viewAllBtn.onclick = () => {
          rows.forEach(r => r.style.display = '');
          viewAllBtn.style.display = 'none';
        };
        historyBody.parentElement.parentElement.appendChild(viewAllBtn);
      }
    }
  }
};

// Enhance Zen Mode toggle behavior
const zenBtn = document.getElementById('btn-zen-toggle');
if (zenBtn) {
  zenBtn.addEventListener('click', () => {
    const isZen = document.body.classList.toggle('zen-mode');
    document.querySelectorAll('header, .lifetime-banner, .badges-container, .keyboard-section, .chart-section, .analysis-grid, .history-section').forEach(el => {
      el.style.display = isZen ? 'none' : '';
    });
  });
}

// Global reference for interconnected loops
let appInstance = null;
const originalAppInit = AppController.prototype.constructor;
AppController.prototype.constructor = function() {
  originalAppInit.apply(this, arguments);
  appInstance = this;
};
