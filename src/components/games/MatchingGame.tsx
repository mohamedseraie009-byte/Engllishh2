import { CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, VocabularyItem } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { getCleanPlayableWord, shuffleArray } from './gameDataUtils';

interface MatchingGameProps {
  pool: VocabularyItem[];
  cycle: CycleId;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onCompleteRound: (xpEarned: number, starsEarned: number, scoreCount: number) => void;
  t: TranslationDictionary;
}

export function MatchingGame({
  pool,
  cycle,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onCompleteRound,
  t,
}: MatchingGameProps) {
  const pairCount = cycle === 'primary' ? Math.min(4, pool.length) : Math.min(5, pool.length);

  const [roundItems, setRoundItems] = useState<VocabularyItem[]>([]);
  const [rightOptions, setRightOptions] = useState<VocabularyItem[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<{ leftId: string; rightId: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const startRound = () => {
    const picked = shuffleArray(pool).slice(0, pairCount);
    setRoundItems(picked);
    setRightOptions(shuffleArray(picked));
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongPair(null);
    setMistakes(0);
    setFinished(false);
  };

  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, pairCount]);

  const handleLeftClick = (item: VocabularyItem) => {
    if (matchedIds.includes(item.id) || finished) return;
    setWrongPair(null);
    setSelectedLeftId(item.id);
    onSpeak(getCleanPlayableWord(item.word));
  };

  const handleRightClick = (rightItem: VocabularyItem) => {
    if (!selectedLeftId || matchedIds.includes(rightItem.id) || finished) return;
    if (selectedLeftId === rightItem.id) {
      onPlaySuccess();
      const nextMatched = [...matchedIds, rightItem.id];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setWrongPair(null);
      if (nextMatched.length === roundItems.length && roundItems.length > 0) {
        setFinished(true);
        const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
        onCompleteRound(20 + stars * 5, stars, nextMatched.length);
      }
    } else {
      onPlayTap();
      setMistakes((m) => m + 1);
      setWrongPair({ leftId: selectedLeftId, rightId: rightItem.id });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--lk-muted)]">
        <span>{t.gameMatchPrompt}</span>
        <div className="flex items-center gap-3 font-mono-tabular">
          <span>
            {matchedIds.length} / {roundItems.length}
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

      {wrongPair && (
        <div className="flex items-center gap-2 rounded-[var(--lk-radius-btn)] border border-rose-300 dark:border-rose-700/60 bg-rose-50 dark:bg-rose-950/45 px-4 py-2 text-xs font-semibold text-rose-800 dark:text-rose-200">
          <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.tryAgainFeedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2.5">
          {roundItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedLeftId === item.id;
            const isWrong = wrongPair?.leftId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isMatched}
                onClick={() => handleLeftClick(item)}
                className={`flex w-full min-h-[var(--lk-touch-min)] items-center justify-between gap-3 rounded-[var(--lk-radius-btn)] border px-4 py-3 text-start transition-colors cursor-pointer disabled:cursor-default ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/45 dark:text-emerald-100'
                    : isWrong
                      ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/45 dark:text-rose-100'
                      : isSelected
                        ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]'
                        : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />}
                  <LtrText className="text-base font-bold">{getCleanPlayableWord(item.word)}</LtrText>
                </span>
                <Volume2 className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightOptions.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isWrong = wrongPair?.rightId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isMatched || !selectedLeftId}
                onClick={() => handleRightClick(item)}
                className={`flex w-full min-h-[var(--lk-touch-min)] items-center justify-between gap-3 rounded-[var(--lk-radius-btn)] border px-4 py-3 text-start transition-colors cursor-pointer disabled:cursor-default ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/45 dark:text-emerald-100'
                    : isWrong
                      ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/45 dark:text-rose-100'
                      : selectedLeftId
                        ? 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[var(--lk-accent)]'
                        : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-muted)]'
                }`}
              >
                <span className="flex items-center gap-2.5 text-sm font-bold">
                  {cycle === 'primary' && item.visualEmoji && (
                    <span className="text-xl leading-none" aria-hidden="true">
                      {item.visualEmoji}
                    </span>
                  )}
                  <span>{item.arabicHint}</span>
                </span>
                {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {finished && (
        <div className="flex items-center justify-between gap-3 rounded-[var(--lk-radius-btn)] border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/45 px-4 py-3 text-sm font-bold text-emerald-900 dark:text-emerald-100">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>{t.gameRoundCleared}</span>
          </span>
          <button
            type="button"
            onClick={startRound}
            className="rounded-lg border border-emerald-400 dark:border-emerald-600 bg-white dark:bg-[var(--lk-surface)] px-3 py-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-200 cursor-pointer"
          >
            {t.gameNewRoundBtn}
          </button>
        </div>
      )}
    </div>
  );
}
