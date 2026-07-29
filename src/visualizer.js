/**
 * HARSH STUDIO - CANVAS VISUALIZER MODULE
 * Renders spectrum bars, oscilloscope wave, and radial matrix visualizations.
 */

export class Visualizer {
  constructor(canvasId, analyserGetter) {
    this.canvas = document.getElementById(canvasId);
    this.analyserGetter = analyserGetter;
    this.mode = 'bars'; // 'bars', 'oscilloscope', 'radial'
    this.animFrameId = null;
  }

  setMode(newMode) {
    this.mode = newMode;
  }

  start() {
    if (!this.canvas) return;

    const ctx = this.canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const draw = () => {
      this.animFrameId = requestAnimationFrame(draw);

      const analyser = this.analyserGetter();
      if (!analyser) return;

      if (this.canvas.width !== this.canvas.clientWidth * dpr || this.canvas.height !== this.canvas.clientHeight * dpr) {
        this.canvas.width = this.canvas.clientWidth * dpr;
        this.canvas.height = this.canvas.clientHeight * dpr;
      }

      const width = this.canvas.width;
      const height = this.canvas.height;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      const timeArray = new Uint8Array(bufferLength);

      analyser.getByteFrequencyData(dataArray);
      analyser.getByteTimeDomainData(timeArray);

      ctx.fillStyle = 'rgba(5, 6, 10, 0.25)';
      ctx.fillRect(0, 0, width, height);

      if (this.mode === 'bars') {
        const barWidth = (width / (bufferLength / 3)) * 2;
        let x = 0;

        for (let i = 0; i < bufferLength / 3; i++) {
          const barHeight = (dataArray[i] / 255) * height * 0.85;

          const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          gradient.addColorStop(0, '#00f0ff');
          gradient.addColorStop(0.5, '#9d00ff');
          gradient.addColorStop(1, '#ff0055');

          ctx.fillStyle = gradient;
          ctx.fillRect(x, height - barHeight, barWidth - 2, barHeight);
          x += barWidth;
        }
      } 
      else if (this.mode === 'oscilloscope') {
        ctx.lineWidth = 3 * dpr;
        ctx.strokeStyle = '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#00f0ff';

        ctx.beginPath();
        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = timeArray[i] / 128.0;
          const y = (v * height) / 2;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);

          x += sliceWidth;
        }

        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      else if (this.mode === 'radial') {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.25;

        ctx.save();
        ctx.translate(centerX, centerY);

        for (let i = 0; i < 120; i++) {
          const value = dataArray[i];
          const barHeight = (value / 255) * radius * 1.2;
          const angle = (i * Math.PI * 2) / 120;

          const x1 = Math.cos(angle) * radius;
          const y1 = Math.sin(angle) * radius;
          const x2 = Math.cos(angle) * (radius + barHeight);
          const y2 = Math.sin(angle) * (radius + barHeight);

          ctx.strokeStyle = `hsl(${(i * 3 + Date.now() / 20) % 360}, 100%, 50%)`;
          ctx.lineWidth = 3 * dpr;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        ctx.restore();
      }
    };

    draw();
  }
}
