import { BookOpen, Calculator, CheckCircle2, X, XCircle } from 'lucide-react';
import { GRADE_LABELS } from '../data/sleighConfig';
import { BnccHistoryEntry } from '../types/game';

interface BnccReportModalProps {
  history: BnccHistoryEntry[];
  onClose: () => void;
}

export function BnccReportModal({ history, onClose }: BnccReportModalProps) {
  const lpEntries = history.filter((h) => h.subject === 'portugues');
  const maEntries = history.filter((h) => h.subject === 'matematica');

  const lpCorrect = lpEntries.filter((h) => h.correct).length;
  const maCorrect = maEntries.filter((h) => h.correct).length;
  const totalCorrect = lpCorrect + maCorrect;
  const accuracy = history.length > 0 ? Math.round((totalCorrect / history.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b17]/80 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bncc-report-title"
        className="flex max-h-[84vh] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-[#0c162b] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 id="bncc-report-title" className="font-display text-xl font-bold text-white sm:text-2xl">
              Relatório Pedagógico BNCC
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Desempenho nas habilidades de Língua Portuguesa e Matemática em Itaúba - MT
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar relatório"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-slate-200 hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3">
            <div className="text-xs text-slate-400">Aproveitamento Geral</div>
            <div className="mt-1 font-mono-num text-xl font-bold text-emerald-300">{accuracy}%</div>
            <div className="text-[11px] text-slate-400">
              {totalCorrect} de {history.length} desafios
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <BookOpen className="h-3.5 w-3.5 text-amber-400" /> Português
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-white">
              {lpCorrect}/{lpEntries.length}
            </div>
            <div className="text-[11px] text-slate-400">Habilidades LP</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Calculator className="h-3.5 w-3.5 text-sky-400" /> Matemática
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-white">
              {maCorrect}/{maEntries.length}
            </div>
            <div className="text-[11px] text-slate-400">Habilidades MA</div>
          </div>
        </div>

        {/* Recent BNCC Skills List */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {history.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-6 text-center text-sm text-slate-400">
              Nenhum desafio BNCC respondido ainda. Inicie uma corrida em Itaúba e atravesse o primeiro Portal BNCC!
            </div>
          ) : (
            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-slate-950/50">
              {[...history].reverse().map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs sm:text-sm"
                >
                  <div className="flex items-start gap-2.5">
                    {item.correct ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    )}
                    <div>
                      <div className="font-semibold text-white">
                        <span className="font-mono-num text-sky-300">{item.bnccCode}</span> ·{' '}
                        {item.topic}
                      </div>
                      <div className="text-xs text-slate-400">
                        {GRADE_LABELS[item.grade].title} ·{' '}
                        {item.subject === 'portugues' ? 'Língua Portuguesa' : 'Matemática'} ·{' '}
                        {item.street}
                      </div>
                    </div>
                  </div>

                  <div className="font-mono-num text-xs font-bold">
                    {item.correct ? (
                      <span className="text-emerald-300">+{item.bonusPoints} pts</span>
                    ) : (
                      <span className="text-slate-400">Revisado</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            Fechar Relatório
          </button>
        </div>
      </div>
    </div>
  );
}
