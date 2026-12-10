import {
  clampSpeedFactor,
  getStreetForDistance,
  ITAUBA_STREETS,
  SLEIGH_PAINTS,
  SLEIGH_RUNNERS,
  SLEIGH_TRAILS,
} from '../data/sleighConfig';
import {
  GameScreen,
  RunTelemetry,
  SleighCustomization,
  SleighUpgrades,
} from '../types/game';
import { EngineCallbacks, ISantaRaceEngine, RunRecoverySnapshot } from './raceEngine';
import { soundEngine } from './sound';

const TIME_SLOW_DURATION = 6.5;
const TIME_SLOW_SCALE = 0.44;
const GRAVITY = -34;
const JUMP_VELOCITY = 13.8;

type ObstacleKind = 'snowman' | 'ice' | 'barricade';

interface Obstacle2D {
  lane: number; // 0, 1, 2
  dist: number; // world meters ahead (decreases toward 0)
  kind: ObstacleKind;
  jumpable: boolean;
  hit: boolean;
}

interface Gift2D {
  lane: number;
  xOffset: number; // 0..2 continuous lane pos for magnet attraction
  dist: number;
  isGolden: boolean;
  collected: boolean;
  phase: number;
}

interface Clock2D {
  lane: number;
  xOffset: number;
  dist: number;
  collected: boolean;
  phase: number;
}

interface Portal2D {
  dist: number;
  triggered: boolean;
}

interface Snowflake2D {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
}

interface Sparkle2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

/**
 * Zero-WebGL HTML5 2D Canvas racing engine for Expresso Natalino Itaúba.
 * Implements the exact same 7-stage route from Escola Municipal Educandário,
 * scoring rules, speed controller, Golden Clock power-up, upgrades, and BNCC portals.
 */
