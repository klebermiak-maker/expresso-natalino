export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type SubjectFilter = 'misto' | 'portugues' | 'matematica';

export type SubjectType = 'portugues' | 'matematica';

export type PlayMode = '3d' | '2d' | 'quiz';

export type ThemeMode = 'dark' | 'light';

export type GameScreen =
  | 'menu'
  | 'playing'
  | 'paused'
  | 'challenge'
  | 'garage'
  | 'gameover'
  | 'quizSummary';

export interface BnccQuestion {
  id: string;
  grade: GradeLevel;
  subject: SubjectType;
  bnccCode: string;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
  explanation: string;
}

export interface BnccHistoryEntry {
  id: string;
  grade: GradeLevel;
  subject: SubjectType;
  bnccCode: string;
  topic: string;
  correct: boolean;
  bonusPoints: number;
  street: string;
  prompt?: string;
  selectedOption?: string;
  correctOption?: string;
  explanation?: string;
}

export interface QuizSessionSummary {
  answered: number;
  correct: number;
  bonusPoints: number;
  starsEarned: number;
}

export type SleighPaintId = 'natal' | 'ouro_itauba' | 'azul_polar' | 'verde_mato' | 'estrela_guia';
export type SleighRunnerId = 'dourado' | 'prata_glacial' | 'cobre' | 'cristal';
export type SleighTrailId = 'neve' | 'ouro' | 'aurora' | 'estrelas';
export type SleighAccessoryId = 'saco_classico' | 'arvore_luzes' | 'turbo_estelar' | 'lanterna_itauba';

export interface SleighCustomization {
  paint: SleighPaintId;
  runner: SleighRunnerId;
  trail: SleighTrailId;
  accessory: SleighAccessoryId;
}

export interface SleighUpgrades {
  speed: number; // 1..5
  magnet: number; // 1..5
  shield: number; // 1..5
  bnccBonus: number; // 1..5
}

export interface PlayerProfile {
  stars: number; // Currency earned from gifts & BNCC challenges
  bestScore: number;
  bestDistance: number;
  totalGifts: number;
  totalBnccCorrect: number;
  totalBnccAnswered: number;
  bnccHistory: BnccHistoryEntry[];
  selectedGrade: GradeLevel;
  selectedSubject: SubjectFilter;
  upgrades: SleighUpgrades;
  customization: SleighCustomization;
  unlockedPaints: SleighPaintId[];
  unlockedRunners: SleighRunnerId[];
  unlockedTrails: SleighTrailId[];
  unlockedAccessories: SleighAccessoryId[];
  speedFactor: number; // 0.5..1.5 player-controlled sleigh speed multiplier
  muted: boolean;
  musicMuted: boolean;
  theme: ThemeMode;
}

export interface RunTelemetry {
  score: number;
  gifts: number;
  starsEarned: number;
  distance: number;
  speedKmh: number;
  speedFactor: number;
  lives: number;
  maxLives: number;
  turboCharge: number; // 0..100
  turboActive: boolean;
  shieldCharges: number;
  combo: number;
  currentStreet: string;
  neighborhoodIndex: number;
  totalNeighborhoods: number;
  routeLap: number;
  bnccCorrect: number;
  bnccTotal: number;
  bnccStreak: number;
  nextPortalMeters: number;
  timeSlowRemaining: number; // seconds remaining (0 when inactive)
  timeSlowDuration: number;
}
