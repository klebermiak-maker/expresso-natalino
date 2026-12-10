export type MusicMode = 'none' | 'race' | 'garage';

export type SongId =
  | 'jingle_bells'
  | 'deck_the_halls'
  | 'joy_to_the_world'
  | 'we_wish'
  | 'silent_night';

interface NoteStep {
  melody: number | null; // MIDI note number (null = rest)
  harmony?: number | null; // Optional counter-melody bell voice
  bass?: number | null;
  chord?: number[]; // Optional accompaniment chord/arpeggio
  dur: number; // Duration in beats
  sleighBell?: boolean;
}

interface SongDefinition {
  id: SongId;
  title: string;
  mode: 'race' | 'garage';
  bpm: number;
  leadWave: OscillatorType;
  steps: NoteStep[];
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 1. Race Track: "Jingle Bells" (Key of G Major, 136 BPM)
const JINGLE_BELLS_STEPS: NoteStep[] = [
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, harmony: 67, bass: 55, dur: 2, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, harmony: 67, bass: 55, dur: 2, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 74, bass: 62, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1.5, sleighBell: true },
  { melody: 69, bass: 59, dur: 0.5 },
  { melody: 71, harmony: 67, bass: 55, dur: 4, sleighBell: true },

  { melody: 72, bass: 60, dur: 1, sleighBell: true },
  { melody: 72, bass: 55, dur: 1, sleighBell: true },
  { melody: 72, bass: 60, dur: 1.5, sleighBell: true },
  { melody: 72, bass: 55, dur: 0.5 },
  { melody: 72, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 59, dur: 0.5 },
  { melody: 71, bass: 55, dur: 0.5 },
  { melody: 71, bass: 57, dur: 1, sleighBell: true },
  { melody: 69, bass: 62, dur: 1, sleighBell: true },
  { melody: 69, bass: 57, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 69, harmony: 66, bass: 62, dur: 2, sleighBell: true },
  { melody: 74, harmony: 69, bass: 50, dur: 2, sleighBell: true },

  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, harmony: 67, bass: 55, dur: 2, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 71, bass: 62, dur: 1, sleighBell: true },
  { melody: 71, harmony: 67, bass: 55, dur: 2, sleighBell: true },
  { melody: 71, bass: 55, dur: 1, sleighBell: true },
  { melody: 74, bass: 62, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1.5, sleighBell: true },
  { melody: 69, bass: 59, dur: 0.5 },
  { melody: 71, harmony: 67, bass: 55, dur: 4, sleighBell: true },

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
  { melody: 67, harmony: 62, bass: 55, dur: 4, sleighBell: true },
];

