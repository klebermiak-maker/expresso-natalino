import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Gauge,
  Gift,
  Heart,
  Maximize2,
  Minimize2,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  Shield,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  getSpeedLabel,
  GRADE_LABELS,
  MAX_SPEED_FACTOR,
  MIN_SPEED_FACTOR,
} from '../data/sleighConfig';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { GradeLevel, RunTelemetry } from '../types/game';

interface GameHudProps {
  telemetry: RunTelemetry;
  grade: GradeLevel;
  speedFactor: number;
  activePlayMode: '3d' | '2d';
  paused: boolean;
  muted: boolean;
  musicMuted: boolean;
  currentSongTitle: string;
  isFullscreen: boolean;
  streetBanner: { name: string; subtitle: string } | null;
  floatingToast: { id: number; text: string; tone: 'gold' | 'cyan' | 'rose' } | null;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onTurbo: () => void;
  onChangeSpeedFactor: (nextFactor: number, announce?: boolean) => void;
  onTriggerChallengeNow: () => void;
  onTogglePause: () => void;
  onQuitToMenu: () => void;
  onNextSong: () => void;
  onToggleMusic: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

export function GameHud({
  telemetry,
  grade,
  speedFactor,
  activePlayMode,
  paused,
  muted,
  musicMuted,
  currentSongTitle,
  isFullscreen,
  streetBanner,
  floatingToast,
  onMoveLeft,
  onMoveRight,
  onJump,
  onTurbo,
  onChangeSpeedFactor,
  onTriggerChallengeNow,
  onTogglePause,
  onQuitToMenu,
  onNextSong,
  onToggleMusic,
  onToggleMute,
  onToggleFullscreen,
}: GameHudProps) {
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const pauseDialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(pauseDialogRef, { active: paused, onEscape: onTogglePause });
  const speedPercent = Math.round(speedFactor * 100);
  const speedModeLabel = getSpeedLabel(speedFactor);
  const slowMoActive = telemetry.timeSlowRemaining > 0;
  const slowMoPct = slowMoActive
    ? Math.min(100, Math.max(0, (telemetry.timeSlowRemaining / Math.max(1, telemetry.timeSlowDuration)) * 100))
    : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Subtle golden outer frame tint while Golden Clock slow-motion is active (zero backdrop-filter) */}
      {slowMoActive && !paused && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 border-4 border-amber-400/35 shadow-[inset_0_0_64px_rgba(250,204,21,0.18)]"
        />
      )}
      {/* Top Minimal Racing HUD */}
      <div className="pointer-events-auto flex flex-wrap items-start justify-between gap-2">
        {/* Left: Score, Gifts, Street in Itaúba & Next BNCC Portal */}
        <div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-white/15 bg-[#0b1426]/88 px-4 py-2.5 shadow-lg">
          <div>
            <div className="text-[11px] font-medium text-slate-400">Pontuação</div>
            <div className="font-mono-num text-xl font-bold leading-tight text-white">
              {telemetry.score}
            </div>
          </div>

          <div className="h-7 w-px bg-white/10" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-amber-400" />
            <div>
              <div className="text-[11px] font-medium text-slate-400">Presentes</div>
              <div className="font-mono-num text-base font-bold leading-tight text-amber-300">
                {telemetry.gifts}
              </div>
            </div>
          </div>

          <div className="hidden h-7 w-px bg-white/10 sm:block" aria-hidden="true" />

          <div className="hidden sm:block">
            <div className="text-[11px] font-medium text-slate-400">
              {activePlayMode === '2d' ? 'Corrida 2D' : 'Corrida 3D'} · {GRADE_LABELS[grade].title} · Etapa {telemetry.neighborhoodIndex}/{telemetry.totalNeighborhoods} · Volta {telemetry.routeLap} · {telemetry.distance}m
            </div>
            <div className="text-sm font-semibold text-sky-200">{telemetry.currentStreet}</div>
          </div>

          <div className="hidden h-7 w-px bg-white/10 md:block" aria-hidden="true" />

          <div className="hidden md:block">
            <div className="text-[11px] font-medium text-slate-400">
              BNCC ({telemetry.bnccCorrect}/{telemetry.bnccTotal})
              {telemetry.bnccStreak > 1 ? ` · ${telemetry.bnccStreak}x` : ''}
            </div>
            <div className="font-mono-num text-xs font-semibold text-emerald-300">
              Portal BNCC em {telemetry.nextPortalMeters}m
            </div>
          </div>

          <div className="hidden h-7 w-px bg-white/10 lg:block" aria-hidden="true" />

          <div className="hidden items-center gap-2 lg:flex">
            <Gauge className="h-4 w-4 text-sky-400" />
            <div>
              <div className="text-[11px] font-medium text-slate-400">
                Velocidade · {speedModeLabel}
              </div>
              <div className="font-mono-num text-sm font-bold leading-tight text-white">
                {telemetry.speedKmh} <span className="text-[11px] font-medium text-slate-400">km/h</span>
              </div>
            </div>
          </div>

          {telemetry.combo > 1 && (
            <>
              <div className="h-7 w-px bg-white/10" aria-hidden="true" />
              <div className="font-mono-num text-sm font-bold text-amber-300">
                Combo {telemetry.combo}x
              </div>
            </>
          )}
        </div>

        {/* Right: Lives, Shields, & Utility Buttons */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#0b1426]/88 px-3.5 py-2.5 shadow-lg">
            <div className="flex items-center gap-1" aria-label={`${telemetry.lives} vidas restantes`}>
              {Array.from({ length: telemetry.maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${
                    i < telemetry.lives ? 'fill-red-500 text-red-500' : 'text-slate-600'
                  }`}
                />
              ))}
            </div>
            {telemetry.shieldCharges > 0 && (
              <div className="flex items-center gap-1 border-l border-white/15 pl-2.5 text-xs font-bold text-sky-300">
                <Shield className="h-4 w-4 fill-sky-400/25 text-sky-400" />
                <span className="font-mono-num">{telemetry.shieldCharges}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={paused ? 'Continuar corrida' : 'Pausar corrida'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1426]/88 text-white transition-colors hover:bg-slate-800"
          >
            {paused ? <Play className="h-4 w-4 fill-white" /> : <Pause className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onNextSong}
            disabled={musicMuted || muted}
            aria-label={`Trocar música natalina (atual: ${currentSongTitle})`}
            title={`Trocar música (M) · Atual: ${currentSongTitle}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1426]/88 text-amber-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicMuted ? 'Ativar música natalina' : 'Silenciar música natalina'}
            title={musicMuted ? 'Ativar música natalina' : `Música: ${currentSongTitle}`}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border bg-[#0b1426]/88 transition-colors hover:bg-slate-800 ${
              musicMuted || muted
                ? 'border-white/10 text-slate-500'
                : 'border-amber-400/40 text-amber-300'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ativar som' : 'Silenciar som'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1426]/88 text-white transition-colors hover:bg-slate-800"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1426]/88 text-white transition-colors hover:bg-slate-800"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Center Non-Blocking Street Announcement, Slow-Mo Timer, or Floating Feedback */}
      <div className="flex flex-col items-center gap-2">
        {slowMoActive && !paused && (
          <div className="w-60 rounded-xl border border-amber-400/60 bg-[#1a1305]/92 px-3.5 py-2 shadow-xl">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-300">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                Relógio Dourado · Tempo Lento
              </span>
              <span className="font-mono-num text-white">
                {telemetry.timeSlowRemaining.toFixed(1)}s
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-amber-950">
              <div
                className="h-full rounded-full bg-amber-400 transition-[width] duration-100"
                style={{ width: `${slowMoPct}%` }}
              />
            </div>
          </div>
        )}

        {streetBanner && !paused && (
          <div className="rounded-xl border border-amber-400/40 bg-[#0b1426]/90 px-5 py-2 text-center shadow-xl">
            <div className="font-display text-base font-bold text-amber-300 sm:text-lg">
              {streetBanner.name}
            </div>
            <div className="text-xs text-slate-300">{streetBanner.subtitle}</div>
          </div>
        )}

        {floatingToast && !paused && (
          <div
            key={floatingToast.id}
            className={`rounded-lg border px-4 py-1.5 font-display text-sm font-bold shadow-lg ${
              floatingToast.tone === 'gold'
                ? 'border-amber-400/50 bg-[#1f1606]/92 text-amber-300'
                : floatingToast.tone === 'cyan'
                  ? 'border-sky-400/50 bg-[#082032]/92 text-sky-200'
                  : 'border-rose-400/50 bg-[#2a0b12]/92 text-rose-200'
            }`}
          >
            {floatingToast.text}
          </div>
        )}

        {/* Pause Modal with keyboard focus trap & Escape to resume */}
        {paused && (
          <div
            ref={pauseDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pause-modal-title"
            className="pointer-events-auto w-full max-w-sm rounded-2xl border border-white/15 bg-[#0b1426]/95 p-6 text-center shadow-2xl"
          >
            <h2 id="pause-modal-title" className="font-display text-2xl font-bold text-white">
              Corrida Pausada
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {telemetry.currentStreet} · {telemetry.distance}m percorridos
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 font-semibold text-white hover:bg-red-500"
              >
                <Play className="h-4 w-4 fill-white" />
                Continuar Corrida
              </button>
              <button
                type="button"
                onClick={onQuitToMenu}
                className="h-11 rounded-xl border border-white/15 bg-slate-900 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Voltar ao Menu Principal
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock (Steering + Speed Controller + BNCC + Turbo) */}
      <div
        className="pointer-events-auto mx-auto flex flex-col items-center"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setControlsCollapsed((prev) => !prev)}
          className="mb-1 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0b1426]/86 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" /> Mostrar Controles
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" /> Ocultar Controles
            </>
          )}
        </button>

        {!controlsCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#0b1426]/90 p-2 shadow-xl sm:gap-2.5 sm:px-3">
            <button
              type="button"
              onClick={onMoveLeft}
              aria-label="Mover para a esquerda"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-white active:scale-95 hover:bg-slate-800"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onJump}
              aria-label="Pular obstáculo"
              className="flex h-11 items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900 px-3 text-xs font-semibold text-white active:scale-95 hover:bg-slate-800 whitespace-nowrap"
            >
              <ArrowUp className="h-4 w-4 text-amber-300" />
              Pular
            </button>

            <button
              type="button"
              onClick={onMoveRight}
              aria-label="Mover para a direita"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-white active:scale-95 hover:bg-slate-800"
            >
              <ArrowRight className="h-5 w-5" />
            </button>

            <div className="hidden h-8 w-px bg-white/10 sm:block" aria-hidden="true" />

            {/* Interactive Speed Controller */}
            <div className="flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-slate-900/95 px-2.5">
              <button
                type="button"
                onClick={() => onChangeSpeedFactor(speedFactor - 0.1, true)}
                disabled={speedFactor <= MIN_SPEED_FACTOR}
                aria-label="Diminuir velocidade"
                title="Diminuir velocidade (- ou Seta ↓)"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-slate-800 text-slate-100 transition-colors hover:bg-slate-700 disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              <div className="flex flex-col justify-center">
                <div className="flex items-center justify-between gap-2 text-[10px] font-semibold leading-none text-slate-300">
                  <span className="flex items-center gap-1 text-sky-300">
                    <Gauge className="h-3 w-3" />
                    {speedModeLabel}
                  </span>
                  <span className="font-mono-num text-white">
                    {speedPercent}% · {telemetry.speedKmh} km/h
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.round(MIN_SPEED_FACTOR * 100)}
                  max={Math.round(MAX_SPEED_FACTOR * 100)}
                  step={5}
                  value={speedPercent}
                  onChange={(e) => onChangeSpeedFactor(Number(e.target.value) / 100, false)}
                  aria-label="Controlador de velocidade do trenó"
                  className="mt-1 h-1.5 w-28 cursor-pointer accent-amber-400 sm:w-32"
                />
              </div>

              <button
                type="button"
                onClick={() => onChangeSpeedFactor(speedFactor + 0.1, true)}
                disabled={speedFactor >= MAX_SPEED_FACTOR}
                aria-label="Aumentar velocidade"
                title="Aumentar velocidade (+)"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-slate-800 text-slate-100 transition-colors hover:bg-slate-700 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="hidden h-8 w-px bg-white/10 sm:block" aria-hidden="true" />

            <button
              type="button"
              onClick={onTriggerChallengeNow}
              disabled={paused}
              className="flex h-11 items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-950/90 px-3.5 text-xs font-bold text-sky-200 transition-colors hover:bg-sky-900 whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 text-sky-400" />
              Desafio BNCC (E)
            </button>

            <button
              type="button"
              onClick={onTurbo}
              disabled={telemetry.turboCharge < 100 && !telemetry.turboActive}
              className={`flex h-11 min-w-[124px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                telemetry.turboActive
                  ? 'border-sky-300 bg-sky-500 text-slate-950'
                  : telemetry.turboCharge >= 100
                    ? 'border-amber-300 bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'border-white/10 bg-slate-900/90 text-slate-400'
              }`}
            >
              <Flame className="h-4 w-4" />
              {telemetry.turboActive
                ? 'TURBO ATIVO'
                : telemetry.turboCharge >= 100
                  ? 'TURBO (Shift)'
                  : `Turbo ${telemetry.turboCharge}%`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
