import { CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { LtrText } from '../common/LtrText';
import { shuffleArray } from './gameDataUtils';

interface SentenceItem {
  id: string;
  sentence: string;
  arabicHint: string;
}

interface SentenceScrambleGameProps {
  sentences: SentenceItem[];
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onCompleteRound: (xpEarned: number, starsEarned: number, scoreCount: number) => void;
  t: TranslationDictionary;
}

interface WordToken {
  id: number;
  text: string;
}

export function SentenceScrambleGame({
  sentences,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onCompleteRound,
  t,
}: SentenceScrambleGameProps) {
  const [roundSentences, setRoundSentences] = useState<SentenceItem[]>([]);
  const [sIndex, setSIndex] = useState(0);
  const [tokens, setTokens] = useState<WordToken[]>([]);
  const [chosenTokenIds, setChosenTokenIds] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const setupSentence = (item: SentenceItem | undefined) => {
    if (!item) {
      setTokens([]);
      setChosenTokenIds([]);
      setStatus('idle');
      return;
    }
    const raw = item.sentence.split(/\s+/).map((text, idx) => ({ id: idx, text }));
    let scrambled = shuffleArray(raw);
    if (raw.length > 1 && scrambled.map((x) => x.text).join(' ') === item.sentence) {
      scrambled = [...scrambled.slice(1), scrambled[0]];
    }
    setTokens(scrambled);
    setChosenTokenIds([]);
    setStatus('idle');
  };

  const startRound = () => {
    const picked = shuffleArray(sentences).slice(0, Math.min(3, sentences.length));
    setRoundSentences(picked);
    setSIndex(0);
    setCorrectCount(0);
    setFinished(false);
    setupSentence(picked[0]);
  };

  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentences]);

  const current = roundSentences[sIndex];
  if (!current) {
    return (
      <div className="lk-surface-alt p-6 text-center text-sm text-[var(--lk-muted)]">
        {t.gameScramblePrompt}
      </div>
    );
  }

  const builtTokens = chosenTokenIds
    .map((id) => tokens.find((tok) => tok.id === id))
    .filter((tok): tok is WordToken => Boolean(tok));

  const builtSentence = builtTokens.map((tok) => tok.text).join(' ');

  const handleCheck = () => {
    if (builtSentence === current.sentence) {
      onPlaySuccess();
      onSpeak(current.sentence);
      setStatus('correct');
      setCorrectCount((c) => c + 1);
    } else {
      onPlayTap();
      setStatus('wrong');
    }
  };

  const handleNext = () => {
    onPlayTap();
    if (sIndex + 1 < roundSentences.length) {
      const nextIdx = sIndex + 1;
      setSIndex(nextIdx);
      setupSentence(roundSentences[nextIdx]);
    } else {
      setFinished(true);
      const stars = correctCount >= 3 ? 3 : correctCount >= 2 ? 2 : 1;
      onCompleteRound(20 + correctCount * 6, stars, correctCount);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--lk-muted)]">
        <span>{t.gameScramblePrompt}</span>
        <div className="flex items-center gap-3 font-mono-tabular">
          <span>
            {sIndex + 1} / {roundSentences.length}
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
        <div className="lk-surface-alt p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-[var(--lk-text)]">
              {current.arabicHint}
            </div>
            <button
              type="button"
              onClick={() => onSpeak(current.sentence)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--lk-accent)] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.hearSentenceBtn}</span>
            </button>
          </div>

          <LtrText className="min-h-[4rem] rounded-[var(--lk-radius-btn)] border-2 border-dashed border-[var(--lk-border)] bg-[var(--lk-surface)] p-3 flex flex-wrap items-center gap-2">
            {builtTokens.length === 0 ? (
              <span className="text-xs text-[var(--lk-muted)]">{t.gameTapWordsBelow}</span>
            ) : (
              builtTokens.map((tok) => (
                <button
                  key={tok.id}
                  type="button"
                  disabled={status === 'correct'}
                  onClick={() => {
                    onPlayTap();
                    setChosenTokenIds((prev) => prev.filter((id) => id !== tok.id));
                    setStatus('idle');
                  }}
                  className="rounded-lg border border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] px-3 py-1.5 text-sm font-bold text-[var(--lk-accent)] cursor-pointer disabled:cursor-default"
                >
                  {tok.text}
                </button>
              ))
            )}
          </LtrText>

          <LtrText className="flex flex-wrap gap-2">
            {tokens.map((tok) => {
              const used = chosenTokenIds.includes(tok.id);
              return (
                <button
                  key={tok.id}
                  type="button"
                  disabled={used || status === 'correct'}
                  onClick={() => {
                    onPlayTap();
                    setChosenTokenIds((prev) => [...prev, tok.id]);
                    setStatus('idle');
                  }}
                  className="rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3.5 py-2 text-sm font-bold text-[var(--lk-text)] hover:border-[var(--lk-accent)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  {tok.text}
                </button>
              );
            })}
          </LtrText>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              {status === 'correct' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t.correctFeedback}</span>
                </span>
              )}
              {status === 'wrong' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.tryAgainFeedback}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {status !== 'correct' ? (
                <>
                  <button
                    type="button"
                    disabled={chosenTokenIds.length === 0}
                    onClick={() => {
                      onPlayTap();
                      setChosenTokenIds([]);
                      setStatus('idle');
                    }}
                    className="rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--lk-muted)] disabled:opacity-40 cursor-pointer"
                  >
                    {t.gameClearBtn}
                  </button>
                  <button
                    type="button"
                    disabled={chosenTokenIds.length !== tokens.length}
                    onClick={handleCheck}
                    className="lk-btn-primary px-5 py-2 text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    {t.gameCheckAnswerBtn}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="lk-btn-primary px-5 py-2 text-sm font-semibold cursor-pointer"
                >
                  {sIndex + 1 < roundSentences.length ? t.nextBtn : t.placementFinishBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
