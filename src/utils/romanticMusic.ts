// Warm polyphonic Web Audio romantic piano & ambient strings ballad engine
// Plus optional support for user-uploaded custom MP3/audio tracks

interface NoteEvent {
  step: number; // 16th/8th step index (each step = 0.45s at ~66 BPM eighth-notes)
  freq: number;
  duration: number;
  velocity: number;
  voice: 'piano' | 'pad';
}

const NOTE_FREQS: Record<string, number> = {
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
};

// 64-step (approx 28.8s) seamless romantic ballad loop in F major / D minor
const BALLAD_SEQUENCE: NoteEvent[] = [
  // Bar 1-2: Fmaj7 (tender opening)
  { step: 0, freq: NOTE_FREQS.F2, duration: 3.4, velocity: 0.34, voice: 'pad' },
  { step: 0, freq: NOTE_FREQS.C3, duration: 3.4, velocity: 0.25, voice: 'pad' },
  { step: 0, freq: NOTE_FREQS.F3, duration: 1.6, velocity: 0.4, voice: 'piano' },
  { step: 1, freq: NOTE_FREQS.C4, duration: 1.5, velocity: 0.35, voice: 'piano' },
  { step: 2, freq: NOTE_FREQS.E4, duration: 1.8, velocity: 0.38, voice: 'piano' },
  { step: 3, freq: NOTE_FREQS.A4, duration: 2.2, velocity: 0.5, voice: 'piano' },
  { step: 5, freq: NOTE_FREQS.G4, duration: 1.4, velocity: 0.42, voice: 'piano' },
  { step: 6, freq: NOTE_FREQS.F4, duration: 1.6, velocity: 0.44, voice: 'piano' },
  { step: 7, freq: NOTE_FREQS.C4, duration: 1.4, velocity: 0.32, voice: 'piano' },

  // Bar 3-4: Am7 / E (nostalgic longing)
  { step: 8, freq: NOTE_FREQS.E3, duration: 3.4, velocity: 0.3, voice: 'pad' },
  { step: 8, freq: NOTE_FREQS.A3, duration: 3.4, velocity: 0.26, voice: 'pad' },
  { step: 8, freq: NOTE_FREQS.E3, duration: 1.6, velocity: 0.38, voice: 'piano' },
  { step: 9, freq: NOTE_FREQS.C4, duration: 1.4, velocity: 0.34, voice: 'piano' },
  { step: 10, freq: NOTE_FREQS.G4, duration: 2.1, velocity: 0.48, voice: 'piano' },
  { step: 12, freq: NOTE_FREQS.E4, duration: 1.5, velocity: 0.42, voice: 'piano' },
  { step: 14, freq: NOTE_FREQS.C5, duration: 2.2, velocity: 0.52, voice: 'piano' },
  { step: 15, freq: NOTE_FREQS.A4, duration: 1.5, velocity: 0.42, voice: 'piano' },

  // Bar 5-6: Dm7 (deep emotion)
  { step: 16, freq: NOTE_FREQS.D3, duration: 3.5, velocity: 0.32, voice: 'pad' },
  { step: 16, freq: NOTE_FREQS.A3, duration: 3.5, velocity: 0.25, voice: 'pad' },
  { step: 16, freq: NOTE_FREQS.D3, duration: 1.6, velocity: 0.4, voice: 'piano' },
  { step: 17, freq: NOTE_FREQS.A3, duration: 1.4, velocity: 0.33, voice: 'piano' },
  { step: 18, freq: NOTE_FREQS.F4, duration: 1.9, velocity: 0.44, voice: 'piano' },
  { step: 19, freq: NOTE_FREQS.A4, duration: 2.2, velocity: 0.5, voice: 'piano' },
  { step: 21, freq: NOTE_FREQS.G4, duration: 1.4, velocity: 0.43, voice: 'piano' },
  { step: 22, freq: NOTE_FREQS.F4, duration: 1.6, velocity: 0.4, voice: 'piano' },
  { step: 23, freq: NOTE_FREQS.D4, duration: 1.5, velocity: 0.34, voice: 'piano' },

  // Bar 7-8: Bbmaj7 (warm forgiveness)
  { step: 24, freq: NOTE_FREQS.Bb2, duration: 3.5, velocity: 0.33, voice: 'pad' },
  { step: 24, freq: NOTE_FREQS.F3, duration: 3.5, velocity: 0.25, voice: 'pad' },
  { step: 24, freq: NOTE_FREQS.Bb2, duration: 1.8, velocity: 0.38, voice: 'piano' },
  { step: 25, freq: NOTE_FREQS.F3, duration: 1.4, velocity: 0.32, voice: 'piano' },
  { step: 26, freq: NOTE_FREQS.D4, duration: 1.7, velocity: 0.38, voice: 'piano' },
  { step: 27, freq: NOTE_FREQS.A4, duration: 2.0, velocity: 0.48, voice: 'piano' },
  { step: 29, freq: NOTE_FREQS.Bb4, duration: 1.8, velocity: 0.52, voice: 'piano' },
  { step: 30, freq: NOTE_FREQS.A4, duration: 1.5, velocity: 0.44, voice: 'piano' },
  { step: 31, freq: NOTE_FREQS.F4, duration: 1.6, velocity: 0.38, voice: 'piano' },

  // Bar 9-10: Gm7 -> C7sus4 (gentle soaring refrain)
  { step: 32, freq: NOTE_FREQS.G2, duration: 3.4, velocity: 0.32, voice: 'pad' },
  { step: 32, freq: NOTE_FREQS.D3, duration: 3.4, velocity: 0.24, voice: 'pad' },
  { step: 32, freq: NOTE_FREQS.G3, duration: 1.6, velocity: 0.38, voice: 'piano' },
  { step: 33, freq: NOTE_FREQS.D4, duration: 1.4, velocity: 0.34, voice: 'piano' },
  { step: 34, freq: NOTE_FREQS.Bb4, duration: 2.1, velocity: 0.5, voice: 'piano' },
  { step: 36, freq: NOTE_FREQS.D5, duration: 2.4, velocity: 0.54, voice: 'piano' },
  { step: 38, freq: NOTE_FREQS.C5, duration: 1.8, velocity: 0.48, voice: 'piano' },
  { step: 39, freq: NOTE_FREQS.Bb4, duration: 1.5, velocity: 0.4, voice: 'piano' },

  // Bar 11-12: F/A -> Dm7
  { step: 40, freq: NOTE_FREQS.A2, duration: 3.4, velocity: 0.32, voice: 'pad' },
  { step: 40, freq: NOTE_FREQS.F3, duration: 3.4, velocity: 0.24, voice: 'pad' },
  { step: 40, freq: NOTE_FREQS.A3, duration: 1.6, velocity: 0.38, voice: 'piano' },
  { step: 41, freq: NOTE_FREQS.F4, duration: 1.4, velocity: 0.35, voice: 'piano' },
  { step: 42, freq: NOTE_FREQS.A4, duration: 2.0, velocity: 0.48, voice: 'piano' },
  { step: 44, freq: NOTE_FREQS.C5, duration: 2.2, velocity: 0.52, voice: 'piano' },
  { step: 46, freq: NOTE_FREQS.F5, duration: 2.2, velocity: 0.5, voice: 'piano' },
  { step: 47, freq: NOTE_FREQS.E5, duration: 1.6, velocity: 0.44, voice: 'piano' },

  // Bar 13-14: Bbmaj7 -> Csus4 -> C (peaceful resolution)
  { step: 48, freq: NOTE_FREQS.Bb2, duration: 3.4, velocity: 0.32, voice: 'pad' },
  { step: 48, freq: NOTE_FREQS.F3, duration: 3.4, velocity: 0.25, voice: 'pad' },
  { step: 48, freq: NOTE_FREQS.D5, duration: 2.0, velocity: 0.5, voice: 'piano' },
  { step: 50, freq: NOTE_FREQS.C5, duration: 1.6, velocity: 0.45, voice: 'piano' },
  { step: 52, freq: NOTE_FREQS.Bb4, duration: 1.6, velocity: 0.42, voice: 'piano' },
  { step: 54, freq: NOTE_FREQS.A4, duration: 1.9, velocity: 0.44, voice: 'piano' },

  { step: 56, freq: NOTE_FREQS.C3, duration: 3.5, velocity: 0.33, voice: 'pad' },
  { step: 56, freq: NOTE_FREQS.G3, duration: 3.5, velocity: 0.24, voice: 'pad' },
  { step: 56, freq: NOTE_FREQS.C3, duration: 1.6, velocity: 0.38, voice: 'piano' },
  { step: 57, freq: NOTE_FREQS.G3, duration: 1.4, velocity: 0.32, voice: 'piano' },
  { step: 58, freq: NOTE_FREQS.E4, duration: 1.8, velocity: 0.38, voice: 'piano' },
  { step: 60, freq: NOTE_FREQS.G4, duration: 2.0, velocity: 0.45, voice: 'piano' },
  { step: 62, freq: NOTE_FREQS.A4, duration: 1.7, velocity: 0.42, voice: 'piano' },
  { step: 63, freq: NOTE_FREQS.G4, duration: 1.5, velocity: 0.36, voice: 'piano' },
];

