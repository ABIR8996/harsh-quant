/**
 * HARSH QUANT - REAL-TIME TICKER & TFLITE PROBABILITY CANVAS VISUALIZER
 * Features Y-axis label padding, collision-free price badge, standardized HH:MM:SS X-axis timestamps, 
 * and On-Chart Execution Trade Markers (▲ BUY / ▼ SELL).
 */

export class ChartVisualizer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
  }

  formatTime(timestamp) {
    const d = new Date(timestamp);
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  render(history, confidence, tradeMarkers = []) {
    if (!this.canvas) return;

    const ctx = this.canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const clientW = Math.max(this.canvas.clientWidth, 300);
    const clientH = Math.max(this.canvas.clientHeight, 250);

    if (this.canvas.width !== clientW * dpr || this.canvas.height !== clientH * dpr) {
      this.canvas.width = clientW * dpr;
      this.canvas.height = clientH * dpr;
    }

    const width = this.canvas.width;
    const height = this.canvas.height;

    ctx.fillStyle = '#07090e';
    ctx.fillRect(0, 0, width, height);

    if (history.length < 2) return;

    const prices = history.map(h => h.price);
    const rawMin = Math.min(...prices);
    const rawMax = Math.max(...prices);
    const padding = (rawMax - rawMin) * 0.1 || 10;
    const minP = rawMin - padding;
    const maxP = rawMax + padding;
    const rangeP = maxP - minP;

    const topMargin = 25 * dpr;
    const bottomMargin = 35 * dpr;
    const rightMargin = 110 * dpr;

    const drawableWidth = width - rightMargin;
    const drawableHeight = height - topMargin - bottomMargin;

    ctx.lineWidth = 1 * dpr;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillStyle = '#6b7a90';
    ctx.font = `${10 * dpr}px 'Fira Code', monospace`;
    ctx.textAlign = 'left';

    const gridRows = 4;
    for (let i = 0; i <= gridRows; i++) {
      const y = topMargin + (drawableHeight / gridRows) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(drawableWidth, y);
      ctx.stroke();

      const priceVal = maxP - (rangeP * (i / gridRows));
      ctx.fillText(`$${priceVal.toFixed(2)}`, drawableWidth + 10 * dpr, y + 4 * dpr);
    }

    const stepX = Math.floor(history.length / 5) || 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(0, topMargin + drawableHeight);
    ctx.lineTo(drawableWidth, topMargin + drawableHeight);
    ctx.stroke();

    ctx.fillStyle = '#6b7a90';
    ctx.font = `${9 * dpr}px 'Fira Code', monospace`;
    ctx.textAlign = 'center';

    const sliceW = drawableWidth / (history.length - 1);
    for (let i = 0; i < history.length; i += stepX) {
      const x = i * sliceW;
      const timeStr = this.formatTime(history[i].time);
      ctx.fillText(timeStr, x, height - 10 * dpr);
    }

    const strokeColor = confidence > 0.55 ? '#00ff88' : confidence < 0.45 ? '#ff0055' : '#00f0ff';

    ctx.beginPath();
    ctx.lineWidth = 2.5 * dpr;
    ctx.strokeStyle = strokeColor;

    for (let i = 0; i < history.length; i++) {
      const x = i * sliceW;
      const y = topMargin + drawableHeight - ((history[i].price - minP) / rangeP) * drawableHeight;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const lastIndex = history.length - 1;
    const lastX = lastIndex * sliceW;
    const lastY = topMargin + drawableHeight - ((history[lastIndex].price - minP) / rangeP) * drawableHeight;

    ctx.lineTo(lastX, topMargin + drawableHeight);
    ctx.lineTo(0, topMargin + drawableHeight);
    ctx.closePath();

    const areaGrad = ctx.createLinearGradient(0, topMargin, 0, topMargin + drawableHeight);
    areaGrad.addColorStop(0, confidence > 0.55 ? 'rgba(0, 255, 136, 0.25)' : confidence < 0.45 ? 'rgba(255, 0, 85, 0.25)' : 'rgba(0, 240, 255, 0.25)');
    areaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = areaGrad;
    ctx.fill();

    if (tradeMarkers && tradeMarkers.length > 0) {
      const minTime = history[0].time;
      const maxTime = history[history.length - 1].time;
      const timeSpan = maxTime - minTime || 1;

      tradeMarkers.forEach(m => {
        if (m.timestamp >= minTime && m.timestamp <= maxTime) {
          const ratio = (m.timestamp - minTime) / timeSpan;
          const mx = ratio * drawableWidth;
          const my = topMargin + drawableHeight - ((m.price - minP) / rangeP) * drawableHeight;

          const isBuy = m.side === 'BUY' || m.side === 'LONG';
          const markerColor = isBuy ? '#00ff88' : '#ff0055';
          const icon = isBuy ? '▲' : '▼';

          ctx.fillStyle = markerColor;
          ctx.beginPath();
          ctx.arc(mx, my, 8 * dpr, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#000';
          ctx.font = `bold ${8 * dpr}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(icon, mx, my + 3 * dpr);
        }
      });
    }

    ctx.strokeStyle = strokeColor;
    ctx.setLineDash([4 * dpr, 4 * dpr]);
    ctx.beginPath();
    ctx.moveTo(0, lastY);
    ctx.lineTo(drawableWidth, lastY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = strokeColor;
    ctx.shadowBlur = 12 * dpr;
    ctx.shadowColor = strokeColor;
    ctx.beginPath();
    ctx.arc(lastX, lastY, 5 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const badgeW = 95 * dpr;
    const badgeH = 22 * dpr;
    const badgeX = drawableWidth + 6 * dpr;
    const badgeY = Math.max(topMargin, Math.min(topMargin + drawableHeight - badgeH, lastY - badgeH / 2));

    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4 * dpr);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.font = `bold ${10 * dpr}px 'Fira Code', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`$${history[lastIndex].price.toFixed(2)}`, badgeX + 6 * dpr, badgeY + 15 * dpr);
  }
}
