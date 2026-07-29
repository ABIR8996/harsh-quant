/**
 * HARSH STUDIO - SEQUENCER MODULE
 * Manages 16-step track sequences, BPM loop playback, and step triggering.
 */

export class Sequencer {
  constructor(audioEngine) {
    this.audio = audioEngine;
    this.isPlaying = false;
    this.currentStep = 0;
    this.bpm = 120;
    this.timer = null;

    this.tracks = {
      kick: Array(16).fill(false),
      snare: Array(16).fill(false),
      hihat: Array(16).fill(false),
      synth: Array(16).fill(false)
    };

    // Pre-populate default beat pattern
    this.tracks.kick[0] = true;
    this.tracks.kick[4] = true;
    this.tracks.kick[8] = true;
    this.tracks.kick[12] = true;

    this.tracks.snare[4] = true;
    this.tracks.snare[12] = true;

    this.tracks.hihat[2] = true;
    this.tracks.hihat[6] = true;
    this.tracks.hihat[10] = true;
    this.tracks.hihat[14] = true;

    this.tracks.synth[0] = true;
    this.tracks.synth[3] = true;
    this.tracks.synth[7] = true;
    this.tracks.synth[10] = true;
  }

  setBpm(newBpm) {
    this.bpm = newBpm;
  }

  toggle() {
    this.audio.ensureContext();
    this.isPlaying = !this.isPlaying;
    const btn = document.getElementById('playSeqBtn');

    if (this.isPlaying) {
      btn.classList.add('btn-danger');
      btn.textContent = '⏹ STOP SEQUENCER';
      this.currentStep = 0;
      this.step();
    } else {
      btn.classList.remove('btn-danger');
      btn.textContent = '▶ START SEQUENCER';
      clearTimeout(this.timer);
      document.querySelectorAll('.seq-step').forEach(s => s.classList.remove('playing'));
    }
  }

  step() {
    if (!this.isPlaying) return;

    document.querySelectorAll('.seq-step').forEach(s => s.classList.remove('playing'));
    document.querySelectorAll(`.seq-step[data-step="${this.currentStep}"]`).forEach(s => {
      s.classList.add('playing');
    });

    if (this.tracks.kick[this.currentStep]) this.audio.playDrum('kick');
    if (this.tracks.snare[this.currentStep]) this.audio.playDrum('snare');
    if (this.tracks.hihat[this.currentStep]) this.audio.playDrum('hihat');
    if (this.tracks.synth[this.currentStep]) this.audio.playNote(220 + (this.currentStep % 4) * 55);

    this.currentStep = (this.currentStep + 1) % 16;

    const interval = (60 / this.bpm / 4) * 1000;
    this.timer = setTimeout(() => this.step(), interval);
  }
}
