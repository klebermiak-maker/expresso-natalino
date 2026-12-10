export type MusicTrack = 'none' | 'race' | 'garage';

interface NoteStep {
  melody: number | null; // MIDI note number (null = rest)
  bass?: number | null;
  chord?: number[]; // Optional harmony/arpeggio notes
  dur: number; // Duration in beats
  sleighBell?: boolean;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Upbeat "Jingle Bells" sleigh-ride loop (Key of G Major, 136 BPM)
// MIDI reference: G4=67, A4=69, B4=71, C5=72, D5=74, E5=76, G3=55, A3=57, B3=59, C4=60, D4=62
const RACE_TRACK_STEPS: NoteStep[] = [
  // "Jin-gle bells,"
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, bass: 55, dur: 2, sleighBell: true },
  // "Jin-gle bells,"
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, bass: 55, dur: 2, sleighBell: true },
  // "Jin-gle all the way!"
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 74, bass: 62, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1.5, sleighBell: true },
  { melody: 69, bass: 59, dur: 0.5 },
  { melody: 71, bass: 55, dur: 4, sleighBell: true },

  // "Oh what fun it is to ride"
  { melody: 72, bass: 60, dur: 1, sleighBell: true },
  { melody: 72, bass: 55, dur: 1, sleighBell: true },
  { melody: 72, bass: 60, dur: 1.5, sleighBell: true },
  { melody: 72, bass: 55, dur: 0.5 },
  { melody: 72, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 59, dur: 0.5 },
  { melody: 71, bass: 55, dur: 0.5 },
  // "in a one-horse o-pen sleigh! Hey!"
  { melody: 71, bass: 57, dur: 1, sleighBell: true },
  { melody: 69, bass: 62, dur: 1, sleighBell: true },
  { melody: 69, bass: 57, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 69, bass: 62, dur: 2, sleighBell: true },
  { melody: 74, bass: 50, dur: 2, sleighBell: true },

  // Repeat second half with triumphant ending: "Jin-gle bells, jin-gle bells,"
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, bass: 55, dur: 2, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, bass: 55, dur: 2, sleighBell: true },
  // "Jin-gle all the way!"
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 74, bass: 62, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1.5, sleighBell: true },
  { melody: 69, bass: 59, dur: 0.5 },
  { melody: 71, bass: 55, dur: 4, sleighBell: true },

  // "Oh what fun it is to ride in a one-horse o-pen sleigh!"
  { melody: 72, bass: 60, dur: 1, sleighBell: true },
  { melody: 72, bass: 55, dur: 1, sleighBell: true },
  { melody: 72, bass: 60, dur: 1.5, sleighBell: true },
  { melody: 72, bass: 55, dur: 0.5 },
  { melody: 72, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 59, dur: 0.5 },
  { melody: 71, bass: 55, dur: 0.5 },
  { melody: 74, bass: 62, dur: 1, sleighBell: true },
  { melody: 74, bass: 57, dur: 1, sleighBell: true },
  { melody: 72, bass: 62, dur: 1, sleighBell: true },
  { melody: 69, bass: 50, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 4, sleighBell: true },
];

