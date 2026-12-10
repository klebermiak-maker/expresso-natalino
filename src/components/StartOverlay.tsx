import {
  AlertTriangle,
  BookCheck,
  BookOpen,
  Gamepad2,
  Gauge,
  MapPin,
  Maximize2,
  Minimize2,
  Moon,
  Music,
  Play,
  Settings,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getSpeedLabel, GRADE_LABELS, SPEED_PRESETS } from '../data/sleighConfig';
import { GradeLevel, PlayerProfile, SubjectFilter, ThemeMode } from '../types/game';

interface StartOverlayProps {
  profile: PlayerProfile;
  isFullscreen: boolean;
  webglUnavailable: boolean;
  onSelectGrade: (grade: GradeLevel) => void;
  onSelectSubject: (subject: SubjectFilter) => void;
  onChangeSpeedFactor: (factor: number) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onOpenSettings: () => void;
  onStart3D: () => void;
  onStart2D: () => void;
  onStartQuizOnly: () => void;
  onOpenGarage: () => void;
  onOpenBnccReport: () => void;
  onOpenRouteMap: () => void;
  onToggleMusic: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

const GRADES: GradeLevel[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const SUBJECT_OPTIONS: { id: SubjectFilter; label: string; srLabel: string }[] = [
  { id: 'misto', label: 'Português + Matemática', srLabel: 'Língua Portuguesa e Matemática' },
  { id: 'portugues', label: 'Só Língua Portuguesa', srLabel: 'Língua Portuguesa' },
  { id: 'matematica', label: 'Só Matemática', srLabel: 'Matemática' },
];

export function StartOverlay({
  profile,
  isFullscreen,
  webglUnavailable,
  onSelectGrade,
  onSelectSubject,
  onChangeSpeedFactor,
  onChangeTheme,
  onOpenSettings,
  onStart3D,
  onStart2D,
  onStartQuizOnly,
  onOpenGarage,
  onOpenBnccReport,
  onOpenRouteMap,
  onToggleMusic,
  onToggleMute,
  onToggleFullscreen,
}: StartOverlayProps) {
  const gradeInfo = GRADE_LABELS[profile.selectedGrade];
  const isEarlyGrades = profile.selectedGrade <= 2;
  const speedLabel = getSpeedLabel(profile.speedFactor);
  const subjectInfo =
    SUBJECT_OPTIONS.find((s) => s.id === profile.selectedSubject) ?? SUBJECT_OPTIONS[0];
  const themeLabel = profile.theme === 'dark' ? 'Tema escuro' : 'Tema claro';

  // Screen-reader announcement whenever grade, subject, speed, or theme changes
  const [selectionAnnouncement, setSelectionAnnouncement] = useState('');
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    setSelectionAnnouncement(
      `Selecionado: ${gradeInfo.title}, disciplina ${subjectInfo.srLabel}, velocidade ${speedLabel} (${Math.round(profile.speedFactor * 100)}%), ${themeLabel}.`,
    );
  }, [gradeInfo.title, subjectInfo.srLabel, speedLabel, profile.speedFactor, themeLabel]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between overflow-y-auto p-4 sm:p-6">
      {/* Screen-reader polite live region for grade, subject, speed, and theme selection */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {selectionAnnouncement}
      </div>

      {/* Top Bar: Title on left, Stars, Theme Selector & Utility Controls on right */}
      <header className="pointer-events-auto flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="rounded-xl border border-slate-300/90 bg-white/94 px-4 py-2.5 shadow-lg dark:border-white/15 dark:bg-[#0b1426]/90">
            <h1 className="font-display text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Expresso Natalino Itaúba 3D
            </h1>
            <p className="text-xs font-medium text-amber-800 sm:text-sm dark:text-amber-200/90">
              Largada: Escola Municipal Educandário · 7 Etapas em Itaúba - MT
            </p>
          </div>

          {/* Non-blocking short notice when WebGL is unavailable */}
          {webglUnavailable && (
            <div
              role="status"
              className="flex max-w-xl items-center gap-2 rounded-xl border border-amber-500/60 bg-amber-50/95 px-3.5 py-2 text-xs text-amber-950 shadow-lg dark:border-amber-400/45 dark:bg-[#1b1506]/95 dark:text-amber-100"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                Modo 3D indisponível neste navegador. Use{' '}
                <strong className="text-slate-950 dark:text-white">Corrida 2D</strong> ou{' '}
                <strong className="text-slate-950 dark:text-white">Só desafios</strong> normalmente.
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/45 bg-white/94 px-3.5 py-2 text-sm font-semibold text-amber-700 shadow-lg dark:border-amber-400/30 dark:bg-[#0b1426]/88 dark:text-amber-300">
            <Star className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
            <span className="font-mono-num">{profile.stars}</span>
            <span className="hidden text-xs font-normal text-slate-600 sm:inline dark:text-amber-100/80">
              estrelas
            </span>
          </div>

          {/* Segmented Theme Switcher (Escuro / Claro) on Start Screen */}
          <div
            role="group"
            aria-label="Seletor de tema escuro ou claro"
            className="flex h-10 items-center gap-1 rounded-xl border border-slate-300/90 bg-white/94 p-1 shadow-lg dark:border-white/15 dark:bg-[#0b1426]/88"
          >
            <button
              type="button"
              aria-pressed={profile.theme === 'dark'}
              aria-label="Ativar tema escuro para visibilidade noturna"
              title="Tema escuro (visibilidade noturna)"
              onClick={() => onChangeTheme('dark')}
              className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                profile.theme === 'dark'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-700 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Escuro</span>
            </button>
            <button
              type="button"
              aria-pressed={profile.theme === 'light'}
              aria-label="Ativar tema claro"
              title="Tema claro"
              onClick={() => onChangeTheme('light')}
              className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                profile.theme === 'light'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-700 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Claro</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Abrir menu de configurações"
            title="Configurações"
            className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white/94 px-3 text-xs font-semibold text-slate-800 shadow-lg transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-white/15 dark:bg-[#0b1426]/88 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Settings className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span className="hidden md:inline">Configurações</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={profile.musicMuted ? 'Ativar música natalina' : 'Silenciar música natalina'}
            title={profile.musicMuted ? 'Ativar música natalina' : 'Silenciar música natalina'}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border bg-white/94 shadow-lg transition-colors hover:bg-slate-100 dark:bg-[#0b1426]/88 dark:hover:bg-slate-800 ${
              profile.musicMuted || profile.muted
                ? 'border-slate-300/80 text-slate-400 dark:border-white/10 dark:text-slate-500'
                : 'border-amber-500/50 text-amber-700 dark:border-amber-400/40 dark:text-amber-300'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={profile.muted ? 'Ativar som' : 'Silenciar som'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300/90 bg-white/94 text-slate-800 shadow-lg transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-[#0b1426]/88 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {profile.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Abrir em tela cheia'}
            className="flex h-10 items-center gap-2 rounded-xl border border-slate-300/90 bg-white/94 px-3 text-xs font-semibold text-slate-800 shadow-lg transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-white/15 dark:bg-[#0b1426]/88 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden lg:inline">
              {isFullscreen ? 'Sair Tela Cheia' : 'Tela Cheia'}
            </span>
          </button>
        </div>
      </header>

      {/* Bottom Anchored Command Deck — keeps upper Itaúba street & Santa's sleigh unobstructed */}
      <section
        aria-label="Configurações da partida e modos de jogo"
        className="pointer-events-auto mx-auto mt-4 w-full max-w-4xl rounded-2xl border border-slate-300/90 bg-white/95 p-4 text-slate-900 shadow-2xl sm:p-5 dark:border-white/15 dark:bg-[#0b1426]/94 dark:text-slate-100"
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          {/* Left: Grade, Subject & Speed Selection (BNCC Ensino Fundamental) */}
          <div className="space-y-3">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span id="grade-group-label" className="font-semibold text-slate-900 dark:text-white">
                  Série / Ano Escolar (BNCC)
                </span>
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  {gradeInfo.title} · {gradeInfo.cycle}
                </span>
              </div>
              <div
                role="group"
                aria-labelledby="grade-group-label"
                className="grid grid-cols-9 gap-1 sm:gap-1.5"
              >
                {GRADES.map((g) => {
                  const active = profile.selectedGrade === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={active}
                      aria-label={`Selecionar ${g}º ano`}
                      onClick={() => onSelectGrade(g)}
                      className={`h-10 rounded-lg border text-xs font-bold transition-colors sm:text-sm ${
                        active
                          ? 'border-amber-500 bg-amber-500 text-slate-950 shadow-sm dark:border-amber-400'
                          : 'border-slate-300 bg-slate-100 text-slate-800 hover:border-slate-400 hover:bg-slate-200 dark:border-white/10 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-white/30 dark:hover:bg-slate-800'
                      }`}
                    >
                      {g}º
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.3fr_1fr]">
              <div>
                <div
                  id="subject-group-label"
                  className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Disciplina BNCC
                </div>
                <div
                  role="group"
                  aria-labelledby="subject-group-label"
                  className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-950/70"
                >
                  {SUBJECT_OPTIONS.map((opt) => {
                    const active = profile.selectedSubject === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSelectSubject(opt.id)}
                        className={`min-h-9 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                          active
                            ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                            : 'text-slate-700 hover:bg-white hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span id="speed-group-label" className="flex items-center gap-1">
                    <Gauge className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Velocidade
                  </span>
                  <span className="font-mono-num text-amber-700 dark:text-amber-300">
                    {speedLabel} · {Math.round(profile.speedFactor * 100)}%
                  </span>
                </div>
                <div
                  role="group"
                  aria-labelledby="speed-group-label"
                  className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-950/70"
                >
                  {SPEED_PRESETS.map((preset) => {
                    const active = Math.abs(profile.speedFactor - preset.factor) < 0.06;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={`Velocidade ${preset.label} (${Math.round(preset.factor * 100)}%)`}
                        onClick={() => onChangeSpeedFactor(preset.factor)}
                        className={`min-h-9 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-amber-500 text-slate-950 dark:bg-amber-400'
                            : 'text-slate-700 hover:bg-white hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {isEarlyGrades && (
              <p className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-sm font-medium text-sky-950 dark:border-sky-400/30 dark:bg-sky-950/35 dark:text-sky-100">
                1º e 2º ano: letra em caixa alta, letras maiores, dicas curtas e velocidade{' '}
                <strong>Suave</strong> sugerida.
              </p>
            )}
          </div>

          {/* Right: 3 Play Modes + Garage, Route & BNCC Report */}
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <button
                type="button"
                disabled={webglUnavailable}
                onClick={onStart3D}
                title={
                  webglUnavailable
                    ? 'WebGL indisponível neste dispositivo'
                    : 'Iniciar Corrida 3D em Itaúba'
                }
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl px-3 font-display text-sm font-bold shadow-md transition-colors whitespace-nowrap ${
                  webglUnavailable
                    ? 'cursor-not-allowed border border-slate-300 bg-slate-200 text-slate-500 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-500'
                    : 'bg-red-600 text-white hover:bg-red-500'
                }`}
              >
                <Play className="h-4 w-4 fill-current" />
                Corrida 3D
              </button>

              <button
                type="button"
                onClick={onStart2D}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl px-3 font-display text-sm font-bold shadow-md transition-colors whitespace-nowrap ${
                  webglUnavailable
                    ? 'bg-red-600 text-white hover:bg-red-500'
                    : 'border border-amber-500/60 bg-amber-500 text-slate-950 hover:bg-amber-400 dark:border-amber-400/50'
                }`}
              >
                <Gamepad2 className="h-4 w-4" />
                Corrida 2D
              </button>

              <button
                type="button"
                onClick={onStartQuizOnly}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-600/40 bg-emerald-600 px-3 font-display text-sm font-bold text-white shadow-md transition-colors hover:bg-emerald-500 whitespace-nowrap dark:border-emerald-400/50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <BookOpen className="h-4 w-4" />
                Só desafios
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenGarage}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-50 px-3 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100 sm:text-sm whitespace-nowrap dark:border-amber-400/40 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
              >
                <Wrench className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                Oficina do Trenó
              </button>

              <button
                type="button"
                onClick={onOpenRouteMap}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-sky-500/45 bg-sky-50 px-3 text-xs font-semibold text-sky-950 transition-colors hover:bg-sky-100 sm:text-sm whitespace-nowrap dark:border-sky-400/40 dark:bg-slate-900 dark:text-sky-200 dark:hover:bg-slate-800"
              >
                <MapPin className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                Rota Real (Maps)
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Recorde:{' '}
                <strong className="font-mono-num text-slate-900 dark:text-slate-100">
                  {profile.bestScore}
                </strong>{' '}
                pts
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Presentes:{' '}
                <strong className="font-mono-num text-slate-900 dark:text-slate-100">
                  {profile.totalGifts}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenBnccReport}
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-300"
              >
                <BookCheck className="h-3.5 w-3.5" />
                Relatório BNCC ({profile.totalBnccCorrect})
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-400">
          <span>
            {isEarlyGrades
              ? 'Use as setas (← →) para mover e Espaço para pular.'
              : 'Controles: Setas ou A/D · Espaço pular · +/− ou ↓ velocidade · Shift Turbo · E Desafio BNCC'}
          </span>
          <span>Saída na Escola Municipal Educandário · Itaúba - MT</span>
        </div>
      </section>
    </div>
  );
}
