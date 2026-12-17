class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public tone(
    freq: number,
    duration = 0.09,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.tone(520, 0.045, 'triangle', 0.06);
  }

  public accent(root: number): void {
    // Soft mallet attack followed by two quiet overtones.
    this.tone(root, 0.085, 'triangle', 0.082);
    this.tone(root * 1.5, 0.12, 'sine', 0.064, 0.045);
    this.tone(root * 2, 0.145, 'sine', 0.038, 0.095);
  }

  public correct(): void {
    this.tone(587.33, 0.08, 'triangle', 0.1);
    this.tone(880, 0.12, 'triangle', 0.1, 0.06);
  }

  public wrong(): void {
    this.tone(220, 0.14, 'sawtooth', 0.08);
    this.tone(175, 0.18, 'sawtooth', 0.07, 0.08);
  }

  public levelUp(): void {
    this.tone(523.25, 0.09, 'triangle', 0.1, 0);
    this.tone(659.25, 0.09, 'triangle', 0.1, 0.08);
    this.tone(783.99, 0.14, 'triangle', 0.11, 0.16);
  }

  public complete(): void {
    this.tone(523.25, 0.1, 'triangle', 0.1, 0);
    this.tone(659.25, 0.1, 'triangle', 0.1, 0.08);
    this.tone(783.99, 0.1, 'triangle', 0.1, 0.16);
    this.tone(1046.5, 0.22, 'triangle', 0.12, 0.24);
  }
}

export const sound = new SoundEngine();
