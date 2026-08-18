import { ARCADE_WORDS } from '../config/wordBanks.js';

export class TypingHangman {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.active = false;
    this.targetWord = "";
    this.guessedLetters = new Set();
    this.wrongGuesses = 0;
    this.maxMistakes = 6;
    this.score = 0;
    this.gameOver = false;
  }

  start() {
    this.active = true;
    this.score = 0;
    this.nextWord();
    this.loop();
  }

  stop() {
    this.active = false;
  }

  nextWord() {
    this.targetWord = ARCADE_WORDS[Math.floor(Math.random() * ARCADE_WORDS.length)].toLowerCase();
    this.guessedLetters = new Set();
    this.wrongGuesses = 0;
    this.gameOver = false;
  }

  handleInput(char) {
    if (this.gameOver) return false;
    const c = char.toLowerCase();
    if (this.guessedLetters.has(c)) return false;

    this.guessedLetters.add(c);

    if (this.targetWord.includes(c)) {
      // Check if won
      const isComplete = this.targetWord.split('').every(ch => this.guessedLetters.has(ch));
      if (isComplete) {
        this.score += 200;
        setTimeout(() => this.nextWord(), 800);
      }
      return true;
    } else {
      this.wrongGuesses++;
      if (this.wrongGuesses >= this.maxMistakes) {
        this.gameOver = true;
      }
      return false;
    }
  }

  loop() {
    if (!this.active || !this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, w, h);

    // Gallows drawing
    ctx.strokeStyle = '#8b949e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(100, h - 30);
    ctx.lineTo(220, h - 30);
    ctx.moveTo(160, h - 30);
    ctx.lineTo(160, 40);
    ctx.lineTo(260, 40);
    ctx.lineTo(260, 65);
    ctx.stroke();

    // Hangman body parts based on wrongGuesses
    ctx.strokeStyle = '#f85149';
    if (this.wrongGuesses >= 1) { // Head
      ctx.beginPath();
      ctx.arc(260, 80, 15, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (this.wrongGuesses >= 2) { // Body
      ctx.beginPath();
      ctx.moveTo(260, 95);
      ctx.lineTo(260, 145);
      ctx.stroke();
    }
    if (this.wrongGuesses >= 3) { // Left Arm
      ctx.beginPath();
      ctx.moveTo(260, 105);
      ctx.lineTo(235, 125);
      ctx.stroke();
    }
    if (this.wrongGuesses >= 4) { // Right Arm
      ctx.beginPath();
      ctx.moveTo(260, 105);
      ctx.lineTo(285, 125);
      ctx.stroke();
    }
    if (this.wrongGuesses >= 5) { // Left Leg
      ctx.beginPath();
      ctx.moveTo(260, 145);
      ctx.lineTo(240, 185);
      ctx.stroke();
    }
    if (this.wrongGuesses >= 6) { // Right Leg (Dead)
      ctx.beginPath();
      ctx.moveTo(260, 145);
      ctx.lineTo(280, 185);
      ctx.stroke();
    }

    // Render Blanks / Letters
    ctx.font = 'bold 24px "Fira Code", monospace';
    ctx.textAlign = 'center';
    let display = "";
    for (const ch of this.targetWord) {
      if (this.guessedLetters.has(ch) || this.gameOver) {
        display += ch + " ";
      } else {
        display += "_ ";
      }
    }
    ctx.fillStyle = this.gameOver ? '#f85149' : '#fff';
    ctx.fillText(display.trim(), w * 0.65, h / 2);

    // Render Guessed Letters Box
    ctx.font = '13px "Fira Code", monospace';
    ctx.fillStyle = '#8b949e';
    ctx.textAlign = 'left';
    ctx.fillText(`TYPING HANGMAN | SCORE: ${this.score} | MISTAKES: ${this.wrongGuesses}/${this.maxMistakes}`, 20, 25);
    ctx.fillText(`Guessed: ${Array.from(this.guessedLetters).join(', ').toUpperCase()}`, w * 0.45, h * 0.75);

    if (this.gameOver) {
      ctx.fillStyle = '#f85149';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OUT OF LIVES! PRESS TAB TO RESTART', w * 0.65, h * 0.9);
    }

    requestAnimationFrame(() => this.loop());
  }
}
