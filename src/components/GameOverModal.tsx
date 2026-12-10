import { BookCheck, Gift, Home, RotateCcw, Star, Trophy, Wrench } from 'lucide-react';
import { useRef } from 'react';
import { GRADE_LABELS } from '../data/sleighConfig';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { GradeLevel, RunTelemetry } from '../types/game';

interface GameOverModalProps {
  telemetry: RunTelemetry;
  bestScore: number;
  isNewRecord: boolean;
  grade: GradeLevel;
  focusTrapActive?: boolean;
  onPlayAgain: () => void;
  onOpenGarage: () => void;
  onOpenBnccReport: () => void;
  onBackToMenu: () => void;
}

export function GameOverModal({
  telemetry,
  bestScore,
  isNewRecord,
  grade,
  focusTrapActive = true,
  onPlayAgain,
  onOpenGarage,
  onOpenBnccReport,
  onBackToMenu,
}: GameOverModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(dialogRef, { active: focusTrapActive });

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/45 p-4 dark:bg-[#060b17]/78">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gameover-title"
        className="w-full max-w-lg rounded-2xl border border-slate-300 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#0c162b] dark:text-slate-100"
      >
        <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
          {isNewRecord ? 'Novo Recorde em Itaúba - MT!' : 'Fim da Entrega Natalina'}
        </div>
        <h2
          id="gameover-title"
          className="mt-1 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl dark:text-white"
        >
          Excelente Viagem, Papai Noel!
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Último trecho:{' '}
          <strong className="text-sky-700 dark:text-sky-200">{telemetry.currentStreet}</strong> ·{' '}
          {GRADE_LABELS[grade].title}
        </p>

        {/* Summary Metrics Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-900/90">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" /> Pontuação Final
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-slate-950 dark:text-white">
              {telemetry.score}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Melhor:{' '}
              <span className="font-mono-num text-slate-900 dark:text-slate-200">{bestScore}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-900/90">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />{' '}
              Estrelas Ganhas
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-amber-700 dark:text-amber-300">
              +{telemetry.starsEarned}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Use na Oficina do Trenó</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-900/90">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <Gift className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" /> Presentes &amp; Distância
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-slate-950 dark:text-white">
              {telemetry.gifts} presentes
            </div>
            <div className="font-mono-num text-xs text-slate-600 dark:text-slate-400">
              {telemetry.distance} metros percorridos
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-900/90">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <BookCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Desafios BNCC
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-emerald-700 dark:text-emerald-300">
              {telemetry.bnccCorrect} / {telemetry.bnccTotal}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Acertos nesta corrida</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-red-600 font-display text-base font-bold text-white hover:bg-red-500"
          >
            <RotateCcw className="h-4 w-4" />
            Jogar Novamente
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenGarage}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-amber-500/45 bg-amber-50 text-sm font-semibold text-amber-950 hover:bg-amber-100 dark:border-amber-400/40 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
            >
              <Wrench className="h-4 w-4 text-amber-700 dark:text-amber-400" />
              Oficina do Trenó
            </button>

            <button
              type="button"
              onClick={onOpenBnccReport}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-500/45 bg-emerald-50 text-sm font-semibold text-emerald-950 hover:bg-emerald-100 dark:border-emerald-400/40 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-slate-800"
            >
              <BookCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              Relatório BNCC
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToMenu}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 text-xs font-semibold text-slate-800 hover:bg-slate-200 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            Menu Principal
          </button>
        </div>
      </div>
    </div>
  );
}
