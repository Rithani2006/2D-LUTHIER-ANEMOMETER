export class SoundEffects {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.12, type = "sine", volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playInteract() {
    this.tone(420, 0.09, "triangle", 0.07);
    this.tone(620, 0.11, "sine", 0.05, 0.04);
  }

  playRotorTick() {
    this.tone(280, 0.04, "square", 0.025);
  }

  playBalanced() {
    this.tone(523.25, 0.22, "triangle", 0.07);
    this.tone(659.25, 0.26, "sine", 0.06, 0.07);
  }

  playStringTune() {
    this.tone(330, 0.25, "sawtooth", 0.04);
    this.tone(440, 0.3, "triangle", 0.06, 0.06);
  }

  playWarning() {
    this.tone(220, 0.1, "square", 0.035);
    this.tone(180, 0.12, "square", 0.035, 0.12);
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.28, "triangle", 0.07, i * 0.09));
  }

  playGameOver() {
    this.tone(260, 0.25, "sawtooth", 0.05);
    this.tone(190, 0.35, "sawtooth", 0.05, 0.16);
  }
}