// Cozy Workshop Music-Box "We Wish You a Merry Christmas" (Key of C Major, 3/4 waltz, 104 BPM)
// MIDI: G4=67, A4=69, B4=71, C5=72, D5=74, E5=76, F5=77, G5=79
const GARAGE_TRACK_STEPS: NoteStep[] = [
  // "We wish you a Mer-ry Christ-mas,"
  { melody: 67, bass: 48, chord: [60, 64], dur: 1 },
  { melody: 72, bass: 48, chord: [60, 64, 67], dur: 1 },
  { melody: 72, chord: [60, 64], dur: 0.5 },
  { melody: 74, dur: 0.5 },
  { melody: 72, chord: [60, 64], dur: 0.5 },
  { melody: 71, dur: 0.5 },
  { melody: 69, bass: 53, chord: [57, 60, 65], dur: 1 },
  { melody: 69, chord: [57, 60], dur: 1 },
  // "We wish you a Mer-ry Christ-mas,"
  { melody: 69, dur: 1 },
  { melody: 74, bass: 50, chord: [57, 62, 66], dur: 1 },
  { melody: 74, chord: [57, 62], dur: 0.5 },
  { melody: 76, dur: 0.5 },
  { melody: 74, chord: [57, 62], dur: 0.5 },
  { melody: 72, dur: 0.5 },
  { melody: 71, bass: 55, chord: [59, 62, 67], dur: 1 },
  { melody: 67, chord: [59, 62], dur: 1 },
  // "We wish you a Mer-ry Christ-mas,"
  { melody: 67, dur: 1 },
  { melody: 76, bass: 52, chord: [59, 64, 68], dur: 1 },
  { melody: 76, chord: [59, 64], dur: 0.5 },
  { melody: 77, dur: 0.5 },
  { melody: 76, chord: [59, 64], dur: 0.5 },
  { melody: 74, dur: 0.5 },
  { melody: 72, bass: 57, chord: [60, 64, 69], dur: 1 },
  { melody: 69, chord: [60, 64], dur: 1 },
  // "and a Hap-py New Year!"
  { melody: 67, bass: 53, chord: [57, 60], dur: 0.5 },
  { melody: 67, dur: 0.5 },
  { melody: 69, bass: 53, chord: [57, 60, 65], dur: 1 },
  { melody: 74, bass: 55, chord: [59, 62, 67], dur: 1 },
  { melody: 71, bass: 55, chord: [59, 62], dur: 1 },
  { melody: 72, bass: 48, chord: [60, 64, 67], dur: 2 },
  // Gentle rest beat with shimmer before looping
  { melody: null, chord: [64, 67, 72], dur: 1 },
];

