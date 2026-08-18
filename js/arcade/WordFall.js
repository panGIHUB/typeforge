import { ARCADE_WORDS } from '../config/wordBanks.js';

export class WordFall {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.active = false;
    this.items = [];
    this.particles = [];
    this.score = 0;
    this.spawnTimer = null;
    this.currentInput = "";
    this.fruits = ['🍎', '🍇', '🍊', '🍓', '🍉', '🍋'];
  }

  start() {
    this.active = true;
    this.items = [];
    this.particles = [];
    this.score = 0;
    this.currentInput = "";

    this.spawnItem();
    clearInterval(this.spawnTimer);
    this.spawnTimer = setInterval(() => {
      if (this.active && this.items.length < 6) this.spawnItem();
    }, 1800);

    this.loop();
  }

  stop() {
    this.active = false;
    clearInterval(this.spawnTimer);
  }

  spawnItem() {
    if (!this.canvas) return;
    const word = ARCADE_WORDS[Math.floor(Math.random() * ARCADE_WORDS.length)];
    const fruit = this.fruits[Math.floor(Math.random() * this.fruits.length)];
    const x = Math.max(60, Math.min(this.canvas.width - 120, Math.random() * (this.canvas.width - 140)));
    this.items.push({
      x,
      y: 20,
      word,
      fruit,
      speed: 0.5 + Math.random() * 0.4
    });
  }

  handleInput(char) {
    this.currentInput += char.toLowerCase();

    // Check if current input matches any complete falling word
    const matchedIdx = this.items.findIndex(item => item.word.toLowerCase() === this.currentInput);
    if (matchedIdx !== -1) {
      const item = this.items[matchedIdx];
      this.score += item.word.length * 15;
      
      // Spawn blast particles
      for (let i = 0; i < 8; i++) {
        this.particles.push({
          x: item.x + 30,
          y: item.y + 10,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          life: 25,
          color: '#3fb950'
        });
      }

      this.items.splice(matchedIdx, 1);
      this.currentInput = "";
      return true;
    }

    // Check if current input is at least a prefix of any falling word
    const isPrefix = this.items.some(item => item.word.toLowerCase().startsWith(this.currentInput));
    if (!isPrefix) {
      this.currentInput = char.toLowerCase(); // reset prefix to current key
      return this.items.some(item => item.word.toLowerCase().startsWith(this.currentInput));
    }

    return true;
  }

  loop() {
    if (!this.active || !this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(0, 0, w, h);

    // Hazard bottom baseline
    ctx.strokeStyle = 'rgba(248, 81, 73, 0.4)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, h - 25);
    ctx.lineTo(w, h - 25);
    ctx.stroke();
    ctx.setLineDash([]);

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Update & Render Falling Words
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.y += item.speed;

      // Word bubble background
      ctx.fillStyle = 'rgba(22, 27, 34, 0.85)';
      ctx.strokeStyle = '#30363d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(item.x - 10, item.y - 14, item.word.length * 10 + 35, 24, 6);
      ctx.fill();
      ctx.stroke();

      // Fruit Emoji & Word
      ctx.font = '14px sans-serif';
      ctx.fillText(item.fruit, item.x - 4, item.y + 4);

      ctx.font = 'bold 13px "Fira Code", monospace';
      ctx.fillStyle = '#c9d1d9';
      ctx.textAlign = 'left';
      ctx.fillText(item.word, item.x + 20, item.y + 4);

      // Highlight typed progress prefix
      if (this.currentInput && item.word.toLowerCase().startsWith(this.currentInput)) {
        ctx.fillStyle = '#3fb950';
        ctx.fillText(item.word.slice(0, this.currentInput.length), item.x + 20, item.y + 4);
      }

      // Check bottom breach
      if (item.y >= h - 30) {
        this.items.splice(i, 1);
        this.score = Math.max(0, this.score - 50);
      }
    }

    // Top HUD
    ctx.fillStyle = '#c9d1d9';
    ctx.font = '13px "Fira Code", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`WORD FALL | SCORE: ${this.score} | BUFFER: [ ${this.currentInput} ]`, 20, 25);

    requestAnimationFrame(() => this.loop());
  }
}