export class Santa2DGameEngine implements ISantaRaceEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private mode: GameScreen = 'menu';
  private customization: SleighCustomization;
  private upgrades: SleighUpgrades;

  private laneIndex = 1;
  private lanePos = 1; // smoothly damped 0..2
  private sleighY = 0;
  private sleighVelY = 0;
  private isGrounded = true;

  private distance = 0;
  private score = 0;
  private giftsCollected = 0;
  private giftStreak = 0;
  private giftStreakTimer = 0;
  private starsEarned = 0;
  private lives = 3;
  private maxLives = 3;
  private shieldCharges = 0;
  private invulnTimer = 0;
  private turboCharge = 40;
  private turboTimer = 0;
  private timeSlowTimer = 0;
  private timeScale = 1.0;
  private combo = 1;
  private bnccCorrect = 0;
  private bnccTotal = 0;
  private bnccStreak = 0;
  private lastStreetName = 'Escola Municipal Educandário';
  private neighborhoodIndex = 1;
  private routeLap = 1;
  private speedFactor = 1.0;
  private targetSpeedFactor = 1.0;
  private shakeTimer = 0;

  private nextObstacleDist = 42;
  private nextGiftDist = 16;
  private nextClockDist = 78;
  private nextPortalDist = 55;
  private telemetryAccum = 0;

  private obstacles: Obstacle2D[] = [];
  private gifts: Gift2D[] = [];
  private clocks: Clock2D[] = [];
  private portals: Portal2D[] = [];
  private snow: Snowflake2D[] = [];
  private sparkles: Sparkle2D[] = [];

  private width = 1280;
  private height = 720;
  private frameId = 0;
  private disposed = false;
  private lastTimeMs = 0;
  private elapsed = 0;

  constructor(
    container: HTMLElement,
    customization: SleighCustomization,
    upgrades: SleighUpgrades,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.customization = { ...customization };
    this.upgrades = { ...upgrades };
    this.callbacks = callbacks;

    this.canvas = document.createElement('canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(this.canvas);

    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D Canvas context unavailable');
    }
    this.ctx = ctx;

    this.handleResize();
    this.initSnow();
    window.addEventListener('resize', this.handleResize);

    this.lastTimeMs = performance.now();
    this.frameId = requestAnimationFrame(this.tick);
  }

  private initSnow(): void {
    this.snow = Array.from({ length: 110 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.4 + Math.random() * 2.6,
      vy: 42 + Math.random() * 68,
      vx: -14 + Math.random() * 28,
    }));
  }

  private spawnBurst(color: string, count = 28): void {
    const cx = this.laneToScreenX(this.lanePos, 0.8);
    const cy = this.height * 0.78 - this.sleighY * 22;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 75 + Math.random() * 190;
      this.sparkles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.75 + Math.random() * 0.45,
        color,
      });
    }
  }

  public setMode(mode: GameScreen): void {
    this.mode = mode;
    if (mode === 'menu' || mode === 'garage') {
      this.clearRunEntities();
      this.timeSlowTimer = 0;
      this.timeScale = 1.0;
      this.laneIndex = 1;
      this.lanePos = 1;
      this.sleighY = 0;
      this.isGrounded = true;
    }
  }

  public updateSleighConfig(custom: SleighCustomization, upgrades: SleighUpgrades): void {
    this.customization = { ...custom };
    this.upgrades = { ...upgrades };
  }

  public setSpeedFactor(factor: number, announce = false): void {
    const clamped = clampSpeedFactor(factor);
    if (clamped === this.targetSpeedFactor && !announce) return;
    this.targetSpeedFactor = clamped;
    if (this.mode !== 'playing') {
      this.speedFactor = clamped;
    }
    if (announce && this.mode === 'playing') {
      this.callbacks.onFloatingFeedback(`VELOCIDADE ${Math.round(clamped * 100)}%`, 'cyan');
    }
    this.emitTelemetry();
  }

  public startNewRun(): void {
    this.clearRunEntities();
    this.mode = 'playing';

    this.laneIndex = 1;
    this.lanePos = 1;
    this.sleighY = 0;
    this.sleighVelY = 0;
    this.isGrounded = true;

    this.distance = 0;
    this.score = 0;
    this.giftsCollected = 0;
    this.giftStreak = 0;
    this.giftStreakTimer = 0;
    this.starsEarned = 0;
    this.maxLives = 2 + Math.floor(this.upgrades.shield / 2);
    this.lives = this.maxLives;
    this.shieldCharges = Math.max(0, this.upgrades.shield - 1);
    this.invulnTimer = 1.2;
    this.turboCharge = 40;
    this.turboTimer = 0;
    this.timeSlowTimer = 0;
    this.timeScale = 1.0;
    this.combo = 1;
    this.bnccCorrect = 0;
    this.bnccTotal = 0;
    this.bnccStreak = 0;
    this.shakeTimer = 0;

    this.nextObstacleDist = 42;
    this.nextGiftDist = 16;
    this.nextClockDist = 78;
    this.nextPortalDist = 55;

    const initialRoute = getStreetForDistance(0);
    this.lastStreetName = initialRoute.stop.name;
    this.neighborhoodIndex = initialRoute.stop.order;
    this.routeLap = initialRoute.lap;
    this.callbacks.onStreetAnnouncement(initialRoute.stop.name, initialRoute.stop.subtitle);
    this.emitTelemetry();
  }

  public resumeFromSnapshot(snapshot: RunRecoverySnapshot): void {
    this.clearRunEntities();
    this.mode = 'playing';

    this.laneIndex = 1;
    this.lanePos = 1;
    this.sleighY = 0;
    this.sleighVelY = 0;
    this.isGrounded = true;

    this.distance = snapshot.distance;
    this.score = snapshot.score;
    this.giftsCollected = snapshot.gifts;
    this.giftStreak = 0;
    this.giftStreakTimer = 0;
    this.starsEarned = snapshot.starsEarned;
    this.maxLives = snapshot.maxLives;
    this.lives = Math.max(1, snapshot.lives);
    this.shieldCharges = snapshot.shieldCharges;
    this.invulnTimer = 2.0;
    this.turboCharge = snapshot.turboCharge;
    this.turboTimer = 0;
    this.timeSlowTimer = 0;
    this.timeScale = 1.0;
    this.combo = snapshot.combo;
    this.bnccCorrect = snapshot.bnccCorrect;
    this.bnccTotal = snapshot.bnccTotal;
    this.bnccStreak = snapshot.bnccStreak;
    this.routeLap = snapshot.routeLap;
    this.neighborhoodIndex = snapshot.neighborhoodIndex;
    this.lastStreetName = snapshot.currentStreet;
    this.shakeTimer = 0;

    this.nextObstacleDist = this.distance + 38;
    this.nextGiftDist = this.distance + 16;
    this.nextClockDist = this.distance + 70;
    this.nextPortalDist = this.distance + 65;

    this.callbacks.onFloatingFeedback('CORRIDA CONTINUADA NO MODO 2D!', 'cyan');
    this.emitTelemetry();
  }

  public triggerBnccChallengeNow(): void {
    if (this.mode !== 'playing') return;
    this.mode = 'challenge';
    soundEngine.playPortalEnter();
    this.emitTelemetry();
    this.callbacks.onTriggerBnccChallenge();
  }

  public moveLeft(): void {
    if (this.mode !== 'playing') return;
    if (this.laneIndex > 0) {
      this.laneIndex -= 1;
      soundEngine.playLaneShift();
    }
  }

  public moveRight(): void {
    if (this.mode !== 'playing') return;
    if (this.laneIndex < 2) {
      this.laneIndex += 1;
      soundEngine.playLaneShift();
    }
  }

  public jump(): void {
    if (this.mode !== 'playing') return;
    if (this.isGrounded) {
      this.isGrounded = false;
      this.sleighVelY = JUMP_VELOCITY;
      soundEngine.playJump();
    }
  }

  public activateTurbo(): void {
    if (this.mode !== 'playing') return;
    if (this.turboCharge >= 100 && this.turboTimer <= 0) {
      this.turboCharge = 0;
      this.turboTimer = 2.6 + (this.upgrades.speed - 1) * 0.5;
      soundEngine.playTurbo();
      this.callbacks.onFloatingFeedback('TURBO NATALINO ATIVADO!', 'cyan');
    }
  }

  public resolveBnccChallenge(
    correct: boolean,
    speedBonusRatio: number,
  ): { bonusPoints: number; bonusStars: number } {
    this.bnccTotal += 1;
    const bnccMult = 1 + (this.upgrades.bnccBonus - 1) * 0.35;

    let bonusPoints = 0;
    let bonusStars = 0;

    if (correct) {
      this.bnccCorrect += 1;
      this.bnccStreak += 1;
      this.combo = Math.min(8, this.combo + 1);
      const basePts = 300 + Math.round(speedBonusRatio * 200);
      bonusPoints = Math.round(basePts * bnccMult * (1 + (this.combo - 1) * 0.15));
      bonusStars = Math.round((45 + Math.round(speedBonusRatio * 25)) * bnccMult);
      this.score += bonusPoints;
      this.starsEarned += bonusStars;
      this.turboCharge = Math.min(100, this.turboCharge + 45);
      this.turboTimer = Math.max(this.turboTimer, 1.8);
      this.invulnTimer = 2.6;
      this.spawnBurst('#facc15', 34);
      soundEngine.playTurbo();
      this.callbacks.onFloatingFeedback(
        `DESAFIO BNCC +${bonusPoints} PTS · SEQUÊNCIA ${this.bnccStreak}x`,
        'gold',
      );
    } else {
      this.bnccStreak = 0;
      this.combo = 1;
      bonusStars = 10;
      this.starsEarned += bonusStars;
      this.invulnTimer = 2.2;
    }

    // Clear nearby obstacles on resume
    this.obstacles.forEach((o) => {
      if (o.dist < 32 && o.dist > -10) {
        o.hit = true;
      }
    });

    this.mode = 'playing';
    this.emitTelemetry();
    return { bonusPoints, bonusStars };
  }

  public getCurrentTelemetry(): RunTelemetry {
    const activeAhead = this.portals.find((p) => !p.triggered && p.dist > 0);
    const nextPortalMeters = activeAhead
      ? Math.max(0, Math.round(activeAhead.dist))
      : Math.max(0, Math.round(this.nextPortalDist - this.distance + 110));

    return {
      score: Math.floor(this.score),
      gifts: this.giftsCollected,
      starsEarned: this.starsEarned,
      distance: Math.floor(this.distance),
      speedKmh: Math.round(this.getForwardSpeed() * 2.4),
      speedFactor: this.targetSpeedFactor,
      lives: this.lives,
      maxLives: this.maxLives,
      turboCharge: Math.floor(this.turboCharge),
      turboActive: this.turboTimer > 0,
      shieldCharges: this.shieldCharges,
      combo: this.combo,
      currentStreet: this.lastStreetName || 'Escola Municipal Educandário',
      neighborhoodIndex: this.neighborhoodIndex,
      totalNeighborhoods: ITAUBA_STREETS.length,
      routeLap: this.routeLap,
      bnccCorrect: this.bnccCorrect,
      bnccTotal: this.bnccTotal,
      bnccStreak: this.bnccStreak,
      nextPortalMeters,
      timeSlowRemaining: Math.max(0, Math.round(this.timeSlowTimer * 10) / 10),
      timeSlowDuration: TIME_SLOW_DURATION,
    };
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }

  // ==================== INTERNALS ====================

  private getForwardSpeed(): number {
    if (this.mode === 'menu') return 11 * Math.max(0.75, this.speedFactor);
    if (this.mode !== 'playing') return 0;
    const speedUpgradeBonus = 1 + (this.upgrades.speed - 1) * 0.12;
    const progression = Math.min(18, this.distance * 0.0085);
    const base = (24 + progression) * speedUpgradeBonus * this.speedFactor * this.timeScale;
    return this.turboTimer > 0 ? base * 1.48 : base;
  }

  private clearRunEntities(): void {
    this.obstacles = [];
    this.gifts = [];
    this.clocks = [];
    this.portals = [];
    this.sparkles = [];
  }

  private emitTelemetry(): void {
    this.callbacks.onTelemetry(this.getCurrentTelemetry());
  }

  private spawnEntities(): void {
    if (this.distance >= this.nextGiftDist) {
      const lane = Math.floor(Math.random() * 3);
      const count = 3 + Math.floor(Math.random() * 3);
      const isGoldenRow = Math.random() < 0.22;
      for (let i = 0; i < count; i++) {
        this.gifts.push({
          lane,
          xOffset: lane,
          dist: 105 + i * 5.2,
          isGolden: isGoldenRow && i === Math.floor(count / 2),
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
      this.nextGiftDist = this.distance + 24 + Math.random() * 14;
    }

    if (
      this.distance >= this.nextObstacleDist &&
      Math.abs(this.distance - this.nextPortalDist) > 22
    ) {
      const count = this.distance > 420 && Math.random() < 0.38 ? 2 : 1;
      const lanes = [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, count);

      for (const lane of lanes) {
        const roll = Math.random();
        const kind: ObstacleKind =
          roll < 0.38 ? 'snowman' : roll < 0.72 ? 'ice' : 'barricade';
        this.obstacles.push({
          lane,
          dist: 112,
          kind,
          jumpable: kind === 'barricade',
          hit: false,
        });
      }
      const gap = Math.max(20, 34 - this.distance * 0.006);
      this.nextObstacleDist = this.distance + gap + Math.random() * 10;
    }

    if (
      this.distance >= this.nextClockDist &&
      Math.abs(this.distance - this.nextPortalDist) > 18
    ) {
      const blocked = new Set(
        this.obstacles.filter((o) => !o.hit && o.dist > 95 && o.dist < 125).map((o) => o.lane),
      );
      const open = [0, 1, 2].filter((l) => !blocked.has(l));
      const lane = open.length > 0 ? open[Math.floor(Math.random() * open.length)] : 1;
      this.clocks.push({
        lane,
        xOffset: lane,
        dist: 110,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
      this.nextClockDist = this.distance + 115 + Math.random() * 45;
    }

    if (this.distance >= this.nextPortalDist) {
      this.portals.push({ dist: 115, triggered: false });
      this.nextPortalDist = this.distance + 145 + Math.random() * 30;
    }
  }

  private handleHitObstacle(obs: Obstacle2D): void {
    obs.hit = true;

    if (this.turboTimer > 0) {
      this.score += 75;
      soundEngine.playHit(true);
      this.callbacks.onFloatingFeedback('OBSTÁCULO QUEBRADO +75', 'cyan');
      return;
    }

    if (this.invulnTimer > 0) return;

    if (this.shieldCharges > 0) {
      this.shieldCharges -= 1;
      this.invulnTimer = 1.8;
      this.shakeTimer = 0.25;
      soundEngine.playHit(true);
      this.callbacks.onFloatingFeedback('ESCUDO MÁGICO PROTEGEU!', 'cyan');
      this.emitTelemetry();
      return;
    }

    this.lives -= 1;
    this.combo = 1;
    this.invulnTimer = 2.0;
    this.shakeTimer = 0.35;
    soundEngine.playHit(false);
    this.callbacks.onFloatingFeedback('OPS! CUIDADO COM A NEVE!', 'rose');

    if (this.lives <= 0) {
      this.mode = 'gameover';
      const finalTel = this.getCurrentTelemetry();
      this.emitTelemetry();
      this.callbacks.onGameOver(finalTel);
    } else {
      this.emitTelemetry();
    }
  }

  private updateFrame(dt: number): void {
    this.elapsed += dt;
    this.speedFactor = damp(this.speedFactor, this.targetSpeedFactor, 7, dt);
    const targetScale =
      this.mode === 'playing' && this.timeSlowTimer > 0 ? TIME_SLOW_SCALE : 1.0;
    this.timeScale = damp(this.timeScale, targetScale, 6.5, dt);

    const speed = this.getForwardSpeed();

    // Update snow
    const snowScale = this.mode === 'playing' ? this.timeScale : 1;
    for (const s of this.snow) {
      s.y += s.vy * dt * snowScale;
      s.x += (s.vx + Math.sin(this.elapsed + s.y * 0.02) * 14) * dt * snowScale;
      if (s.y > this.height) {
        s.y = -6;
        s.x = Math.random() * this.width;
      }
      if (s.x < 0) s.x = this.width;
      if (s.x > this.width) s.x = 0;
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 240 * dt;
      sp.life -= dt;
      if (sp.life <= 0) this.sparkles.splice(i, 1);
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.mode !== 'playing') return;

    this.distance += speed * dt;
    this.score += speed * dt * 1.6;

    const routeState = getStreetForDistance(this.distance);
    if (routeState.lap > this.routeLap) {
      this.routeLap = routeState.lap;
      this.score += 500;
      this.starsEarned += 60;
      this.spawnBurst('#facc15', 36);
      soundEngine.playLapComplete();
      this.callbacks.onFloatingFeedback('VOLTA COMPLETA POR ITAÚBA! +500 PTS', 'gold');
    }
    if (routeState.stop.name !== this.lastStreetName) {
      this.lastStreetName = routeState.stop.name;
      this.neighborhoodIndex = routeState.stop.order;
      this.callbacks.onStreetAnnouncement(
        `${routeState.stop.order}/${ITAUBA_STREETS.length} · ${routeState.stop.name}`,
        routeState.stop.subtitle,
      );
    }

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.giftStreakTimer > 0) {
      this.giftStreakTimer = Math.max(0, this.giftStreakTimer - dt);
      if (this.giftStreakTimer === 0) this.giftStreak = 0;
    }
    if (this.timeSlowTimer > 0) {
      this.timeSlowTimer = Math.max(0, this.timeSlowTimer - dt);
      if (this.timeSlowTimer === 0) {
        soundEngine.playClockResume();
        this.callbacks.onFloatingFeedback('TEMPO NORMAL RESTAURADO', 'cyan');
      }
    }
    if (this.turboTimer > 0) {
      this.turboTimer = Math.max(0, this.turboTimer - dt);
    }

    const tempoMult =
      this.timeSlowTimer > 0
        ? 0.72
        : this.turboTimer > 0
          ? 1.14
          : 0.88 + this.speedFactor * 0.14;
    soundEngine.setMusicTempoMultiplier(tempoMult);

    // Steering & jump
    this.lanePos = damp(this.lanePos, this.laneIndex, 13, dt);
    if (!this.isGrounded) {
      this.sleighVelY += GRAVITY * dt;
      this.sleighY += this.sleighVelY * dt;
      if (this.sleighY <= 0) {
        this.sleighY = 0;
        this.sleighVelY = 0;
        this.isGrounded = true;
      }
    }

    this.spawnEntities();
    const magnetLaneRange = 0.65 + (this.upgrades.magnet - 1) * 0.42;

    // Gifts
    for (let i = this.gifts.length - 1; i >= 0; i--) {
      const g = this.gifts[i];
      g.dist -= speed * dt;
      if (!g.collected) {
        if (g.dist < 14 && g.dist > -2 && Math.abs(g.xOffset - this.lanePos) < magnetLaneRange) {
          if (Math.abs(g.xOffset - this.lanePos) > 0.4 && this.upgrades.magnet >= 2) {
            soundEngine.playMagnetPull();
          }
          g.xOffset = damp(g.xOffset, this.lanePos, 10, dt);
        }
        if (Math.abs(g.dist) < 3.2 && Math.abs(g.xOffset - this.lanePos) < 0.48) {
          g.collected = true;
          this.giftsCollected += 1;
          this.giftStreak += 1;
          this.giftStreakTimer = 1.9;
          const streakBonus = !g.isGolden && this.giftStreak % 5 === 0 ? 50 : 0;
          const pts = (g.isGolden ? 150 : 40) * this.combo + streakBonus;
          const stars = g.isGolden ? 15 : 4;
          this.score += pts;
          this.starsEarned += stars;
          this.turboCharge = Math.min(100, this.turboCharge + (g.isGolden ? 18 : 7));
          soundEngine.playGift(g.isGolden, this.giftStreak);
          if (g.isGolden) {
            this.spawnBurst('#fde047', 22);
            this.callbacks.onFloatingFeedback(`PRESENTE DOURADO +${pts}`, 'gold');
          } else if (streakBonus > 0) {
            this.callbacks.onFloatingFeedback(
              `SEQUÊNCIA ${this.giftStreak} PRESENTES! +${streakBonus}`,
              'gold',
            );
          }
        }
      }
      if (g.dist < -12 || g.collected) this.gifts.splice(i, 1);
    }

    // Golden clocks
    for (let i = this.clocks.length - 1; i >= 0; i--) {
      const c = this.clocks[i];
      c.dist -= speed * dt;
      if (!c.collected) {
        if (c.dist < 14 && c.dist > -2 && Math.abs(c.xOffset - this.lanePos) < magnetLaneRange + 0.2) {
          c.xOffset = damp(c.xOffset, this.lanePos, 10, dt);
        }
        if (Math.abs(c.dist) < 3.5 && Math.abs(c.xOffset - this.lanePos) < 0.55) {
          c.collected = true;
          this.timeSlowTimer = Math.min(8.5, Math.max(TIME_SLOW_DURATION, this.timeSlowTimer + 4.5));
          const pts = 120 * this.combo;
          this.score += pts;
          this.starsEarned += 10;
          this.spawnBurst('#facc15', 30);
          soundEngine.playClockSlowMo();
          this.callbacks.onFloatingFeedback(`RELÓGIO DOURADO · TEMPO LENTO! +${pts}`, 'gold');
          this.emitTelemetry();
        }
      }
      if (c.dist < -12 || c.collected) this.clocks.splice(i, 1);
    }

    // Obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.dist -= speed * dt;
      if (!o.hit && o.dist < 2.2 && o.dist > -1.8) {
        const hitLane = Math.abs(o.lane - this.lanePos) < 0.44;
        const clearedByJump = o.jumpable ? this.sleighY > 0.95 : this.sleighY > 2.25;
        if (hitLane && !clearedByJump) {
          this.handleHitObstacle(o);
        }
      }
      if (o.dist < -14) this.obstacles.splice(i, 1);
    }

    // BNCC portals
    for (let i = this.portals.length - 1; i >= 0; i--) {
      const p = this.portals[i];
      p.dist -= speed * dt;
      if (!p.triggered && p.dist <= 1.2) {
        p.triggered = true;
        this.mode = 'challenge';
        soundEngine.playPortalEnter();
        this.emitTelemetry();
        this.callbacks.onTriggerBnccChallenge();
      }
      if (p.dist < -16) this.portals.splice(i, 1);
    }

    this.telemetryAccum += dt;
    if (this.telemetryAccum >= 0.1) {
      this.telemetryAccum = 0;
      this.emitTelemetry();
    }
  }

  // ==================== 2D PERSPECTIVE PROJECTION & RENDER ====================

  private distToDepthT(dist: number): number {
    // Maps world distance 115m -> 0 (horizon), 0m -> 1 (player sleigh plane)
    const clamped = Math.max(-10, Math.min(120, dist));
    const norm = 1 - clamped / 118;
    return Math.pow(Math.max(0, norm), 1.75);
  }

  private laneToScreenX(lanePos: number, depthT: number): number {
    const cx = this.width / 2;
    const roadTopHalf = Math.min(this.width * 0.12, 110);
    const roadBotHalf = Math.min(this.width * 0.36, 360);
    const halfW = roadTopHalf + (roadBotHalf - roadTopHalf) * depthT;
    const laneNorm = (lanePos - 1) * 0.64; // -0.64, 0, +0.64
    return cx + laneNorm * halfW;
  }

  private render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const horizonY = h * 0.34;

    ctx.save();
    if (this.shakeTimer > 0) {
      const mag = this.shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Twilight Christmas sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    if (this.timeSlowTimer > 0) {
      skyGrad.addColorStop(0, '#131638');
      skyGrad.addColorStop(1, '#262b5c');
    } else {
      skyGrad.addColorStop(0, '#071024');
      skyGrad.addColorStop(1, '#14284e');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 4);

    // Stars
    ctx.fillStyle = 'rgba(254, 249, 195, 0.85)';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197.3) % 1) * w;
      const sy = ((i * 73.1) % 1) * (horizonY * 0.82);
      const sr = 1 + (i % 3) * 0.7;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant twilight hills
    ctx.fillStyle = '#182b4f';
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let x = 0; x <= w; x += w / 6) {
      ctx.lineTo(x + w / 12, horizonY - 26 - ((x * 7) % 24));
      ctx.lineTo(x + w / 6, horizonY);
    }
    ctx.closePath();
    ctx.fill();

    // 2. Snowy ground
    const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    groundGrad.addColorStop(0, '#cbd9ec');
    groundGrad.addColorStop(1, '#e8f1fb');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // 3. Perspective snowy asphalt road of Itaúba - MT
    const cx = w / 2;
    const roadTopHalf = Math.min(w * 0.12, 110);
    const roadBotHalf = Math.min(w * 0.36, 360);

    // Curbs
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(cx - roadTopHalf - 12, horizonY);
    ctx.lineTo(cx + roadTopHalf + 12, horizonY);
    ctx.lineTo(cx + roadBotHalf + 34, h);
    ctx.lineTo(cx - roadBotHalf - 34, h);
    ctx.closePath();
    ctx.fill();

    // Asphalt
    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    roadGrad.addColorStop(0, '#1e293b');
    roadGrad.addColorStop(1, '#334155');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(cx - roadTopHalf, horizonY);
    ctx.lineTo(cx + roadTopHalf, horizonY);
    ctx.lineTo(cx + roadBotHalf, h);
    ctx.lineTo(cx - roadBotHalf, h);
    ctx.closePath();
    ctx.fill();

    // Scrolling dashed lane dividers
    const dashOffset = (this.distance * 0.14) % 1;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    for (const laneEdge of [-0.33, 0.33]) {
      for (let i = 0; i < 10; i++) {
        const t1 = Math.pow((i + dashOffset) / 10, 1.75);
        const t2 = Math.pow(Math.min(1, (i + 0.5 + dashOffset) / 10), 1.75);
        const y1 = horizonY + (h - horizonY) * t1;
        const y2 = horizonY + (h - horizonY) * t2;
        const hw1 = roadTopHalf + (roadBotHalf - roadTopHalf) * t1;
        const hw2 = roadTopHalf + (roadBotHalf - roadTopHalf) * t2;
        ctx.lineWidth = Math.max(1.5, 5 * t1);
        ctx.beginPath();
        ctx.moveTo(cx + hw1 * laneEdge, y1);
        ctx.lineTo(cx + hw2 * laneEdge, y2);
        ctx.stroke();
      }
    }

    // 4. Roadside snowy pines, lampposts & Escola Municipal Educandário sign near departure
    const treeScroll = (this.distance * 0.08) % 1;
    for (let i = 0; i < 8; i++) {
      const t = Math.pow((i + treeScroll) / 8, 1.75);
      const y = horizonY + (h - horizonY) * t;
      const hw = roadTopHalf + (roadBotHalf - roadTopHalf) * t;
      const scale = 0.25 + t * 1.1;
      for (const side of [-1, 1]) {
        const tx = cx + side * (hw + 46 * scale);
        this.drawPineTree(ctx, tx, y, scale);
      }
    }

    // Show Escola Municipal Educandário landmark banner during the opening stretch
    if (this.distance < 95 && this.mode === 'playing') {
      const schoolT = this.distToDepthT(Math.max(4, 24 - this.distance * 0.35));
      const sy = horizonY + (h - horizonY) * schoolT;
      const hw = roadTopHalf + (roadBotHalf - roadTopHalf) * schoolT;
      this.drawEducandarioBadge(ctx, cx - hw - 105 * (0.4 + schoolT * 0.6), sy, 0.45 + schoolT * 0.55);
    }

    // 5. Overhead neighborhood arch showing current Itaúba stop
    const currentStop = ITAUBA_STREETS[Math.max(0, this.neighborhoodIndex - 1)] ?? ITAUBA_STREETS[0];
    this.drawNeighborhoodArch(ctx, cx, horizonY + 14, currentStop.name);

    // 6. Draw depth-sorted entities (far -> near)
    type DrawItem = { dist: number; draw: () => void };
    const drawList: DrawItem[] = [];

    for (const p of this.portals) {
      if (p.dist < -8 || p.dist > 116) continue;
      drawList.push({
        dist: p.dist,
        draw: () => this.drawPortal(ctx, p.dist, horizonY),
      });
    }

    for (const g of this.gifts) {
      if (g.collected || g.dist < -6 || g.dist > 112) continue;
      drawList.push({
        dist: g.dist,
        draw: () => this.drawGift(ctx, g, horizonY),
      });
    }

    for (const c of this.clocks) {
      if (c.collected || c.dist < -6 || c.dist > 112) continue;
      drawList.push({
        dist: c.dist,
        draw: () => this.drawClock(ctx, c, horizonY),
      });
    }

    for (const o of this.obstacles) {
      if (o.hit || o.dist < -8 || o.dist > 114) continue;
      drawList.push({
        dist: o.dist,
        draw: () => this.drawObstacle(ctx, o, horizonY),
      });
    }

    drawList.sort((a, b) => b.dist - a.dist);
    for (const item of drawList) item.draw();

    // 7. Player Sleigh & Reindeer
    this.drawSleigh(ctx, horizonY);

    // 8. Celebration sparkles
    for (const sp of this.sparkles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, sp.life));
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 9. Falling snow
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (const s of this.snow) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawPineTree(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(x - 4 * s, y - 14 * s, 8 * s, 14 * s);

    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.moveTo(x, y - 62 * s);
    ctx.lineTo(x - 24 * s, y - 12 * s);
    ctx.lineTo(x + 24 * s, y - 12 * s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(x, y - 62 * s);
    ctx.lineTo(x - 11 * s, y - 40 * s);
    ctx.lineTo(x + 11 * s, y - 40 * s);
    ctx.closePath();
    ctx.fill();
  }

  private drawEducandarioBadge(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    s: number,
  ): void {
    const bw = 156 * s;
    const bh = 64 * s;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x - bw / 2, y - bh, bw, bh);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(x - bw / 2, y - bh, bw, 22 * s);
    ctx.fillStyle = '#fde047';
    ctx.font = `700 ${Math.max(9, Math.round(10 * s))}px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('E. M. EDUCANDÁRIO', x, y - bh + 15 * s);
  }

  private drawNeighborhoodArch(
    ctx: CanvasRenderingContext2D,
    cx: number,
    y: number,
    label: string,
  ): void {
    const w = Math.min(this.width * 0.44, 340);
    ctx.fillStyle = '#166534';
    ctx.fillRect(cx - w / 2, y - 28, 8, 34);
    ctx.fillRect(cx + w / 2 - 8, y - 28, 8, 34);

    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - w / 2, y - 46, w, 24);
    ctx.strokeRect(cx - w / 2, y - 46, w, 24);

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label.toUpperCase(), cx, y - 30);
  }

  private drawPortal(ctx: CanvasRenderingContext2D, dist: number, horizonY: number): void {
    const t = this.distToDepthT(dist);
    const y = horizonY + (this.height - horizonY) * t;
    const cx = this.width / 2;
    const roadTopHalf = Math.min(this.width * 0.12, 110);
    const roadBotHalf = Math.min(this.width * 0.36, 360);
    const hw = roadTopHalf + (roadBotHalf - roadTopHalf) * t;
    const ph = 24 + t * 92;

    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(cx - hw - 4, y - ph, 8 + t * 8, ph);
    ctx.fillRect(cx + hw - 4 - t * 8, y - ph, 8 + t * 8, ph);

    ctx.fillStyle = '#0c4a6e';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - hw, y - ph - 18 * (0.4 + t * 0.6), hw * 2, 22 * (0.4 + t * 0.6));
    ctx.strokeRect(cx - hw, y - ph - 18 * (0.4 + t * 0.6), hw * 2, 22 * (0.4 + t * 0.6));

    if (t > 0.18) {
      ctx.fillStyle = '#fde047';
      ctx.font = `700 ${Math.max(10, Math.round(14 * t))}px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('PORTAL BNCC · BÔNUS', cx, y - ph - 3 * (0.4 + t * 0.6));
    }
  }

  private drawGift(ctx: CanvasRenderingContext2D, g: Gift2D, horizonY: number): void {
    const t = this.distToDepthT(g.dist);
    const x = this.laneToScreenX(g.xOffset, t);
    const bob = Math.sin(this.elapsed * 4 + g.phase) * 5 * t;
    const y = horizonY + (this.height - horizonY) * t + bob;
    const sz = 10 + t * 28;

    ctx.fillStyle = g.isGolden ? '#f59e0b' : '#e11d48';
    ctx.fillRect(x - sz / 2, y - sz, sz, sz);
    ctx.fillStyle = g.isGolden ? '#ffffff' : '#fde047';
    ctx.fillRect(x - sz * 0.12, y - sz, sz * 0.24, sz);
    ctx.fillRect(x - sz / 2, y - sz * 0.62, sz, sz * 0.24);
  }

  private drawClock(ctx: CanvasRenderingContext2D, c: Clock2D, horizonY: number): void {
    const t = this.distToDepthT(c.dist);
    const x = this.laneToScreenX(c.xOffset, t);
    const bob = Math.sin(this.elapsed * 3.2 + c.phase) * 6 * t;
    const y = horizonY + (this.height - horizonY) * t - 12 * t + bob;
    const r = 8 + t * 20;

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
    ctx.lineWidth = Math.max(2, 3 * t);
    ctx.beginPath();
    ctx.arc(x, y, r * 1.35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.76, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.5, 2.5 * t);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - r * 0.52);
    ctx.moveTo(x, y);
    ctx.lineTo(x + r * 0.4, y + r * 0.12);
    ctx.stroke();
  }

  private drawObstacle(ctx: CanvasRenderingContext2D, o: Obstacle2D, horizonY: number): void {
    const t = this.distToDepthT(o.dist);
    const x = this.laneToScreenX(o.lane, t);
    const y = horizonY + (this.height - horizonY) * t;
    const s = 0.25 + t * 1.1;

    if (o.kind === 'snowman') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(x, y - 16 * s, 18 * s, 0, Math.PI * 2);
      ctx.arc(x, y - 38 * s, 13 * s, 0, Math.PI * 2);
      ctx.arc(x, y - 55 * s, 9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 11 * s, y - 47 * s, 22 * s, 5 * s);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 11 * s, y - 66 * s, 22 * s, 4 * s);
      ctx.fillRect(x - 7 * s, y - 78 * s, 14 * s, 12 * s);
    } else if (o.kind === 'ice') {
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(x, y - 56 * s);
      ctx.lineTo(x - 22 * s, y);
      ctx.lineTo(x + 22 * s, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(x + 12 * s, y - 38 * s);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 24 * s, y);
      ctx.closePath();
      ctx.fill();
    } else {
      // Jumpable festive barricade
      const bw = 62 * s;
      const bh = 22 * s;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - bw / 2, y - bh, bw, bh * 0.72);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - bw * 0.16, y - bh, bw * 0.32, bh * 0.72);
      ctx.fillRect(x - bw / 2, y - bh - 5 * s, bw, 6 * s);
    }
  }

  private drawSleigh(ctx: CanvasRenderingContext2D, horizonY: number): void {
    const paint =
      SLEIGH_PAINTS.find((p) => p.id === this.customization.paint) ?? SLEIGH_PAINTS[0];
    const runner =
      SLEIGH_RUNNERS.find((r) => r.id === this.customization.runner) ?? SLEIGH_RUNNERS[0];
    const trail =
      SLEIGH_TRAILS.find((t) => t.id === this.customization.trail) ?? SLEIGH_TRAILS[0];

    const t = 0.82;
    const x = this.laneToScreenX(this.lanePos, t);
    const groundY = horizonY + (this.height - horizonY) * t;
    const y = groundY - this.sleighY * 22;

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x, groundY + 4, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blink on invulnerability
    if (this.invulnTimer > 0 && this.turboTimer <= 0 && Math.floor(this.invulnTimer * 14) % 2 === 1) {
      return;
    }

    // Trail glow
    if (this.mode === 'playing') {
      ctx.fillStyle = trail.colorHex;
      ctx.globalAlpha = 0.55;
      for (const side of [-24, 24]) {
        ctx.beginPath();
        ctx.ellipse(x + side, y + 24, 7, 16 + (this.turboTimer > 0 ? 14 : 0), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Lead reindeer ahead of sleigh
    const gallop = Math.abs(Math.sin(this.elapsed * 12)) * 5;
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(x, y - 58 - gallop, 14, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x, y - 80 - gallop, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Golden reins
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 22);
    ctx.lineTo(x - 10, y - 62 - gallop);
    ctx.moveTo(x + 16, y - 22);
    ctx.lineTo(x + 10, y - 62 - gallop);
    ctx.stroke();

    // Runners
    ctx.strokeStyle = runner.colorHex;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 12);
    ctx.lineTo(x - 30, y - 26);
    ctx.moveTo(x + 30, y + 12);
    ctx.lineTo(x + 30, y - 26);
    ctx.stroke();

    // Sleigh body
    ctx.fillStyle = paint.primaryHex;
    ctx.strokeStyle = paint.accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 28, y - 34, 56, 48, 12);
    ctx.fill();
    ctx.stroke();

    // Santa Claus
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x, y - 16, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(x, y - 24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 26);
    ctx.lineTo(x + 10, y - 26);
    ctx.lineTo(x, y - 42);
    ctx.closePath();
    ctx.fill();

    // Protective shield ring
    if (this.shieldCharges > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y - 14, 50, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimeMs) / 1000));
    this.lastTimeMs = now;

    this.updateFrame(dt);
    this.render();
    this.frameId = requestAnimationFrame(this.tick);
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
}
