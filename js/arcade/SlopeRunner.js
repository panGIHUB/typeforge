import { ARCADE_WORDS } from '../config/wordBanks.js';

export class SlopeRunner {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.active = false;
    this.lanes = [0, 1, 2]; // Left, Middle, Right
    this.currentLane = 1;
    this.obstacles = [];
    this.score = 0;
    this.spawnTimer = null;
    this.currentWord = "";
    this.inputProgress = "";
  }

  start() {
    this.active = true;
    this.currentLane = 1;
    this.obstacles = [];
    this.score = 0;
    this.nextTarget();

    clearInterval(this.spawnTimer);
    this.spawnTimer = setInterval(() => {
      if (this.active) this.spawnObstacle();
    }, 2000);

    this.loop();
  }

  stop() {
    this.active = false;
    clearInterval(this.spawnTimer);
  }

  nextTarget() {
    this.currentWord = ARCADE_WORDS[Math.floor(Math.random() * ARCADE_WORDS.length)];
    this.inputProgress = "";
  }

  spawnObstacle() {
    if (!this.canvas) return;
    const lane = Math.floor(Math.random() * 3);
    this.obstacles.push({ lane, y: 0, speed: 2 });
  }

  handleInput(char) {
    const nextChar = this.currentWord[this.inputProgress.length];
    if (char.toLowerCase() === nextChar.toLowerCase()) {
      this.inputProgress += nextChar;
      if (this.inputProgress === this.currentWord) {
        this.score += 120;
        // Shift lane safely
        this.currentLane = (this.currentLane + 1) % 3;
        this.nextTarget();
      }
      return true;
    }
    return false;
  }

  loop() {
    if (!this.active || !this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Track Background
    ctx.fillStyle = '#0b0f17';
    ctx.fillRect(0, 0, w, h);

    // 3 Lanes Drawing
    const laneWidth = w / 3;
    ctx.strokeStyle = '#21262d';
    ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * laneWidth, 0);
      ctx.lineTo(i * laneWidth, h);
      ctx.stroke();
    }

    // Render Obstacles
    ctx.fillStyle = '#f85149';
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.y += obs.speed;
      const ox = obs.lane * laneWidth + laneWidth / 2 - 20;
      ctx.fillRect(ox, obs.y, 40, 20);

      // Collision Check with Ball
      if (obs.y >= h - 50 && obs.y <= h - 20 && obs.lane === this.currentLane) {
        this.score = Math.max(0, this.score - 40);
        this.obstacles.splice(i, 1);
      } else if (obs.y > h) {
        this.obstacles.splice(i, 1);
      }
    }

    // Player Ball
    const ballX = this.currentLane * laneWidth + laneWidth / 2;
    const ballY = h - 35;
    ctx.fillStyle = '#58a6ff';
    ctx.beginPath();
    ctx.arc(ballX, ballY, 14, 0, Math.PI * 2);
    ctx.fill();

    // Target Word HUD
    ctx.fillStyle = '#c9d1d9';
    ctx.font = 'bold 18px "Fira Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`TYPE TO SHIFT: ${this.currentWord}`, w / 2, 40);

    ctx.fillStyle = '#3fb950';
    ctx.fillText(this.inputProgress, w / 2 - (this.currentWord.length * 5.5) + (this.inputProgress.length * 5.5), 40);

    // Score HUD
    ctx.textAlign = 'left';
    ctx.font = '13px "Fira Code", monospace';
    ctx.fillStyle = '#8b949e';
    ctx.fillText(`SLOPE RUNNER | SCORE: ${this.score}`, 20, 25);

    requestAnimationFrame(() => this.loop());
  }
}
