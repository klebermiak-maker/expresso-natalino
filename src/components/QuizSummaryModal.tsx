import { BookCheck, CheckCircle2, Home, Play, Star } from 'lucide-react';
import { useRef } from 'react';
import { GRADE_LABELS } from '../data/sleighConfig';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { GradeLevel, QuizSessionSummary, SubjectFilter } from '../types/game';

interface QuizSummaryModalProps {
  summary: QuizSessionSummary;
  grade: GradeLevel;
  subject: SubjectFilter;
  focusTrapActive?: boolean;
  onContinueQuiz: () => void;
  onOpenBnccReport: () => void;
  onBackToMenu: () => void;
}

const SUBJECT_LABELS: Record<SubjectFilter, string> = {
  misto: 'Língua Portuguesa + Matemática',
  portugues: 'Língua Portuguesa',
  matematica: 'Matemática',
};

export function QuizSummaryModal({
  summary,
  grade,
  subject,
  focusTrapActive = true,
  onContinueQuiz,
  onOpenBnccReport,
  onBackToMenu,
}: QuizSummaryModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(dialogRef, { active: focusTrapActive, onEscape: onBackToMenu });

  const accuracy =
    summary.answered > 0 ? Math.round((summary.correct / summary.answered) * 100) : 0;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060b17]/82 p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-summary-title"
        className="w-full max-w-lg rounded-2xl border border-emerald-400/35 bg-[#0c162b] p-6 shadow-2xl"
      >
        <div className="text-xs font-semibold text-emerald-300">
          Atividade Concluída · Só Desafios BNCC
        </div>
        <h2
          id="quiz-summary-title"
          className="mt-1 font-display text-2xl font-extrabold text-white"
        >
          Resultado da Atividade
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          {GRADE_LABELS[grade].title} · {SUBJECT_LABELS[subject]}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5 text-center">
            <div className="text-xs text-slate-400">Respondidas</div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-white">
              {summary.answered}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Acertos
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-emerald-300">
              {summary.correct}
            </div>
            <div className="font-mono-num text-xs text-slate-400">{accuracy}%</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-400">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Estrelas
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-amber-300">
              +{summary.starsEarned}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onOpenBnccReport}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 font-display text-base font-bold text-slate-950 hover:bg-emerald-400"
          >
            <BookCheck className="h-5 w-5" />
            Ver Relatório Pedagógico BNCC
          </button>

          <button
            type="button"
            onClick={onContinueQuiz}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-slate-900 text-sm font-semibold text-amber-200 hover:bg-slate-800"
          >
            <Play className="h-4 w-4 fill-current" />
            Responder Mais Questões
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-950/70 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            Voltar ao Menu Principal
          </button>
        </div>
      </div>
    </div>
  );
}
