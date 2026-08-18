export class ChartRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio;
    this.canvas.height = rect.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    this.width = rect.width;
    this.height = rect.height;
  }

  draw(sessions) {
    if (!this.canvas) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    const padLeft = 40;
    const padRight = 20;
    const padTop = 20;
    const padBottom = 30;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    ctx.strokeStyle = 'rgba(48, 54, 61, 0.6)';
    ctx.lineWidth = 1;
    ctx.font = '10px "Fira Code", monospace';
    ctx.fillStyle = '#6e7681';

    const yLevels = [0, 25, 50, 75, 100, 125];
    const maxY = 130;

    yLevels.forEach(val => {
      const y = padTop + plotH - (val / maxY) * plotH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.fillText(`${val}`, 10, y + 3);
    });

    const y100 = padTop + plotH - (100 / maxY) * plotH;
    ctx.strokeStyle = 'rgba(88, 166, 255, 0.2)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, y100);
    ctx.lineTo(w - padRight, y100);
    ctx.stroke();
    ctx.setLineDash([]);

    if (!sessions || sessions.length === 0) {
      ctx.fillStyle = '#6e7681';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Complete tests to build trajectory curves', w / 2, h / 2);
      return;
    }

    const recent = sessions.slice(0, 20).reverse();
    const stepX = recent.length > 1 ? plotW / (recent.length - 1) : plotW / 2;

    const drawSeries = (getValue, color) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';

      recent.forEach((s, idx) => {
        const val = Math.min(maxY, Math.max(0, getValue(s)));
        const x = recent.length === 1 ? padLeft + plotW / 2 : padLeft + idx * stepX;
        const y = padTop + plotH - (val / maxY) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      recent.forEach((s, idx) => {
        const val = Math.min(maxY, Math.max(0, getValue(s)));
        const x = recent.length === 1 ? padLeft + plotW / 2 : padLeft + idx * stepX;
        const y = padTop + plotH - (val / maxY) * plotH;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    drawSeries(s => s.netWpm, '#3fb950');
    drawSeries(s => s.accuracy, '#58a6ff');
    drawSeries(s => (s.avgLatency ? s.avgLatency * 0.4 : 0), '#bc8cff');
  }
}