// 2. Race Track: "Deck the Halls" (Key of F Major, 132 BPM)
// MIDI: C4=60, D4=62, E4=64, F4=65, G4=67, A4=69, Bb4=70, C5=72, D5=74
const DECK_THE_HALLS_STEPS: NoteStep[] = [
  // "Deck the halls with boughs of hol-ly,"
  { melody: 72, harmony: 69, bass: 53, dur: 1.5, sleighBell: true },
  { melody: 70, bass: 60, dur: 0.5 },
  { melody: 69, bass: 53, dur: 1, sleighBell: true },
  { melody: 67, bass: 60, dur: 1, sleighBell: true },
  { melody: 65, bass: 53, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1, sleighBell: true },
  { melody: 69, bass: 57, dur: 1, sleighBell: true },
  { melody: 65, bass: 53, dur: 1, sleighBell: true },
  // "Fa la la la la, la la la la!"
  { melody: 67, bass: 55, dur: 0.5, sleighBell: true },
  { melody: 69, dur: 0.5 },
  { melody: 70, bass: 58, dur: 0.5, sleighBell: true },
  { melody: 67, dur: 0.5 },
  { melody: 69, harmony: 65, bass: 60, dur: 1.5, sleighBell: true },
  { melody: 67, dur: 0.5 },
  { melody: 65, bass: 60, dur: 1, sleighBell: true },
  { melody: 64, bass: 48, dur: 1, sleighBell: true },
  { melody: 65, harmony: 60, bass: 53, dur: 2, sleighBell: true },

  // "'Tis the sea-son to be jol-ly,"
  { melody: 72, harmony: 69, bass: 53, dur: 1.5, sleighBell: true },
  { melody: 70, bass: 60, dur: 0.5 },
  { melody: 69, bass: 53, dur: 1, sleighBell: true },
  { melody: 67, bass: 60, dur: 1, sleighBell: true },
  { melody: 65, bass: 53, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1, sleighBell: true },
  { melody: 69, bass: 57, dur: 1, sleighBell: true },
  { melody: 65, bass: 53, dur: 1, sleighBell: true },
  // "Fa la la la la, la la la la!"
  { melody: 67, bass: 55, dur: 0.5, sleighBell: true },
  { melody: 69, dur: 0.5 },
  { melody: 70, bass: 58, dur: 0.5, sleighBell: true },
  { melody: 67, dur: 0.5 },
  { melody: 69, harmony: 65, bass: 60, dur: 1.5, sleighBell: true },
  { melody: 67, dur: 0.5 },
  { melody: 65, bass: 60, dur: 1, sleighBell: true },
  { melody: 64, bass: 48, dur: 1, sleighBell: true },
  { melody: 65, harmony: 60, bass: 53, dur: 2, sleighBell: true },

  // "Don we now our gay ap-pa-rel,"
  { melody: 67, bass: 60, dur: 1.5, sleighBell: true },
  { melody: 69, dur: 0.5 },
  { melody: 70, bass: 58, dur: 1, sleighBell: true },
  { melody: 67, bass: 60, dur: 1, sleighBell: true },
  { melody: 69, bass: 53, dur: 1.5, sleighBell: true },
  { melody: 70, dur: 0.5 },
  { melody: 72, harmony: 69, bass: 53, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1, sleighBell: true },
  // "Fa la la, la la la, la la la!"
  { melody: 69, bass: 57, dur: 0.5, sleighBell: true },
  { melody: 71, dur: 0.5 },
  { melody: 72, bass: 60, dur: 1, sleighBell: true },
  { melody: 74, bass: 55, dur: 0.5, sleighBell: true },
  { melody: 76, dur: 0.5 },
  { melody: 77, harmony: 72, bass: 53, dur: 1, sleighBell: true },
  { melody: 76, bass: 60, dur: 1, sleighBell: true },
  { melody: 74, bass: 55, dur: 1, sleighBell: true },
  { melody: 72, harmony: 67, bass: 48, dur: 2, sleighBell: true },

  // "Troll the an-cient Yule-tide ca-rol, Fa la la la la, la la la la!"
  { melody: 72, harmony: 69, bass: 53, dur: 1.5, sleighBell: true },
  { melody: 70, dur: 0.5 },
  { melody: 69, bass: 53, dur: 1, sleighBell: true },
  { melody: 67, bass: 60, dur: 1, sleighBell: true },
  { melody: 65, bass: 53, dur: 1, sleighBell: true },
  { melody: 67, bass: 55, dur: 1, sleighBell: true },
  { melody: 69, bass: 57, dur: 1, sleighBell: true },
  { melody: 65, bass: 53, dur: 1, sleighBell: true },
  { melody: 74, bass: 58, dur: 0.5, sleighBell: true },
  { melody: 74, dur: 0.5 },
  { melody: 74, bass: 58, dur: 0.5, sleighBell: true },
  { melody: 74, dur: 0.5 },
  { melody: 72, harmony: 69, bass: 53, dur: 1.5, sleighBell: true },
  { melody: 70, dur: 0.5 },
  { melody: 69, bass: 60, dur: 1, sleighBell: true },
  { melody: 67, bass: 48, dur: 1, sleighBell: true },
  { melody: 65, harmony: 60, bass: 53, dur: 2, sleighBell: true },
];

