import { CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, VocabularyItem } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { getCleanPlayableWord, shuffleArray } from './gameDataUtils';

interface ListeningQuizGameProps {
  pool: VocabularyItem[];
  cycle: CycleId;
  autoReadAloud: boolean;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onCompleteRound: (xpEarned: number, starsEarned: number, scoreCount: number) => void;
  t: TranslationDictionary;
}

interface ListeningQuestion {
  target: VocabularyItem;
  options: VocabularyItem[];
}

export function ListeningQuizGame({
  pool,
  cycle,
  autoReadAloud,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onCompleteRound,
  t,
}: ListeningQuizGameProps) {
  const [questions, setQuestions] = useState<ListeningQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const startRound = () => {
    const picked = shuffleArray(pool).slice(0, Math.min(4, pool.length));
    const list: ListeningQuestion[] = picked.map((target) => {
      const distractors = shuffleArray(pool.filter((w) => w.id !== target.id)).slice(0, 2);
      return {
        target,
        options: shuffleArray([target, ...distractors]),
      };
    });
    setQuestions(list);
    setQIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setFinished(false);
  };

  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);

  const current = questions[qIndex];

  useEffect(() => {
    if (autoReadAloud && current && !finished) {
      onSpeak(
        cycle === 'primary'
          ? getCleanPlayableWord(current.target.word)
          : `${getCleanPlayableWord(current.target.word)}. ${current.target.exampleSentence}`
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex, questions, finished]);

  if (!current) return null;

  const isCorrect = selectedId === current.target.id;

  const handleChoose = (item: VocabularyItem) => {
    if (selectedId !== null) return;
    setSelectedId(item.id);
    if (item.id === current.target.id) {
      onPlaySuccess();
      setCorrectCount((c) => c + 1);
    } else {
      onPlayTap();
    }
  };

  const handleNext = () => {
    onPlayTap();
    if (qIndex + 1 < questions.length) {
      setQIndex((prev) => prev + 1);
      setSelectedId(null);
    } else {
      setFinished(true);
      const stars = correctCount >= 4 ? 3 : correctCount >= 2 ? 2 : 1;
      onCompleteRound(15 + correctCount * 5, stars, correctCount);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--lk-muted)]">
        <span>{t.gameListeningPrompt}</span>
        <div className="flex items-center gap-3 font-mono-tabular">
          <span>
            {qIndex + 1} / {questions.length}
          </span>
          <button
            type="button"
            onClick={() => {
              onPlayTap();
              startRound();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-1.5 font-semibold text-[var(--lk-text)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.gameNewRoundBtn}</span>
          </button>
        </div>
      </div>

      {finished ? (
        <div className="lk-surface-alt p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-[var(--lk-text)]">
            {t.gameRoundCleared} ({correctCount} / {questions.length})
          </h3>
          <button
            type="button"
            onClick={startRound}
            className="lk-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            {t.gameNewRoundBtn}
          </button>
        </div>
      ) : (
        <div className="lk-surface-alt p-5 sm:p-6 space-y-5">
          <div className="flex flex-col items-center gap-3 text-center">
            <button
              type="button"
              onClick={() =>
                onSpeak(
                  cycle === 'primary'
                    ? getCleanPlayableWord(current.target.word)
                    : `${getCleanPlayableWord(current.target.word)}. ${current.target.exampleSentence}`
                )
              }
              className="lk-btn-primary inline-flex items-center gap-2.5 px-6 py-3 text-base font-bold cursor-pointer"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              <span>{t.listenBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {current.options.map((opt) => {
              const picked = selectedId === opt.id;
              const right = opt.id === current.target.id;
              let cls =
                'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:border-[var(--lk-accent)]';
              if (selectedId !== null && right) {
                cls =
                  'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/45 dark:text-emerald-100';
              } else if (picked && !right) {
                cls =
                  'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/45 dark:text-rose-100';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={selectedId !== null}
                  onClick={() => handleChoose(opt)}
                  className={`flex min-h-[5.5rem] flex-col items-center justify-center gap-1.5 rounded-[var(--lk-radius-card)] border p-4 text-center transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {cycle === 'primary' && opt.visualEmoji && (
                    <span className="text-3xl leading-none" aria-hidden="true">
                      {opt.visualEmoji}
                    </span>
                  )}
                  <span className="text-sm font-bold">{opt.arabicHint}</span>
                  {selectedId !== null && (
                    <LtrText className="text-xs font-semibold opacity-80">
                      {getCleanPlayableWord(opt.word)}
                    </LtrText>
                  )}
                </button>
              );
            })}
          </div>

          {selectedId !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div
                className={`flex items-center gap-2 text-xs font-semibold ${
                  isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isCorrect ? t.correctFeedback : t.tryAgainFeedback}</span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="lk-btn-primary px-5 py-2 text-sm font-semibold cursor-pointer"
              >
                {qIndex + 1 < questions.length ? t.nextBtn : t.placementFinishBtn}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
