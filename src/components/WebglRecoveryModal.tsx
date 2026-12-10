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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060b17]/88 p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="webgl-recovery-title"
        className="w-full max-w-md rounded-2xl border border-amber-400/45 bg-[#0c162b] p-6 shadow-2xl"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-300">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          Modo 3D interrompido
        </div>
        <h2
          id="webgl-recovery-title"
          className="mt-1.5 font-display text-xl font-bold text-white"
        >
          Seu progresso foi preservado!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          O renderizador 3D parou neste dispositivo, mas suas respostas BNCC e sua pontuação atual continuam salvas sem duplicação.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-slate-900/90 p-3 text-center text-xs">
          <div>
            <div className="text-slate-400">Pontuação</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-white">
              {snapshot.score}
            </div>
          </div>
          <div>
            <div className="text-slate-400">Distância</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-sky-300">
              {snapshot.distance}m
            </div>
          </div>
          <div>
            <div className="text-slate-400">BNCC</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-emerald-300">
              {snapshot.bnccCorrect}/{snapshot.bnccTotal}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onContinueIn2D}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 font-display text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            <Gamepad2 className="h-4 w-4" />
            Continuar na Corrida 2D
          </button>

          <button
            type="button"
            onClick={onContinueInQuiz}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-950/60 text-sm font-semibold text-emerald-200 hover:bg-emerald-900/70"
          >
            <BookOpen className="h-4 w-4" />
            Continuar em Só desafios
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-900 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            Voltar ao Menu Principal
          </button>
        </div>
      </div>
    </div>
  );
}
