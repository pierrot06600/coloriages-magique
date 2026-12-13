/**
 * Procedural Web Audio synthesizer for cheerful, toddler-friendly funny sound effects.
 * Zero external MP3 files required — works 100% offline and on GitHub Pages.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelectZone() {
    this.playTone(440, 620, 0.09, 'sine', 0.1);
  }

  /**
   * Funny bouncy toddler-friendly sound on every correct answer!
   * Cycles between boing, bubble-pop, and happy xylophone giggle chimes.
   */
  public playCorrectAnswer(streak: number, isToddlerMode = false) {
    const variant = streak % 4;
    if (variant === 0 || isToddlerMode) {
      // Playful cartoon "Boing + Ding!"
      this.playTone(280, 680, 0.14, 'triangle', 0.16, 0);
      this.playTone(784, 1046.5, 0.16, 'sine', 0.14, 0.1);
      this.playTone(1318.5, 1318.5, 0.22, 'sine', 0.11, 0.2);
    } else if (variant === 1) {
      // Funny "Pop-Pop-Wheee!" bubble arpeggio
      this.playTone(392, 587, 0.08, 'sine', 0.14, 0);
      this.playTone(523, 784, 0.09, 'sine', 0.14, 0.07);
      this.playTone(659, 1174, 0.18, 'triangle', 0.15, 0.15);
    } else if (variant === 2) {
      // Silly xylophone bounce
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, n * 1.03, 0.11, 'sine', 0.13, idx * 0.06);
      });
    } else {
      // Cheerful cartoon spring + sparkle
      this.playTone(330, 880, 0.15, 'triangle', 0.14, 0);
      this.playTone(1046.5, 1567.98, 0.16, 'sine', 0.11, 0.12);
    }
  }

  public playWrongAnswer() {
    // Gentle funny comical "bwoop-boop" (never harsh!)
    this.playTone(260, 195, 0.12, 'triangle', 0.12, 0);
    this.playTone(210, 155, 0.16, 'triangle', 0.11, 0.11);
  }

  public playBrushSparkle() {
    const base = 950 + Math.random() * 750;
    this.playTone(base, base * 1.25, 0.07, 'sine', 0.045, 0);
  }

  public playStickerTap() {
    this.playTone(523, 987, 0.11, 'triangle', 0.12, 0);
    this.playTone(987, 1318, 0.12, 'sine', 0.1, 0.08);
  }

  public playVictoryFanfare() {
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.11 },
      { f: 783.99, d: 0.12, t: 0.22 },
      { f: 1046.5, d: 0.28, t: 0.34 },
      { f: 880, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.42, t: 0.69 },
    ];
    melody.forEach((note) => {
      this.playTone(note.f, note.f, note.d, 'triangle', 0.15, note.t);
      this.playTone(note.f * 2, note.f * 2, note.d, 'sine', 0.06, note.t);
    });
  }
}

export const soundEngine = new SoundEngine();
