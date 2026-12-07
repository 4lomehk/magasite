export class ProceduralFoley {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastActIndex = -1;
  private triggeredMarks = new Set<string>();

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next && !this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (next && this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public resetCycle(): void {
    this.triggeredMarks.clear();
    this.lastActIndex = -1;
  }

  public update(t: number, isPlaying: boolean): void {
    if (!this.enabled || !isPlaying || !this.ctx || this.ctx.state !== 'running') {
      return;
    }

    // Scanner beep at 0.8s
    if (t >= 0.8 && t < 1.2 && !this.triggeredMarks.has('scan')) {
      this.triggeredMarks.add('scan');
      this.playTone(880, 0.08, 'sine', 0.05);
      setTimeout(() => this.playTone(1320, 0.1, 'sine', 0.04), 75);
    }

    // Van door latch & electric departure hum at 3.8s
    if (t >= 3.8 && t < 4.3 && !this.triggeredMarks.has('dispatch')) {
      this.triggeredMarks.add('dispatch');
      this.playSweep(140, 260, 0.45, 'triangle', 0.045);
    }

    // Doorstep arrival chime at 10.6s
    if (t >= 10.6 && t < 11.1 && !this.triggeredMarks.has('doorstep')) {
      this.triggeredMarks.add('doorstep');
      this.playTone(587.33, 0.22, 'sine', 0.05);
      setTimeout(() => this.playTone(880, 0.32, 'sine', 0.045), 140);
    }

    // Mind-Set open-door harmonic chord at 12.2s
    if (t >= 12.2 && t < 12.8 && !this.triggeredMarks.has('mindset')) {
      this.triggeredMarks.add('mindset');
      const notes = [261.63, 329.63, 392.0, 493.88, 587.33]; // Cmaj9
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 1.1, 'triangle', 0.025);
        }, idx * 70);
      });
    }

    // Act transition subtle tactile tick
    const actIndex = t < 3.8 ? 0 : t < 7.8 ? 1 : t < 11.8 ? 2 : 3;
    if (actIndex !== this.lastActIndex) {
      this.lastActIndex = actIndex;
      this.playTone(320 + actIndex * 60, 0.04, 'sine', 0.02);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playSweep(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