// 3. Race Track: "Joy to the World" (Key of D Major, 126 BPM)
// MIDI: D4=62, E4=64, F#4=66, G4=67, A4=69, B4=71, C#5=73, D5=74
const JOY_TO_WORLD_STEPS: NoteStep[] = [
  // "Joy to the world, the Lord is come!"
  { melody: 74, harmony: 69, bass: 50, dur: 1, sleighBell: true },
  { melody: 73, bass: 57, dur: 0.75, sleighBell: true },
  { melody: 71, dur: 0.25 },
  { melody: 69, harmony: 66, bass: 50, dur: 1.5, sleighBell: true },
  { melody: 67, bass: 55, dur: 0.5 },
  { melody: 66, bass: 50, dur: 1, sleighBell: true },
  { melody: 64, bass: 57, dur: 1, sleighBell: true },
  { melody: 62, harmony: 66, bass: 50, dur: 1.5, sleighBell: true },
  { melody: 69, bass: 57, dur: 0.5 },
  // "Let earth re-ceive her King!"
  { melody: 71, harmony: 67, bass: 55, dur: 1.5, sleighBell: true },
  { melody: 71, dur: 0.5 },
  { melody: 73, harmony: 69, bass: 57, dur: 1.5, sleighBell: true },
  { melody: 73, dur: 0.5 },
  { melody: 74, harmony: 69, bass: 50, dur: 2, sleighBell: true },
  // "Let ev-'ry heart pre-pare Him room,"
  { melody: 74, bass: 50, dur: 0.5 },
  { melody: 74, dur: 0.5 },
  { melody: 73, bass: 57, dur: 0.5, sleighBell: true },
  { melody: 71, dur: 0.5 },
  { melody: 69, bass: 50, dur: 0.5, sleighBell: true },
  { melody: 69, dur: 0.25 },
  { melody: 67, dur: 0.25 },
  { melody: 66, bass: 50, dur: 1, sleighBell: true },
  { melody: 74, bass: 50, dur: 0.5 },
  { melody: 74, dur: 0.5 },
  { melody: 73, bass: 57, dur: 0.5, sleighBell: true },
  { melody: 71, dur: 0.5 },
  { melody: 69, bass: 50, dur: 0.5, sleighBell: true },
  { melody: 69, dur: 0.25 },
  { melody: 67, dur: 0.25 },
  { melody: 66, bass: 50, dur: 1, sleighBell: true },
  // "And hea-ven and na-ture sing!"
  { melody: 66, bass: 50, dur: 0.5, sleighBell: true },
  { melody: 66, dur: 0.5 },
  { melody: 66, bass: 50, dur: 0.5, sleighBell: true },
  { melody: 66, dur: 0.25 },
  { melody: 67, dur: 0.25 },
  { melody: 69, harmony: 66, bass: 50, dur: 1.5, sleighBell: true },
  { melody: 67, dur: 0.25 },
  { melody: 66, dur: 0.25 },
  { melody: 64, bass: 57, dur: 0.5, sleighBell: true },
  { melody: 64, dur: 0.5 },
  { melody: 64, bass: 57, dur: 0.5, sleighBell: true },
  { melody: 64, dur: 0.25 },
  { melody: 66, dur: 0.25 },
  { melody: 67, harmony: 64, bass: 55, dur: 1.5, sleighBell: true },
  { melody: 66, dur: 0.25 },
  { melody: 64, dur: 0.25 },
  // "And hea-ven, and hea-ven and na-ture sing!"
  { melody: 62, bass: 50, dur: 0.5, sleighBell: true },
  { melody: 74, harmony: 69, dur: 1 },
  { melody: 71, bass: 55, dur: 0.5, sleighBell: true },
  { melody: 69, bass: 50, dur: 0.75, sleighBell: true },
  { melody: 67, dur: 0.25 },
  { melody: 66, bass: 50, dur: 0.5, sleighBell: true },
  { melody: 67, dur: 0.5 },
  { melody: 66, bass: 57, dur: 1, sleighBell: true },
  { melody: 64, bass: 57, dur: 1, sleighBell: true },
  { melody: 62, harmony: 66, bass: 50, dur: 3, sleighBell: true },
];

