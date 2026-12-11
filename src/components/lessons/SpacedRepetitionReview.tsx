import { BookOpen, CheckCircle2, Eye, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { progressService, type SrsQuality } from '../../services/progressService';
import type { LevelCurriculum, LevelId, UiLanguage, VocabularyItem } from '../../types/curriculum';
import type { LearnerProfile } from '../../types/learner';
import { LtrText } from '../common/LtrText';

interface SpacedRepetitionReviewProps {
  curriculum: LevelCurriculum;
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  onSpeak: (text: string) => void;
  onReviewWord: (wordId: string, levelId: LevelId, quality: SrsQuality) => void;
  onBackToLessons: () => void;
  t: TranslationDictionary;
}

interface LevelVocabEntry {
  word: VocabularyItem;
  sequenceNumber: number;
  sectionTitle: string;
}

export function SpacedRepetitionReview({
  curriculum,
  profile,
  uiLanguage,
  onSpeak,
  onReviewWord,
  onBackToLessons,
  t,
}: SpacedRepetitionReviewProps) {
  const [mode, setMode] = useState<'due' | 'all'>('due');
  const [revealed, setRevealed] = useState(false);
  const [allIndex, setAllIndex] = useState(0);
  const [reviewedThisSession, setReviewedThisSession] = useState(0);

  const levelEntries = useMemo<LevelVocabEntry[]>(() => {
    const map = new Map<string, LevelVocabEntry>();
    for (const seq of curriculum.sequences) {
      for (const sec of seq.sections) {
        const secTitle =
          uiLanguage === 'ar' ? sec.titleAr : uiLanguage === 'fr' ? sec.titleFr : sec.titleEn;
        for (const item of sec.vocabulary) {
          if (!map.has(item.id)) {
            map.set(item.id, {
              word: item,
              sequenceNumber: seq.number,
              sectionTitle: secTitle,
            });
          }
        }
      }
    }
    return Array.from(map.values());
  }, [curriculum.sequences, uiLanguage]);

  const allWordIds = useMemo(() => levelEntries.map((entry) => entry.word.id), [levelEntries]);
  const dueState = useMemo(
    () => progressService.getDueVocabularyIds(profile, allWordIds),
    [profile, allWordIds]
  );

  const activeQueueEntries = useMemo(() => {
    if (mode === 'all') return levelEntries;
    const dueSet = new Set(dueState.queueIds);
    return levelEntries.filter((entry) => dueSet.has(entry.word.id));
  }, [mode, levelEntries, dueState.queueIds]);

  const currentIndex = mode === 'all' ? Math.min(allIndex, Math.max(0, activeQueueEntries.length - 1)) : 0;
  const currentEntry = activeQueueEntries[currentIndex];
  const currentRecord = currentEntry ? profile.srsRecords[currentEntry.word.id] : undefined;
  const intervalPreview = progressService.getNextIntervalPreviewDays(currentRecord);

  const handleRate = (quality: SrsQuality) => {
    if (!currentEntry) return;
    onReviewWord(currentEntry.word.id, curriculum.levelId, quality);
    setRevealed(false);
    setReviewedThisSession((c) => c + 1);
    if (mode === 'all') {
      setAllIndex((prev) => (prev + 1 < activeQueueEntries.length ? prev + 1 : 0));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('due');
              setRevealed(false);
            }}
            className={`rounded-[var(--lk-radius-btn)] border px-4 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'due'
                ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
                : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
            }`}
          >
            {t.srsModeDueOnly} ({dueState.queueIds.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('all');
              setAllIndex(0);
              setRevealed(false);
            }}
            className={`rounded-[var(--lk-radius-btn)] border px-4 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'all'
                ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
                : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
            }`}
          >
            {t.srsModeAllWords} ({levelEntries.length})
          </button>
        </div>

        <div className="text-xs font-medium text-[var(--lk-muted)] font-mono-tabular">
          {curriculum.code} · +{reviewedThisSession * 5} XP
        </div>
      </div>

      {!currentEntry ? (
        <div className="lk-card p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-[var(--lk-text)]">{t.srsEmptyTitle}</h3>
            <p className="text-sm text-[var(--lk-muted)] max-w-md mx-auto">{t.srsEmptyHint}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setMode('all');
                setAllIndex(0);
                setRevealed(false);
              }}
              className="lk-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.srsReviewAllBtn}</span>
            </button>
            <button
              type="button"
              onClick={onBackToLessons}
              className="inline-flex min-h-[var(--lk-touch-min)] items-center gap-2 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-4 py-2 text-sm font-semibold text-[var(--lk-text)] cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
              <span>{t.lessonsTabLabel}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="lk-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--lk-muted)]">
            <span>
              {t.sequencePrefix} {currentEntry.sequenceNumber} · {currentEntry.sectionTitle}
            </span>
            <span className="font-mono-tabular">
              {currentIndex + 1} / {activeQueueEntries.length}
            </span>
          </div>

          <div className="lk-surface-alt p-6 sm:p-8 flex flex-col items-center text-center gap-5">
            {curriculum.cycle === 'primary' && currentEntry.word.visualEmoji && (
              <div className="text-5xl leading-none" aria-hidden="true">
                {currentEntry.word.visualEmoji}
              </div>
            )}

            <div className="space-y-1.5">
              <LtrText className="text-3xl sm:text-4xl font-extrabold text-[var(--lk-text)]">
                {currentEntry.word.word}
              </LtrText>
              {currentEntry.word.phonetic && (
                <LtrText as="div" className="font-mono-tabular text-sm text-[var(--lk-muted)]">
                  {currentEntry.word.phonetic}
                </LtrText>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSpeak(currentEntry.word.word)}
              className="inline-flex min-h-[var(--lk-touch-min)] items-center gap-2 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] px-4 py-2 text-sm font-semibold text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
              <span>{t.listenBtn}</span>
            </button>

            {!revealed ? (
              <button
                type="button"
                onClick={() => {
                  setRevealed(true);
                  onSpeak(currentEntry.word.exampleSentence);
                }}
                className="lk-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold cursor-pointer"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>{t.srsRevealBtn}</span>
              </button>
            ) : (
              <div className="w-full max-w-xl space-y-4">
                <div className="rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] p-4 space-y-2">
                  <div className="text-base font-bold text-[var(--lk-text)]">
                    {currentEntry.word.arabicHint}
                    {currentEntry.word.frenchHint ? (
                      <span className="text-sm font-normal text-[var(--lk-muted)]">
                        {' '}
                        · {currentEntry.word.frenchHint}
                      </span>
                    ) : null}
                  </div>
                  <LtrText as="p" className="text-sm text-[var(--lk-muted)]">
                    {currentEntry.word.exampleSentence}
                  </LtrText>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="flex flex-col items-center justify-center rounded-[var(--lk-radius-btn)] border border-amber-300 bg-amber-50 px-3 py-3 text-amber-900 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/45 dark:text-amber-200 dark:hover:bg-amber-900/50 cursor-pointer"
                  >
                    <span className="text-sm font-bold">{t.srsHardLabel}</span>
                    <span className="font-mono-tabular text-xs opacity-80">
                      {intervalPreview.hard}
                      {t.srsDaysUnit}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="flex flex-col items-center justify-center rounded-[var(--lk-radius-btn)] border border-blue-300 bg-blue-50 px-3 py-3 text-blue-900 hover:bg-blue-100 dark:border-blue-700/60 dark:bg-blue-950/45 dark:text-blue-200 dark:hover:bg-blue-900/50 cursor-pointer"
                  >
                    <span className="text-sm font-bold">{t.srsGoodLabel}</span>
                    <span className="font-mono-tabular text-xs opacity-80">
                      {intervalPreview.good}
                      {t.srsDaysUnit}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="flex flex-col items-center justify-center rounded-[var(--lk-radius-btn)] border border-emerald-300 bg-emerald-50 px-3 py-3 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700/60 dark:bg-emerald-950/45 dark:text-emerald-200 dark:hover:bg-emerald-900/50 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1 text-sm font-bold">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.srsEasyLabel}</span>
                    </span>
                    <span className="font-mono-tabular text-xs opacity-80">
                      {intervalPreview.easy}
                      {t.srsDaysUnit}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
