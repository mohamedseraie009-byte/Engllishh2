import { CheckCircle2, Flame, Play, RotateCcw, Timer, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, VocabularyItem } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { getCleanPlayableWord, shuffleArray } from './gameDataUtils';

interface TimedChallengeGameProps {
  pool: VocabularyItem[];
  cycle: CycleId;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onCompleteRound: (xpEarned: number, starsEarned: number, scoreCount: number) => void;
  t: TranslationDictionary;
}

interface SprintQuestion {
  target: VocabularyItem;
  options: VocabularyItem[];
}

const SPRINT_SECONDS = 45;

export function TimedChallengeGame({
  pool,
  cycle,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onCompleteRound,
  t,
}: TimedChallengeGameProps) {
  const [phase, setPhase] = useState<'ready' | 'running' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(SPRINT_SECONDS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [question, setQuestion] = useState<SprintQuestion | null>(null);

  const generateQuestion = (): SprintQuestion | null => {
    if (pool.length === 0) return null;
    const shuffled = shuffleArray(pool);
    const target = shuffled[0];
    const distractors = shuffled.slice(1, 3);
    return {
      target,
      options: shuffleArray([target, ...distractors]),
    };
  };

  const startSprint = () => {
    onPlayTap();
    setScore(0);
    setCombo(0);
    setTimeLeft(SPRINT_SECONDS);
    setQuestion(generateQuestion());
    setPhase('running');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'running' && timeLeft === 0) {
      setPhase('done');
      const stars = score >= 7 ? 3 : score >= 4 ? 2 : 1;
      const xp = Math.max(15, score * 6);
      onPlaySuccess();
      onCompleteRound(xp, stars, score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase]);

  const handleAnswer = (chosenId: string) => {
    if (phase !== 'running' || !question) return;
    if (chosenId === question.target.id) {
      onPlaySuccess();
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
    } else {
      onPlayTap();
      setCombo(0);
    }
    setQuestion(generateQuestion());
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--lk-muted)]">
        <span>{t.gameTimedPrompt}</span>
        <div className="flex items-center gap-3 font-mono-tabular">
          <span className="inline-flex items-center gap-1 font-bold text-[var(--lk-text)]">
            <Timer className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
            {timeLeft}s
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-amber-600">
            <Flame className="h-4 w-4" aria-hidden="true" />
            x{combo}
          </span>
          <span className="font-bold text-[var(--lk-accent)]">{score} pts</span>
        </div>
      </div>

      {phase === 'ready' && (
        <div className="lk-surface-alt p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
            <Timer className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="text-sm text-[var(--lk-muted)] max-w-md mx-auto">{t.gameTimedIntro}</p>
          <button
            type="button"
            onClick={startSprint}
            className="lk-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-bold cursor-pointer"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>{t.gameStartTimedBtn}</span>
          </button>
        </div>
      )}

      {phase === 'running' && question && (
        <div className="lk-surface-alt p-5 sm:p-6 space-y-5 text-center">
          <div className="flex flex-col items-center gap-2">
            {cycle === 'primary' && question.target.visualEmoji && (
              <span className="text-4xl leading-none" aria-hidden="true">
                {question.target.visualEmoji}
              </span>
            )}
            <div className="flex items-center gap-2">
              <LtrText className="text-2xl sm:text-3xl font-extrabold text-[var(--lk-text)]">
                {getCleanPlayableWord(question.target.word)}
              </LtrText>
              <button
                type="button"
                onClick={() => onSpeak(getCleanPlayableWord(question.target.word))}
                aria-label={t.listenBtn}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-accent)] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {question.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAnswer(opt.id)}
                className="min-h-[4rem] rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] px-4 py-3 text-sm font-bold text-[var(--lk-text)] hover:border-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
              >
                {opt.arabicHint}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="lk-surface-alt p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-[var(--lk-text)]">{t.gameRoundCleared}</h3>
            <p className="text-sm font-mono-tabular text-[var(--lk-muted)]">
              {score} {t.gameTimedScoreLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={startSprint}
            className="lk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t.gameNewRoundBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
}
