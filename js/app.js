import { StorageManager } from './core/StorageManager.js';
import { MetricEngine } from './core/MetricEngine.js';
import { LatencyTracker } from './core/LatencyTracker.js';
import { SoundEngine } from './core/SoundEngine.js';
import { BigramTracker } from './analytics/BigramTracker.js';
import { ChartRenderer } from './analytics/ChartRenderer.js';
import { AdaptiveDrill } from './training/AdaptiveDrill.js';
import { AICoachEngine } from './training/AICoachEngine.js';

import { NitroRacer } from './arcade/NitroRacer.js';
import { TypingInvaders } from './arcade/TypingInvaders.js';
import { WordFall } from './arcade/WordFall.js';
import { SlopeRunner } from './arcade/SlopeRunner.js';
import { TypingHangman } from './arcade/TypingHangman.js';
import { FastMathCrypt } from './arcade/FastMathCrypt.js';
import { STANDARD_TEXTS } from './config/wordBanks.js';
import { RANKS } from './config/constants.js';

const DEFAULT_TEXTS = [
  "the quick brown fox jumps over the lazy dog and runs across the wide open green meadow with great speed and agility",
  "consistent practice and steady rhythm are the key foundations for breaking through typing speed plateaus from forty to one hundred words per minute",
  "focus on finger placement precision before attempting raw burst speed because accurate keystrokes naturally yield higher net velocity over time"
];

class AppController {
  constructor() {
    this.currentMode = 'sprint';
    this.currentSprintTime = 15;
    this.currentArcadeGame = null;
    this.timeLimit = 15;
    this.timeLeft = 15;
    this.timer = null;
    this.isRunning = false;

    this.latencyTracker = new LatencyTracker();
    this.soundEngine = new SoundEngine();
    this.bigramTracker = new BigramTracker();
    
    try {
      this.chart = new ChartRenderer('progressChart');
    } catch (e) {
      this.chart = { draw: () => {} };
    }
    
    // Arcade Games Instances
    try {
      this.racer = new NitroRacer('arcadeCanvas');
      this.invaders = new TypingInvaders('arcadeCanvas');
      this.wordfall = new WordFall('arcadeCanvas');
      this.slope = new SlopeRunner('arcadeCanvas');
      this.hangman = new TypingHangman('arcadeCanvas');
      this.fastmath = new FastMathCrypt('arcadeCanvas');
    } catch (e) {
      console.warn("Arcade engine initialization warning:", e);
    }

    this.text = "";
    this.currentIndex = 0;
    this.charStates = [];
    this.totalKeys = 0;
    this.correctKeys = 0;
    this.startTime = null;

    // Elements
    this.typeBox = document.getElementById('type-box');
    this.arcadeBox = document.getElementById('arcade-box');
    this.textDisplay = document.getElementById('text-display');
    this.inputEl = document.getElementById('hidden-input');
    this.netWpmEl = document.getElementById('net-wpm');
    this.grossWpmEl = document.getElementById('gross-wpm');
    this.accEl = document.getElementById('acc-val');
    this.liveLatencyEl = document.getElementById('live-latency');
    this.timerEl = document.getElementById('timer-val');
    this.resetBtn = document.getElementById('btn-reset');
    this.clearBtn = document.getElementById('btn-clear');
    this.historyBody = document.getElementById('history-body');
    this.rankDisplay = document.getElementById('rank-display');
    this.coachMessageEl = document.getElementById('coach-message');

    this.bindEvents();
    this.resetSession();
    this.renderStats();
    this.renderDiagnostics();
  }

