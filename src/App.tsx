import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BnccChallengeModal,
  BONUS_TIME_SEC,
  ChallengeDraftState,
} from './components/BnccChallengeModal';
import { BnccReportModal } from './components/BnccReportModal';
import { GameHud } from './components/GameHud';
import { GameOverModal } from './components/GameOverModal';
import { GarageModal } from './components/GarageModal';
import { QuizSummaryModal } from './components/QuizSummaryModal';
import { RouteMapModal } from './components/RouteMapModal';
import { SettingsModal } from './components/SettingsModal';
import { StartOverlay } from './components/StartOverlay';
import { WebglRecoveryModal } from './components/WebglRecoveryModal';
import { pickNextBnccQuestion } from './data/bnccQuestions';
import {
  clampSpeedFactor,
  getUpgradeCost,
  loadPlayerProfile,
  savePlayerProfile,
  SLEIGH_ACCESSORIES,
  SLEIGH_PAINTS,
  SLEIGH_RUNNERS,
  SLEIGH_TRAILS,
  UPGRADE_SPECS,
} from './data/sleighConfig';
import {
  EngineCallbacks,
  ISantaRaceEngine,
  RunRecoverySnapshot,
} from './game/raceEngine';
import { Santa2DGameEngine } from './game/Santa2DGameEngine';
import { SantaGameEngine } from './game/SantaGameEngine';
import { soundEngine } from './game/sound';
import {
  BnccQuestion,
  GameScreen,
  GradeLevel,
  PlayerProfile,
  PlayMode,
  QuizSessionSummary,
  RunTelemetry,
  SleighAccessoryId,
  SleighPaintId,
  SleighRunnerId,
  SleighTrailId,
  SleighUpgrades,
  SubjectFilter,
  ThemeMode,
} from './types/game';

const INITIAL_TELEMETRY: RunTelemetry = {
  score: 0,
  gifts: 0,
  starsEarned: 0,
  distance: 0,
  speedKmh: 0,
  speedFactor: 1.0,
  lives: 3,
  maxLives: 3,
  turboCharge: 40,
  turboActive: false,
  shieldCharges: 0,
  combo: 1,
  currentStreet: 'Escola Municipal Educandário',
  neighborhoodIndex: 1,
  totalNeighborhoods: 7,
  routeLap: 1,
  bnccCorrect: 0,
  bnccTotal: 0,
  bnccStreak: 0,
  nextPortalMeters: 55,
  timeSlowRemaining: 0,
  timeSlowDuration: 6.5,
};

