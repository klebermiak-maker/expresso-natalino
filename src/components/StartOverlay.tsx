import {
  BookCheck,
  Gauge,
  MapPin,
  Maximize2,
  Minimize2,
  Music,
  Play,
  Star,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { getSpeedLabel, GRADE_LABELS, SPEED_PRESETS } from '../data/sleighConfig';
import { GradeLevel, PlayerProfile, SubjectFilter } from '../types/game';

interface StartOverlayProps {
  profile: PlayerProfile;
  isFullscreen: boolean;
  onSelectGrade: (grade: GradeLevel) => void;
  onSelectSubject: (subject: SubjectFilter) => void;
  onChangeSpeedFactor: (factor: number) => void;
  onStartRace: () => void;
  onOpenGarage: () => void;
  onOpenBnccReport: () => void;
  onOpenRouteMap: () => void;
  onToggleMusic: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

const GRADES: GradeLevel[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const SUBJECT_OPTIONS: { id: SubjectFilter; label: string }[] = [
  { id: 'misto', label: 'Português + Matemática' },
  { id: 'portugues', label: 'Só Língua Portuguesa' },
  { id: 'matematica', label: 'Só Matemática' },
];

export function StartOverlay({
  profile,
  isFullscreen,
  onSelectGrade,
  onSelectSubject,
  onChangeSpeedFactor,
  onStartRace,
  onOpenGarage,
  onOpenBnccReport,
  onOpenRouteMap,
  onToggleMusic,
  onToggleMute,
  onToggleFullscreen,
}: StartOverlayProps) {
  const gradeInfo = GRADE_LABELS[profile.selectedGrade];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar: Title on left, Stars & Window Controls on right */}
      <header className="pointer-events-auto flex items-center justify-between gap-4">
        <div className="rounded-xl border border-white/15 bg-[#0b1426]/88 px-4 py-2.5 shadow-lg">
          <h1 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl">
            Expresso Natalino Itaúba 3D
          </h1>
          <p className="text-xs text-amber-200/90 sm:text-sm">
            Largada: Escola Municipal Educandário · Todos os Bairros de Itaúba - MT
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-[#0b1426]/88 px-3.5 py-2 text-sm font-semibold text-amber-300 shadow-lg">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-mono-num">{profile.stars}</span>
            <span className="hidden text-xs font-normal text-amber-100/80 sm:inline">estrelas</span>
          </div>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={profile.musicMuted ? 'Ativar música natalina' : 'Silenciar música natalina'}
            title={profile.musicMuted ? 'Ativar música natalina' : 'Silenciar música natalina'}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border bg-[#0b1426]/88 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400 ${
              profile.musicMuted || profile.muted
                ? 'border-white/10 text-slate-500'
                : 'border-amber-400/40 text-amber-300'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={profile.muted ? 'Ativar som' : 'Silenciar som'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1426]/88 text-slate-100 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {profile.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Abrir em tela cheia'}
            className="flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-[#0b1426]/88 px-3 text-xs font-semibold text-slate-100 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Sair Tela Cheia' : 'Tela Cheia'}</span>
          </button>
        </div>
      </header>

      {/* Bottom Anchored Command Deck — keeps upper 3D Itaúba street & Santa's sleigh unobstructed */}
      <section className="pointer-events-auto mx-auto w-full max-w-4xl rounded-2xl border border-white/15 bg-[#0b1426]/92 p-4 shadow-2xl sm:p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr] lg:items-end">
          {/* Left: Grade & Subject Selection (BNCC Ensino Fundamental) */}
          <div className="space-y-3">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs text-slate-300">
                <span className="font-semibold text-white">Série / Ano Escolar (BNCC)</span>
                <span className="text-amber-300">
                  {gradeInfo.title} · {gradeInfo.cycle}
                </span>
              </div>
              <div className="grid grid-cols-9 gap-1 sm:gap-1.5">
                {GRADES.map((g) => {
                  const active = profile.selectedGrade === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onSelectGrade(g)}
                      className={`h-10 rounded-lg border text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 sm:text-sm ${
                        active
                          ? 'border-amber-400 bg-amber-500 text-slate-950 shadow-sm'
                          : 'border-white/10 bg-slate-900/90 text-slate-200 hover:border-white/30 hover:bg-slate-800'
                      }`}
                    >
                      {g}º
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.35fr_1fr]">
              <div>
                <div className="mb-1.5 text-xs font-semibold text-slate-300">
                  Desafios durante o percurso
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-950/70 p-1">
                  {SUBJECT_OPTIONS.map((opt) => {
                    const active = profile.selectedSubject === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectSubject(opt.id)}
                        className={`min-h-9 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                          active
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-1">
                    <Gauge className="h-3.5 w-3.5 text-amber-400" />
                    Velocidade
                  </span>
                  <span className="font-mono-num text-amber-300">
                    {getSpeedLabel(profile.speedFactor)} · {Math.round(profile.speedFactor * 100)}%
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-950/70 p-1">
                  {SPEED_PRESETS.map((preset) => {
                    const active = Math.abs(profile.speedFactor - preset.factor) < 0.06;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onChangeSpeedFactor(preset.factor)}
                        className={`min-h-9 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Primary Play & Garage Actions + Records */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onStartRace}
              className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-red-600 px-5 font-display text-base font-bold text-white shadow-lg transition-transform hover:bg-red-500 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <Play className="h-5 w-5 fill-white" />
              Iniciar Corrida em Itaúba
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenGarage}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-slate-900 px-3 text-xs font-semibold text-amber-200 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400 sm:text-sm whitespace-nowrap"
              >
                <Wrench className="h-4 w-4 text-amber-400" />
                Oficina do Trenó
              </button>

              <button
                type="button"
                onClick={onOpenRouteMap}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-sky-400/40 bg-slate-900 px-3 text-xs font-semibold text-sky-200 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-400 sm:text-sm whitespace-nowrap"
              >
                <MapPin className="h-4 w-4 text-sky-400" />
                Rota Real (Maps)
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-slate-400">
              <span>
                Recorde: <strong className="font-mono-num text-slate-100">{profile.bestScore}</strong> pts
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Presentes: <strong className="font-mono-num text-slate-100">{profile.totalGifts}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenBnccReport}
                className="inline-flex items-center gap-1 font-semibold text-emerald-300 underline-offset-4 hover:underline"
              >
                <BookCheck className="h-3.5 w-3.5" />
                Relatório BNCC ({profile.totalBnccCorrect})
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs text-slate-400">
          <span>Controles: Setas ou A/D · Espaço pular · +/− ou Seta ↓ velocidade · Shift Turbo · E Desafio BNCC</span>
          <span>Atravesse os Portais BNCC em Itaúba para multiplicar seus pontos</span>
        </div>
      </section>
    </div>
  );
}
