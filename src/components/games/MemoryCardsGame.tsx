import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, VocabularyItem } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { getCleanPlayableWord, shuffleArray } from './gameDataUtils';

interface MemoryCardsGameProps {
  pool: VocabularyItem[];
  cycle: CycleId;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onCompleteRound: (xpEarned: number, starsEarned: number, scoreCount: number) => void;
  t: TranslationDictionary;
}

interface MemoryCard {
  uid: string;
  pairId: string;
  side: 'en' | 'clue';
  label: string;
  emoji?: string;
}

export function MemoryCardsGame({
  pool,
  cycle,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onCompleteRound,
  t,
}: MemoryCardsGameProps) {
  const pairCount = cycle === 'primary' ? Math.min(4, pool.length) : Math.min(6, pool.length);

  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const startRound = () => {
    const picked = shuffleArray(pool).slice(0, pairCount);
    const deck: MemoryCard[] = [];
    for (const item of picked) {
      const clean = getCleanPlayableWord(item.word);
      deck.push({
        uid: `${item.id}-en`,
        pairId: item.id,
        side: 'en',
        label: clean,
      });
      deck.push({
        uid: `${item.id}-clue`,
        pairId: item.id,
        side: 'clue',
        label: item.arabicHint,
        emoji: item.visualEmoji,
      });
    }
    setCards(shuffleArray(deck));
    setFlippedUids([]);
    setMatchedPairIds([]);
    setMoves(0);
    setLocked(false);
  };

  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, pairCount]);

  const handleCardClick = (card: MemoryCard) => {
    if (locked || flippedUids.includes(card.uid) || matchedPairIds.includes(card.pairId)) {
      return;
    }

    if (card.side === 'en') {
      onSpeak(card.label);
    } else {
      onPlayTap();
    }

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.uid === nextFlipped[0]);
      const second = cards.find((c) => c.uid === nextFlipped[1]);
      if (!first || !second) return;

      if (first.pairId === second.pairId) {
        onPlaySuccess();
        const nextMatched = [...matchedPairIds, first.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedUids([]);

        if (nextMatched.length === pairCount && pairCount > 0) {
          const stars = moves + 1 <= pairCount + 3 ? 3 : 2;
          onCompleteRound(25 + stars * 5, stars, nextMatched.length);
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlippedUids([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const finished = pairCount > 0 && matchedPairIds.length === pairCount;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--lk-muted)]">
        <span>{t.gameMemoryPrompt}</span>
        <div className="flex items-center gap-3 font-mono-tabular">
          <span>
            {matchedPairIds.length} / {pairCount} · {moves} {t.gameMovesLabel}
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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isRevealed = isMatched || flippedUids.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              disabled={isMatched || locked}
              onClick={() => handleCardClick(card)}
              className={`flex min-h-[6.5rem] flex-col items-center justify-center gap-1.5 rounded-[var(--lk-radius-card)] border p-3 text-center transition-all cursor-pointer disabled:cursor-default ${
                isMatched
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/45 dark:text-emerald-100'
                  : isRevealed
                    ? 'border-[var(--lk-accent)] bg-[var(--lk-surface)] text-[var(--lk-text)]'
                    : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)]'
              }`}
            >
              {!isRevealed ? (
                <Sparkles className="h-6 w-6 opacity-80" aria-hidden="true" />
              ) : (
                <>
                  {card.emoji && cycle === 'primary' && (
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {card.emoji}
                    </span>
                  )}
                  {card.side === 'en' ? (
                    <LtrText className="text-sm sm:text-base font-extrabold">{card.label}</LtrText>
                  ) : (
                    <span className="text-xs sm:text-sm font-bold">{card.label}</span>
                  )}
                  {isMatched && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  )}
                </>
              )}
            </button>
          );
        })}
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
