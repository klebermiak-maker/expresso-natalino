import { AlertTriangle, BookOpen, Gamepad2, Home } from 'lucide-react';
import { useRef } from 'react';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { RunRecoverySnapshot } from '../game/raceEngine';

interface WebglRecoveryModalProps {
  snapshot: RunRecoverySnapshot;
  onContinueIn2D: () => void;
  onContinueInQuiz: () => void;
  onBackToMenu: () => void;
}

export function WebglRecoveryModal({
  snapshot,
  onContinueIn2D,
  onContinueInQuiz,
  onBackToMenu,
}: WebglRecoveryModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(dialogRef, { active: true });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 dark:bg-[#060b17]/88">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="webgl-recovery-title"
        className="w-full max-w-md rounded-2xl border border-amber-500/50 bg-white p-6 text-slate-900 shadow-2xl dark:border-amber-400/45 dark:bg-[#0c162b] dark:text-slate-100"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          Modo 3D interrompido
        </div>
        <h2
          id="webgl-recovery-title"
          className="mt-1.5 font-display text-xl font-bold text-slate-950 dark:text-white"
        >
          Seu progresso foi preservado!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          O renderizador 3D parou neste dispositivo, mas suas respostas BNCC e sua pontuação atual continuam salvas sem duplicação.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-xs dark:border-white/10 dark:bg-slate-900/90">
          <div>
            <div className="text-slate-600 dark:text-slate-400">Pontuação</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-slate-950 dark:text-white">
              {snapshot.score}
            </div>
          </div>
          <div>
            <div className="text-slate-600 dark:text-slate-400">Distância</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-sky-700 dark:text-sky-300">
              {snapshot.distance}m
            </div>
          </div>
          <div>
            <div className="text-slate-600 dark:text-slate-400">BNCC</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-emerald-700 dark:text-emerald-300">
              {snapshot.bnccCorrect}/{snapshot.bnccTotal}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onContinueIn2D}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 font-display text-sm font-bold text-slate-950 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300"
          >
            <Gamepad2 className="h-4 w-4" />
            Continuar na Corrida 2D
          </button>

          <button
            type="button"
            onClick={onContinueInQuiz}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-500/45 bg-emerald-50 text-sm font-semibold text-emerald-950 hover:bg-emerald-100 dark:border-emerald-400/45 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/70"
          >
            <BookOpen className="h-4 w-4" />
            Continuar em Só desafios
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 text-xs font-semibold text-slate-800 hover:bg-slate-200 dark:border-white/15 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            Voltar ao Menu Principal
          </button>
        </div>
      </div>
    </div>
  );
}