const STEP_DURATION_SEC = 0.46;
const TOTAL_STEPS = 64;

export class RomanticMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private timerId: number | null = null;
  private currentStep = 0;
  private nextNoteTime = 0;
  private isPlayingState = false;
  private volume = 0.65;

  private customAudio: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;

  public setCustomAudio(dataUrl: string | null): void {
    const wasPlaying = this.isPlayingState;
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.src = '';
      this.customAudio = null;
    }
    this.customAudioUrl = dataUrl;
    if (dataUrl) {
      const audio = new Audio(dataUrl);
      audio.loop = true;
      audio.volume = this.volume;
      this.customAudio = audio;
    }
    if (wasPlaying) {
      this.stop();
      void this.play();
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.55,
        this.ctx.currentTime,
        0.08
      );
    }
    if (this.customAudio) {
      this.customAudio.volume = this.volume;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlayingState;
  }

  private ensureAudioContext(): void {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.volume * 0.55;

    // Gentle warm room impulse response for lush piano bloom
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 2.6);
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.4);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.42;

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.78;

    dryGain.connect(masterGain);
    convolver.connect(wetGain);
    wetGain.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.reverbNode = convolver;
  }

  private triggerNote(event: NoteEvent, time: number): void {
    if (!this.ctx || !this.masterGain || !this.reverbNode) return;
    const ctx = this.ctx;

    if (event.voice === 'piano') {
      // Soft felt-piano synthesis: warm triangle + soft sine harmonic + low-pass envelope
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const noteGain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(event.freq, time);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(event.freq * 2, time);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = 0.14;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, time);
      filter.frequency.exponentialRampToValueAtTime(420, time + event.duration);

      const peak = event.velocity * 0.28;
      noteGain.gain.setValueAtTime(0.0001, time);
      noteGain.gain.linearRampToValueAtTime(peak, time + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(
        peak * 0.35,
        time + event.duration * 0.45
      );
      noteGain.gain.exponentialRampToValueAtTime(0.0001, time + event.duration);

      osc1.connect(filter);
      osc2.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(noteGain);

      noteGain.connect(this.masterGain);
      noteGain.connect(this.reverbNode);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + event.duration + 0.05);
      osc2.stop(time + event.duration + 0.05);
    } else {
      // Lush ambient string pad
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const padGain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(event.freq, time);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(event.freq * 1.003, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, time);

      const peak = event.velocity * 0.18;
      padGain.gain.setValueAtTime(0.0001, time);
      padGain.gain.linearRampToValueAtTime(peak, time + 0.75);
      padGain.gain.setValueAtTime(peak * 0.85, time + event.duration - 0.8);
      padGain.gain.exponentialRampToValueAtTime(0.0001, time + event.duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(padGain);

      padGain.connect(this.reverbNode);
      padGain.connect(this.masterGain);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + event.duration + 0.1);
      osc2.stop(time + event.duration + 0.1);
    }
  }

  private scheduler = (): void => {
    if (!this.ctx || !this.isPlayingState) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.25) {
      const notes = BALLAD_SEQUENCE.filter((n) => n.step === this.currentStep);
      for (const note of notes) {
        this.triggerNote(note, this.nextNoteTime);
      }
      this.nextNoteTime += STEP_DURATION_SEC;
      this.currentStep = (this.currentStep + 1) % TOTAL_STEPS;
    }
  };

  public async play(): Promise<void> {
    if (this.isPlayingState) return;
    this.isPlayingState = true;

    if (this.customAudio && this.customAudioUrl) {
      try {
        this.customAudio.volume = this.volume;
        await this.customAudio.play();
        return;
      } catch {
        // Fallback to built-in ballad if custom audio fails
      }
    }

    this.ensureAudioContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.scheduler();
    this.timerId = window.setInterval(this.scheduler, 100);
  }

  public stop(): void {
    this.isPlayingState = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