// 4. Garage Workshop: "We Wish You a Merry Christmas" (Key of C Major, 104 BPM)
const WE_WISH_STEPS: NoteStep[] = [
  { melody: 67, bass: 48, chord: [60, 64], dur: 1 },
  { melody: 72, bass: 48, chord: [60, 64, 67], dur: 1 },
  { melody: 72, chord: [60, 64], dur: 0.5 },
  { melody: 74, dur: 0.5 },
  { melody: 72, chord: [60, 64], dur: 0.5 },
  { melody: 71, dur: 0.5 },
  { melody: 69, bass: 53, chord: [57, 60, 65], dur: 1 },
  { melody: 69, chord: [57, 60], dur: 1 },

  { melody: 69, dur: 1 },
  { melody: 74, bass: 50, chord: [57, 62, 66], dur: 1 },
  { melody: 74, chord: [57, 62], dur: 0.5 },
  { melody: 76, dur: 0.5 },
  { melody: 74, chord: [57, 62], dur: 0.5 },
  { melody: 72, dur: 0.5 },
  { melody: 71, bass: 55, chord: [59, 62, 67], dur: 1 },
  { melody: 67, chord: [59, 62], dur: 1 },

  { melody: 67, dur: 1 },
  { melody: 76, bass: 52, chord: [59, 64, 68], dur: 1 },
  { melody: 76, chord: [59, 64], dur: 0.5 },
  { melody: 77, dur: 0.5 },
  { melody: 76, chord: [59, 64], dur: 0.5 },
  { melody: 74, dur: 0.5 },
  { melody: 72, bass: 57, chord: [60, 64, 69], dur: 1 },
  { melody: 69, chord: [60, 64], dur: 1 },

  { melody: 67, bass: 53, chord: [57, 60], dur: 0.5 },
  { melody: 67, dur: 0.5 },
  { melody: 69, bass: 53, chord: [57, 60, 65], dur: 1 },
  { melody: 74, bass: 55, chord: [59, 62, 67], dur: 1 },
  { melody: 71, bass: 55, chord: [59, 62], dur: 1 },
  { melody: 72, bass: 48, chord: [60, 64, 67], dur: 2 },
  { melody: null, chord: [64, 67, 72], dur: 1 },
];

// 5. Garage Workshop: "Noite Feliz (Silent Night)" (Key of Bb Major, 84 BPM)
// MIDI: Bb3=58, C4=60, D4=62, Eb4=63, F4=65, G4=67, A4=69, Bb4=70, C5=72, D5=74, Eb5=75, F5=77
const SILENT_NIGHT_STEPS: NoteStep[] = [
  // "Noi-te fe-liz,"
  { melody: 65, bass: 46, chord: [58, 62], dur: 1.5 },
  { melody: 67, dur: 0.5 },
  { melody: 65, chord: [58, 62], dur: 1 },
  { melody: 62, bass: 46, chord: [58, 62, 65], dur: 3 },
  // "Noi-te fe-liz!"
  { melody: 65, bass: 46, chord: [58, 62], dur: 1.5 },
  { melody: 67, dur: 0.5 },
  { melody: 65, chord: [58, 62], dur: 1 },
  { melody: 62, bass: 46, chord: [58, 62, 65], dur: 3 },
  // "Ó Se-nhor, Deus de a-mor,"
  { melody: 72, bass: 53, chord: [60, 65, 69], dur: 2 },
  { melody: 72, chord: [60, 65], dur: 1 },
  { melody: 69, bass: 53, chord: [60, 65, 69], dur: 3 },
  { melody: 70, bass: 46, chord: [58, 62, 65], dur: 2 },
  { melody: 70, chord: [58, 62], dur: 1 },
  { melody: 65, bass: 46, chord: [58, 62, 65], dur: 3 },
  // "Po-bre-zi-nho nas-ceu em Be-lém!"
  { melody: 67, bass: 51, chord: [58, 63, 67], dur: 2 },
  { melody: 67, chord: [58, 63], dur: 1 },
  { melody: 70, bass: 51, chord: [58, 63, 67], dur: 1.5 },
  { melody: 69, dur: 0.5 },
  { melody: 67, chord: [58, 63], dur: 1 },
  { melody: 65, bass: 46, chord: [58, 62, 65], dur: 1.5 },
  { melody: 67, dur: 0.5 },
  { melody: 65, chord: [58, 62], dur: 1 },
  { melody: 62, bass: 46, chord: [58, 62, 65], dur: 3 },
  // "Eis na la-pa Je-sus, nos-so bem!"
  { melody: 72, bass: 53, chord: [60, 65, 69], dur: 2 },
  { melody: 72, chord: [60, 65], dur: 1 },
  { melody: 75, bass: 53, chord: [60, 65, 69], dur: 1.5 },
  { melody: 72, dur: 0.5 },
  { melody: 69, chord: [60, 65], dur: 1 },
  { melody: 70, bass: 46, chord: [58, 62, 65], dur: 3 },
  { melody: 74, bass: 46, chord: [58, 62, 65], dur: 3 },
  // "Dor-me em paz, ó Je-sus!"
  { melody: 70, bass: 53, chord: [58, 62], dur: 1 },
  { melody: 65, dur: 1 },
  { melody: 62, dur: 1 },
  { melody: 65, bass: 53, chord: [60, 65, 69], dur: 1.5 },
  { melody: 63, dur: 0.5 },
  { melody: 60, chord: [60, 65], dur: 1 },
  { melody: 58, bass: 46, chord: [58, 62, 65, 70], dur: 3 },
];

