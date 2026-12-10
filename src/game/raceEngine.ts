import {
  GameScreen,
  RunTelemetry,
  SleighCustomization,
  SleighUpgrades,
} from '../types/game';

export interface EngineCallbacks {
  onTelemetry: (telemetry: RunTelemetry) => void;
  onTriggerBnccChallenge: () => void;
  onGameOver: (finalTelemetry: RunTelemetry) => void;
  onStreetAnnouncement: (streetName: string, subtitle: string) => void;
  onFloatingFeedback: (text: string, tone: 'gold' | 'cyan' | 'rose') => void;
  onWebglError?: () => void;
}

export interface RunRecoverySnapshot {
  distance: number;
  score: number;
  gifts: number;
  starsEarned: number;
  lives: number;
  maxLives: number;
  shieldCharges: number;
  turboCharge: number;
  combo: number;
  bnccCorrect: number;
  bnccTotal: number;
  bnccStreak: number;
  routeLap: number;
  neighborhoodIndex: number;
  currentStreet: string;
}

export interface ISantaRaceEngine {
  setMode(mode: GameScreen): void;
  updateSleighConfig(custom: SleighCustomization, upgrades: SleighUpgrades): void;
  setSpeedFactor(factor: number, announce?: boolean): void;
  startNewRun(): void;
  resumeFromSnapshot(snapshot: RunRecoverySnapshot): void;
  triggerBnccChallengeNow(): void;
  moveLeft(): void;
  moveRight(): void;
  jump(): void;
  activateTurbo(): void;
  resolveBnccChallenge(
    correct: boolean,
    speedBonusRatio: number,
  ): { bonusPoints: number; bonusStars: number };
  getCurrentTelemetry(): RunTelemetry;
  dispose(): void;
}
