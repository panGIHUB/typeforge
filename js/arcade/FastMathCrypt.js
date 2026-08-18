export class FastMathCrypt {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.active = false;
    this.currentProblem = null;
    this.userAnswer = "";
    this.score = 0;
    this.streak = 0;
  }

  start() {
    this.active = true;
    this.score = 0;
    this.streak = 0;
    this.nextProblem();
    this.loop();
  }

  stop() {
    this.active = false;
  }

  nextProblem() {
    const ops = ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer;

    if (op === '+') {
      a = Math.floor(Math.random() * 40) + 10;
      b = Math.floor(Math.random() * 40) + 10;
      answer = a + b;
    } else if (op === '-') {
      a = Math.floor(Math.random() * 50) + 20;
      b = Math.floor(Math.random() * 20) + 5;
      answer = a - b;
    } else {
      a = Math.floor(Math.random() * 12) + 2;
      b = Math.floor(Math.random() * 12) + 2;
      answer = a * b;
    }

    this.currentProblem = { prompt: `${a} ${op} ${b} =`, answer: answer.toString() };
    this.userAnswer = "";
  }

  handleInput(char) {
    // Only accept numeric characters
    if (!/[0-9]/.test(char)) return false;

    this.userAnswer += char;

    if (this.userAnswer === this.currentProblem.answer) {
      this.score += 100 + (this.streak * 10);
      this.streak++;
      this.nextProblem();
      return true;
    } else if (!this.currentProblem.answer.startsWith(this.userAnswer)) {
      this.userAnswer = "";
      this.streak = 0;
      return false;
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
    ctx.fillStyle = '#0e1219';
    ctx.fillRect(0, 0, w, h);

    // Card Box
    ctx.fillStyle = '#161b22';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 180, h / 2 - 60, 360, 120, 10);
    ctx.fill();
    ctx.stroke();

    // Expression HUD
    ctx.font = 'bold 28px "Fira Code", monospace';
    ctx.fillStyle = '#58a6ff';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.currentProblem.prompt} ${this.userAnswer}`, w / 2, h / 2 + 10);

    // Streak & Score HUD
    ctx.font = '13px "Fira Code", monospace';
    ctx.fillStyle = '#8b949e';
    ctx.textAlign = 'left';
    ctx.fillText(`FAST MATH | SCORE: ${this.score} | STREAK: ${this.streak}x`, 20, 25);

    requestAnimationFrame(() => this.loop());
  }
}