const SONGS: SongDefinition[] = [
  {
    id: 'jingle_bells',
    title: 'Jingle Bells',
    mode: 'race',
    bpm: 136,
    leadWave: 'triangle',
    steps: JINGLE_BELLS_STEPS,
  },
  {
    id: 'deck_the_halls',
    title: 'Deck the Halls',
    mode: 'race',
    bpm: 132,
    leadWave: 'triangle',
    steps: DECK_THE_HALLS_STEPS,
  },
  {
    id: 'joy_to_the_world',
    title: 'Joy to the World',
    mode: 'race',
    bpm: 126,
    leadWave: 'triangle',
    steps: JOY_TO_WORLD_STEPS,
  },
  {
    id: 'we_wish',
    title: 'We Wish You a Merry Christmas',
    mode: 'garage',
    bpm: 104,
    leadWave: 'sine',
    steps: WE_WISH_STEPS,
  },
  {
    id: 'silent_night',
    title: 'Noite Feliz',
    mode: 'garage',
    bpm: 84,
    leadWave: 'sine',
    steps: SILENT_NIGHT_STEPS,
  },
];

// Festive ascending C-major pentatonic / sparkle celesta scale for consecutive gift ribbons
const GIFT_STREAK_SCALE_MIDI = [72, 74, 76, 79, 81, 84, 86, 88, 91];

