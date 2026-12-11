import { ChevronLeft, ChevronRight, Eye, PenTool, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type {
  CycleId,
  HandwritingPractice,
  PhonicsFocus,
  UiLanguage,
  VocabularyItem,
} from '../../types/curriculum';
import type { ParentalSettings } from '../../types/learner';
import { LtrText } from '../common/LtrText';
import { InteractiveLetterTracePad } from './InteractiveLetterTracePad';

interface VocabularyFlashcardDeckProps {
  vocabulary: VocabularyItem[];
  phonicsFocus?: PhonicsFocus;
  handwritingPractice?: HandwritingPractice;
  cycle: CycleId;
  uiLanguage?: UiLanguage;
  arabicSupportLevel: ParentalSettings['arabicSupportLevel'];
  autoReadAloud: boolean;
  onSpeak: (text: string) => void;
  onPlayTap?: () => void;
  onPlaySuccess?: () => void;
  t: TranslationDictionary;
}

export function VocabularyFlashcardDeck({
  vocabulary,
  phonicsFocus,
  handwritingPractice,
  cycle,
  uiLanguage = 'ar',
  arabicSupportLevel,
  autoReadAloud,
  onSpeak,
  onPlayTap = () => {},
  onPlaySuccess = () => {},
  t,
}: VocabularyFlashcardDeckProps) {
  const [index, setIndex] = useState(0);
  const [hintRevealed, setHintRevealed] = useState(arabicSupportLevel === 'always');
  const [mobileView, setMobileView] = useState<'vocab' | 'phonics' | 'writing'>('vocab');
  const [sideTab, setSideTab] = useState<'phonics' | 'writing'>('phonics');

  const safeIndex = Math.min(index, Math.max(0, vocabulary.length - 1));
  const current = vocabulary[safeIndex];

  useEffect(() => {
    setIndex(0);
    setMobileView('vocab');
    setSideTab(phonicsFocus ? 'phonics' : 'writing');
  }, [vocabulary, phonicsFocus]);

  useEffect(() => {
    setHintRevealed(arabicSupportLevel === 'always');
  }, [safeIndex, arabicSupportLevel, vocabulary]);

  useEffect(() => {
    if (autoReadAloud && current) {
      onSpeak(current.word);
    }
    // Only auto-speak when switching card index or deck
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIndex, vocabulary]);

  if (!current) return null;

  const isPrimary = cycle === 'primary';
  const hasPhonics = Boolean(phonicsFocus);
  const hasWriting = Boolean(handwritingPractice);
  const hasSidePanel = hasPhonics || hasWriting;

  return (
    <div className="space-y-4">
      {/* Minimalist Word Progress Dots */}
      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-[var(--lk-muted)]">
        <span className="whitespace-nowrap">
          {t.vocabularyHeading} ·{' '}
          <span className="font-mono-tabular font-extrabold text-[var(--lk-text)]">
            {safeIndex + 1} / {vocabulary.length}
          </span>
        </span>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {vocabulary.map((wordItem, idx) => (
            <button
              key={wordItem.id}
              type="button"
              onClick={() => {
                setMobileView('vocab');
                setIndex(idx);
              }}
              aria-label={`${wordItem.word} (${idx + 1})`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === safeIndex
                  ? 'w-6 bg-[#2563EB] dark:bg-blue-500'
                  : 'w-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Mobile-only clean segmented switch between Vocabulary, Phonics & Handwriting */}
      {hasSidePanel && (
        <div
          className={`grid gap-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-1 lg:hidden ${
            hasPhonics && hasWriting ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileView('vocab')}
            className={`min-h-[40px] rounded-xl px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
              mobileView === 'vocab'
                ? 'bg-[#2563EB] text-white dark:bg-blue-600'
                : 'text-[var(--lk-text)] hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {t.vocabularyHeading}
          </button>

          {hasPhonics && (
            <button
              type="button"
              onClick={() => {
                setMobileView('phonics');
                setSideTab('phonics');
              }}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                mobileView === 'phonics'
                  ? 'bg-[#2563EB] text-white dark:bg-blue-600'
                  : 'text-[var(--lk-text)] hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.phonicsHeading}</span>
            </button>
          )}

          {hasWriting && (
            <button
              type="button"
              onClick={() => {
                setMobileView('writing');
                setSideTab('writing');
              }}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                mobileView === 'writing'
                  ? 'bg-[#2563EB] text-white dark:bg-blue-600'
                  : 'text-[var(--lk-text)] hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <PenTool className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.handwritingTraceTitle}</span>
            </button>
          )}
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 ${hasSidePanel ? 'lg:grid-cols-12 items-start' : ''}`}>
        {/* Clean Floating Flashcard */}
        <div
          className={`rounded-3xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-5 sm:p-7 shadow-[0_2px_0_0_rgba(148,163,184,0.16)] flex flex-col justify-between gap-5 ${
            hasSidePanel ? 'lg:col-span-7' : ''
          } ${hasSidePanel && mobileView !== 'vocab' ? 'hidden lg:flex' : 'flex'}`}
        >
          {/* Prompt Header + Circular Blue Speaker Button */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-1.5 text-start">
              <div className="flex flex-wrap items-center gap-2.5">
                {isPrimary && current.visualEmoji && (
                  <span className="text-3xl sm:text-4xl leading-none select-none" aria-hidden="true">
                    {current.visualEmoji}
                  </span>
                )}
                <LtrText className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--lk-text)]">
                  {current.word}
                </LtrText>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--lk-muted)]">
                {current.phonetic && (
                  <LtrText className="font-mono-tabular">{current.phonetic}</LtrText>
                )}
                {current.phonetic && current.partOfSpeech && <span aria-hidden="true">·</span>}
                {current.partOfSpeech && <LtrText>{current.partOfSpeech}</LtrText>}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSpeak(current.word)}
              aria-label={`${t.listenBtn}: ${current.word}`}
              title={t.listenBtn}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:text-sky-400 dark:hover:bg-sky-900/70 transition-transform active:scale-95 cursor-pointer"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Example Sentence + Meaning Card */}
          <div className="w-full rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <LtrText as="p" className="text-sm sm:text-base font-bold leading-relaxed text-[var(--lk-text)]">
                {current.exampleSentence}
              </LtrText>
              <button
                type="button"
                onClick={() => onSpeak(current.exampleSentence)}
                aria-label={t.hearSentenceBtn}
                title={t.hearSentenceBtn}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:text-sky-400 dark:hover:bg-sky-900/70 transition-transform active:scale-95 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {hintRevealed ? (
              <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-700 text-sm sm:text-base font-bold text-[#059669] dark:text-emerald-400">
                <span>{current.arabicHint}</span>
                {current.frenchHint ? (
                  <span className="font-semibold text-[var(--lk-muted)]"> · {current.frenchHint}</span>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setHintRevealed(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-extrabold text-[#2563EB] dark:text-sky-400 hover:underline cursor-pointer pt-1"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.srsRevealBtn}</span>
              </button>
            )}
          </div>

          {/* Card Prev / Next */}
          <div className="flex w-full items-center justify-between gap-3">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface-alt)] px-4 py-2 text-xs sm:text-sm font-bold text-[var(--lk-text)] shadow-[0_2px_0_0_rgba(148,163,184,0.16)] hover:border-[#2563EB] whitespace-nowrap disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <span>{t.prevBtn}</span>
            </button>

            <button
              type="button"
              disabled={safeIndex >= vocabulary.length - 1}
              onClick={() => setIndex((prev) => Math.min(vocabulary.length - 1, prev + 1))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface-alt)] px-4 py-2 text-xs sm:text-sm font-bold text-[var(--lk-text)] shadow-[0_2px_0_0_rgba(148,163,184,0.16)] hover:border-[#2563EB] whitespace-nowrap disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{t.nextBtn}</span>
              <ChevronRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Side Panel: Interactive Phonics Sound Board + Handwriting Tracing Pad */}
        {hasSidePanel && (
          <div
            className={`flex-col gap-3 lg:col-span-5 ${
              mobileView !== 'vocab' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {hasPhonics && hasWriting && (
              <div className="hidden lg:grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setSideTab('phonics');
                  }}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                    sideTab === 'phonics'
                      ? 'bg-[#2563EB] text-white dark:bg-blue-600'
                      : 'text-[var(--lk-text)] hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.phonicsHeading}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setSideTab('writing');
                  }}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                    sideTab === 'writing'
                      ? 'bg-[#2563EB] text-white dark:bg-blue-600'
                      : 'text-[var(--lk-text)] hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <PenTool className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.handwritingTraceTitle}</span>
                </button>
              </div>
            )}

            {phonicsFocus && (mobileView === 'phonics' || (mobileView === 'vocab' && sideTab === 'phonics')) && (
              <div className="rounded-3xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-5 shadow-[0_2px_0_0_rgba(148,163,184,0.16)] space-y-3.5">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/70 pb-3">
                  <h4 className="flex items-center gap-2 text-sm font-extrabold text-[var(--lk-text)] leading-normal">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
                    <span>{t.phonicsHeading}</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => onSpeak(phonicsFocus.examples.join(', '))}
                    aria-label={t.listenBtn}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:text-sky-400 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <LtrText as="p" className="text-base font-extrabold text-[#2563EB] dark:text-sky-400">
                  {phonicsFocus.targetSounds.join(' · ')}
                </LtrText>

                <p className="text-[11px] font-semibold text-[var(--lk-muted)]">
                  {t.phonicsTapToHearHint}
                </p>

                <div className="flex flex-wrap gap-2" dir="ltr">
                  {phonicsFocus.examples.map((exampleWord) => (
                    <button
                      key={exampleWord}
                      type="button"
                      onClick={() => {
                        onPlayTap();
                        onSpeak(exampleWord);
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] px-3 py-1.5 text-sm font-bold text-[var(--lk-text)] hover:border-[#2563EB] hover:bg-[#EBF3FF] dark:hover:bg-sky-950/50 transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
                      <span>{exampleWord}</span>
                    </button>
                  ))}
                </div>

                {phonicsFocus.note && (
                  <LtrText
                    as="p"
                    className="text-xs leading-relaxed text-[var(--lk-muted)] border-t border-slate-100 dark:border-slate-700/70 pt-2.5"
                  >
                    {phonicsFocus.note}
                  </LtrText>
                )}
              </div>
            )}

            {handwritingPractice &&
              (mobileView === 'writing' || (mobileView === 'vocab' && (sideTab === 'writing' || !hasPhonics))) && (
                <InteractiveLetterTracePad
                  handwritingPractice={handwritingPractice}
                  uiLanguage={uiLanguage}
                  onSpeak={onSpeak}
                  onPlayTap={onPlayTap}
                  onPlaySuccess={onPlaySuccess}
                  t={t}
                />
              )}
          </div>
        )}
      </div>
    </div>
  );
}

