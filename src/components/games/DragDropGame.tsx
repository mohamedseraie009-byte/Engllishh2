import { CheckCircle2, GripVertical, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, VocabularyItem } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { getCleanPlayableWord, shuffleArray } from './gameDataUtils';

interface DragDropGameProps {
  pool: VocabularyItem[];
  cycle: CycleId;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onCompleteRound: (xpEarned: number, starsEarned: number, scoreCount: number) => void;
  t: TranslationDictionary;
}

export function DragDropGame({
  pool,
  cycle,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onCompleteRound,
  t,
}: DragDropGameProps) {
  const count = cycle === 'primary' ? Math.min(4, pool.length) : Math.min(5, pool.length);

  const [targets, setTargets] = useState<VocabularyItem[]>([]);
  const [bankWords, setBankWords] = useState<VocabularyItem[]>([]);
  const [placedMap, setPlacedMap] = useState<Record<string, boolean>>({});
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [draggedWordId, setDraggedWordId] = useState<string | null>(null);
  const [errorSlotId, setErrorSlotId] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const startRound = () => {
    const picked = shuffleArray(pool).slice(0, count);
    setTargets(picked);
    setBankWords(shuffleArray(picked));
    setPlacedMap({});
    setSelectedWordId(null);
    setDraggedWordId(null);
    setErrorSlotId(null);
    setMistakes(0);
  };

  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, count]);

  const tryPlaceWord = (wordId: string, targetId: string) => {
    if (placedMap[targetId]) return;
    if (wordId === targetId) {
      onPlaySuccess();
      const nextMap = { ...placedMap, [targetId]: true };
      setPlacedMap(nextMap);
      setSelectedWordId(null);
      setDraggedWordId(null);
      setErrorSlotId(null);

      const matchedTotal = Object.keys(nextMap).length;
      if (matchedTotal === targets.length && targets.length > 0) {
        const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
        onCompleteRound(20 + stars * 5, stars, matchedTotal);
      }
    } else {
      onPlayTap();
      setMistakes((m) => m + 1);
      setErrorSlotId(targetId);
    }
  };

  const remainingWords = bankWords.filter((item) => !placedMap[item.id]);
  const finished = targets.length > 0 && Object.keys(placedMap).length === targets.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--lk-muted)]">
        <span>{t.gameDragPrompt}</span>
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

      <div className="lk-surface-alt p-4 space-y-2.5">
        <div className="text-xs font-semibold text-[var(--lk-muted)]">{t.gameWordBankLabel}</div>
        <div className="flex flex-wrap gap-2.5">
          {remainingWords.map((item) => {
            const clean = getCleanPlayableWord(item.word);
            const selected = selectedWordId === item.id;
            return (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', item.id);
                  setDraggedWordId(item.id);
                  setSelectedWordId(item.id);
                  onSpeak(clean);
                }}
                onDragEnd={() => setDraggedWordId(null)}
                onClick={() => {
                  setSelectedWordId(item.id);
                  onSpeak(clean);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedWordId(item.id);
                    onSpeak(clean);
                  }
                }}
                className={`inline-flex min-h-[var(--lk-touch-min)] items-center gap-2 rounded-[var(--lk-radius-btn)] border px-4 py-2 text-sm font-bold select-none cursor-grab active:cursor-grabbing ${
                  selected
                    ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
                    : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:border-[var(--lk-accent)]'
                }`}
              >
                <GripVertical className="h-4 w-4 opacity-60" aria-hidden="true" />
                <LtrText>{clean}</LtrText>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {targets.map((target) => {
          const isPlaced = Boolean(placedMap[target.id]);
          const isError = errorSlotId === target.id;
          const clean = getCleanPlayableWord(target.word);

          return (
            <div
              key={target.id}
              onDragOver={(e) => {
                e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                const droppedId = e.dataTransfer.getData('text/plain') || draggedWordId;
                if (droppedId) {
                  tryPlaceWord(droppedId, target.id);
                }
              }}
              onClick={() => {
                if (!isPlaced && selectedWordId) {
                  tryPlaceWord(selectedWordId, target.id);
                }
              }}
              className={`flex min-h-[5.5rem] items-center justify-between gap-3 rounded-[var(--lk-radius-card)] border-2 border-dashed p-4 transition-colors ${
                isPlaced
                  ? 'border-solid border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/45 dark:text-emerald-100'
                  : isError
                    ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/45 dark:text-rose-100'
                    : selectedWordId
                      ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] cursor-pointer'
                      : 'border-[var(--lk-border)] bg-[var(--lk-surface)]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {target.visualEmoji && (
                  <span className="text-3xl leading-none shrink-0" aria-hidden="true">
                    {target.visualEmoji}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--lk-text)]">{target.arabicHint}</div>
                  {isPlaced && (
                    <LtrText className="mt-0.5 block text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                      {clean}
                    </LtrText>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                {isPlaced ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeak(clean);
                    }}
                    aria-label={`${t.listenBtn}: ${clean}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-[var(--lk-surface)] text-emerald-700 dark:text-emerald-300 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                ) : isError ? (
                  <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
                ) : (
                  <span className="text-xs font-medium text-[var(--lk-muted)]">
                    {t.gameDropHereLabel}
                  </span>
                )}
              </div>
            </div>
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