function createInitialChallengeDraft(): ChallengeDraftState {
  return {
    selectedIdx: null,
    showHint: false,
    eliminatedIdx: null,
    timeLeft: BONUS_TIME_SEC,
    reward: null,
  };
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ISantaRaceEngine | null>(null);
  const engineKindRef = useRef<'3d' | '2d' | null>(null);
  const recentQuestionIdsRef = useRef<string[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const runCommittedRef = useRef(false);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadPlayerProfile());
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const [screen, setScreen] = useState<GameScreen>('menu');
  const screenRef = useRef<GameScreen>('menu');
  screenRef.current = screen;

  const [playMode, setPlayMode] = useState<PlayMode>('3d');
  const playModeRef = useRef<PlayMode>('3d');
  playModeRef.current = playMode;

  const [telemetry, setTelemetry] = useState<RunTelemetry>(INITIAL_TELEMETRY);
  const telemetryRef = useRef<RunTelemetry>(INITIAL_TELEMETRY);
  telemetryRef.current = telemetry;

  const [activeQuestion, setActiveQuestion] = useState<BnccQuestion | null>(null);
  const [challengeDraft, setChallengeDraft] = useState<ChallengeDraftState>(() =>
    createInitialChallengeDraft(),
  );
  const [pendingChallengeResult, setPendingChallengeResult] = useState<{
    correct: boolean;
    speedRatio: number;
  } | null>(null);

  const [quizSummary, setQuizSummary] = useState<QuizSessionSummary>({
    answered: 0,
    correct: 0,
    starsEarned: 0,
    bonusPoints: 0,
  });
  const [quizStreak, setQuizStreak] = useState(0);
  const [lastRunScore, setLastRunScore] = useState(0);

  const [isNewRecord, setIsNewRecord] = useState(false);
  const [showBnccReport, setShowBnccReport] = useState(false);
  const [showRouteMap, setShowRouteMap] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [recoverySnapshot, setRecoverySnapshot] = useState<RunRecoverySnapshot | null>(null);
  const [currentSongTitle, setCurrentSongTitle] = useState('Jingle Bells');

  const [streetBanner, setStreetBanner] = useState<{ name: string; subtitle: string } | null>(null);
  const [floatingToast, setFloatingToast] = useState<{
    id: number;
    text: string;
    tone: 'gold' | 'cyan' | 'rose';
  } | null>(null);

  const streetTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist profile changes & keep sound + active sleigh engine synced
  useEffect(() => {
    savePlayerProfile(profile);
    soundEngine.setMuted(profile.muted);
    soundEngine.setMusicMuted(profile.musicMuted);
    engineRef.current?.updateSleighConfig(profile.customization, profile.upgrades);
    engineRef.current?.setSpeedFactor(profile.speedFactor, false);
  }, [profile]);

  // Sync root document dark/light class and browser theme-color for night/day visibility
  useEffect(() => {
    const isDark = profile.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0b1324' : '#f1f5f9');
    }
  }, [profile.theme]);

  // Switch synthesized Christmas music track smoothly based on active screen
  useEffect(() => {
    if (screen === 'playing') {
      soundEngine.setMusicTrack('race', false);
      setCurrentSongTitle(soundEngine.getCurrentSongTitle());
    } else if (screen === 'challenge' || screen === 'paused') {
      soundEngine.setMusicTrack(playMode === 'quiz' ? 'none' : 'race', true);
    } else if (screen === 'garage') {
      soundEngine.setMusicTrack('garage', false);
      setCurrentSongTitle(soundEngine.getCurrentSongTitle());
    } else {
      soundEngine.setMusicTrack('none', false);
    }
  }, [screen, playMode]);

  // Unlock Web Audio cleanly on first user interaction
  useEffect(() => {
    const unlockAudio = () => soundEngine.unlock();
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      soundEngine.setMusicTrack('none', false);
    };
  }, []);

  // Track native Fullscreen API changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const requestEnterFullscreen = useCallback(() => {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {
        // Gracefully ignore if embedded inside iframe or browser disallows auto fullscreen
      });
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      requestEnterFullscreen();
    }
  }, [requestEnterFullscreen]);

  // Commit run stats once per run (never duplicates BNCC counts or stars on crash recovery)
  const commitRunProgressOnce = useCallback(
    (stats: { score: number; distance: number; gifts: number; starsEarned: number }) => {
      if (runCommittedRef.current) return;
      runCommittedRef.current = true;
      setLastRunScore(stats.score);
      const prevBest = profileRef.current.bestScore;
      setIsNewRecord(stats.score > prevBest);
      setProfile((prev) => ({
        ...prev,
        stars: prev.stars + stats.starsEarned,
        bestScore: Math.max(prev.bestScore, stats.score),
        bestDistance: Math.max(prev.bestDistance, stats.distance),
        totalGifts: prev.totalGifts + stats.gifts,
      }));
    },
    [],
  );

  const openNextQuestionForCurrentProfile = useCallback(() => {
    const p = profileRef.current;
    const q = pickNextBnccQuestion(
      p.selectedGrade,
      p.selectedSubject,
      recentQuestionIdsRef.current,
    );
    recentQuestionIdsRef.current = [...recentQuestionIdsRef.current.slice(-10), q.id];
    setPendingChallengeResult(null);
    setChallengeDraft(createInitialChallengeDraft());
    setActiveQuestion(q);
    setScreen('challenge');
  }, []);

  const buildEngineCallbacks = useCallback((): EngineCallbacks => {
    return {
      onTelemetry: (tel) => setTelemetry(tel),
      onTriggerBnccChallenge: () => {
        openNextQuestionForCurrentProfile();
      },
      onGameOver: (finalTel) => {
        soundEngine.playGameOver();
        commitRunProgressOnce(finalTel);
        setScreen('gameover');
      },
      onStreetAnnouncement: (name, subtitle) => {
        setStreetBanner({ name, subtitle });
        if (streetTimerRef.current) window.clearTimeout(streetTimerRef.current);
        streetTimerRef.current = window.setTimeout(() => setStreetBanner(null), 3400);
      },
      onFloatingFeedback: (text, tone) => {
        setFloatingToast({ id: Date.now(), text, tone });
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => setFloatingToast(null), 1650);
      },
      onWebglError: () => {
        setWebglUnavailable(true);
        const curScreen = screenRef.current;
        if (
          engineKindRef.current === '3d' &&
          (curScreen === 'playing' || curScreen === 'paused' || curScreen === 'challenge')
        ) {
          const snapTel = engineRef.current?.getCurrentTelemetry() ?? telemetryRef.current;
          engineRef.current?.setMode('paused');
          setRecoverySnapshot({
            distance: snapTel.distance,
            score: snapTel.score,
            gifts: snapTel.gifts,
            starsEarned: snapTel.starsEarned,
            lives: snapTel.lives,
            maxLives: snapTel.maxLives,
            shieldCharges: snapTel.shieldCharges,
            turboCharge: snapTel.turboCharge,
            combo: snapTel.combo,
            bnccCorrect: snapTel.bnccCorrect,
            bnccTotal: snapTel.bnccTotal,
            bnccStreak: snapTel.bnccStreak,
            routeLap: snapTel.routeLap,
            neighborhoodIndex: snapTel.neighborhoodIndex,
            currentStreet: snapTel.currentStreet,
          });
        }
      },
    };
  }, [commitRunProgressOnce, openNextQuestionForCurrentProfile]);

  const ensureEngine = useCallback(
    (requestedKind: '3d' | '2d'): ISantaRaceEngine | null => {
      const mountEl = canvasMountRef.current;
      if (!mountEl) return null;

      if (engineRef.current && engineKindRef.current === requestedKind) {
        return engineRef.current;
      }

      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
        engineKindRef.current = null;
      }

      const callbacks = buildEngineCallbacks();
      const { customization, upgrades, speedFactor } = profileRef.current;

      if (requestedKind === '3d') {
        try {
          const engine3d = new SantaGameEngine(mountEl, customization, upgrades, callbacks);
          engine3d.setSpeedFactor(speedFactor, false);
          engineRef.current = engine3d;
          engineKindRef.current = '3d';
          return engine3d;
        } catch {
          setWebglUnavailable(true);
          // Gracefully mount 2D engine immediately so the canvas & menu remain alive without WebGL
          const engine2d = new Santa2DGameEngine(mountEl, customization, upgrades, callbacks);
          engine2d.setSpeedFactor(speedFactor, false);
          engineRef.current = engine2d;
          engineKindRef.current = '2d';
          return engine2d;
        }
      }

      const engine2d = new Santa2DGameEngine(mountEl, customization, upgrades, callbacks);
      engine2d.setSpeedFactor(speedFactor, false);
      engineRef.current = engine2d;
      engineKindRef.current = '2d';
      return engine2d;
    },
    [buildEngineCallbacks],
  );

  // Mount default engine on boot (3D if WebGL works, seamlessly 2D fallback otherwise)
  useEffect(() => {
    const engine = ensureEngine('3d');
    if (engineKindRef.current === '2d') {
      setPlayMode('2d');
    }
    engine?.setMode('menu');

    return () => {
      if (streetTimerRef.current) window.clearTimeout(streetTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      engineRef.current?.dispose();
      engineRef.current = null;
      engineKindRef.current = null;
    };
  }, [ensureEngine]);

  // Keyboard controls for racing & pause (only active when no modal overlays block gameplay)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (recoverySnapshot || showBnccReport || showRouteMap || showSettings) return;

      if (screenRef.current === 'playing') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          engineRef.current?.moveLeft();
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          engineRef.current?.moveRight();
        } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          engineRef.current?.jump();
        } else if (e.key === 'Shift' || e.key === 'b' || e.key === 'B') {
          e.preventDefault();
          engineRef.current?.activateTurbo();
        } else if (e.key === '+' || e.key === '=' || e.key === ']') {
          e.preventDefault();
          const next = clampSpeedFactor(profileRef.current.speedFactor + 0.1);
          setProfile((prev) => ({ ...prev, speedFactor: next }));
          engineRef.current?.setSpeedFactor(next, true);
        } else if (
          e.key === '-' ||
          e.key === '_' ||
          e.key === '[' ||
          e.key === 'ArrowDown' ||
          e.key === 's' ||
          e.key === 'S'
        ) {
          e.preventDefault();
          const next = clampSpeedFactor(profileRef.current.speedFactor - 0.1);
          setProfile((prev) => ({ ...prev, speedFactor: next }));
          engineRef.current?.setSpeedFactor(next, true);
        } else if (e.key === '0') {
          e.preventDefault();
          setProfile((prev) => ({ ...prev, speedFactor: 1.0 }));
          engineRef.current?.setSpeedFactor(1.0, true);
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          soundEngine.unlock();
          const title = soundEngine.nextSong();
          setCurrentSongTitle(title);
          setFloatingToast({ id: Date.now(), text: `MÚSICA: ${title.toUpperCase()}`, tone: 'cyan' });
          if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
          toastTimerRef.current = window.setTimeout(() => setFloatingToast(null), 1800);
        } else if (e.key === 'e' || e.key === 'E') {
          e.preventDefault();
          engineRef.current?.triggerBnccChallengeNow();
        } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          engineRef.current?.setMode('paused');
          setScreen('paused');
        }
      } else if (screenRef.current === 'paused') {
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          engineRef.current?.setMode('playing');
          setScreen('playing');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recoverySnapshot, showBnccReport, showRouteMap, showSettings]);

  // Swipe gestures on touchscreens (works identically in 3D and 2D races)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (screen !== 'playing' || e.touches.length === 0) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (screen !== 'playing' || !touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) engineRef.current?.moveLeft();
      else engineRef.current?.moveRight();
    } else if (dy < -36 && Math.abs(dy) > Math.abs(dx)) {
      engineRef.current?.jump();
    }
  };

  // ==================== PLAY MODE LAUNCHERS ====================

  const startRaceWithKind = useCallback(
    (requestedKind: '3d' | '2d') => {
      const targetKind = requestedKind === '3d' && webglUnavailable ? '2d' : requestedKind;
      soundEngine.unlock();
      soundEngine.playStartRace();
      requestEnterFullscreen();

      const engine = ensureEngine(targetKind);
      const actualKind = engineKindRef.current ?? targetKind;
      runCommittedRef.current = false;
      setRecoverySnapshot(null);
      setPlayMode(actualKind);
      setActiveQuestion(null);
      setPendingChallengeResult(null);
      setScreen('playing');
      engine?.startNewRun();
    },
    [ensureEngine, requestEnterFullscreen, webglUnavailable],
  );

  const handleStart3D = useCallback(() => startRaceWithKind('3d'), [startRaceWithKind]);
  const handleStart2D = useCallback(() => startRaceWithKind('2d'), [startRaceWithKind]);

  const handleStartQuizOnly = useCallback(() => {
    soundEngine.unlock();
    setRecoverySnapshot(null);
    setPlayMode('quiz');
    setQuizSummary({ answered: 0, correct: 0, starsEarned: 0, bonusPoints: 0 });
    setQuizStreak(0);
    engineRef.current?.setMode('menu');
    openNextQuestionForCurrentProfile();
  }, [openNextQuestionForCurrentProfile]);

  const handlePlayAgainFromGameOver = useCallback(() => {
    if (playModeRef.current === '2d' || webglUnavailable) {
      startRaceWithKind('2d');
    } else {
      startRaceWithKind('3d');
    }
  }, [startRaceWithKind, webglUnavailable]);

  const handleOpenGarage = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playEquip();
    setRecoverySnapshot(null);
    setScreen('garage');
    engineRef.current?.setMode('garage');
  }, []);

  const handleBackToMenu = useCallback(() => {
    setRecoverySnapshot(null);
    setActiveQuestion(null);
    setPendingChallengeResult(null);
    setScreen('menu');
    engineRef.current?.setMode('menu');
  }, []);

  const handleTogglePause = useCallback(() => {
    if (screen === 'playing') {
      engineRef.current?.setMode('paused');
      setScreen('paused');
    } else if (screen === 'paused') {
      engineRef.current?.setMode('playing');
      setScreen('playing');
    }
  }, [screen]);

  // Mid-run 3D Crash Recovery Handlers
  const handleRecoverTo2D = useCallback(() => {
    if (!recoverySnapshot) return;
    const snap = recoverySnapshot;
    const engine2d = ensureEngine('2d');
    setPlayMode('2d');
    setRecoverySnapshot(null);
    engine2d?.resumeFromSnapshot(snap);

    if (activeQuestion) {
      // Preserve active challenge (and any selected answer!) seamlessly
      engine2d?.setMode('challenge');
      setScreen('challenge');
    } else {
      setScreen('playing');
    }
  }, [activeQuestion, ensureEngine, recoverySnapshot]);

  const handleRecoverToQuiz = useCallback(() => {
    if (!recoverySnapshot) return;
    // Commit already-earned run stars/gifts/score ONCE without duplicating BNCC counts
    commitRunProgressOnce(recoverySnapshot);
    setRecoverySnapshot(null);
    setPlayMode('quiz');
    setQuizSummary({
      answered: recoverySnapshot.bnccTotal,
      correct: recoverySnapshot.bnccCorrect,
      starsEarned: 0,
      bonusPoints: 0,
    });
    setQuizStreak(recoverySnapshot.bnccStreak);

    if (activeQuestion) {
      setScreen('challenge');
    } else {
      openNextQuestionForCurrentProfile();
    }
  }, [activeQuestion, commitRunProgressOnce, openNextQuestionForCurrentProfile, recoverySnapshot]);

  const handleRecoverBackToMenu = useCallback(() => {
    if (recoverySnapshot) {
      commitRunProgressOnce(recoverySnapshot);
    }
    handleBackToMenu();
  }, [commitRunProgressOnce, handleBackToMenu, recoverySnapshot]);

  // Grade, Subject, Speed & Audio Handlers
  const handleSelectGrade = (grade: GradeLevel) => {
    setProfile((prev) => ({
      ...prev,
      selectedGrade: grade,
      // Suggest Velocidade Suave automatically for 1º and 2º ano
      speedFactor: grade <= 2 ? 0.65 : prev.speedFactor,
    }));
  };

  const handleSelectSubject = (subject: SubjectFilter) => {
    setProfile((prev) => ({ ...prev, selectedSubject: subject }));
  };

  const handleToggleMute = () => {
    soundEngine.unlock();
    setProfile((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleToggleMusic = () => {
    soundEngine.unlock();
    setProfile((prev) => ({ ...prev, musicMuted: !prev.musicMuted }));
  };

  const handleNextSong = useCallback(() => {
    soundEngine.unlock();
    const title = soundEngine.nextSong();
    setCurrentSongTitle(title);
    if (screenRef.current === 'playing') {
      setFloatingToast({ id: Date.now(), text: `MÚSICA: ${title.toUpperCase()}`, tone: 'cyan' });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setFloatingToast(null), 1800);
    }
  }, []);

  const handleChangeSpeedFactor = useCallback((nextFactor: number, announce = false) => {
    const clamped = clampSpeedFactor(nextFactor);
    setProfile((prev) => ({ ...prev, speedFactor: clamped }));
    engineRef.current?.setSpeedFactor(clamped, announce);
  }, []);

  const handleChangeTheme = useCallback((nextTheme: ThemeMode) => {
    setProfile((prev) => ({ ...prev, theme: nextTheme }));
  }, []);

  const handleOpenSettings = useCallback(() => {
    if (screenRef.current === 'playing') {
      engineRef.current?.setMode('paused');
      setScreen('paused');
    }
    setShowSettings(true);
  }, []);

  // ==================== SHARED BNCC GRADING ACROSS ALL 3 MODES ====================

  const handleBnccAnswer = (selectedIdx: number, correct: boolean, speedRatio: number) => {
    const isQuizOnly = playModeRef.current === 'quiz';
    setPendingChallengeResult({ correct, speedRatio });

    const bnccMult = 1 + (profileRef.current.upgrades.bnccBonus - 1) * 0.35;
    let bonusPoints = 0;
    let bonusStars = 10;

    if (correct) {
      const nextCombo = isQuizOnly ? 1 : Math.min(8, telemetryRef.current.combo + 1);
      const basePts = 300 + Math.round(speedRatio * 200);
      bonusPoints = isQuizOnly
        ? 0
        : Math.round(basePts * bnccMult * (1 + (nextCombo - 1) * 0.15));
      bonusStars = Math.round((45 + Math.round(speedRatio * 25)) * bnccMult);
      soundEngine.playBnccCorrect();
    } else {
      soundEngine.playBnccWrong();
    }

    if (activeQuestion) {
      const streetLabel = isQuizOnly
        ? 'Modo Só Desafios · Escola Municipal Educandário'
        : telemetryRef.current.currentStreet;
      const entry = {
        id: `${activeQuestion.id}-${Date.now()}`,
        grade: activeQuestion.grade,
        subject: activeQuestion.subject,
        bnccCode: activeQuestion.bnccCode,
        topic: activeQuestion.topic,
        correct,
        bonusPoints,
        street: streetLabel,
        prompt: activeQuestion.prompt,
        selectedOption: activeQuestion.options[selectedIdx],
        correctOption: activeQuestion.options[activeQuestion.correctIndex],
        explanation: activeQuestion.explanation,
      };
      // Record every answer ONCE in profile (no double-counting in onGameOver or crash recovery)
      setProfile((prev) => ({
        ...prev,
        stars: isQuizOnly ? prev.stars + bonusStars : prev.stars,
        totalBnccAnswered: prev.totalBnccAnswered + 1,
        totalBnccCorrect: prev.totalBnccCorrect + (correct ? 1 : 0),
        bnccHistory: [...prev.bnccHistory.slice(-49), entry],
      }));
    }

    if (isQuizOnly) {
      setQuizSummary((prev) => ({
        answered: prev.answered + 1,
        correct: prev.correct + (correct ? 1 : 0),
        starsEarned: prev.starsEarned + bonusStars,
        bonusPoints: prev.bonusPoints + bonusPoints,
      }));
      setQuizStreak((prev) => (correct ? prev + 1 : 0));
    }

    return { bonusPoints, bonusStars };
  };

  const handleBnccContinue = () => {
    if (playModeRef.current === 'quiz') {
      openNextQuestionForCurrentProfile();
      return;
    }
    const res = pendingChallengeResult ?? { correct: false, speedRatio: 0 };
    engineRef.current?.resolveBnccChallenge(res.correct, res.speedRatio);
    setActiveQuestion(null);
    setPendingChallengeResult(null);
    setScreen('playing');
  };

  const handleFinishQuizSession = () => {
    setActiveQuestion(null);
    setPendingChallengeResult(null);
    setScreen('quizSummary');
  };

  // ==================== GARAGE UPGRADE & CUSTOMIZATION HANDLERS ====================

  const handleUpgrade = (key: keyof SleighUpgrades) => {
    const spec = UPGRADE_SPECS.find((u) => u.key === key);
    if (!spec) return;
    setProfile((prev) => {
      const currentLv = prev.upgrades[key];
      if (currentLv >= spec.maxLevel) return prev;
      const cost = getUpgradeCost(spec, currentLv);
      if (prev.stars < cost) return prev;
      soundEngine.playPurchase();
      return {
        ...prev,
        stars: prev.stars - cost,
        upgrades: { ...prev.upgrades, [key]: currentLv + 1 },
      };
    });
  };

  const handleSelectOrBuyPaint = (id: SleighPaintId) => {
    const item = SLEIGH_PAINTS.find((p) => p.id === id);
    if (!item) return;
    setProfile((prev) => {
      if (prev.unlockedPaints.includes(id)) {
        soundEngine.playEquip();
        return { ...prev, customization: { ...prev.customization, paint: id } };
      }
      if (prev.stars < item.cost) return prev;
      soundEngine.playPurchase();
      return {
        ...prev,
        stars: prev.stars - item.cost,
        unlockedPaints: [...prev.unlockedPaints, id],
        customization: { ...prev.customization, paint: id },
      };
    });
  };

  const handleSelectOrBuyRunner = (id: SleighRunnerId) => {
    const item = SLEIGH_RUNNERS.find((r) => r.id === id);
    if (!item) return;
    setProfile((prev) => {
      if (prev.unlockedRunners.includes(id)) {
        soundEngine.playEquip();
        return { ...prev, customization: { ...prev.customization, runner: id } };
      }
      if (prev.stars < item.cost) return prev;
      soundEngine.playPurchase();
      return {
        ...prev,
        stars: prev.stars - item.cost,
        unlockedRunners: [...prev.unlockedRunners, id],
        customization: { ...prev.customization, runner: id },
      };
    });
  };

  const handleSelectOrBuyTrail = (id: SleighTrailId) => {
    const item = SLEIGH_TRAILS.find((t) => t.id === id);
    if (!item) return;
    setProfile((prev) => {
      if (prev.unlockedTrails.includes(id)) {
        soundEngine.playEquip();
        return { ...prev, customization: { ...prev.customization, trail: id } };
      }
      if (prev.stars < item.cost) return prev;
      soundEngine.playPurchase();
      return {
        ...prev,
        stars: prev.stars - item.cost,
        unlockedTrails: [...prev.unlockedTrails, id],
        customization: { ...prev.customization, trail: id },
      };
    });
  };

  const handleSelectOrBuyAccessory = (id: SleighAccessoryId) => {
    const item = SLEIGH_ACCESSORIES.find((a) => a.id === id);
    if (!item) return;
    setProfile((prev) => {
      if (prev.unlockedAccessories.includes(id)) {
        soundEngine.playEquip();
        return { ...prev, customization: { ...prev.customization, accessory: id } };
      }
      if (prev.stars < item.cost) return prev;
      soundEngine.playPurchase();
      return {
        ...prev,
        stars: prev.stars - item.cost,
        unlockedAccessories: [...prev.unlockedAccessories, id],
        customization: { ...prev.customization, accessory: id },
      };
    });
  };

  const activeRaceModeLabel: '3d' | '2d' = playMode === '2d' || webglUnavailable ? '2d' : '3d';
  const isEarlyGrades = profile.selectedGrade <= 2;

  return (
    <main
      className={`relative h-screen h-[100dvh] w-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-[#0b1324] dark:text-slate-50 ${
        isEarlyGrades ? 'early-grades-caps uppercase tracking-wide' : ''
      }`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Isolated 3D WebGL or 2D Canvas Container */}
      <div ref={canvasMountRef} className="fixed inset-0 h-full w-full" aria-hidden="true" />

      {/* Title Screen Overlay (always accessible even when WebGL is unavailable) */}
      {screen === 'menu' && (
        <StartOverlay
          profile={profile}
          isFullscreen={isFullscreen}
          webglUnavailable={webglUnavailable}
          onSelectGrade={handleSelectGrade}
          onSelectSubject={handleSelectSubject}
          onChangeSpeedFactor={(f) => handleChangeSpeedFactor(f, false)}
          onChangeTheme={handleChangeTheme}
          onOpenSettings={handleOpenSettings}
          onStart3D={handleStart3D}
          onStart2D={handleStart2D}
          onStartQuizOnly={handleStartQuizOnly}
          onOpenGarage={handleOpenGarage}
          onOpenBnccReport={() => setShowBnccReport(true)}
          onOpenRouteMap={() => setShowRouteMap(true)}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Active Racing HUD (works identically for 3D and 2D races) */}
      {(screen === 'playing' || screen === 'paused') && (
        <GameHud
          telemetry={telemetry}
          grade={profile.selectedGrade}
          speedFactor={profile.speedFactor}
          theme={profile.theme}
          activePlayMode={activeRaceModeLabel}
          paused={screen === 'paused'}
          pauseFocusTrapActive={!showSettings}
          muted={profile.muted}
          musicMuted={profile.musicMuted}
          currentSongTitle={currentSongTitle}
          isFullscreen={isFullscreen}
          streetBanner={streetBanner}
          floatingToast={floatingToast}
          onMoveLeft={() => engineRef.current?.moveLeft()}
          onMoveRight={() => engineRef.current?.moveRight()}
          onJump={() => engineRef.current?.jump()}
          onTurbo={() => engineRef.current?.activateTurbo()}
          onChangeSpeedFactor={handleChangeSpeedFactor}
          onChangeTheme={handleChangeTheme}
          onOpenSettings={handleOpenSettings}
          onTriggerChallengeNow={() => engineRef.current?.triggerBnccChallengeNow()}
          onTogglePause={handleTogglePause}
          onQuitToMenu={handleBackToMenu}
          onNextSong={handleNextSong}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Interactive BNCC Challenge Modal (shared across 3D, 2D, and Só desafios) */}
      {screen === 'challenge' && activeQuestion && !recoverySnapshot && (
        <BnccChallengeModal
          question={activeQuestion}
          currentStreet={
            playMode === 'quiz'
              ? 'Escola Municipal Educandário · Modo Só Desafios'
              : telemetry.currentStreet
          }
          currentStreak={playMode === 'quiz' ? quizStreak : telemetry.bnccStreak}
          mode={playMode === 'quiz' ? 'quiz' : 'race'}
          quizQuestionNumber={quizSummary.answered + (challengeDraft.selectedIdx === null ? 1 : 0)}
          draft={challengeDraft}
          onUpdateDraft={setChallengeDraft}
          onAnswer={handleBnccAnswer}
          onContinue={handleBnccContinue}
          onFinishQuiz={playMode === 'quiz' ? handleFinishQuizSession : undefined}
        />
      )}

      {/* Quiz-Only Completion Summary Modal */}
      {screen === 'quizSummary' && (
        <QuizSummaryModal
          summary={quizSummary}
          grade={profile.selectedGrade}
          subject={profile.selectedSubject}
          focusTrapActive={!showBnccReport && !showRouteMap}
          onContinueQuiz={openNextQuestionForCurrentProfile}
          onOpenBnccReport={() => setShowBnccReport(true)}
          onBackToMenu={handleBackToMenu}
        />
      )}

      {/* Sleigh Garage & Customization Showcase (works with or without WebGL) */}
      {screen === 'garage' && (
        <GarageModal
          profile={profile}
          currentSongTitle={currentSongTitle}
          webglUnavailable={webglUnavailable}
          onUpgrade={handleUpgrade}
          onSelectOrBuyPaint={handleSelectOrBuyPaint}
          onSelectOrBuyRunner={handleSelectOrBuyRunner}
          onSelectOrBuyTrail={handleSelectOrBuyTrail}
          onSelectOrBuyAccessory={handleSelectOrBuyAccessory}
          onNextSong={handleNextSong}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onClose={handleBackToMenu}
          onStartRace={webglUnavailable ? handleStart2D : handleStart3D}
        />
      )}

      {/* End-of-Run Summary Modal */}
      {screen === 'gameover' && (
        <GameOverModal
          telemetry={telemetry}
          bestScore={profile.bestScore}
          isNewRecord={isNewRecord}
          grade={profile.selectedGrade}
          focusTrapActive={!showBnccReport && !showRouteMap}
          onPlayAgain={handlePlayAgainFromGameOver}
          onOpenGarage={handleOpenGarage}
          onOpenBnccReport={() => setShowBnccReport(true)}
          onBackToMenu={handleBackToMenu}
        />
      )}

      {/* Mid-Run 3D WebGL Recovery Modal */}
      {recoverySnapshot && (
        <WebglRecoveryModal
          snapshot={recoverySnapshot}
          onContinueIn2D={handleRecoverTo2D}
          onContinueInQuiz={handleRecoverToQuiz}
          onBackToMenu={handleRecoverBackToMenu}
        />
      )}

      {/* BNCC Pedagogical Performance Report */}
      {showBnccReport && (
        <BnccReportModal
          history={profile.bnccHistory}
          bestScore={profile.bestScore}
          lastRunScore={lastRunScore}
          onClose={() => setShowBnccReport(false)}
        />
      )}

      {/* Real Itaúba - MT Neighborhood Route & Google Maps Modal */}
      {showRouteMap && (
        <RouteMapModal
          currentNeighborhoodIndex={telemetry.neighborhoodIndex}
          onClose={() => setShowRouteMap(false)}
        />
      )}

      {/* Settings Menu (Dark/Light Theme, Speed, Audio & Display) */}
      {showSettings && (
        <SettingsModal
          theme={profile.theme}
          speedFactor={profile.speedFactor}
          muted={profile.muted}
          musicMuted={profile.musicMuted}
          currentSongTitle={currentSongTitle}
          isFullscreen={isFullscreen}
          onChangeTheme={handleChangeTheme}
          onChangeSpeedFactor={(f) => handleChangeSpeedFactor(f, false)}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onNextSong={handleNextSong}
          onToggleFullscreen={handleToggleFullscreen}
          onClose={() => setShowSettings(false)}
        />
      )}
    </main>
  );
}
