import { ARCADE_WORDS } from '../config/wordBanks.js';

export class TypingInvaders {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.active = false;
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.score = 0;
    this.spawnTimer = null;
    this.targetEnemy = null;
    this.inputProgress = "";
    this.lives = 3;
    this.shake = 0;
    this.boss = null;
  }

  start() {
    this.active = true;
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.score = 0;
    this.lives = 3;
    this.targetEnemy = null;
    this.inputProgress = "";
    this.boss = null;
    this.shake = 0;
    
    this.spawnEnemy();
    clearInterval(this.spawnTimer);
    this.spawnTimer = setInterval(() => {
      if (this.active && this.enemies.length < 5 && !this.boss) this.spawnEnemy();
    }, 2000);

    this.loop();
  }

  stop() {
    this.active = false;
    clearInterval(this.spawnTimer);
  }

  spawnEnemy() {
    if (!this.canvas) return;

    // Spawn Boss every 600 points
    if (this.score >= 500 && !this.boss) {
      this.boss = {
        x: this.canvas.width / 2 - 80,
        y: 25,
        word: "overdrive",
        maxHp: 3,
        hp: 3,
        speed: 0.15
      };
      return;
    }

    const word = ARCADE_WORDS[Math.floor(Math.random() * ARCADE_WORDS.length)];
    const x = Math.max(80, Math.min(this.canvas.width - 120, Math.random() * (this.canvas.width - 160)));
    this.enemies.push({
      x,
      y: 20,
      word,
      speed: 0.5 + Math.random() * 0.4
    });
  }

  handleInput(char) {
    if (this.boss) {
      const nextChar = this.boss.word[this.inputProgress.length];
      if (char.toLowerCase() === nextChar.toLowerCase()) {
        this.inputProgress += nextChar;
        this.fireLaser(this.boss.x + 80, this.boss.y + 20);

        if (this.inputProgress === this.boss.word) {
          this.boss.hp--;
          this.inputProgress = "";
          this.spawnExplosion(this.boss.x + 80, this.boss.y + 20, '#d29922');

          if (this.boss.hp <= 0) {
            this.score += 500;
            this.spawnExplosion(this.boss.x + 80, this.boss.y + 20, '#58a6ff', 24);
            this.boss = null;
          } else {
            this.boss.word = ARCADE_WORDS[Math.floor(Math.random() * ARCADE_WORDS.length)];
          }
        }
        return true;
      }
      return false;
    }

    if (!this.targetEnemy) {
      for (const enemy of this.enemies) {
        if (enemy.word[0].toLowerCase() === char.toLowerCase()) {
          this.targetEnemy = enemy;
          this.inputProgress = enemy.word[0];
          this.fireLaser(enemy.x + 30, enemy.y + 10);
          return true;
        }
      }
      return false;
    } else {
      const nextChar = this.targetEnemy.word[this.inputProgress.length];
      if (char.toLowerCase() === nextChar.toLowerCase()) {
        this.inputProgress += nextChar;
        this.fireLaser(this.targetEnemy.x + 30, this.targetEnemy.y + 10);

        if (this.inputProgress === this.targetEnemy.word) {
          this.score += 150;
          this.spawnExplosion(this.targetEnemy.x + 30, this.targetEnemy.y + 10, '#3fb950');
          this.enemies = this.enemies.filter(e => e !== this.targetEnemy);
          this.targetEnemy = null;
          this.inputProgress = "";
        }
        return true;
      } else {
        return false;
      }
    }
  }

  fireLaser(tx, ty) {
    if (!this.canvas) return;
    this.bullets.push({
      x: this.canvas.width / 2,
      y: this.canvas.height - 25,
      tx,
      ty
    });
  }

  spawnExplosion(x, y, color = '#3fb950', count = 12) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 25,
        color
      });
    }
  }

  loop() {
    if (!this.active || !this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Apply Screen Shake if active
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      this.shake *= 0.88;
      if (this.shake < 0.5) this.shake = 0;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, w, h);

    // Defense baseline shield
    ctx.strokeStyle = 'rgba(88, 166, 255, 0.4)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(0, h - 35);
    ctx.lineTo(w, h - 35);
    ctx.stroke();
    ctx.setLineDash([]);

    // Player Ship (Neon Cyan)
    ctx.fillStyle = '#58a6ff';
    ctx.shadowColor = '#58a6ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(w / 2, h - 32);
    ctx.lineTo(w / 2 - 14, h - 12);
    ctx.lineTo(w / 2 + 14, h - 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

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

    // Update & Render Laser Bullets
    ctx.strokeStyle = '#3fb950';
    ctx.lineWidth = 3;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += (b.tx - b.x) * 0.3;
      b.y += (b.ty - b.y) * 0.3;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x, b.y - 8);
      ctx.stroke();
      if (Math.hypot(b.tx - b.x, b.ty - b.y) < 6) {
        this.bullets.splice(i, 1);
      }
    }

    // Boss Render
    if (this.boss) {
      this.boss.y += this.boss.speed;
      ctx.fillStyle = '#d29922';
      ctx.beginPath();
      ctx.roundRect(this.boss.x, this.boss.y, 160, 36, 6);
      ctx.fill();

      // Boss HP Bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(this.boss.x + 10, this.boss.y + 6, 140, 6);
      ctx.fillStyle = '#f85149';
      ctx.fillRect(this.boss.x + 10, this.boss.y + 6, (this.boss.hp / this.boss.maxHp) * 140, 6);

      // Boss Word
      ctx.font = 'bold 15px "Fira Code", monospace';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText(this.boss.word, this.boss.x + 80, this.boss.y + 26);
      if (this.inputProgress) {
        ctx.fillStyle = '#3fb950';
        ctx.fillText(this.inputProgress, this.boss.x + 80 - (this.boss.word.length * 4) + (this.inputProgress.length * 4), this.boss.y + 26);
      }

      if (this.boss.y >= h - 50) {
        this.lives -= 2;
        this.shake = 15;
        this.boss = null;
      }
    }

    // Normal Invaders Render
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.y += e.speed;
      const isTarget = (e === this.targetEnemy);

      ctx.fillStyle = isTarget ? '#d29922' : '#f85149';
      ctx.beginPath();
      ctx.roundRect(e.x, e.y, 60, 20, 4);
      ctx.fill();

      ctx.font = '13px "Fira Code", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(e.word, e.x + 4, e.y - 6);

      if (isTarget) {
        ctx.fillStyle = '#3fb950';
        ctx.fillText(this.inputProgress, e.x + 4, e.y - 6);
      }

      if (e.y >= h - 45) {
        this.lives--;
        this.shake = 10;
        this.enemies.splice(i, 1);
        if (this.targetEnemy === e) {
          this.targetEnemy = null;
          this.inputProgress = "";
        }
        if (this.lives <= 0) {
          this.stop();
          ctx.fillStyle = '#f85149';
          ctx.font = 'bold 22px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SHIELD BREACHED - GAME OVER', w / 2, h / 2);
          ctx.restore();
          return;
        }
      }
    }

    // HUD Display
    ctx.fillStyle = '#c9d1d9';
    ctx.font = '13px "Fira Code", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`TYPING INVADERS | SCORE: ${this.score} | LIVES: ${'❤️'.repeat(Math.max(0, this.lives))}`, 20, 25);

    ctx.restore();
    requestAnimationFrame(() => this.loop());
  }
}
