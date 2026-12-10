import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Lightbulb,
  MapPin,
  Scissors,
  Star,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { GRADE_LABELS } from '../data/sleighConfig';
import { BnccQuestion } from '../types/game';

interface BnccChallengeModalProps {
  question: BnccQuestion;
  currentStreet: string;
  currentStreak: number;
  onAnswer: (correct: boolean, speedBonusRatio: number) => {
    bonusPoints: number;
    bonusStars: number;
  };
  onContinue: () => void;
}

const BONUS_TIME_SEC = 20;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function BnccChallengeModal({
  question,
  currentStreet,
  currentStreak,
  onAnswer,
  onContinue,
}: BnccChallengeModalProps) {
  const [timeLeft, setTimeLeft] = useState(BONUS_TIME_SEC);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [eliminatedIdx, setEliminatedIdx] = useState<number | null>(null);
  const [reward, setReward] = useState<{ bonusPoints: number; bonusStars: number } | null>(null);

  const answered = selectedIdx !== null;
  const isCorrect = selectedIdx === question.correctIndex;

  useEffect(() => {
    if (answered) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, +(prev - 0.1).toFixed(1)));
    }, 100);
    return () => window.clearInterval(interval);
  }, [answered]);

  const handleChoose = (idx: number) => {
    if (answered || idx === eliminatedIdx) return;
    setSelectedIdx(idx);
    const correct = idx === question.correctIndex;
    const speedRatio = timeLeft / BONUS_TIME_SEC;
    const result = onAnswer(correct, speedRatio);
    setReward(result);
  };

  const handleEliminateOne = () => {
    if (answered || eliminatedIdx !== null) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
    const pick = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
    setEliminatedIdx(pick);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!answered) {
        if (e.key === '1') handleChoose(0);
        else if (e.key === '2') handleChoose(1);
        else if (e.key === '3') handleChoose(2);
        else if (e.key === '4') handleChoose(3);
        else if (e.key === 'd' || e.key === 'D') setShowHint(true);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const SubjectIcon = question.subject === 'portugues' ? BookOpen : Calculator;
  const subjectLabel = question.subject === 'portugues' ? 'Língua Portuguesa' : 'Matemática';
  const timerPct = Math.round((timeLeft / BONUS_TIME_SEC) * 100);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060b17]/76 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bncc-challenge-title"
        className="w-full max-w-2xl rounded-2xl border border-amber-400/40 bg-[#0c162b] p-5 shadow-2xl sm:p-7"
      >
        {/* Top Metadata Row: Unboxed clean typography with separators */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-2">
            <SubjectIcon className="h-4 w-4 text-amber-400" />
            <span className="font-semibold text-amber-300">Portal BNCC</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-white">{GRADE_LABELS[question.grade].title}</span>
            <span aria-hidden="true">·</span>
            <span>{subjectLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num font-semibold text-sky-300">{question.bnccCode}</span>
          </div>

          <div className="flex items-center gap-3 font-mono-num text-xs font-semibold">
            {currentStreak > 0 && (
              <span className="text-emerald-300">Sequência {currentStreak}x</span>
            )}
            <span className="flex items-center gap-1.5 text-slate-200">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              {answered ? 'Respondido' : `${Math.ceil(timeLeft)}s bônus`}
            </span>
          </div>
        </div>

        {/* Location context in Itaúba - MT */}
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-rose-400" />
          <span>{currentStreet} · Itaúba - Mato Grosso</span>
          <span aria-hidden="true">·</span>
          <span>{question.topic}</span>
        </div>

        {/* Speed Bonus Progress Bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full transition-all duration-100 ${
              timerPct > 40 ? 'bg-sky-400' : 'bg-amber-400'
            }`}
            style={{ width: `${timerPct}%` }}
          />
        </div>

        <h2
          id="bncc-challenge-title"
          className="mt-4 font-display text-xl font-bold leading-snug text-white sm:text-2xl"
        >
          {question.prompt}
        </h2>

        {/* Interactive Pedagogical Helpers (Hint + Eliminate 1 Option) */}
        {!answered && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint(true)}
              disabled={showHint}
              className={`flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                showHint
                  ? 'border-amber-400/20 bg-amber-950/30 text-amber-200/70'
                  : 'border-amber-400/35 bg-slate-900 text-amber-200 hover:bg-slate-800'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
              {showHint ? 'Dica ativa' : 'Pedir Dica BNCC (D)'}
            </button>

            <button
              type="button"
              onClick={handleEliminateOne}
              disabled={eliminatedIdx !== null}
              className={`flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                eliminatedIdx !== null
                  ? 'border-white/10 bg-slate-900/50 text-slate-500'
                  : 'border-sky-400/35 bg-slate-900 text-sky-200 hover:bg-slate-800'
              }`}
            >
              <Scissors className="h-3.5 w-3.5 text-sky-400" />
              {eliminatedIdx !== null ? '1 alternativa eliminada' : 'Eliminar 1 incorreta'}
            </button>
          </div>
        )}

        {showHint && !answered && (
          <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-950/40 px-4 py-2.5 text-xs leading-relaxed text-amber-100 sm:text-sm">
            <strong className="text-amber-300">Dica do Professor Noel:</strong> {question.hint}
          </div>
        )}

        {/* 4 Interactive Answer Options */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {question.options.map((opt, idx) => {
            const isEliminated = idx === eliminatedIdx;
            let buttonStyle =
              'border-white/15 bg-slate-900/95 text-slate-100 hover:border-amber-400/60 hover:bg-slate-800';

            if (isEliminated && !answered) {
              buttonStyle = 'border-white/5 bg-slate-950/50 text-slate-600 line-through';
            } else if (answered) {
              if (idx === question.correctIndex) {
                buttonStyle = 'border-emerald-400 bg-emerald-950/90 text-emerald-100';
              } else if (idx === selectedIdx) {
                buttonStyle = 'border-rose-400 bg-rose-950/90 text-rose-100';
              } else {
                buttonStyle = 'border-white/10 bg-slate-950/60 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered || isEliminated}
                onClick={() => handleChoose(idx)}
                className={`flex min-h-[54px] items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 sm:text-base ${buttonStyle}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 font-mono-num text-xs font-bold">
                  {LETTERS[idx]}
                </span>
                <span className="flex-1 leading-snug">{opt}</span>
                {answered && idx === question.correctIndex && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                )}
                {answered && idx === selectedIdx && idx !== question.correctIndex && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Pedagogical Feedback & Resume Confirmation */}
        {answered && reward ? (
          <div className="mt-5 rounded-xl border border-white/15 bg-slate-950/85 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-base font-bold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span className="text-emerald-300">Parabéns! Pontos Bônus e Turbo Liberados</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-amber-400" />
                    <span className="text-amber-200">Quase lá! Veja a explicação BNCC</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 font-mono-num text-sm font-bold">
                {reward.bonusPoints > 0 && (
                  <span className="text-sky-300">+{reward.bonusPoints} pts</span>
                )}
                <span className="flex items-center gap-1 text-amber-300">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />+{reward.bonusStars}
                </span>
              </div>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-slate-200">{question.explanation}</p>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onContinue}
                className="flex h-11 items-center gap-2 rounded-xl bg-amber-400 px-5 font-display text-sm font-bold text-slate-950 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-white"
              >
                Continuar Corrida em Itaúba
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-xs text-slate-400">
            Atalhos: teclas 1, 2, 3 ou 4 para responder · tecla D para pedir dica pedagógica.
          </p>
        )}
      </div>
    </div>
  );
}
