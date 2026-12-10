import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { useMemo, useRef } from 'react';
import { GRADE_LABELS } from '../data/sleighConfig';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { BnccHistoryEntry } from '../types/game';

interface BnccReportModalProps {
  history: BnccHistoryEntry[];
  bestScore: number;
  lastRunScore?: number;
  onClose: () => void;
}

interface SkillSummary {
  bnccCode: string;
  topic: string;
  subject: 'portugues' | 'matematica';
  total: number;
  correct: number;
  pct: number;
}

export function BnccReportModal({
  history,
  bestScore,
  lastRunScore = 0,
  onClose,
}: BnccReportModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(dialogRef, { active: true, onEscape: onClose });

  const lpEntries = history.filter((h) => h.subject === 'portugues');
  const maEntries = history.filter((h) => h.subject === 'matematica');

  const lpCorrect = lpEntries.filter((h) => h.correct).length;
  const maCorrect = maEntries.filter((h) => h.correct).length;
  const totalCorrect = lpCorrect + maCorrect;
  const totalAnswered = history.length;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const skillBreakdown = useMemo<SkillSummary[]>(() => {
    const map = new Map<string, SkillSummary>();
    for (const item of history) {
      const existing = map.get(item.bnccCode);
      if (existing) {
        existing.total += 1;
        if (item.correct) existing.correct += 1;
        existing.pct = Math.round((existing.correct / existing.total) * 100);
      } else {
        map.set(item.bnccCode, {
          bnccCode: item.bnccCode,
          topic: item.topic,
          subject: item.subject,
          total: 1,
          correct: item.correct ? 1 : 0,
          pct: item.correct ? 100 : 0,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.bnccCode.localeCompare(b.bnccCode));
  }, [history]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/45 p-4 dark:bg-[#060b17]/82">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bncc-report-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-300 bg-white p-5 text-slate-900 shadow-2xl sm:p-6 dark:border-white/15 dark:bg-[#0c162b] dark:text-slate-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
          <div>
            <h2
              id="bncc-report-title"
              className="font-display text-xl font-bold text-slate-950 sm:text-2xl dark:text-white"
            >
              Relatório Pedagógico BNCC
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Desempenho nas habilidades de Língua Portuguesa e Matemática · Itaúba - MT
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar relatório BNCC"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary Metrics: BNCC Performance + Separate Race Score Field */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-slate-900/90">
            <div className="text-xs text-slate-600 dark:text-slate-400">Questões Respondidas</div>
            <div className="mt-1 font-mono-num text-xl font-bold text-slate-950 dark:text-white">
              {totalAnswered}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">
              LP: {lpEntries.length} · MAT: {maEntries.length}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-slate-900/90">
            <div className="text-xs text-slate-600 dark:text-slate-400">Acertos</div>
            <div className="mt-1 font-mono-num text-xl font-bold text-emerald-700 dark:text-emerald-300">
              {totalCorrect}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">
              LP: {lpCorrect} · MAT: {maCorrect}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-slate-900/90">
            <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
              <Award className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Porcentagem
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-sky-700 dark:text-sky-300">
              {accuracy}%
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Aproveitamento BNCC</div>
          </div>

          <div className="rounded-xl border border-amber-400/50 bg-amber-50 p-3 dark:border-amber-400/30 dark:bg-amber-950/25">
            <div className="flex items-center gap-1 text-xs font-medium text-amber-900 dark:text-amber-200">
              <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              Pontuação da Corrida
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-amber-800 dark:text-amber-300">
              {bestScore}
            </div>
            <div className="text-[11px] text-slate-700 dark:text-slate-300">
              {lastRunScore > 0 ? `Última corrida: ${lastRunScore} pts` : 'Recorde no trenó'}
            </div>
          </div>
        </div>

        {/* Scrollable Details: Skill Breakdown + Answer History with Error Explanations */}
        <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
          {totalAnswered === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-white/10 dark:bg-slate-950/60">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                Nenhuma questão respondida
              </p>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                Inicie uma corrida (3D ou 2D) ou abra o modo “Só desafios” para registrar respostas e acompanhar as habilidades BNCC.
              </p>
            </div>
          ) : (
            <>
              {/* Desempenho por Habilidade BNCC */}
              <section aria-labelledby="bncc-skills-heading">
                <h3
                  id="bncc-skills-heading"
                  className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300"
                >
                  Desempenho por Habilidade BNCC ({skillBreakdown.length})
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {skillBreakdown.map((skill) => (
                    <div
                      key={skill.bnccCode}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-slate-950/65"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-300">
                          {skill.subject === 'portugues' ? (
                            <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          ) : (
                            <Calculator className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                          )}
                          <span className="font-mono-num">{skill.bnccCode}</span>
                        </div>
                        <span className="font-mono-num text-xs font-bold text-slate-900 dark:text-white">
                          {skill.correct}/{skill.total} ({skill.pct}%)
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">{skill.topic}</div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            skill.pct >= 70
                              ? 'bg-emerald-500 dark:bg-emerald-400'
                              : skill.pct >= 40
                                ? 'bg-amber-500 dark:bg-amber-400'
                                : 'bg-rose-500 dark:bg-rose-400'
                          }`}
                          style={{ width: `${skill.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Histórico e Revisão de Erros */}
              <section aria-labelledby="bncc-history-heading">
                <h3
                  id="bncc-history-heading"
                  className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300"
                >
                  Histórico de Respostas e Revisão
                </h3>
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 dark:divide-white/10 dark:border-white/10 dark:bg-slate-950/50">
                  {[...history].reverse().map((item) => (
                    <div
                      key={item.id}
                      className={`space-y-1.5 px-4 py-3 text-xs sm:text-sm ${
                        item.grade <= 2 ? 'early-grades-caps uppercase tracking-wide' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          {item.correct ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                          <div>
                            <div className="font-semibold text-slate-950 dark:text-white">
                              <span className="font-mono-num text-sky-700 dark:text-sky-300">
                                {item.bnccCode}
                              </span>{' '}
                              · {item.topic}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-400">
                              {GRADE_LABELS[item.grade].title} ·{' '}
                              {item.subject === 'portugues' ? 'Língua Portuguesa' : 'Matemática'} ·{' '}
                              {item.street}
                            </div>
                          </div>
                        </div>

                        <div className="font-mono-num text-xs font-bold">
                          {item.correct ? (
                            <span className="text-emerald-700 dark:text-emerald-300">
                              Acerto{item.bonusPoints > 0 ? ` · +${item.bonusPoints} pts` : ''}
                            </span>
                          ) : (
                            <span className="text-rose-700 dark:text-rose-300">Erro · Revisão</span>
                          )}
                        </div>
                      </div>

                      {!item.correct && (
                        <div className="ml-6 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-slate-800 dark:border-rose-400/25 dark:bg-rose-950/35 dark:text-slate-200">
                          {item.prompt && (
                            <p className="font-semibold text-slate-950 dark:text-white">{item.prompt}</p>
                          )}
                          {item.selectedOption && (
                            <p className="mt-1 text-rose-800 dark:text-rose-200">
                              Sua resposta: <strong>{item.selectedOption}</strong>
                            </p>
                          )}
                          {item.correctOption && (
                            <p className="text-emerald-800 dark:text-emerald-300">
                              Resposta correta: <strong>{item.correctOption}</strong>
                            </p>
                          )}
                          {item.explanation && (
                            <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                              <strong className="text-amber-800 dark:text-amber-300">Explicação:</strong>{' '}
                              {item.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex justify-end border-t border-slate-200 pt-3 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300"
          >
            Fechar Relatório
          </button>
        </div>
      </div>
    </div>
  );
}