  bindEvents() {
    if (this.typeBox) {
      this.typeBox.addEventListener('click', () => {
        if (this.inputEl) this.inputEl.focus();
      });
    }

    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => this.resetSession());
    }
    
    if (this.clearBtn) {
      this.clearBtn.addEventListener('click', () => {
        if (confirm("Clear all typing history?")) {
          StorageManager.clear();
          this.renderStats();
          this.renderDiagnostics();
          this.resetSession();
        }
      });
    }

    // Direct binding for all buttons
    const buttons = document.querySelectorAll('.btn-mode');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const modeType = btn.getAttribute('data-type');
        const modeVal = btn.getAttribute('data-val');

        if (modeType === 'sprint') {
          this.currentMode = 'sprint';
          this.currentSprintTime = parseInt(modeVal, 10) || 15;
          this.timeLimit = this.currentSprintTime;
          this.currentArcadeGame = null;
        } else if (modeType === 'adaptive') {
          this.currentMode = 'adaptive';
          this.timeLimit = 30;
          this.currentArcadeGame = null;
        } else if (modeType === 'arcade') {
          this.currentMode = 'arcade';
          this.currentArcadeGame = modeVal;
        }

        this.resetSession();
      });
    });

    if (this.inputEl) {
      this.inputEl.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    window.addEventListener('keydown', (e) => {
      if (this.currentMode === 'arcade') {
        this.routeArcadeInput(e);
      } else if (e.key === 'Tab' || e.key === 'Escape') {
        e.preventDefault();
        this.resetSession();
      }
    });
  }

  stopAllArcades() {
    if (this.racer) this.racer.stop();
    if (this.invaders) this.invaders.stop();
    if (this.wordfall) this.wordfall.stop();
    if (this.slope) this.slope.stop();
    if (this.hangman) this.hangman.stop();
    if (this.fastmath) this.fastmath.stop();
  }

  resetSession() {
    clearInterval(this.timer);
    this.timer = null;
    this.isRunning = false;
    this.timeLeft = this.timeLimit;
    this.totalKeys = 0;
    this.correctKeys = 0;
    this.currentIndex = 0;
    this.startTime = null;
    
    if (this.latencyTracker) this.latencyTracker.reset();
    if (this.bigramTracker) this.bigramTracker.reset();

    this.stopAllArcades();
    const data = StorageManager.load();

    if (this.currentMode === 'arcade') {
      if (this.typeBox) this.typeBox.style.display = 'none';
      if (this.arcadeBox) this.arcadeBox.style.display = 'block';

      if (this.currentArcadeGame === 'racer' && this.racer) this.racer.start();
      else if (this.currentArcadeGame === 'invaders' && this.invaders) this.invaders.start();
      else if (this.currentArcadeGame === 'wordfall' && this.wordfall) this.wordfall.start();
      else if (this.currentArcadeGame === 'slope' && this.slope) this.slope.start();
      else if (this.currentArcadeGame === 'hangman' && this.hangman) this.hangman.start();
      else if (this.currentArcadeGame === 'fastmath' && this.fastmath) this.fastmath.start();

      if (this.coachMessageEl) {
        this.coachMessageEl.innerHTML = `🎮 <b>Arcade Mode:</b> Type characters directly to trigger in-game actions!`;
      }
    } else {
      if (this.arcadeBox) this.arcadeBox.style.display = 'none';
      if (this.typeBox) this.typeBox.style.display = 'block';

      if (this.currentMode === 'adaptive') {
        try {
          const drill = AdaptiveDrill.generateDrill(data);
          this.text = (drill && drill.text) ? drill.text : DEFAULT_TEXTS[0];
          if (this.coachMessageEl) {
            this.coachMessageEl.innerHTML = `🧠 <b>Adaptive Prescription:</b> ${drill.prescription || 'Focus on smooth rhythm.'}`;
          }
        } catch (e) {
          this.text = DEFAULT_TEXTS[0];
        }
      } else {
        const list = (STANDARD_TEXTS && STANDARD_TEXTS.length > 0) ? STANDARD_TEXTS : DEFAULT_TEXTS;
        this.text = list[Math.floor(Math.random() * list.length)];
        try {
          const coach = AICoachEngine.analyze(data);
          if (this.coachMessageEl) {
            this.coachMessageEl.innerHTML = `🤖 <b>${coach.headline}:</b> ${coach.advice}`;
          }
        } catch (e) {
          if (this.coachMessageEl) {
            this.coachMessageEl.innerHTML = `🤖 <b>AI Coach:</b> Platform ready. Click below and start typing!`;
          }
        }
      }

      this.charStates = new Array(this.text.length).fill('pending');
      this.renderText();
    }

    this.updateUI();
    if (this.inputEl) {
      this.inputEl.value = "";
      this.inputEl.focus();
    }
  }

  renderText() {
    if (!this.textDisplay || !this.text) return;
    this.textDisplay.innerHTML = "";
    const chars = this.text.split('');
    for (let idx = 0; idx < chars.length; idx++) {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = chars[idx];
      if (idx === 0) span.classList.add('current');
      this.textDisplay.appendChild(span);
    }
  }

  routeArcadeInput(e) {
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape'].includes(e.key)) return;
    if (e.key.length !== 1) return;

    if (this.currentArcadeGame === 'racer' && this.racer) {
      this.racer.handleInput(e.key) ? this.soundEngine.playKey() : this.soundEngine.playError();
    } else if (this.currentArcadeGame === 'invaders' && this.invaders) {
      this.invaders.handleInput(e.key) ? this.soundEngine.playLaser() : this.soundEngine.playError();
    } else if (this.currentArcadeGame === 'wordfall' && this.wordfall) {
      this.wordfall.handleInput(e.key) ? this.soundEngine.playCombo(4) : this.soundEngine.playError();
    } else if (this.currentArcadeGame === 'slope' && this.slope) {
      this.slope.handleInput(e.key) ? this.soundEngine.playKey() : this.soundEngine.playError();
    } else if (this.currentArcadeGame === 'hangman' && this.hangman) {
      this.hangman.handleInput(e.key) ? this.soundEngine.playCombo(2) : this.soundEngine.playError();
    } else if (this.currentArcadeGame === 'fastmath' && this.fastmath) {
      this.fastmath.handleInput(e.key) ? this.soundEngine.playCombo(6) : this.soundEngine.playError();
    }
  }

  handleKeyDown(e) {
    if (this.currentMode === 'arcade') return;
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape'].includes(e.key)) return;

    if (!this.isRunning && e.key.length === 1) {
      this.isRunning = true;
      this.startTime = performance.now();
      this.timer = setInterval(() => {
        this.timeLeft--;
        this.updateMetrics();
        if (this.timerEl) this.timerEl.textContent = `${this.timeLeft}s`;
        if (this.timeLeft <= 0) this.finishTest();
      }, 1000);
    }

    if (e.key === 'Backspace') {
      if (this.currentIndex > 0) {
        this.currentIndex--;
        this.charStates[this.currentIndex] = 'pending';
        this.updateCharDisplay();
      }
      return;
    }

    if (e.key === '彈' || e.key.length === 1) {
      if (this.currentIndex >= this.text.length) return;
      this.totalKeys++;
      const target = this.text[this.currentIndex];
      const isCorrect = (e.key === target);
      const lastChar = this.currentIndex > 0 ? this.text[this.currentIndex - 1] : null;

      const flightTime = this.latencyTracker.recordKeystroke(lastChar, target);
      if (flightTime > 0 && this.liveLatencyEl) this.liveLatencyEl.textContent = `${flightTime} ms`;

      this.bigramTracker.recordKey(target, isCorrect, lastChar);

      if (isCorrect) {
        this.charStates[this.currentIndex] = 'correct';
        this.correctKeys++;
        this.soundEngine.playKey();
      } else {
        this.charStates[this.currentIndex] = 'incorrect';
        this.soundEngine.playError();
      }

      this.currentIndex++;
      this.updateCharDisplay();
      this.updateMetrics();

      if (this.currentIndex >= this.text.length) this.finishTest();
    }
  }

  updateCharDisplay() {
    if (!this.textDisplay) return;
    const spans = this.textDisplay.querySelectorAll('.char');
    spans.forEach((s, idx) => {
      s.className = 'char';
      if (this.charStates[idx] === 'correct') s.classList.add('correct');
      if (this.charStates[idx] === 'incorrect') s.classList.add('incorrect');
      if (idx === this.currentIndex) s.classList.add('current');
    });
  }

  updateMetrics() {
    const stats = MetricEngine.calculate(this.totalKeys, this.correctKeys, this.charStates, this.currentIndex, this.startTime);
    if (this.netWpmEl) this.netWpmEl.textContent = stats.net;
    if (this.grossWpmEl) this.grossWpmEl.textContent = stats.gross;
    if (this.accEl) this.accEl.textContent = `${stats.accuracy}%`;
  }

  updateUI() {
    if (this.timerEl) this.timerEl.textContent = `${this.timeLeft}s`;
    if (this.netWpmEl) this.netWpmEl.textContent = "0";
    if (this.grossWpmEl) this.grossWpmEl.textContent = "0";
    if (this.accEl) this.accEl.textContent = "100%";
    if (this.liveLatencyEl) this.liveLatencyEl.textContent = "-- ms";
  }

  finishTest() {
    clearInterval(this.timer);
    this.isRunning = false;
    const stats = MetricEngine.calculate(this.totalKeys, this.correctKeys, this.charStates, this.currentIndex, this.startTime);

    if (this.totalKeys >= 5) {
      const modeLabel = this.currentMode === 'adaptive' ? 'Adaptive' : `${this.timeLimit}s`;
      const session = {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: modeLabel,
        netWpm: stats.net,
        grossWpm: stats.gross,
        accuracy: stats.accuracy,
        avgLatency: this.latencyTracker.getAvgLatency()
      };
      StorageManager.saveSession(session, this.bigramTracker.sessionKeyStats, this.bigramTracker.sessionBigramStats, this.latencyTracker.sessionTransitions);
      this.renderStats();
      this.renderDiagnostics();
    }
  }

  renderStats() {
    const data = StorageManager.load();
    const bestNet = document.getElementById('best-net-stat');
    const totalTests = document.getElementById('total-tests-stat');
    const avgAcc = document.getElementById('avg-acc-stat');
    const avgLat = document.getElementById('avg-latency-stat');

    if (bestNet) bestNet.textContent = `${data.bestNet} WPM`;
    if (totalTests) totalTests.textContent = data.sessions.length;

    if (data.sessions.length > 0) {
      const avgA = Math.round(data.sessions.reduce((acc, s) => acc + s.accuracy, 0) / data.sessions.length);
      if (avgAcc) avgAcc.textContent = `${avgA}%`;

      const validLat = data.sessions.filter(s => s.avgLatency > 0);
      const avgL = validLat.length > 0 ? Math.round(validLat.reduce((a, s) => a + s.avgLatency, 0) / validLat.length) : 0;
      if (avgLat) avgLat.textContent = `${avgL} ms`;
    }

    if (this.rankDisplay && RANKS) {
      let userRank = RANKS[0];
      for (const r of RANKS) {
        if (data.xp >= r.minXP) userRank = r;
      }
      this.rankDisplay.textContent = `${userRank.icon} ${userRank.title} (${data.xp} XP)`;
    }

    if (this.historyBody) {
      this.historyBody.innerHTML = '';
      data.sessions.forEach(s => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${s.timestamp}</td>
          <td>${s.mode}</td>
          <td style="color:var(--accent-green);font-weight:bold;">${s.netWpm}</td>
          <td>${s.grossWpm}</td>
          <td>${s.accuracy}%</td>
          <td style="color:var(--accent-purple);">${s.avgLatency || '--'} ms</td>
        `;
        this.historyBody.appendChild(tr);
      });
    }

    if (this.chart && typeof this.chart.draw === 'function') {
      this.chart.draw(data.sessions);
    }
  }

  renderDiagnostics() {
    const data = StorageManager.load();
    const diag = BigramTracker.getDiagnostics(data);

    const weakKeysList = document.getElementById('weak-keys-list');
    const weakBigramsList = document.getElementById('weak-bigrams-list');
    const slowTransitionsList = document.getElementById('slow-transitions-list');

    if (weakKeysList) {
      weakKeysList.innerHTML = diag.weakKeys.length > 0 
        ? diag.weakKeys.map(k => `<span class="chip weak"><b>${k.key}</b> (${k.acc}%)</span>`).join('')
        : '<span style="font-size: 11px; color: var(--text-dim);">No weak keys detected (&gt;85% acc).</span>';
    }

    if (weakBigramsList) {
      weakBigramsList.innerHTML = diag.weakBigrams.length > 0 
        ? diag.weakBigrams.map(b => `<span class="chip weak"><b>${b.bg}</b> (${b.acc}%)</span>`).join('')
        : '<span style="font-size: 11px; color: var(--text-dim);">Smooth bigram transitions.</span>';
    }

    if (slowTransitionsList) {
      slowTransitionsList.innerHTML = diag.slowTransitions.length > 0 
        ? diag.slowTransitions.map(t => `<span class="chip timing"><b>${t.trans}</b> (${t.avg}ms)</span>`).join('')
        : '<span style="font-size: 11px; color: var(--text-dim);">Fast finger transition speeds.</span>';
    }
  }
}

// Instantiate immediately upon module load
new AppController();
