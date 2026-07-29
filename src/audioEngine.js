/**
 * HARSH STUDIO - AUDIO ENGINE MODULE
 * Handles Web Audio API context, synthesis, sound pad triggers, and recording.
 */

export class AudioEngine {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.analyser = null;
    this.filter = null;
    this.delayNode = null;
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.isRecording = false;

    this.params = {
      waveform: 'sawtooth',
      cutoff: 1800,
      resonance: 4,
      volume: 0.7,
      attack: 0.05,
      release: 0.4,
      delayTime: 0.25,
      delayFeedback: 0.3
    };

    // 12 Sound Pads Definition
    this.pads = [
      { id: 'p1', name: 'SUB BASS', key: 'Q', color: '#ff0055', type: 'synth', freq: 65.41 },
      { id: 'p2', name: 'CYBER SAW', key: 'W', color: '#00f0ff', type: 'synth', freq: 261.63 },
      { id: 'p3', name: 'NEON ARP', key: 'E', color: '#9d00ff', type: 'synth', freq: 392.00 },
      { id: 'p4', name: 'SPACE PAD', key: 'R', color: '#00ff88', type: 'synth', freq: 523.25 },

      { id: 'p5', name: 'KICK', key: 'A', color: '#ff5500', type: 'drum', drumType: 'kick' },
      { id: 'p6', name: 'SNARE', key: 'S', color: '#ffaa00', type: 'drum', drumType: 'snare' },
      { id: 'p7', name: 'HI-HAT', key: 'D', color: '#ffff00', type: 'drum', drumType: 'hihat' },
      { id: 'p8', name: 'CLAP', key: 'F', color: '#00ffaa', type: 'drum', drumType: 'clap' },

      { id: 'p9', name: 'GLITCH', key: 'Z', color: '#ff00aa', type: 'fx', fxType: 'glitch' },
      { id: 'p10', name: 'LASER', key: 'X', color: '#00aaff', type: 'fx', fxType: 'laser' },
      { id: 'p11', name: 'DOWNLIFT', key: 'C', color: '#aa00ff', type: 'fx', fxType: 'down' },
      { id: 'p12', name: 'SUB DROP', key: 'V', color: '#ff0055', type: 'fx', fxType: 'drop' }
    ];
  }

  initAudio() {
    if (this.audioCtx) return;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.audioCtx = new AudioContext();

    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.setValueAtTime(this.params.volume, this.audioCtx.currentTime);

    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.85;

    this.filter = this.audioCtx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(this.params.cutoff, this.audioCtx.currentTime);
    this.filter.Q.setValueAtTime(this.params.resonance, this.audioCtx.currentTime);

    this.delayNode = this.audioCtx.createDelay();
    this.delayNode.delayTime.setValueAtTime(this.params.delayTime, this.audioCtx.currentTime);

    const delayFeedback = this.audioCtx.createGain();
    delayFeedback.gain.setValueAtTime(this.params.delayFeedback, this.audioCtx.currentTime);

    this.delayNode.connect(delayFeedback);
    delayFeedback.connect(this.delayNode);

    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.delayNode);
    this.delayNode.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);
  }

  ensureContext() {
    if (!this.audioCtx) {
      this.initAudio();
    } else if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playNote(frequency) {
    this.ensureContext();

    const osc = this.audioCtx.createOscillator();
    const noteGain = this.audioCtx.createGain();

    osc.type = this.params.waveform;
    osc.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);

    const now = this.audioCtx.currentTime;
    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(0.8, now + this.params.attack);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + this.params.attack + this.params.release);

    osc.connect(noteGain);
    noteGain.connect(this.filter);

    osc.start(now);
    osc.stop(now + this.params.attack + this.params.release + 0.1);
  }

  playDrum(type) {
    this.ensureContext();
    const now = this.audioCtx.currentTime;

    if (type === 'kick') {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.15);

      gain.gain.setValueAtTime(1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.25);
    } 
    else if (type === 'snare' || type === 'clap') {
      const bufferSize = this.audioCtx.sampleRate * 0.2;
      const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = type === 'snare' ? 'highpass' : 'bandpass';
      filter.frequency.value = type === 'snare' ? 1000 : 1500;

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.2);
    } 
    else if (type === 'hihat') {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(8000, now);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  }

  playFX(type) {
    this.ensureContext();
    const now = this.audioCtx.currentTime;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    if (type === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
      gain.gain.setValueAtTime(0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    } 
    else if (type === 'drop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(20, now + 0.8);
      gain.gain.setValueAtTime(1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    }
    else if (type === 'glitch') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(880, now + 0.05);
      osc.frequency.setValueAtTime(220, now + 0.1);
      gain.gain.setValueAtTime(0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    }
    else if (type === 'down') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.linearRampToValueAtTime(150, now + 0.5);
      gain.gain.setValueAtTime(0.8, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    }

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  triggerPad(pad) {
    this.ensureContext();
    if (pad.type === 'synth') this.playNote(pad.freq);
    else if (pad.type === 'drum') this.playDrum(pad.drumType);
    else if (pad.type === 'fx') this.playFX(pad.fxType);

    const el = document.getElementById(pad.id);
    if (el) {
      el.classList.add('active');
      setTimeout(() => el.classList.remove('active'), 150);
    }
  }

  toggleRecording(recBtn) {
    this.ensureContext();

    if (!this.isRecording) {
      const dest = this.audioCtx.createMediaStreamDestination();
      this.masterGain.connect(dest);

      this.mediaRecorder = new MediaRecorder(dest.stream);
      this.recordedChunks = [];

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.recordedChunks.push(e.data);
      };

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `HARSH_Audio_${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }, 100);
      };

      this.mediaRecorder.start();
      this.isRecording = true;
      recBtn.textContent = '🔴 RECORDING... (CLICK TO SAVE)';
      recBtn.classList.add('btn-danger');
    } else {
      this.mediaRecorder.stop();
      this.isRecording = false;
      recBtn.textContent = '🎙 RECORD AUDIO';
      recBtn.classList.remove('btn-danger');
    }
  }
}
