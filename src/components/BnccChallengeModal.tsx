import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Flag,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  Scissors,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GRADE_LABELS } from '../data/sleighConfig';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { BnccQuestion } from '../types/game';
import { isSpeechSupported, speakPtBr, stopSpeech } from '../utils/speech';

export interface ChallengeDraftState {
  selectedIdx: number | null;
  showHint: boolean;
  eliminatedIdx: number | null;
  timeLeft: number;
  reward: { bonusPoints: number; bonusStars: number } | null;
}

interface BnccChallengeModalProps {
  question: BnccQuestion;
  currentStreet: string;
  currentStreak: number;
  mode: 'race' | 'quiz';
  quizQuestionNumber?: number;
  draft: ChallengeDraftState;
  onUpdateDraft: (updater: (prev: ChallengeDraftState) => ChallengeDraftState) => void;
  onAnswer: (
    selectedIdx: number,
    correct: boolean,
    speedBonusRatio: number,
  ) => {
    bonusPoints: number;
    bonusStars: number;
  };
  onContinue: () => void;
  onFinishQuiz?: () => void;
}

export const BONUS_TIME_SEC = 20;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function BnccChallengeModal({
  question,
  currentStreet,
  currentStreak,
  mode,
  quizQuestionNumber = 1,
  draft,
  onUpdateDraft,
  onAnswer,
  onContinue,
  onFinishQuiz,
}: BnccChallengeModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [challengePaused, setChallengePaused] = useState(false);
  const [speakingKind, setSpeakingKind] = useState<'none' | 'prompt' | 'options'>('none');
  const speechAvailable = isSpeechSupported();

  // Keep focus strictly inside the challenge dialog; Esc toggles challenge pause while preserving selected answer
  useDialogFocusTrap(dialogRef, {
    active: true,
    onEscape: () => setChallengePaused((prev) => !prev),
  });

  const { selectedIdx, showHint, eliminatedIdx, timeLeft, reward } = draft;
  const answered = selectedIdx !== null;
  const isCorrect = selectedIdx === question.correctIndex;
  const isEarlyGrades = question.grade <= 2;

  // Stop speech when question changes or modal closes
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [question.id]);

  // Countdown bonus timer (pauses cleanly when answered or paused)
  useEffect(() => {
    if (answered || challengePaused) return;
    const interval = window.setInterval(() => {
      onUpdateDraft((prev) => ({
        ...prev,
        timeLeft: Math.max(0, +(prev.timeLeft - 0.1).toFixed(1)),
      }));
    }, 100);
    return () => window.clearInterval(interval);
  }, [answered, challengePaused, onUpdateDraft]);

  const handleChoose = (idx: number) => {
    if (answered || challengePaused || idx === eliminatedIdx) return;
    stopSpeech();
    setSpeakingKind('none');
    const correct = idx === question.correctIndex;
    const speedRatio = timeLeft / BONUS_TIME_SEC;
    const result = onAnswer(idx, correct, speedRatio);
    onUpdateDraft((prev) => ({
      ...prev,
      selectedIdx: idx,
      reward: result,
    }));
  };

  const handleEliminateOne = () => {
    if (answered || challengePaused || eliminatedIdx !== null) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
    const pick = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
    onUpdateDraft((prev) => ({ ...prev, eliminatedIdx: pick }));
  };

  const handleSpeakPrompt = () => {
    if (!speechAvailable) return;
    if (speakingKind === 'prompt') {
      stopSpeech();
      setSpeakingKind('none');
      return;
    }
    const text = `Pergunta: ${question.prompt}`;
    const started = speakPtBr(text, isEarlyGrades ? 0.88 : 0.96);
    setSpeakingKind(started ? 'prompt' : 'none');
  };

  const handleSpeakOptions = () => {
    if (!speechAvailable) return;
    if (speakingKind === 'options') {
      stopSpeech();
      setSpeakingKind('none');
      return;
    }
    const spoken = question.options
      .map((opt, idx) =>
        idx === eliminatedIdx
          ? null
          : `Alternativa ${LETTERS[idx]}: ${opt}`,
      )
      .filter(Boolean)
      .join('. ');
    const started = speakPtBr(spoken, isEarlyGrades ? 0.86 : 0.95);
    setSpeakingKind(started ? 'options' : 'none');
  };

  // Keyboard shortcuts (1-4 to pick, D for hint, Enter to continue after answer)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (challengePaused) return;
      if (!answered) {
        if (e.key === '1') handleChoose(0);
        else if (e.key === '2') handleChoose(1);
        else if (e.key === '3') handleChoose(2);
        else if (e.key === '4') handleChoose(3);
        else if (e.key === 'd' || e.key === 'D') {
          onUpdateDraft((prev) => ({ ...prev, showHint: true }));
        }
      } else if (e.key === 'Enter') {
        const activeTag = document.activeElement?.tagName;
        // Let Enter trigger focused button naturally; if focus isn't on another button, advance
        if (activeTag !== 'BUTTON') {
          e.preventDefault();
          onContinue();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const SubjectIcon = question.subject === 'portugues' ? BookOpen : Calculator;
  const subjectLabel = question.subject === 'portugues' ? 'Língua Portuguesa' : 'Matemática';
  const timerPct = Math.round((timeLeft / BONUS_TIME_SEC) * 100);

  const feedbackAnnouncement = answered
    ? isCorrect
      ? `Resposta correta! ${question.explanation}`
      : `Resposta incorreta. A alternativa correta é ${LETTERS[question.correctIndex]}: ${question.options[question.correctIndex]}. ${question.explanation}`
    : '';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060b17]/80 p-3 sm:p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bncc-challenge-title"
        className={`max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-400/45 bg-[#0c162b] p-5 shadow-2xl sm:p-7 ${
          isEarlyGrades ? 'early-grades-caps uppercase tracking-wide' : ''
        }`}
      >
        {/* Screen-reader assertive live region for answer feedback */}
        <div role="status" aria-live="assertive" aria-atomic="true" className="sr-only">
          {feedbackAnnouncement}
        </div>

        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-2">
            <SubjectIcon className="h-4 w-4 text-amber-400" />
            <span className="font-semibold text-amber-300">
              {mode === 'quiz' ? `Só Desafios · Questão ${quizQuestionNumber}` : 'Portal BNCC'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-white">{GRADE_LABELS[question.grade].title}</span>
            <span aria-hidden="true">·</span>
            <span>{subjectLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num font-semibold text-sky-300">{question.bnccCode}</span>
          </div>

          <div className="flex items-center gap-2.5 font-mono-num text-xs font-semibold">
            {currentStreak > 0 && (
              <span className="text-emerald-300">Sequência {currentStreak}x</span>
            )}
            <span className="flex items-center gap-1.5 text-slate-200">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              {answered ? 'Respondido' : challengePaused ? 'Pausado' : `${Math.ceil(timeLeft)}s`}
            </span>
            <button
              type="button"
              onClick={() => setChallengePaused((prev) => !prev)}
              aria-label={challengePaused ? 'Retomar questão' : 'Pausar questão'}
              className="flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-slate-900 px-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              {challengePaused ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" /> Retomar
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pausar
                </>
              )}
            </button>
          </div>
        </div>

        {/* Location context */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-rose-400" />
          <span>{currentStreet} · Itaúba - Mato Grosso</span>
          <span aria-hidden="true">·</span>
          <span>{question.topic}</span>
        </div>

        {/* Bonus Timer Bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full transition-all duration-100 ${
              timerPct > 40 ? 'bg-sky-400' : 'bg-amber-400'
            }`}
            style={{ width: `${timerPct}%` }}
          />
        </div>

        {/* Short friendly instruction for 1º e 2º ano */}
        {isEarlyGrades && (
          <p className="mt-3 rounded-xl border border-sky-400/30 bg-sky-950/35 px-3.5 py-2 text-sm font-semibold text-sky-100">
            Leia ou ouça a pergunta e toque na resposta certa.
          </p>
        )}

        {/* Pause Banner inside Challenge (preserves selected answer & hint!) */}
        {challengePaused ? (
          <div className="mt-5 rounded-xl border border-amber-400/40 bg-slate-950/90 p-5 text-center">
            <h3 className="font-display text-lg font-bold text-white">Desafio Pausado</h3>
            <p className="mt-1 text-sm text-slate-300">
              {answered
                ? 'Sua resposta selecionada continua salva. Volte quando quiser continuar.'
                : 'A corrida está pausada. Quando estiver pronto, volte para responder.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setChallengePaused(false)}
                className="flex h-11 items-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 hover:bg-amber-300"
              >
                <Play className="h-4 w-4 fill-current" />
                Voltar à Questão
              </button>
              {mode === 'quiz' && onFinishQuiz && (
                <button
                  type="button"
                  onClick={onFinishQuiz}
                  className="flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-slate-900 px-4 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                >
                  <Flag className="h-4 w-4" />
                  Encerrar Atividade
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Question Prompt — larger typography for 1º & 2º ano */}
            <h2
              id="bncc-challenge-title"
              className={`mt-4 font-display font-bold leading-snug text-white ${
                isEarlyGrades ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {question.prompt}
            </h2>

            {/* Audio Reading (pt-BR) + Pedagogical Helpers */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {speechAvailable && (
                <>
                  <button
                    type="button"
                    onClick={handleSpeakPrompt}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-slate-900 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-slate-800"
                  >
                    {speakingKind === 'prompt' ? (
                      <VolumeX className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                    {speakingKind === 'prompt' ? 'Parar leitura' : 'Ouvir pergunta'}
                  </button>

                  <button
                    type="button"
                    onClick={handleSpeakOptions}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-slate-900 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-slate-800"
                  >
                    {speakingKind === 'options' ? (
                      <VolumeX className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                    {speakingKind === 'options' ? 'Parar alternativas' : 'Ouvir alternativas'}
                  </button>
                </>
              )}

              {!answered && (
                <>
                  <button
                    type="button"
                    onClick={() => onUpdateDraft((prev) => ({ ...prev, showHint: true }))}
                    disabled={showHint}
                    className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      showHint
                        ? 'border-amber-400/20 bg-amber-950/30 text-amber-200/70'
                        : 'border-amber-400/35 bg-slate-900 text-amber-200 hover:bg-slate-800'
                    }`}
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                    {showHint ? 'Dica ativa' : 'Dica (D)'}
                  </button>

                  <button
                    type="button"
                    onClick={handleEliminateOne}
                    disabled={eliminatedIdx !== null}
                    className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      eliminatedIdx !== null
                        ? 'border-white/10 bg-slate-900/50 text-slate-500'
                        : 'border-sky-400/35 bg-slate-900 text-sky-200 hover:bg-slate-800'
                    }`}
                  >
                    <Scissors className="h-3.5 w-3.5 text-sky-400" />
                    {eliminatedIdx !== null ? '1 eliminada' : 'Eliminar 1 incorreta'}
                  </button>
                </>
              )}
            </div>

            {showHint && !answered && (
              <div
                className={`mt-3 rounded-xl border border-amber-400/30 bg-amber-950/40 px-4 py-2.5 leading-relaxed text-amber-100 ${
                  isEarlyGrades ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                }`}
              >
                <strong className="text-amber-300">Dica:</strong> {question.hint}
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
                    aria-pressed={selectedIdx === idx}
                    onClick={() => handleChoose(idx)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left font-semibold transition-colors ${
                      isEarlyGrades ? 'min-h-[64px] text-base sm:text-lg' : 'min-h-[54px] text-sm sm:text-base'
                    } ${buttonStyle}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 font-mono-num text-sm font-bold">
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

            {/* Pedagogical Feedback & Resume / Finish Actions */}
            {answered && reward ? (
              <div className="mt-5 rounded-xl border border-white/15 bg-slate-950/85 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-display text-base font-bold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        <span className="text-emerald-300">
                          {mode === 'quiz'
                            ? 'Muito bem! Resposta correta!'
                            : 'Parabéns! Pontos Bônus e Turbo Liberados'}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-amber-400" />
                        <span className="text-amber-200">Quase lá! Veja a explicação BNCC</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3 font-mono-num text-sm font-bold">
                    {mode === 'race' && reward.bonusPoints > 0 && (
                      <span className="text-sky-300">+{reward.bonusPoints} pts</span>
                    )}
                    <span className="flex items-center gap-1 text-amber-300">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />+{reward.bonusStars}
                    </span>
                  </div>
                </div>

                <p
                  className={`mt-2 leading-relaxed text-slate-200 ${
                    isEarlyGrades ? 'text-base' : 'text-sm'
                  }`}
                >
                  {question.explanation}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                  {mode === 'quiz' && onFinishQuiz && (
                    <button
                      type="button"
                      onClick={onFinishQuiz}
                      className="flex h-11 items-center gap-2 rounded-xl border border-emerald-400/40 bg-slate-900 px-4 text-sm font-semibold text-emerald-200 hover:bg-slate-800"
                    >
                      <Flag className="h-4 w-4" />
                      Encerrar e Ver Resultado
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onContinue}
                    className="flex h-11 items-center gap-2 rounded-xl bg-amber-400 px-5 font-display text-sm font-bold text-slate-950 hover:bg-amber-300"
                  >
                    {mode === 'quiz' ? 'Próxima Questão' : 'Continuar Corrida em Itaúba'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  {isEarlyGrades
                    ? 'Teclas 1, 2, 3 ou 4 para responder.'
                    : 'Atalhos: teclas 1, 2, 3 ou 4 para responder · D para dica · Esc para pausar.'}
                </span>
                {mode === 'quiz' && onFinishQuiz && (
                  <button
                    type="button"
                    onClick={onFinishQuiz}
                    className="font-semibold text-slate-300 underline-offset-4 hover:text-white hover:underline"
                  >
                    Encerrar e ver resultado
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
