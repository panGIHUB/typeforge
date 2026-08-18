import { ARCADE_WORDS } from '../config/wordBanks.js';

export class NitroRacer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.active = false;
    this.carX = 70;
    this.trackOffset = 0;
    this.currentWord = "";
    this.wordProgress = "";
    this.score = 0;
    this.speed = 4;
    this.maxSpeed = 24;
    this.nitro = false;
    this.combo = 0;
    this.rivalCars = [];
    this.speedLines = [];
    this.particles = [];
  }

  start() {
    this.active = true;
    this.score = 0;
    this.speed = 4;
    this.combo = 0;
    this.rivalCars = [
      { x: 350, yOffset: -22, color: '#f85149', speedOffset: 0.2 },
      { x: 750, yOffset: 16, color: '#d29922', speedOffset: -0.1 }
    ];
    this.speedLines = [];
    this.particles = [];
    this.nextWord();
    this.loop();
  }

  stop() {
    this.active = false;
  }

  nextWord() {
    this.currentWord = ARCADE_WORDS[Math.floor(Math.random() * ARCADE_WORDS.length)];
    this.wordProgress = "";
  }

  handleInput(char) {
    const nextChar = this.currentWord[this.wordProgress.length];
    if (char.toLowerCase() === nextChar.toLowerCase()) {
      this.wordProgress += nextChar;

      // Exhaust particle
      this.particles.push({
        x: this.carX - 10,
        y: (this.canvas.height * 0.5) + (Math.random() * 8 - 4),
        vx: - (this.speed * 1.5 + Math.random() * 2),
        vy: (Math.random() - 0.5) * 2,
        life: 20,
        color: this.nitro ? '#58a6ff' : '#f0883e'
      });

      if (this.wordProgress === this.currentWord) {
        this.combo++;
        this.score += 100 + (this.combo * 20);
        this.speed = Math.min(this.maxSpeed, this.speed + 1.8);
        this.nitro = true;
        setTimeout(() => this.nitro = false, 1000);
        this.nextWord();
      }
      return true;
    } else {
      this.combo = 0;
      this.speed = Math.max(2, this.speed - 3);
      return false;
    }
  }

  loop() {
    if (!this.active || !this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Decay speed smoothly
    this.speed = Math.max(3, this.speed - 0.015);
    this.trackOffset = (this.trackOffset + this.speed) % 60;

    // Clear Screen
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, w, h);

    // Speed Lines Effect (When High Velocity)
    if (this.speed > 8) {
      if (Math.random() < 0.6) {
        this.speedLines.push({
          x: w,
          y: Math.random() * h,
          length: Math.random() * 60 + 40,
          speed: this.speed * 2
        });
      }
    }

    ctx.strokeStyle = 'rgba(88, 166, 255, 0.2)';
    ctx.lineWidth = 1.5;
    for (let i = this.speedLines.length - 1; i >= 0; i--) {
      const line = this.speedLines[i];
      line.x -= line.speed;
      ctx.beginPath();
      ctx.moveTo(line.x, line.y);
      ctx.lineTo(line.x - line.length, line.y);
      ctx.stroke();
      if (line.x < 0) this.speedLines.splice(i, 1);
    }

    // Asphalt Track
    ctx.fillStyle = '#141820';
    ctx.fillRect(0, h * 0.22, w, h * 0.56);

    // Track Borders
    ctx.fillStyle = '#d29922';
    for (let bx = - (this.trackOffset % 40); bx < w; bx += 40) {
      ctx.fillRect(bx, h * 0.22 - 3, 20, 3);
      ctx.fillRect(bx, h * 0.78, 20, 3);
    }

    // Dashed Road Lanes
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 4;
    ctx.setLineDash([25, 25]);
    ctx.lineDashOffset = -this.trackOffset;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Update & Render Exhaust Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Rival Cars Passing
    this.rivalCars.forEach(rival => {
      rival.x -= (this.speed - 3.5);
      if (rival.x < -60) rival.x = w + Math.random() * 300 + 100;
      ctx.fillStyle = rival.color;
      ctx.beginPath();
      ctx.roundRect(rival.x, h * 0.5 + rival.yOffset, 38, 20, 4);
      ctx.fill();
    });

    // Player Car (Neon Glow Shadow)
    ctx.shadowColor = this.nitro ? '#58a6ff' : '#3fb950';
    ctx.shadowBlur = this.nitro ? 18 : 6;
    ctx.fillStyle = this.nitro ? '#58a6ff' : '#3fb950';
    ctx.beginPath();
    ctx.roundRect(this.carX, h * 0.5 - 12, 44, 24, 4);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Nitro Flame
    if (this.nitro || this.speed > 10) {
      ctx.fillStyle = '#f0883e';
      ctx.beginPath();
      ctx.moveTo(this.carX - 2, h * 0.5 - 5);
      ctx.lineTo(this.carX - 18 - (Math.random() * 8), h * 0.5);
      ctx.lineTo(this.carX - 2, h * 0.5 + 5);
      ctx.closePath();
      ctx.fill();
    }

    // HUD Target Word Box
    ctx.fillStyle = 'rgba(22, 27, 34, 0.9)';
    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 160, h * 0.82, 320, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 20px "Fira Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b949e';
    ctx.fillText(this.currentWord, w / 2, h * 0.82 + 24);

    ctx.fillStyle = '#3fb950';
    const halfWidth = (this.currentWord.length * 6);
    ctx.fillText(this.wordProgress, (w / 2 - halfWidth) + (this.wordProgress.length * 6), h * 0.82 + 24);

    // Top Stats Bar
    ctx.textAlign = 'left';
    ctx.font = '13px "Fira Code", monospace';
    ctx.fillStyle = '#c9d1d9';
    ctx.fillText(`NITRO RACER | SPEED: ${Math.round(this.speed * 12)} KM/H | COMBO: ${this.combo}x | SCORE: ${this.score}`, 20, 25);

    requestAnimationFrame(() => this.loop());
  }
}
