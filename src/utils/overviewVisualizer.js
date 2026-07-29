/**
 * HARSH QUANT - OVERVIEW INSTANCE SYSTEM TELEMETRY VISUALIZER
 * Features full-height scaling, Y-axis bounds (0ms to 5ms), gridlines, and rolling X-axis timestamps (HH:MM:SS).
 */

export class OverviewVisualizer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    const now = Date.now();
    this.telemetryData = Array(40).fill(1.42);
    this.timestamps = Array.from({ length: 40 }, (_, i) => now - (40 - i) * 400);
  }

  update(latency) {
    this.telemetryData.push(latency);
    this.timestamps.push(Date.now());
    if (this.telemetryData.length > 40) {
      this.telemetryData.shift();
      this.timestamps.shift();
    }
  }

  formatTime(timestamp) {
    const d = new Date(timestamp);
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  render() {
    if (!this.canvas) return;

    const ctx = this.canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const clientW = Math.max(this.canvas.clientWidth, 300);
    const clientH = Math.max(this.canvas.clientHeight, 180);

    if (this.canvas.width !== clientW * dpr || this.canvas.height !== clientH * dpr) {
      this.canvas.width = clientW * dpr;
      this.canvas.height = clientH * dpr;
    }

    const width = this.canvas.width;
    const height = this.canvas.height;

    const topMargin = 20 * dpr;
    const bottomMargin = 30 * dpr;
    const rightMargin = 60 * dpr;

    const drawableW = width - rightMargin;
    const drawableH = height - topMargin - bottomMargin;

    ctx.fillStyle = '#07090e';
    ctx.fillRect(0, 0, width, height);

    const minVal = 0.0;
    const maxVal = 5.0;
    const range = maxVal - minVal;

    ctx.lineWidth = 1 * dpr;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillStyle = '#6b7a90';
    ctx.font = `${9 * dpr}px 'Fira Code', monospace`;
    ctx.textAlign = 'left';

    const gridCount = 5;
    for (let i = 0; i <= gridCount; i++) {
      const y = topMargin + (drawableH / gridCount) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(drawableW, y);
      ctx.stroke();

      const labelVal = maxVal - (range * (i / gridCount));
      ctx.fillText(`${labelVal.toFixed(1)}ms`, drawableW + 8 * dpr, y + 3 * dpr);
    }

    const stepX = Math.floor(this.timestamps.length / 5) || 1;
    ctx.textAlign = 'center';

    const sliceW = drawableW / (this.telemetryData.length - 1);
    for (let i = 0; i < this.timestamps.length; i += stepX) {
      const x = i * sliceW;
      const timeStr = this.formatTime(this.timestamps[i]);
      ctx.fillText(timeStr, x, height - 8 * dpr);
    }

    ctx.beginPath();
    ctx.lineWidth = 2.5 * dpr;
    ctx.strokeStyle = '#00f0ff';

    for (let i = 0; i < this.telemetryData.length; i++) {
      const x = i * sliceW;
      const val = Math.max(minVal, Math.min(maxVal, this.telemetryData[i]));
      const y = topMargin + drawableH - ((val - minVal) / range) * drawableH;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const lastX = (this.telemetryData.length - 1) * sliceW;
    ctx.lineTo(lastX, topMargin + drawableH);
    ctx.lineTo(0, topMargin + drawableH);
    ctx.closePath();

    const areaGrad = ctx.createLinearGradient(0, topMargin, 0, topMargin + drawableH);
    areaGrad.addColorStop(0, 'rgba(0, 240, 255, 0.25)');
    areaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = areaGrad;
    ctx.fill();

    const lastVal = this.telemetryData[this.telemetryData.length - 1];
    const lastY = topMargin + drawableH - ((lastVal - minVal) / range) * drawableH;

    ctx.fillStyle = '#00ff88';
    ctx.shadowBlur = 10 * dpr;
    ctx.shadowColor = '#00ff88';
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}
