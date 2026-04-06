// ============================================================
// UNO Gaming Platform - Sound Manager (Web Audio API)
// Premium synthesized sound effects
// ============================================================

class SoundManager {
  private context: AudioContext | null = null;
  private enabled = true;

  private getContext(): AudioContext {
    if (!this.context) {
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
    return this.context;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private playTone(
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    fadeOut = true
  ) {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      if (fadeOut) {
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      }
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio context may not be available
    }
  }

  private playNoise(duration: number, volume = 0.05) {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * volume;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 2000;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(ctx.currentTime);
    } catch {
      // Audio context may not be available
    }
  }

  playCard() {
    // Crisp card snap
    this.playNoise(0.06, 0.08);
    this.playTone(900, 0.08, 'sine', 0.1);
    setTimeout(() => this.playTone(1200, 0.06, 'sine', 0.06), 40);
  }

  drawCard() {
    // Soft card slide
    this.playNoise(0.08, 0.04);
    this.playTone(350, 0.12, 'triangle', 0.08);
    setTimeout(() => this.playTone(450, 0.08, 'triangle', 0.05), 60);
  }

  yourTurn() {
    // Pleasant ascending chime
    this.playTone(523, 0.1, 'sine', 0.08);
    setTimeout(() => this.playTone(659, 0.1, 'sine', 0.08), 100);
    setTimeout(() => this.playTone(784, 0.15, 'sine', 0.08), 200);
  }

  win() {
    // Triumphant ascending melody
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.35, 'sine', 0.1), i * 130);
    });
    // Add sparkle
    setTimeout(() => this.playTone(1568, 0.4, 'sine', 0.06), 550);
  }

  lose() {
    // Descending sad tones
    this.playTone(440, 0.25, 'sine', 0.07);
    setTimeout(() => this.playTone(350, 0.3, 'sine', 0.06), 200);
    setTimeout(() => this.playTone(280, 0.4, 'sine', 0.05), 400);
  }

  uno() {
    // Exciting UNO call
    this.playTone(880, 0.12, 'square', 0.06);
    setTimeout(() => this.playTone(1100, 0.15, 'square', 0.06), 80);
    setTimeout(() => this.playTone(1320, 0.1, 'square', 0.04), 160);
  }

  click() {
    this.playTone(700, 0.04, 'sine', 0.05);
  }

  error() {
    this.playTone(220, 0.15, 'sawtooth', 0.06);
    setTimeout(() => this.playTone(180, 0.2, 'sawtooth', 0.05), 100);
  }

  skip() {
    // Quick swoosh down
    this.playTone(700, 0.08, 'triangle', 0.08);
    setTimeout(() => this.playTone(500, 0.1, 'triangle', 0.07), 60);
    setTimeout(() => this.playTone(350, 0.12, 'triangle', 0.05), 120);
  }

  reverse() {
    // Up-down swirl
    this.playTone(500, 0.08, 'sine', 0.08);
    setTimeout(() => this.playTone(750, 0.08, 'sine', 0.08), 80);
    setTimeout(() => this.playTone(500, 0.1, 'sine', 0.06), 160);
  }

  drawTwo() {
    // Two quick taps
    this.playTone(600, 0.06, 'triangle', 0.08);
    setTimeout(() => this.playTone(600, 0.06, 'triangle', 0.08), 100);
    setTimeout(() => this.playTone(400, 0.1, 'triangle', 0.05), 180);
  }

  wildFour() {
    // Dramatic four-note drop
    this.playTone(800, 0.06, 'square', 0.06);
    setTimeout(() => this.playTone(700, 0.06, 'square', 0.06), 70);
    setTimeout(() => this.playTone(600, 0.06, 'square', 0.06), 140);
    setTimeout(() => this.playTone(400, 0.15, 'square', 0.05), 210);
  }
}

export const soundManager = new SoundManager();
