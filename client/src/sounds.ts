// ============================================================
// UNO Gaming Platform - Sound Manager (Web Audio API)
// ============================================================

class SoundManager {
  private context: AudioContext | null = null;
  private enabled = true;

  private getContext(): AudioContext {
    if (!this.context) {
      this.context = new AudioContext();
    }
    return this.context;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {}
  }

  playCard() {
    this.playTone(800, 0.1, 'sine', 0.12);
    setTimeout(() => this.playTone(1000, 0.08, 'sine', 0.08), 50);
  }

  drawCard() {
    this.playTone(400, 0.15, 'triangle', 0.1);
  }

  yourTurn() {
    this.playTone(523, 0.12, 'sine', 0.1);
    setTimeout(() => this.playTone(659, 0.12, 'sine', 0.1), 120);
    setTimeout(() => this.playTone(784, 0.15, 'sine', 0.1), 240);
  }

  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.12), i * 150);
    });
  }

  lose() {
    this.playTone(400, 0.3, 'sawtooth', 0.08);
    setTimeout(() => this.playTone(300, 0.4, 'sawtooth', 0.06), 200);
  }

  uno() {
    this.playTone(880, 0.15, 'square', 0.08);
    setTimeout(() => this.playTone(1100, 0.2, 'square', 0.08), 100);
  }

  click() {
    this.playTone(600, 0.05, 'sine', 0.06);
  }

  error() {
    this.playTone(200, 0.2, 'sawtooth', 0.08);
  }

  skip() {
    this.playTone(600, 0.1, 'triangle', 0.1);
    setTimeout(() => this.playTone(400, 0.15, 'triangle', 0.08), 80);
  }

  reverse() {
    this.playTone(500, 0.1, 'sine', 0.1);
    setTimeout(() => this.playTone(700, 0.1, 'sine', 0.1), 100);
    setTimeout(() => this.playTone(500, 0.1, 'sine', 0.1), 200);
  }
}

export const soundManager = new SoundManager();
