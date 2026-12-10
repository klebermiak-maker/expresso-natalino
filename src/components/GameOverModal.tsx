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
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060b17]/78 p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gameover-title"
        className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0c162b] p-6 shadow-2xl"
      >
        <div className="text-xs font-semibold text-amber-300">
          {isNewRecord ? 'Novo Recorde em Itaúba - MT!' : 'Fim da Entrega Natalina'}
        </div>
        <h2 id="gameover-title" className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
          Excelente Viagem, Papai Noel!
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Último trecho: <strong className="text-sky-200">{telemetry.currentStreet}</strong> ·{' '}
          {GRADE_LABELS[grade].title}
        </p>

        {/* Summary Metrics Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Trophy className="h-3.5 w-3.5 text-amber-400" /> Pontuação Final
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-white">
              {telemetry.score}
            </div>
            <div className="text-xs text-slate-400">
              Melhor: <span className="font-mono-num text-slate-200">{bestScore}</span>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Estrelas Ganhas
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-amber-300">
              +{telemetry.starsEarned}
            </div>
            <div className="text-xs text-slate-400">Use na Oficina do Trenó</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Gift className="h-3.5 w-3.5 text-rose-400" /> Presentes &amp; Distância
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-white">
              {telemetry.gifts} presentes
            </div>
            <div className="font-mono-num text-xs text-slate-400">
              {telemetry.distance} metros percorridos
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <BookCheck className="h-3.5 w-3.5 text-emerald-400" /> Desafios BNCC
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-emerald-300">
              {telemetry.bnccCorrect} / {telemetry.bnccTotal}
            </div>
            <div className="text-xs text-slate-400">Acertos nesta corrida</div>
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
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-slate-900 text-sm font-semibold text-amber-200 hover:bg-slate-800"
            >
              <Wrench className="h-4 w-4 text-amber-400" />
              Oficina do Trenó
            </button>

            <button
              type="button"
              onClick={onOpenBnccReport}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-slate-900 text-sm font-semibold text-emerald-200 hover:bg-slate-800"
            >
              <BookCheck className="h-4 w-4 text-emerald-400" />
              Relatório BNCC
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToMenu}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-950/70 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            Menu Principal
          </button>
        </div>
      </div>
    </div>
  );
}