class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private musicMuted = false;
  private currentTrack: MusicTrack = 'none';
  private musicDucked = false;
  private tempoMultiplier = 1.0;

  // Lookahead scheduler state
  private schedulerId: number | null = null;
  private nextNoteTime = 0;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 1;
      master.connect(ctx.destination);
      this.masterGain = master;

      const music = ctx.createGain();
      music.gain.value = this.computeMusicGain();
      music.connect(master);
      this.musicGain = music;

      const sfx = ctx.createGain();
      sfx.gain.value = 0.92;
      sfx.connect(master);
      this.sfxGain = sfx;

      this.noiseBuffer = this.createNoiseBuffer(ctx);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private computeMusicGain(): number {
    if (this.muted || this.musicMuted || this.currentTrack === 'none') return 0;
    const base = this.currentTrack === 'race' ? 0.24 : 0.22;
    return this.musicDucked ? base * 0.34 : base;
  }

  private applyGainLevels(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.computeMusicGain(), now, 0.08);
  }

  // ==================== PUBLIC SETTINGS & MUSIC ====================

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.currentTrack !== 'none' && !this.muted && !this.musicMuted) {
      this.startSchedulerIfNeeded();
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    this.applyGainLevels();
    if (this.muted) {
      this.stopScheduler();
    } else if (this.currentTrack !== 'none' && !this.musicMuted) {
      this.startSchedulerIfNeeded();
    }
  }

  public setMusicMuted(m: boolean): void {
    this.musicMuted = m;
    this.applyGainLevels();
    if (this.musicMuted) {
      this.stopScheduler();
    } else if (this.currentTrack !== 'none' && !this.muted) {
      this.startSchedulerIfNeeded();
    }
  }

  public setMusicTempoMultiplier(mult: number): void {
    this.tempoMultiplier = Math.max(0.55, Math.min(1.3, mult));
  }

  public setMusicTrack(track: MusicTrack, ducked = false): void {
    const trackChanged = track !== this.currentTrack;
    this.currentTrack = track;
    this.musicDucked = ducked;

    if (track === 'none') {
      this.applyGainLevels();
      this.stopScheduler();
      return;
    }

    if (trackChanged) {
      this.stepIndex = 0;
      if (this.ctx) {
        this.nextNoteTime = this.ctx.currentTime + 0.06;
      }
    }

    this.applyGainLevels();
    if (!this.muted && !this.musicMuted) {
      this.startSchedulerIfNeeded();
    }
  }

  private startSchedulerIfNeeded(): void {
    if (this.schedulerId !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.nextNoteTime = Math.max(this.nextNoteTime, ctx.currentTime + 0.05);
    this.schedulerId = window.setInterval(() => this.scheduleMusicWindow(), 45);
  }

  private stopScheduler(): void {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private scheduleMusicWindow(): void {
    if (!this.ctx || !this.musicGain || this.muted || this.musicMuted || this.currentTrack === 'none') {
      return;
    }
    if (this.ctx.state !== 'running') {
      // Keep nextNoteTime synced until browser unlocks audio on gesture
      this.nextNoteTime = this.ctx.currentTime + 0.06;
      return;
    }

    const steps = this.currentTrack === 'race' ? RACE_TRACK_STEPS : GARAGE_TRACK_STEPS;
    const baseBpm = this.currentTrack === 'race' ? 136 : 104;
    const effectiveBpm =
      this.currentTrack === 'race' ? baseBpm * this.tempoMultiplier : baseBpm;
    const secPerBeat = 60 / effectiveBpm;

    const lookaheadSec = 0.16;
    while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
      const step = steps[this.stepIndex % steps.length];
      const durSec = step.dur * secPerBeat;
      this.playMusicStep(step, this.nextNoteTime, durSec, this.currentTrack);
      this.nextNoteTime += durSec;
      this.stepIndex = (this.stepIndex + 1) % steps.length;
    }
  }

  private playMusicStep(
    step: NoteStep,
    time: number,
    durSec: number,
    track: MusicTrack,
  ): void {
    const ctx = this.ctx;
    const dest = this.musicGain;
    if (!ctx || !dest) return;

    // 1. Lead melody voice (festive celesta for race, warm music-box for garage)
    if (step.melody !== null) {
      const freq = midiToFreq(step.melody);
      const isRace = track === 'race';
      this.scheduleBellNote(
        ctx,
        dest,
        freq,
        time,
        Math.min(durSec * 0.94, isRace ? 0.65 : 0.95),
        isRace ? 0.32 : 0.28,
        isRace ? 'triangle' : 'sine',
      );
    }

    // 2. Warm bass accompaniment
    if (step.bass !== undefined && step.bass !== null) {
      const bassFreq = midiToFreq(step.bass);
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, time);

      const noteLen = Math.min(durSec * 0.9, 0.55);
      gain.gain.setValueAtTime(0.0008, time);
      gain.gain.linearRampToValueAtTime(0.28, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + noteLen);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + noteLen + 0.02);
    }

    // 3. Soft cozy workshop chord tones (garage music-box accompaniment)
    if (step.chord && step.chord.length > 0) {
      step.chord.forEach((midi, idx) => {
        const start = time + idx * 0.025;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(midiToFreq(midi), start);

        const len = Math.min(durSec * 1.15, 0.72);
        gain.gain.setValueAtTime(0.0006, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0006, start + len);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + len + 0.02);
      });
    }

    // 4. Crisp rhythmic sleigh-bell jingle on race track
    if (step.sleighBell && track === 'race') {
      this.scheduleSleighBellShake(ctx, dest, time, 0.14);
    }
  }

  private scheduleBellNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    time: number,
    duration: number,
    volume: number,
    wave: OscillatorType,
  ): void {
    // Fundamental tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0008, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.02);

    // Subtle crystalline bell harmonic (2x octave shimmer)
    const harm = ctx.createOscillator();
    const hGain = ctx.createGain();
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, time);
    hGain.gain.setValueAtTime(0.0004, time);
    hGain.gain.linearRampToValueAtTime(volume * 0.24, time + 0.008);
    hGain.gain.exponentialRampToValueAtTime(0.0004, time + duration * 0.55);
    harm.connect(hGain);
    hGain.connect(dest);
    harm.start(time);
    harm.stop(time + duration * 0.6 + 0.02);
  }

  private scheduleSleighBellShake(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    volume: number,
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(6400, time);
    filter.Q.setValueAtTime(3.2, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0008, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.095);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.11);
  }

  // ==================== SOUND EFFECTS (SFX) ====================

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    endFreq?: number,
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playFilteredNoise(
    duration: number,
    filterType: BiquadFilterType,
    startFreq: number,
    endFreq: number,
    volume: number,
    delay = 0,
    q = 1.5,
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer) return;

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, now);
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playStartRace(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.scheduleSleighBellShake(ctx, this.sfxGain, now, 0.22);
    this.scheduleSleighBellShake(ctx, this.sfxGain, now + 0.11, 0.26);
    this.playTone(587.33, 0.12, 'triangle', 0.14, 0.04);
    this.playTone(783.99, 0.14, 'triangle', 0.15, 0.13);
    this.playTone(1174.66, 0.28, 'sine', 0.16, 0.22);
  }

  public playGift(isGolden = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    if (isGolden) {
      this.scheduleSleighBellShake(ctx, this.sfxGain, ctx.currentTime, 0.22);
      this.playTone(784, 0.14, 'triangle', 0.15, 0);
      this.playTone(1046.5, 0.16, 'triangle', 0.15, 0.06);
      this.playTone(1318.5, 0.22, 'sine', 0.16, 0.12);
      this.playTone(1567.98, 0.28, 'sine', 0.14, 0.18);
    } else {
      this.playTone(880, 0.1, 'sine', 0.11, 0);
      this.playTone(1174.66, 0.14, 'triangle', 0.11, 0.045);
    }
  }

  public playJump(): void {
    this.playTone(250, 0.22, 'sine', 0.12, 0, 640);
    this.playFilteredNoise(0.16, 'bandpass', 1800, 4200, 0.08, 0, 2.2);
  }

  public playLaneShift(): void {
    this.playFilteredNoise(0.08, 'bandpass', 1400, 2800, 0.065, 0, 2.0);
    this.playTone(430, 0.06, 'sine', 0.045, 0, 540);
  }

  public playTurbo(): void {
    this.playFilteredNoise(0.38, 'bandpass', 600, 3200, 0.14, 0, 1.4);
    this.playTone(220, 0.36, 'sawtooth', 0.075, 0, 720);
    this.playTone(523.25, 0.26, 'triangle', 0.1, 0.05, 1046.5);
    this.playTone(659.25, 0.3, 'sine', 0.1, 0.1, 1318.5);
  }

  public playHit(shielded = false): void {
    if (shielded) {
      this.playTone(660, 0.22, 'triangle', 0.14, 0, 310);
      this.playTone(1320, 0.18, 'sine', 0.1, 0.03, 880);
    } else {
      this.playFilteredNoise(0.24, 'lowpass', 950, 180, 0.24, 0, 1.0);
      this.playTone(165, 0.28, 'sawtooth', 0.14, 0, 62);
    }
  }

  public playPortalEnter(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'sine', 0.12, idx * 0.055);
    });
  }

  public playBnccCorrect(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && this.sfxGain) {
      this.scheduleSleighBellShake(ctx, this.sfxGain, ctx.currentTime + 0.16, 0.24);
    }
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.13, i * 0.068);
    });
  }

  public playBnccWrong(): void {
    this.playTone(330, 0.18, 'triangle', 0.11, 0, 260);
    this.playTone(246.94, 0.26, 'sine', 0.11, 0.14, 196);
  }

  public playLapComplete(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && this.sfxGain) {
      this.scheduleSleighBellShake(ctx, this.sfxGain, ctx.currentTime, 0.25);
      this.scheduleSleighBellShake(ctx, this.sfxGain, ctx.currentTime + 0.18, 0.28);
    }
    const fanfare = [587.33, 739.99, 880, 1174.66];
    fanfare.forEach((n, i) => {
      this.playTone(n, 0.3, 'triangle', 0.14, i * 0.08);
    });
  }

  public playGameOver(): void {
    const cadence = [523.25, 493.88, 440, 392];
    cadence.forEach((n, i) => {
      this.playTone(n, 0.3, 'triangle', 0.11, i * 0.11);
    });
  }

  public playPurchase(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && this.sfxGain) {
      this.scheduleSleighBellShake(ctx, this.sfxGain, ctx.currentTime + 0.05, 0.18);
    }
    this.playTone(659.25, 0.12, 'triangle', 0.13, 0);
    this.playTone(880, 0.14, 'triangle', 0.13, 0.06);
    this.playTone(1318.5, 0.26, 'sine', 0.14, 0.12);
  }

  public playEquip(): void {
    this.playTone(587.33, 0.08, 'sine', 0.09, 0);
    this.playTone(880, 0.12, 'triangle', 0.09, 0.045);
  }

  public playClockSlowMo(): void {
    this.playTone(1046.5, 0.18, 'sine', 0.13, 0);
    this.playTone(783.99, 0.24, 'triangle', 0.12, 0.06, 523.25);
    this.playTone(659.25, 0.48, 'sine', 0.13, 0.12, 261.63);
  }

  public playClockResume(): void {
    this.playTone(392, 0.14, 'sine', 0.09, 0, 587.33);
    this.playTone(587.33, 0.18, 'triangle', 0.09, 0.07, 783.99);
  }
}

export const soundEngine = new ProceduralSoundEngine();
