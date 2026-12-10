import { useCallback, useEffect, useRef, useState } from 'react';
import { BnccChallengeModal } from './components/BnccChallengeModal';
import { BnccReportModal } from './components/BnccReportModal';
import { GameHud } from './components/GameHud';
import { GameOverModal } from './components/GameOverModal';
import { GarageModal } from './components/GarageModal';
import { RouteMapModal } from './components/RouteMapModal';
import { StartOverlay } from './components/StartOverlay';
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
import { SantaGameEngine } from './game/SantaGameEngine';
import { soundEngine } from './game/sound';
import {
  BnccQuestion,
  GameScreen,
  GradeLevel,
  PlayerProfile,
  RunTelemetry,
  SleighAccessoryId,
  SleighPaintId,
  SleighRunnerId,
  SleighTrailId,
  SleighUpgrades,
  SubjectFilter,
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

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SantaGameEngine | null>(null);
  const recentQuestionIdsRef = useRef<string[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadPlayerProfile());
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const [screen, setScreen] = useState<GameScreen>('menu');
  const screenRef = useRef<GameScreen>('menu');
  screenRef.current = screen;

  const [telemetry, setTelemetry] = useState<RunTelemetry>(INITIAL_TELEMETRY);
  const [activeQuestion, setActiveQuestion] = useState<BnccQuestion | null>(null);
  const [pendingChallengeResult, setPendingChallengeResult] = useState<{
    correct: boolean;
    speedRatio: number;
  } | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [showBnccReport, setShowBnccReport] = useState(false);
  const [showRouteMap, setShowRouteMap] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [currentSongTitle, setCurrentSongTitle] = useState('Jingle Bells');

  const [streetBanner, setStreetBanner] = useState<{ name: string; subtitle: string } | null>(null);
  const [floatingToast, setFloatingToast] = useState<{
    id: number;
    text: string;
    tone: 'gold' | 'cyan' | 'rose';
  } | null>(null);

  const streetTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist profile changes & keep sound + 3D sleigh synced
  useEffect(() => {
    savePlayerProfile(profile);
    soundEngine.setMuted(profile.muted);
    soundEngine.setMusicMuted(profile.musicMuted);
    engineRef.current?.updateSleighConfig(profile.customization, profile.upgrades);
    engineRef.current?.setSpeedFactor(profile.speedFactor, false);
  }, [profile]);

  // Switch synthesized Christmas music track smoothly based on active screen
  useEffect(() => {
    if (screen === 'playing') {
      soundEngine.setMusicTrack('race', false);
      setCurrentSongTitle(soundEngine.getCurrentSongTitle());
    } else if (screen === 'challenge' || screen === 'paused') {
      soundEngine.setMusicTrack('race', true);
    } else if (screen === 'garage') {
      soundEngine.setMusicTrack('garage', false);
      setCurrentSongTitle(soundEngine.getCurrentSongTitle());
    } else {
      soundEngine.setMusicTrack('none', false);
    }
  }, [screen]);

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

  // Mount Three.js engine once in isolated ref container
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    try {
      const engine = new SantaGameEngine(
        mountEl,
        profileRef.current.customization,
        profileRef.current.upgrades,
        {
          onTelemetry: (tel) => setTelemetry(tel),
          onTriggerBnccChallenge: () => {
            const p = profileRef.current;
            const q = pickNextBnccQuestion(
              p.selectedGrade,
              p.selectedSubject,
              recentQuestionIdsRef.current,
            );
            recentQuestionIdsRef.current = [...recentQuestionIdsRef.current.slice(-10), q.id];
            setPendingChallengeResult(null);
            setActiveQuestion(q);
            setScreen('challenge');
          },
          onGameOver: (finalTel) => {
            soundEngine.playGameOver();
            const prevBest = profileRef.current.bestScore;
            setIsNewRecord(finalTel.score > prevBest);
            setProfile((prev) => ({
              ...prev,
              stars: prev.stars + finalTel.starsEarned,
              bestScore: Math.max(prev.bestScore, finalTel.score),
              bestDistance: Math.max(prev.bestDistance, finalTel.distance),
              totalGifts: prev.totalGifts + finalTel.gifts,
              totalBnccCorrect: prev.totalBnccCorrect + finalTel.bnccCorrect,
              totalBnccAnswered: prev.totalBnccAnswered + finalTel.bnccTotal,
            }));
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
          onWebglError: () => setWebglError(true),
        },
      );
      engine.setSpeedFactor(profileRef.current.speedFactor, false);
      engineRef.current = engine;
    } catch {
      setWebglError(true);
    }

    return () => {
      if (streetTimerRef.current) window.clearTimeout(streetTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  // Keyboard controls for racing & pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
        } else if (e.key === '-' || e.key === '_' || e.key === '[' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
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
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          engineRef.current?.setMode('playing');
          setScreen('playing');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Swipe gestures on touchscreens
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

  // Game Flow Handlers
  const handleStartRace = useCallback(() => {
    // Enter full-screen smoothly on user gesture when deployed on Vercel
    soundEngine.unlock();
    soundEngine.playStartRace();
    requestEnterFullscreen();
    setActiveQuestion(null);
    setPendingChallengeResult(null);
    setScreen('playing');
    engineRef.current?.startNewRun();
  }, [requestEnterFullscreen]);

  const handleOpenGarage = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playEquip();
    setScreen('garage');
    engineRef.current?.setMode('garage');
  }, []);

  const handleBackToMenu = useCallback(() => {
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

  const handleSelectGrade = (grade: GradeLevel) => {
    setProfile((prev) => ({ ...prev, selectedGrade: grade }));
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

  // BNCC Challenge Answer & Resume Handlers
  const handleBnccAnswer = (correct: boolean, speedRatio: number) => {
    setPendingChallengeResult({ correct, speedRatio });
    const bnccMult = 1 + (profile.upgrades.bnccBonus - 1) * 0.35;
    let bonusPoints = 0;
    let bonusStars = 10;

    if (correct) {
      const nextCombo = Math.min(8, telemetry.combo + 1);
      const basePts = 300 + Math.round(speedRatio * 200);
      bonusPoints = Math.round(basePts * bnccMult * (1 + (nextCombo - 1) * 0.15));
      bonusStars = Math.round((45 + Math.round(speedRatio * 25)) * bnccMult);
      soundEngine.playBnccCorrect();
    } else {
      soundEngine.playBnccWrong();
    }

    if (activeQuestion) {
      const entry = {
        id: `${activeQuestion.id}-${Date.now()}`,
        grade: activeQuestion.grade,
        subject: activeQuestion.subject,
        bnccCode: activeQuestion.bnccCode,
        topic: activeQuestion.topic,
        correct,
        bonusPoints,
        street: telemetry.currentStreet,
      };
      setProfile((prev) => ({
        ...prev,
        bnccHistory: [...prev.bnccHistory.slice(-39), entry],
      }));
    }

    return { bonusPoints, bonusStars };
  };

  const handleBnccContinue = () => {
    const res = pendingChallengeResult ?? { correct: false, speedRatio: 0 };
    engineRef.current?.resolveBnccChallenge(res.correct, res.speedRatio);
    setActiveQuestion(null);
    setPendingChallengeResult(null);
    setScreen('playing');
  };

  // Garage Upgrade & Customization Handlers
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

  return (
    <main
      className="relative h-screen h-[100dvh] w-screen overflow-hidden bg-[#0b1324]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Isolated WebGL 3D Canvas Container */}
      <div ref={canvasMountRef} className="fixed inset-0 h-full w-full" />

      {/* Graceful WebGL Fallback */}
      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1324] p-6 text-center">
          <div className="max-w-md rounded-2xl border border-white/15 bg-slate-900 p-6">
            <h2 className="font-display text-xl font-bold text-white">
              Renderizador 3D indisponível neste dispositivo
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Ative a aceleração de hardware (WebGL) no navegador e recarregue a página para pilotar o trenó do Papai Noel em Itaúba - MT.
            </p>
          </div>
        </div>
      )}

      {/* Title Screen Overlay */}
      {screen === 'menu' && (
        <StartOverlay
          profile={profile}
          isFullscreen={isFullscreen}
          onSelectGrade={handleSelectGrade}
          onSelectSubject={handleSelectSubject}
          onChangeSpeedFactor={(f) => handleChangeSpeedFactor(f, false)}
          onStartRace={handleStartRace}
          onOpenGarage={handleOpenGarage}
          onOpenBnccReport={() => setShowBnccReport(true)}
          onOpenRouteMap={() => setShowRouteMap(true)}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Active Racing HUD */}
      {(screen === 'playing' || screen === 'paused') && (
        <GameHud
          telemetry={telemetry}
          grade={profile.selectedGrade}
          speedFactor={profile.speedFactor}
          paused={screen === 'paused'}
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
          onTriggerChallengeNow={() => engineRef.current?.triggerBnccChallengeNow()}
          onTogglePause={handleTogglePause}
          onQuitToMenu={handleBackToMenu}
          onNextSong={handleNextSong}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Interactive BNCC Challenge Modal during the route */}
      {screen === 'challenge' && activeQuestion && (
        <BnccChallengeModal
          question={activeQuestion}
          currentStreet={telemetry.currentStreet}
          currentStreak={telemetry.bnccStreak}
          onAnswer={handleBnccAnswer}
          onContinue={handleBnccContinue}
        />
      )}

      {/* Sleigh Garage & Customization Showcase */}
      {screen === 'garage' && (
        <GarageModal
          profile={profile}
          currentSongTitle={currentSongTitle}
          onUpgrade={handleUpgrade}
          onSelectOrBuyPaint={handleSelectOrBuyPaint}
          onSelectOrBuyRunner={handleSelectOrBuyRunner}
          onSelectOrBuyTrail={handleSelectOrBuyTrail}
          onSelectOrBuyAccessory={handleSelectOrBuyAccessory}
          onNextSong={handleNextSong}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onClose={handleBackToMenu}
          onStartRace={handleStartRace}
        />
      )}

      {/* End-of-Run Summary Modal */}
      {screen === 'gameover' && (
        <GameOverModal
          telemetry={telemetry}
          bestScore={profile.bestScore}
          isNewRecord={isNewRecord}
          grade={profile.selectedGrade}
          onPlayAgain={handleStartRace}
          onOpenGarage={handleOpenGarage}
          onOpenBnccReport={() => setShowBnccReport(true)}
          onBackToMenu={handleBackToMenu}
        />
      )}

      {/* BNCC Pedagogical Performance Report */}
      {showBnccReport && (
        <BnccReportModal
          history={profile.bnccHistory}
          onClose={() => setShowBnccReport(false)}
        />
      )}

      {/* Real Itaúba - MT Neighborhood Route & Google Maps Grounding Modal */}
      {showRouteMap && (
        <RouteMapModal
          currentNeighborhoodIndex={telemetry.neighborhoodIndex}
          onClose={() => setShowRouteMap(false)}
        />
      )}
    </main>
  );
}
