import { CheckCircle2, Delete, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, VocabularyItem } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { getCleanPlayableWord, getSpellingCandidates, shuffleArray } from './gameDataUtils';

interface SpellingBuilderGameProps {
  pool: VocabularyItem[];
  cycle: CycleId;
  autoReadAloud: boolean;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onCompleteRound: (xpEarned: number, starsEarned: number, scoreCount: number) => void;
  t: TranslationDictionary;
}

interface LetterTile {
  id: number;
  char: string;
}

export function SpellingBuilderGame({
  pool,
  cycle,
  autoReadAloud,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onCompleteRound,
  t,
}: SpellingBuilderGameProps) {
  const candidates = useMemo(() => getSpellingCandidates(pool, cycle), [pool, cycle]);
  const [roundWords, setRoundWords] = useState<VocabularyItem[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [chosenTileIds, setChosenTileIds] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const setupWord = (item: VocabularyItem | undefined) => {
    if (!item) {
      setTiles([]);
      setChosenTileIds([]);
      setStatus('idle');
      return;
    }
    const clean = getCleanPlayableWord(item.word).replace(/[^A-Za-z]/g, '').toLowerCase();
    const rawTiles = clean.split('').map((char, idx) => ({ id: idx, char }));
    let scrambled = shuffleArray(rawTiles);
    if (clean.length > 2 && scrambled.map((x) => x.char).join('') === clean) {
      scrambled = [...scrambled.slice(1), scrambled[0]];
    }
    setTiles(scrambled);
    setChosenTileIds([]);
    setStatus('idle');
  };

  const startRound = () => {
    const picked = shuffleArray(candidates).slice(0, Math.min(4, candidates.length));
    setRoundWords(picked);
    setWordIndex(0);
    setScore(0);
    setFinished(false);
    setupWord(picked[0]);
  };

  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidates]);

  const currentItem = roundWords[wordIndex];
  const targetClean = currentItem
    ? getCleanPlayableWord(currentItem.word).replace(/[^A-Za-z]/g, '').toLowerCase()
    : '';

  useEffect(() => {
    if (autoReadAloud && currentItem && !finished) {
      onSpeak(getCleanPlayableWord(currentItem.word));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordIndex, roundWords, finished]);

  const builtWord = chosenTileIds
    .map((id) => tiles.find((tile) => tile.id === id)?.char ?? '')
    .join('');

  const handleTileClick = (tileId: number) => {
    if (chosenTileIds.includes(tileId) || status === 'correct' || finished) return;
    onPlayTap();
    const nextChosen = [...chosenTileIds, tileId];
    setChosenTileIds(nextChosen);
    setStatus('idle');

    if (nextChosen.length === targetClean.length) {
      const candidateStr = nextChosen
        .map((id) => tiles.find((tile) => tile.id === id)?.char ?? '')
        .join('');
      if (candidateStr === targetClean) {
        onPlaySuccess();
        onSpeak(getCleanPlayableWord(currentItem!.word));
        setStatus('correct');
        setScore((s) => s + 1);
      } else {
        setStatus('wrong');
      }
    }
  };

  const handleNextWord = () => {
    onPlayTap();
    if (wordIndex + 1 < roundWords.length) {
      const nextIdx = wordIndex + 1;
      setWordIndex(nextIdx);
      setupWord(roundWords[nextIdx]);
    } else {
      setFinished(true);
      const finalScore = score;
      const stars = finalScore >= 4 ? 3 : finalScore >= 2 ? 2 : 1;
      onCompleteRound(20 + finalScore * 5, stars, finalScore);
    }
  };

  if (!currentItem) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--lk-muted)]">
        <span>{t.gameSpellingPrompt}</span>
        <div className="flex items-center gap-3 font-mono-tabular">
          <span>
            {wordIndex + 1} / {roundWords.length}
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
          <h3 className="text-lg font-bold text-[var(--lk-text)]">{t.gameRoundCleared}</h3>
          <button
            type="button"
            onClick={startRound}
            className="lk-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            {t.gameNewRoundBtn}
          </button>
        </div>
      ) : (
        <div className="lk-surface-alt p-5 sm:p-6 space-y-5 text-center">
          <div className="flex flex-col items-center gap-2">
            {cycle === 'primary' && currentItem.visualEmoji && (
              <span className="text-4xl leading-none" aria-hidden="true">
                {currentItem.visualEmoji}
              </span>
            )}
            <div className="text-lg font-bold text-[var(--lk-text)]">{currentItem.arabicHint}</div>
            <button
              type="button"
              onClick={() => onSpeak(getCleanPlayableWord(currentItem.word))}
              className="inline-flex min-h-[var(--lk-touch-min)] items-center gap-2 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] px-4 py-2 text-xs font-semibold text-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.listenBtn}</span>
            </button>
          </div>

          <LtrText className="flex flex-wrap items-center justify-center gap-2">
            {targetClean.split('').map((_, idx) => {
              const char = builtWord[idx] ?? '';
              return (
                <span
                  key={idx}
                  className={`flex h-12 w-11 items-center justify-center rounded-[var(--lk-radius-btn)] border-2 text-xl font-extrabold uppercase font-mono-tabular ${
                    status === 'correct'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/45 dark:text-emerald-100'
                      : status === 'wrong'
                        ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/45 dark:text-rose-100'
                        : char
                          ? 'border-[var(--lk-accent)] bg-[var(--lk-surface)] text-[var(--lk-text)]'
                          : 'border-dashed border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-muted)]'
                  }`}
                >
                  {char}
                </span>
              );
            })}
          </LtrText>

          <LtrText className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {tiles.map((tile) => {
              const used = chosenTileIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used || status === 'correct'}
                  onClick={() => handleTileClick(tile.id)}
                  className={`flex h-12 min-w-[3rem] items-center justify-center rounded-[var(--lk-radius-btn)] border px-3 text-lg font-extrabold uppercase font-mono-tabular transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                    used
                      ? 'border-[var(--lk-border)] bg-[var(--lk-surface)]'
                      : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:border-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)]'
                  }`}
                >
                  {tile.char}
                </button>
              );
            })}
          </LtrText>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {status !== 'correct' && (
              <>
                <button
                  type="button"
                  disabled={chosenTileIds.length === 0}
                  onClick={() => {
                    onPlayTap();
                    setChosenTileIds((prev) => prev.slice(0, -1));
                    setStatus('idle');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--lk-text)] disabled:opacity-40 cursor-pointer"
                >
                  <Delete className="h-4 w-4" aria-hidden="true" />
                  <span>{t.gameUndoBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={chosenTileIds.length === 0}
                  onClick={() => {
                    onPlayTap();
                    setChosenTileIds([]);
                    setStatus('idle');
                  }}
                  className="rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--lk-muted)] disabled:opacity-40 cursor-pointer"
                >
                  {t.gameClearBtn}
                </button>
              </>
            )}

            {status === 'wrong' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.tryAgainFeedback}</span>
              </span>
            )}

            {status === 'correct' && (
              <button
                type="button"
                onClick={handleNextWord}
                className="lk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{wordIndex + 1 < roundWords.length ? t.nextBtn : t.placementFinishBtn}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
