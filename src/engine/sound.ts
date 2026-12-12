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
    delay = 0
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

  public drum(kind: 'kick' | 'snare' | 'hihat' | 'tom' | 'rim'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
      return;
    }

    if (kind === 'hihat' || kind === 'snare') {
      const bufferSize = ctx.sampleRate * (kind === 'hihat' ? 0.05 : 0.11);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === 'hihat' ? 'highpass' : 'bandpass';
      filter.frequency.value = kind === 'hihat' ? 6500 : 1800;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(kind === 'hihat' ? 0.09 : 0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'hihat' ? 0.05 : 0.11));
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      return;
    }

    if (kind === 'tom') {
      this.tone(240, 0.11, 'sine', 0.18);
    } else {
      this.tone(820, 0.045, 'square', 0.09);
    }
  }
}

export const sound = new SoundEngine();