class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private musicMuted = false;
  private currentMode: MusicMode = 'none';
  private raceSongIndex = 0;
  private garageSongIndex = 0;
  private songLoopCount = 0;
  private musicDucked = false;
  private tempoMultiplier = 1.0;

  // Lookahead scheduler state
  private schedulerId: number | null = null;
  private nextNoteTime = 0;
  private stepIndex = 0;
  private lastMagnetSfxMs = 0;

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
      sfx.gain.value = 0.94;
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
    const length = Math.floor(ctx.sampleRate * 0.65);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private getSongsForMode(mode: 'race' | 'garage'): SongDefinition[] {
    return SONGS.filter((s) => s.mode === mode);
  }

  private getActiveSong(): SongDefinition | null {
    if (this.currentMode === 'none') return null;
    const list = this.getSongsForMode(this.currentMode);
    const idx =
      this.currentMode === 'race'
        ? this.raceSongIndex % list.length
        : this.garageSongIndex % list.length;
    return list[idx] ?? null;
  }

  private computeMusicGain(): number {
    if (this.muted || this.musicMuted || this.currentMode === 'none') return 0;
    const base = this.currentMode === 'race' ? 0.24 : 0.22;
    return this.musicDucked ? base * 0.34 : base;
  }

  private applyGainLevels(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.computeMusicGain(), now, 0.08);
  }

  // ==================== PUBLIC SETTINGS & PLAYLIST ====================

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.currentMode !== 'none' && !this.muted && !this.musicMuted) {
      this.startSchedulerIfNeeded();
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    this.applyGainLevels();
    if (this.muted) {
      this.stopScheduler();
    } else if (this.currentMode !== 'none' && !this.musicMuted) {
      this.startSchedulerIfNeeded();
    }
  }

  public setMusicMuted(m: boolean): void {
    this.musicMuted = m;
    this.applyGainLevels();
    if (this.musicMuted) {
      this.stopScheduler();
    } else if (this.currentMode !== 'none' && !this.muted) {
      this.startSchedulerIfNeeded();
    }
  }

  public setMusicTempoMultiplier(mult: number): void {
    this.tempoMultiplier = Math.max(0.55, Math.min(1.3, mult));
  }

  public getCurrentSongTitle(): string {
    const song = this.getActiveSong();
    return song ? song.title : 'Jingle Bells';
  }

  public nextSong(): string {
    if (this.currentMode === 'garage') {
      const list = this.getSongsForMode('garage');
      this.garageSongIndex = (this.garageSongIndex + 1) % list.length;
    } else {
      const list = this.getSongsForMode('race');
      this.raceSongIndex = (this.raceSongIndex + 1) % list.length;
    }
    this.stepIndex = 0;
    this.songLoopCount = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.06;
    }
    this.playEquip();
    return this.getCurrentSongTitle();
  }

  public setMusicTrack(mode: MusicMode, ducked = false): void {
    const modeChanged = mode !== this.currentMode;
    this.currentMode = mode;
    this.musicDucked = ducked;

    if (mode === 'none') {
      this.applyGainLevels();
      this.stopScheduler();
      return;
    }

    if (modeChanged) {
      this.stepIndex = 0;
      this.songLoopCount = 0;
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
    if (
      !this.ctx ||
      !this.musicGain ||
      this.muted ||
      this.musicMuted ||
      this.currentMode === 'none'
    ) {
      return;
    }
    if (this.ctx.state !== 'running') {
      this.nextNoteTime = this.ctx.currentTime + 0.06;
      return;
    }

    const lookaheadSec = 0.16;
    while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
      const song = this.getActiveSong();
      if (!song) break;

      const effectiveBpm =
        song.mode === 'race' ? song.bpm * this.tempoMultiplier : song.bpm;
      const secPerBeat = 60 / effectiveBpm;

      const step = song.steps[this.stepIndex % song.steps.length];
      const durSec = step.dur * secPerBeat;
      this.playMusicStep(step, this.nextNoteTime, durSec, song);
      this.nextNoteTime += durSec;
      this.stepIndex += 1;

      // Auto-rotate seamlessly to the next Christmas song after every 2 loops
      if (this.stepIndex >= song.steps.length) {
        this.stepIndex = 0;
        this.songLoopCount += 1;
        if (this.songLoopCount >= 2) {
          this.songLoopCount = 0;
          if (this.currentMode === 'race') {
            this.raceSongIndex = (this.raceSongIndex + 1) % this.getSongsForMode('race').length;
          } else if (this.currentMode === 'garage') {
            this.garageSongIndex = (this.garageSongIndex + 1) % this.getSongsForMode('garage').length;
          }
        }
      }
    }
  }

  private playMusicStep(
    step: NoteStep,
    time: number,
    durSec: number,
    song: SongDefinition,
  ): void {
    const ctx = this.ctx;
    const dest = this.musicGain;
    if (!ctx || !dest) return;

    const isRace = song.mode === 'race';

    // 1. Lead melody voice
    if (step.melody !== null) {
      const freq = midiToFreq(step.melody);
      this.scheduleBellNote(
        ctx,
        dest,
        freq,
        time,
        Math.min(durSec * 0.94, isRace ? 0.65 : 1.05),
        isRace ? 0.31 : 0.27,
        song.leadWave,
      );
    }

    // 2. Counter-harmony bell shimmer on accented race phrases
    if (step.harmony !== undefined && step.harmony !== null) {
      const freq = midiToFreq(step.harmony);
      this.scheduleBellNote(
        ctx,
        dest,
        freq,
        time,
        Math.min(durSec * 0.88, 0.55),
        0.13,
        'sine',
      );
    }

    // 3. Warm bass accompaniment
    if (step.bass !== undefined && step.bass !== null) {
      const bassFreq = midiToFreq(step.bass);
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, time);

      const noteLen = Math.min(durSec * 0.9, 0.62);
      gain.gain.setValueAtTime(0.0008, time);
      gain.gain.linearRampToValueAtTime(0.26, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + noteLen);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + noteLen + 0.02);
    }

    // 4. Cozy workshop harp/music-box chord arpeggios
    if (step.chord && step.chord.length > 0) {
      step.chord.forEach((midi, idx) => {
        const start = time + idx * 0.03;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(midiToFreq(midi), start);

        const len = Math.min(durSec * 1.15, 0.82);
        gain.gain.setValueAtTime(0.0006, start);
        gain.gain.linearRampToValueAtTime(0.085, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0006, start + len);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + len + 0.02);
      });
    }

    // 5. Rhythmic sleigh-bell jingle on race tracks
    if (step.sleighBell && isRace) {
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

  // Rich, musical gift collection SFX with ascending celesta streak scale,
  // golden harp glissando, ribbon-milestone fanfare, and sleigh-bell sparkles!
  public playGift(isGolden = false, streak = 1): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;

    if (isGolden) {
      // Magical golden harp glissando + radiant sleigh-bell burst
      const glissMidi = [79, 83, 86, 91, 95]; // G5 -> B5 -> D6 -> G6 -> B6
      glissMidi.forEach((midi, idx) => {
        this.scheduleBellNote(
          ctx,
          this.sfxGain!,
          midiToFreq(midi),
          now + idx * 0.048,
          0.32 - idx * 0.02,
          0.16,
          idx < 3 ? 'triangle' : 'sine',
        );
      });
      this.scheduleSleighBellShake(ctx, this.sfxGain, now, 0.25);
      this.scheduleSleighBellShake(ctx, this.sfxGain, now + 0.14, 0.22);
      return;
    }

    // Standard gift: climbs sparkling C-major pentatonic scale as player collects ribbons!
    const clampedStreak = Math.max(1, streak);
    const scaleIdx = Math.min(GIFT_STREAK_SCALE_MIDI.length - 1, (clampedStreak - 1) % GIFT_STREAK_SCALE_MIDI.length);
    const rootMidi = GIFT_STREAK_SCALE_MIDI[scaleIdx];
    const fifthMidi = rootMidi + 7;

    // Crisp gift-wrap ribbon pop + sparkling celesta dyad
    this.playFilteredNoise(0.055, 'highpass', 4800, 7600, 0.06, 0, 1.8);
    this.scheduleBellNote(ctx, this.sfxGain, midiToFreq(rootMidi), now, 0.18, 0.14, 'triangle');
    this.scheduleBellNote(ctx, this.sfxGain, midiToFreq(fifthMidi), now + 0.042, 0.2, 0.11, 'sine');

    // Every 5th consecutive gift in a ribbon plays an extra festive sparkle flourish!
    if (clampedStreak % 5 === 0) {
      this.scheduleSleighBellShake(ctx, this.sfxGain, now + 0.03, 0.22);
      this.scheduleBellNote(ctx, this.sfxGain, midiToFreq(rootMidi + 12), now + 0.085, 0.28, 0.14, 'sine');
    } else if (clampedStreak % 2 === 0) {
      this.scheduleSleighBellShake(ctx, this.sfxGain, now + 0.02, 0.09);
    }
  }

  public playMagnetPull(): void {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastMagnetSfxMs < 240) return;
    this.lastMagnetSfxMs = nowMs;
    this.playTone(1046.5, 0.09, 'sine', 0.045, 0, 1567.98);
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

  public playWindGust(strength = 0.8): void {
    if (this.muted) return;
    const clamped = Math.max(0.3, Math.min(1, strength));
    // Soft winter crosswind swell that complements the Christmas soundtrack
    this.playFilteredNoise(0.95, 'bandpass', 260, 740, 0.042 * clamped, 0, 2.6);
    this.playFilteredNoise(0.75, 'bandpass', 620, 310, 0.032 * clamped, 0.28, 3.0);
  }
}

export const soundEngine = new ProceduralSoundEngine();
