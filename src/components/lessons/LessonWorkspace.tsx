import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Menu,
  RotateCcw,
  Smile,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { progressService, type SrsQuality } from '../../services/progressService';
import type {
  CurriculumSection,
  CurriculumSequence,
  LevelCurriculum,
  LevelId,
  PracticeItem,
  UiLanguage,
} from '../../types/curriculum';
import type { LearnerProfile, SectionExitFeedback } from '../../types/learner';
import { LtrText } from '../common/LtrText';
import { SmartTutorDrawer } from './SmartTutorDrawer';
import { SpacedRepetitionReview } from './SpacedRepetitionReview';
import { VocabularyFlashcardDeck } from './VocabularyFlashcardDeck';

interface LessonWorkspaceProps {
  curriculum: LevelCurriculum;
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  isOnline?: boolean;
  initialTab?: 'lessons' | 'review';
  initialSequenceIndex?: number;
  initialSectionIndex?: number;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onReviewWord: (wordId: string, levelId: LevelId, quality: SrsQuality) => void;
  onCompleteSection: (
    levelId: LevelId,
    sectionId: string,
    wordIds: string[],
    xpEarned: number,
    starsEarned: number,
    exitFeedback?: Omit<SectionExitFeedback, 'updatedAt'>
  ) => void;
  onExit: () => void;
  t: TranslationDictionary;
}

type LessonStep = 0 | 1 | 2 | 3;

interface BookLessonEntry {
  pageNumber: number;
  seqIndex: number;
  secIndex: number;
  sequence: CurriculumSequence;
  section: CurriculumSection;
}

interface ActiveQuizFeedback {
  isCorrect: boolean;
  subtitle: string;
  isLtrSubtitle?: boolean;
  onRetry: () => void;
}

function buildFallbackPractice(section: CurriculumSection): PracticeItem[] {
  if (section.practiceItems && section.practiceItems.length > 0) {
    return section.practiceItems;
  }
  const items: PracticeItem[] = [];
  const words = section.vocabulary;
  for (let i = 0; i < Math.min(3, words.length); i++) {
    const target = words[i];
    const distractors = words
      .filter((w) => w.id !== target.id)
      .slice(0, 2)
      .map((w) => w.word);
    if (distractors.length >= 1) {
      items.push({
        id: `${section.id}-auto-${i}`,
        kind: 'meaning',
        promptEn: `Which word means "${target.arabicHint}"?`,
        promptAr: 'اختر الكلمة الإنجليزية المناسبة:',
        options: [target.word, ...distractors],
        correctAnswer: target.word,
      });
    }
  }
  return items;
}

export function LessonWorkspace({
  curriculum,
  profile,
  uiLanguage,
  isOnline = true,
  initialTab = 'lessons',
  initialSequenceIndex = 0,
  initialSectionIndex = 0,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onReviewWord,
  onCompleteSection,
  onExit,
  t,
}: LessonWorkspaceProps) {
  const bookLessons = useMemo<BookLessonEntry[]>(() => {
    const entries: BookLessonEntry[] = [];
    curriculum.sequences.forEach((sequence, seqIndex) => {
      sequence.sections.forEach((section, secIndex) => {
        entries.push({
          pageNumber: entries.length + 1,
          seqIndex,
          secIndex,
          sequence,
          section,
        });
      });
    });
    return entries;
  }, [curriculum.sequences]);

  const resolveInitialPageIndex = (seqIdx: number, secIdx: number) => {
    const found = bookLessons.findIndex(
      (item) => item.seqIndex === seqIdx && item.secIndex === secIdx
    );
    return found >= 0 ? found : 0;
  };

  const [activeTab, setActiveTab] = useState<'lessons' | 'review'>(initialTab);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [lessonPageIdx, setLessonPageIdx] = useState(() =>
    resolveInitialPageIndex(initialSequenceIndex, initialSectionIndex)
  );
  const [step, setStep] = useState<LessonStep>(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [showGrammarHint, setShowGrammarHint] = useState(false);
  const [step1MobilePane, setStep1MobilePane] = useState<'context' | 'check'>('context');

  // Sub-page indices inside steps 1, 2, 3 so content never stacks tall
  const [contextMediaTab, setContextMediaTab] = useState<'listen' | 'read'>('listen');
  const [compIdx, setCompIdx] = useState(0);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [miniIdx, setMiniIdx] = useState(0);

  const [compAnswers, setCompAnswers] = useState<Record<string, number>>({});
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, string>>({});
  const [miniCheckAnswers, setMiniCheckAnswers] = useState<Record<string, string>>({});
  const [learnedNote, setLearnedNote] = useState('');
  const [needHelpNote, setNeedHelpNote] = useState('');
  const [feeling, setFeeling] = useState<'happy' | 'unsure' | 'excited'>('happy');
  const [sectionJustCompleted, setSectionJustCompleted] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setLessonPageIdx(resolveInitialPageIndex(initialSequenceIndex, initialSectionIndex));
    setStep(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSequenceIndex, initialSectionIndex]);

  useEffect(() => {
    setLessonPageIdx(0);
    setStep(0);
  }, [curriculum.levelId]);

  const safeLessonIdx = Math.min(lessonPageIdx, Math.max(0, bookLessons.length - 1));
  const activeEntry = bookLessons[safeLessonIdx];
  const sequence = activeEntry?.sequence;
  const section = activeEntry?.section;

  useEffect(() => {
    setCompAnswers({});
    setPracticeAnswers({});
    setMiniCheckAnswers({});
    setSectionJustCompleted(false);
    setLearnedNote(section?.titleEn ?? '');
    setNeedHelpNote('');
    setFeeling('happy');
    setCompIdx(0);
    setPracticeIdx(0);
    setMiniIdx(0);
    setStep1MobilePane('context');
    setShowGrammarHint(false);
    setContextMediaTab(section?.listeningScript ? 'listen' : 'read');
  }, [section?.id, section?.titleEn, section?.listeningScript]);

  const allLevelWordIds = useMemo(() => {
    const ids = new Set<string>();
    for (const seq of curriculum.sequences) {
      for (const sec of seq.sections) {
        for (const w of sec.vocabulary) {
          ids.add(w.id);
        }
      }
    }
    return Array.from(ids);
  }, [curriculum.sequences]);

  const dueCount = useMemo(
    () => progressService.getDueVocabularyIds(profile, allLevelWordIds).queueIds.length,
    [profile, allLevelWordIds]
  );

  const practiceItems = useMemo(
    () => (section ? buildFallbackPractice(section) : []),
    [section]
  );

  const miniCheckItems = useMemo(() => {
    if (!section) return [];
    const words = section.vocabulary;
    return words.slice(0, Math.min(3, words.length)).map((target, idx) => {
      const distractors = words
        .filter((w) => w.id !== target.id)
        .slice(0, 2)
        .map((w) => w.word);
      const options = [target.word, ...distractors];
      const rotated =
        options.length === 3 && idx % 3 === 1
          ? [options[1], options[0], options[2]]
          : options.length === 3 && idx % 3 === 2
            ? [options[1], options[2], options[0]]
            : options;
      return {
        id: `${section.id}-mini-${target.id}`,
        target,
        options: rotated,
      };
    });
  }, [section]);

  if (!activeEntry || !sequence || !section) return null;

  const isSectionCompleted = profile.stats.completedSectionIds.includes(section.id);

  const getSequenceTitle = (seq: CurriculumSequence) =>
    uiLanguage === 'ar' ? seq.titleAr : uiLanguage === 'fr' ? seq.titleFr : seq.titleEn;

  const getSectionTitle = (sec: CurriculumSection) =>
    uiLanguage === 'ar' ? sec.titleAr : uiLanguage === 'fr' ? sec.titleFr : sec.titleEn;

  const jumpToLessonPage = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= bookLessons.length) return;
    onPlayTap();
    setLessonPageIdx(targetIdx);
    setStep(0);
  };

  const handleSelectComprehension = (qId: string, optionIdx: number, correctIdx: number) => {
    setCompAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    if (optionIdx === correctIdx) {
      onPlaySuccess();
    } else {
      onPlayTap();
    }
  };

  const handleSelectPractice = (itemId: string, chosen: string, correct: string) => {
    setPracticeAnswers((prev) => ({ ...prev, [itemId]: chosen }));
    if (chosen === correct) {
      onPlaySuccess();
    } else {
      onPlayTap();
    }
  };

  const handleSelectMiniCheck = (itemId: string, chosen: string, correct: string) => {
    setMiniCheckAnswers((prev) => ({ ...prev, [itemId]: chosen }));
    if (chosen === correct) {
      onPlaySuccess();
    } else {
      onPlayTap();
    }
  };

  const miniCorrectCount = miniCheckItems.filter(
    (item) => miniCheckAnswers[item.id] === item.target.word
  ).length;

  const handleCompleteCurrentSection = () => {
    const starsEarned =
      miniCorrectCount === miniCheckItems.length ? 3 : miniCorrectCount >= 1 ? 2 : 1;
    const xpEarned = 30 + miniCorrectCount * 10;
    onPlaySuccess();
    onCompleteSection(
      curriculum.levelId,
      section.id,
      section.vocabulary.map((v) => v.id),
      xpEarned,
      starsEarned,
      {
        learned: learnedNote.trim() || section.titleEn,
        needHelp: needHelpNote.trim() || 'None',
        feeling,
      }
    );
    setSectionJustCompleted(true);
  };

  const hasPrevLesson = safeLessonIdx > 0;
  const hasNextLesson = safeLessonIdx + 1 < bookLessons.length;

  const stepLabels = [
    t.stepDiscoverLabel,
    t.stepContextLabel,
    t.stepPracticeLabel,
    t.stepCheckLabel,
  ];

  const compQuestions = section.comprehensionQuestions ?? [];
  const safeCompIdx = Math.min(compIdx, Math.max(0, compQuestions.length - 1));
  const currentCompQ = compQuestions[safeCompIdx];

  const safePracticeIdx = Math.min(practiceIdx, Math.max(0, practiceItems.length - 1));
  const currentPractice = practiceItems[safePracticeIdx];

  // Step 3 sub-pages: 0..(miniCheckItems.length - 1) are questions, miniCheckItems.length is Exit Ticket
  const totalStep3Pages = miniCheckItems.length + 1;
  const safeMiniIdx = Math.min(miniIdx, totalStep3Pages - 1);
  const currentMiniItem = safeMiniIdx < miniCheckItems.length ? miniCheckItems[safeMiniIdx] : null;

  const hasBothListenAndRead = Boolean(section.listeningScript && section.readingText);
  const stepContextShortLabel =
    uiLanguage === 'ar'
      ? 'الاستماع والقراءة'
      : uiLanguage === 'fr'
        ? 'Écoute & lecture'
        : 'Listen & Read';

  const handleFooterPrev = () => {
    onPlayTap();
    if (step === 3 && safeMiniIdx > 0) {
      setMiniIdx(safeMiniIdx - 1);
    } else if (step === 2 && safePracticeIdx > 0) {
      setPracticeIdx(safePracticeIdx - 1);
    } else if (step === 2) {
      setStep(1);
      if (!isDesktop && compQuestions.length > 0) {
        setStep1MobilePane('check');
        setCompIdx(compQuestions.length - 1);
      }
    } else if (step === 1) {
      if (!isDesktop && compQuestions.length > 0 && step1MobilePane === 'check') {
        if (safeCompIdx > 0) {
          setCompIdx(safeCompIdx - 1);
        } else {
          setStep1MobilePane('context');
        }
      } else if (isDesktop && safeCompIdx > 0) {
        setCompIdx(safeCompIdx - 1);
      } else {
        setStep(0);
      }
    } else if (step > 0) {
      setStep((step - 1) as LessonStep);
    } else if (hasPrevLesson) {
      jumpToLessonPage(safeLessonIdx - 1);
    }
  };

  const handleFooterNext = () => {
    onPlayTap();
    if (step === 0) {
      setStep1MobilePane('context');
      setStep(1);
    } else if (step === 1) {
      if (!isDesktop && compQuestions.length > 0 && step1MobilePane === 'context') {
        setStep1MobilePane('check');
        setCompIdx(0);
      } else if (safeCompIdx + 1 < compQuestions.length) {
        setCompIdx(safeCompIdx + 1);
      } else {
        setStep(2);
      }
    } else if (step === 2 && safePracticeIdx + 1 < practiceItems.length) {
      setPracticeIdx(safePracticeIdx + 1);
    } else if (step < 3) {
      setStep((step + 1) as LessonStep);
    } else if (step === 3 && safeMiniIdx + 1 < totalStep3Pages) {
      setMiniIdx(safeMiniIdx + 1);
    } else if (hasNextLesson) {
      jumpToLessonPage(safeLessonIdx + 1);
    }
  };

  // Compute bottom floating feedback banner when an interactive quiz item is answered
  let activeQuizFeedback: ActiveQuizFeedback | null = null;
  if (activeTab === 'lessons') {
    if (
      step === 1 &&
      currentCompQ &&
      (isDesktop || step1MobilePane === 'check') &&
      compAnswers[currentCompQ.id] !== undefined
    ) {
      const isCorrect = compAnswers[currentCompQ.id] === currentCompQ.correctIndex;
      activeQuizFeedback = {
        isCorrect,
        subtitle: isCorrect
          ? currentCompQ.explanationEn || t.lessonCorrectEncourage
          : t.tryAgainFeedback,
        isLtrSubtitle: isCorrect && Boolean(currentCompQ.explanationEn),
        onRetry: () => {
          onPlayTap();
          setCompAnswers((prev) => {
            const next = { ...prev };
            delete next[currentCompQ.id];
            return next;
          });
        },
      };
    } else if (step === 2 && currentPractice && practiceAnswers[currentPractice.id] !== undefined) {
      const isCorrect = practiceAnswers[currentPractice.id] === currentPractice.correctAnswer;
      const customExplanation =
        uiLanguage === 'ar'
          ? currentPractice.explanationAr || currentPractice.explanationEn
          : currentPractice.explanationEn;
      activeQuizFeedback = {
        isCorrect,
        subtitle: isCorrect
          ? customExplanation || t.lessonCorrectEncourage
          : customExplanation || t.tryAgainFeedback,
        isLtrSubtitle: Boolean(
          customExplanation && (uiLanguage !== 'ar' || !currentPractice.explanationAr)
        ),
        onRetry: () => {
          onPlayTap();
          setPracticeAnswers((prev) => {
            const next = { ...prev };
            delete next[currentPractice.id];
            return next;
          });
        },
      };
    } else if (
      step === 3 &&
      currentMiniItem &&
      miniCheckAnswers[currentMiniItem.id] !== undefined
    ) {
      const isCorrect = miniCheckAnswers[currentMiniItem.id] === currentMiniItem.target.word;
      activeQuizFeedback = {
        isCorrect,
        subtitle: isCorrect ? t.lessonCorrectEncourage : t.tryAgainFeedback,
        onRetry: () => {
          onPlayTap();
          setMiniCheckAnswers((prev) => {
            const next = { ...prev };
            delete next[currentMiniItem.id];
            return next;
          });
        },
      };
    }
  }

  const canGoPrev =
    step > 0 ||
    safeCompIdx > 0 ||
    safePracticeIdx > 0 ||
    safeMiniIdx > 0 ||
    (!isDesktop && step === 1 && step1MobilePane === 'check') ||
    hasPrevLesson;

  const isOnExitTicket = step === 3 && !currentMiniItem;

  return (
    <div
      data-cycle={curriculum.cycle}
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#F8FAFC] dark:bg-[var(--lk-canvas)] text-[var(--lk-text)]"
    >
      {/* Minimalist Top Bar matching reference: Close (X) + Menu | Segmented Royal Blue Progress | Amber Star Pill */}
      <header className="shrink-0 bg-[#F8FAFC]/95 dark:bg-[var(--lk-canvas)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2.5 px-3 pt-3 pb-1.5 sm:px-6">
          {/* Start Controls: Close (X) + Lesson Book Drawer Toggle */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onPlayTap();
                onExit();
              }}
              aria-label={t.backToHubBtn}
              title={t.backToHubBtn}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#2563EB] dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-6 w-6 stroke-[2.5]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                onPlayTap();
                setDrawerOpen((prev) => !prev);
              }}
              aria-label={t.openMenuLabel}
              title={t.openMenuLabel}
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented Royal Blue Progress Pills (4 Lesson Steps) */}
          <div
            className="flex flex-1 max-w-md items-center gap-1.5 px-1"
            role="tablist"
            aria-label={t.lessonsTabLabel}
          >
            {stepLabels.map((label, idx) => {
              const sIdx = idx as LessonStep;
              const filled = activeTab === 'lessons' && idx <= step;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'lessons' && step === sIdx}
                  title={label}
                  aria-label={label}
                  onClick={() => {
                    onPlayTap();
                    setActiveTab('lessons');
                    setStep(sIdx);
                  }}
                  className={`h-2.5 flex-1 rounded-full transition-all cursor-pointer ${
                    filled
                      ? 'bg-[#2563EB] dark:bg-blue-500'
                      : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
                  }`}
                />
              );
            })}
          </div>

          {/* Warm Yellow Star Pill Badge */}
          <div className="flex shrink-0 items-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 dark:border-amber-700/60 bg-[#FEF3C7] dark:bg-amber-950/70 px-3 py-1 shadow-2xs">
              <span className="font-mono-tabular text-sm font-extrabold text-[#B45309] dark:text-amber-200">
                {profile.stats.stars}
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F59E0B] text-white">
                <Star className="h-3 w-3 fill-white" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>

        {/* Discreet Lesson Meta Sub-Line */}
        {activeTab === 'lessons' && (
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 pb-2 text-[11px] sm:text-xs font-bold text-[var(--lk-muted)] sm:px-6">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="font-mono-tabular text-[#2563EB] dark:text-sky-400 whitespace-nowrap">
                {t.lessonBookPageLabel} {activeEntry.pageNumber}/{bookLessons.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate text-[var(--lk-text)]">{getSectionTitle(section)}</span>
              {isSectionCompleted && (
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-label={t.completedLabel}
                />
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onPlayTap();
                  setAssistantOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#2563EB]/30 bg-[#EBF3FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8] hover:border-[#2563EB] dark:border-sky-400/40 dark:bg-sky-950/60 dark:text-sky-200 whitespace-nowrap transition-colors cursor-pointer"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>{t.lessonAskAssistantBtn}</span>
              </button>

              {section.grammarFocus.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setShowGrammarHint((prev) => !prev);
                  }}
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    showGrammarHint
                      ? 'border-[#2563EB] bg-[#EBF3FF] text-[#2563EB] dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-muted)] hover:text-[var(--lk-text)]'
                  }`}
                >
                  {t.grammarHeading}
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'lessons' && showGrammarHint && section.grammarFocus.length > 0 && (
          <div className="mx-auto max-w-3xl px-4 pb-2 sm:px-6">
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] px-3.5 py-2.5 text-xs text-[var(--lk-text)] shadow-xs space-y-1">
              {section.grammarFocus.slice(0, 2).map((pattern) => (
                <LtrText key={pattern} as="p" className="font-semibold leading-snug">
                  • {pattern}
                </LtrText>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Open Breathable Main Stage */}
      <main className="flex flex-1 min-h-0 flex-col overflow-hidden">
        {activeTab === 'review' ? (
          <div className="mx-auto w-full max-w-4xl flex-1 min-h-0 overflow-y-auto px-4 py-3 sm:px-6">
            <SpacedRepetitionReview
              curriculum={curriculum}
              profile={profile}
              uiLanguage={uiLanguage}
              onSpeak={onSpeak}
              onReviewWord={onReviewWord}
              onBackToLessons={() => setActiveTab('lessons')}
              t={t}
            />
          </div>
        ) : (
          <>
            {/* Scrollable Centered Learning Stage */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-2 sm:px-6 sm:py-4">
              <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-center">
                {/* Step 0: Vocabulary Flashcards + Phonics + Handwriting Trace */}
                {step === 0 && (
                  <div className="mx-auto w-full max-w-4xl">
                    <VocabularyFlashcardDeck
                      vocabulary={section.vocabulary}
                      phonicsFocus={section.phonicsFocus}
                      handwritingPractice={section.handwritingPractice}
                      cycle={curriculum.cycle}
                      uiLanguage={uiLanguage}
                      arabicSupportLevel={profile.parentalSettings.arabicSupportLevel}
                      autoReadAloud={profile.parentalSettings.autoReadAloud}
                      onSpeak={onSpeak}
                      onPlayTap={onPlayTap}
                      onPlaySuccess={onPlaySuccess}
                      t={t}
                    />
                  </div>
                )}

                {/* Step 1: Listen & Read + Comprehension Check */}
                {step === 1 && (
                  <div className="mx-auto w-full max-w-5xl space-y-4">
                    {compQuestions.length > 0 && (
                      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-1 lg:hidden">
                        <button
                          type="button"
                          onClick={() => {
                            onPlayTap();
                            setStep1MobilePane('context');
                          }}
                          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                            step1MobilePane === 'context'
                              ? 'bg-[#2563EB] text-white dark:bg-blue-600'
                              : 'text-[var(--lk-text)] hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{stepContextShortLabel}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onPlayTap();
                            setStep1MobilePane('check');
                          }}
                          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                            step1MobilePane === 'check'
                              ? 'bg-[#2563EB] text-white dark:bg-blue-600'
                              : 'text-[var(--lk-text)] hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {t.checkComprehensionHeading} ({safeCompIdx + 1}/{compQuestions.length})
                          </span>
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
                      {/* Context Passage / Dialogue Card */}
                      <div
                        className={`rounded-3xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-4 sm:p-6 shadow-[0_2px_0_0_rgba(148,163,184,0.16)] space-y-3 ${
                          compQuestions.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12 max-w-3xl mx-auto w-full'
                        } ${
                          compQuestions.length > 0 && step1MobilePane !== 'context'
                            ? 'hidden lg:block'
                            : 'block'
                        }`}
                      >
                        {hasBothListenAndRead && (
                          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700/70 pb-3">
                            <button
                              type="button"
                              onClick={() => {
                                onPlayTap();
                                setContextMediaTab('listen');
                              }}
                              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                                contextMediaTab === 'listen'
                                  ? 'border-[#2563EB] bg-[#2563EB] text-white dark:bg-blue-600'
                                  : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                              }`}
                            >
                              <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <LtrText>{section.listeningScript?.title ?? 'Listen'}</LtrText>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onPlayTap();
                                setContextMediaTab('read');
                              }}
                              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                                contextMediaTab === 'read'
                                  ? 'border-[#2563EB] bg-[#2563EB] text-white dark:bg-blue-600'
                                  : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                              }`}
                            >
                              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <LtrText>{section.readingText?.title ?? 'Read'}</LtrText>
                            </button>
                          </div>
                        )}

                        {section.listeningScript &&
                          (!hasBothListenAndRead || contextMediaTab === 'listen') && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--lk-text)]">
                                  <Headphones className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
                                  <LtrText>{section.listeningScript.title ?? 'Listen & Repeat'}</LtrText>
                                </h2>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSpeak(
                                      section.listeningScript!.lines.map((l) => l.text).join(' ')
                                    )
                                  }
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#EBF3FF] dark:bg-sky-950/60 px-3.5 py-1.5 text-xs font-extrabold text-[#2563EB] dark:text-sky-400 hover:bg-[#DBEAFE] whitespace-nowrap cursor-pointer"
                                >
                                  <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  <span>{t.playDialogueBtn}</span>
                                </button>
                              </div>

                              <div className="divide-y divide-slate-100 dark:divide-slate-700/70 rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] lg:max-h-[300px] lg:overflow-y-auto">
                                {section.listeningScript.lines.map((line, i) => (
                                  <div
                                    key={i}
                                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                                  >
                                    <LtrText className="text-sm leading-relaxed text-[var(--lk-text)]">
                                      {line.speaker ? (
                                        <strong className="text-[#2563EB] dark:text-sky-400">
                                          {line.speaker}:{' '}
                                        </strong>
                                      ) : null}
                                      {line.text}
                                    </LtrText>
                                    <button
                                      type="button"
                                      onClick={() => onSpeak(line.text)}
                                      aria-label={`${t.listenBtn}: ${line.text}`}
                                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] dark:bg-sky-950/60 text-[#2563EB] dark:text-sky-400 hover:bg-[#DBEAFE] cursor-pointer"
                                    >
                                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        {section.readingText &&
                          (!hasBothListenAndRead || contextMediaTab === 'read') && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--lk-text)]">
                                  <BookOpen className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
                                  <LtrText>{section.readingText.title ?? 'Short Reading'}</LtrText>
                                </h2>
                                <button
                                  type="button"
                                  onClick={() => onSpeak(section.readingText!.text)}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#EBF3FF] dark:bg-sky-950/60 px-3.5 py-1.5 text-xs font-extrabold text-[#2563EB] dark:text-sky-400 hover:bg-[#DBEAFE] whitespace-nowrap cursor-pointer"
                                >
                                  <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  <span>{t.readAloudBtn}</span>
                                </button>
                              </div>
                              <LtrText
                                as="p"
                                className="lg:max-h-[300px] lg:overflow-y-auto rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] p-4 text-sm sm:text-base leading-relaxed text-[var(--lk-text)]"
                              >
                                {section.readingText.text}
                              </LtrText>
                            </div>
                          )}
                      </div>

                      {/* Comprehension Question Stage (Exact Duolingo Stacked Card Style) */}
                      {currentCompQ && (
                        <div
                          className={`flex-col justify-between space-y-4 lg:col-span-6 ${
                            step1MobilePane === 'check' ? 'flex' : 'hidden lg:flex'
                          }`}
                        >
                          {/* Prompt Header + Circular Blue Speaker */}
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1 space-y-1.5 text-start">
                              <div className="flex items-center gap-2 text-xs font-extrabold text-[#2563EB] dark:text-sky-400">
                                <span>{t.checkComprehensionHeading}</span>
                                <span className="font-mono-tabular">
                                  {safeCompIdx + 1}/{compQuestions.length}
                                </span>
                              </div>
                              <h2 className="text-lg sm:text-xl font-extrabold leading-snug text-[var(--lk-text)]">
                                {currentCompQ.promptAr && uiLanguage === 'ar'
                                  ? currentCompQ.promptAr
                                  : t.lessonChooseCorrectPrompt}
                              </h2>
                              <LtrText as="p" className="text-sm sm:text-base font-medium text-[var(--lk-muted)]">
                                {currentCompQ.promptEn}
                              </LtrText>
                            </div>

                            <button
                              type="button"
                              onClick={() => onSpeak(currentCompQ.promptEn)}
                              aria-label={t.listenBtn}
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:text-sky-400 transition-transform active:scale-95 cursor-pointer"
                            >
                              <Volume2 className="h-5 w-5" aria-hidden="true" />
                            </button>
                          </div>

                          {/* Stacked Tactile Option Buttons */}
                          <div className="flex flex-col gap-3">
                            {currentCompQ.options.map((opt, idx) => {
                              const chosen = compAnswers[currentCompQ.id];
                              const picked = chosen === idx;
                              const correctOpt = idx === currentCompQ.correctIndex;
                              let cls =
                                'border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-text)] shadow-[0_2px_0_0_rgba(148,163,184,0.2)] hover:border-[#2563EB] dark:hover:border-sky-400';
                              if (picked && correctOpt) {
                                cls =
                                  'border-2 border-[#10B981] bg-[#ECFDF5] text-[#047857] dark:border-emerald-500 dark:bg-emerald-950/55 dark:text-emerald-200 shadow-[0_2px_0_0_rgba(16,185,129,0.25)]';
                              } else if (picked && !correctOpt) {
                                cls =
                                  'border-2 border-[#F43F5E] bg-[#FFF1F2] text-[#BE123C] dark:border-rose-500 dark:bg-rose-950/55 dark:text-rose-200 shadow-[0_2px_0_0_rgba(244,63,94,0.25)]';
                              }
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    handleSelectComprehension(
                                      currentCompQ.id,
                                      idx,
                                      currentCompQ.correctIndex
                                    )
                                  }
                                  className={`min-h-[56px] w-full rounded-2xl px-5 py-3.5 text-center text-base font-extrabold transition-all cursor-pointer ${cls}`}
                                >
                                  <LtrText>{opt}</LtrText>
                                </button>
                              );
                            })}
                          </div>

                          {compQuestions.length > 1 && (
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <button
                                type="button"
                                disabled={safeCompIdx === 0}
                                onClick={() => setCompIdx(safeCompIdx - 1)}
                                className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--lk-text)] whitespace-nowrap disabled:opacity-35 cursor-pointer"
                              >
                                {t.prevBtn}
                              </button>
                              <button
                                type="button"
                                disabled={safeCompIdx + 1 >= compQuestions.length}
                                onClick={() => setCompIdx(safeCompIdx + 1)}
                                className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--lk-text)] whitespace-nowrap disabled:opacity-35 cursor-pointer"
                              >
                                {t.nextBtn}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Guided Practice — Faithful Match to Reference Screenshot */}
                {step === 2 && currentPractice && (
                  <div className="mx-auto w-full max-w-xl space-y-6 py-2">
                    {/* Sub-question Progress Dots & Activity Type */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#2563EB] dark:text-sky-400">
                        <span className="font-mono-tabular">
                          {safePracticeIdx + 1} / {practiceItems.length}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span>{t.practiceKindLabels[currentPractice.kind]}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {practiceItems.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setPracticeIdx(idx)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === safePracticeIdx
                                ? 'w-7 bg-[#2563EB] dark:bg-blue-500'
                                : practiceAnswers[item.id] === item.correctAnswer
                                  ? 'w-2.5 bg-[#10B981]'
                                  : 'w-2.5 bg-slate-200 dark:bg-slate-700'
                            }`}
                            aria-label={`${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Prompt Headline + Target Text + Circular Blue Speaker Button */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-1.5 text-start">
                        <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-[var(--lk-text)]">
                          {currentPractice.promptAr && uiLanguage === 'ar'
                            ? currentPractice.promptAr
                            : t.lessonChooseCorrectPrompt}
                        </h2>
                        <LtrText as="p" className="text-sm sm:text-base font-medium text-[var(--lk-muted)]">
                          {currentPractice.promptEn}
                        </LtrText>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSpeak(currentPractice.audioPrompt ?? currentPractice.promptEn)
                        }
                        aria-label={t.listenBtn}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:text-sky-400 transition-transform active:scale-95 cursor-pointer"
                      >
                        <Volume2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Full-Width Vertical Stacked Option Buttons */}
                    <div className="flex flex-col gap-3">
                      {currentPractice.options.map((opt) => {
                        const chosen = practiceAnswers[currentPractice.id];
                        const picked = chosen === opt;
                        const correctOpt = opt === currentPractice.correctAnswer;
                        let cls =
                          'border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-text)] shadow-[0_2px_0_0_rgba(148,163,184,0.2)] hover:border-[#2563EB] dark:hover:border-sky-400';
                        if (picked && correctOpt) {
                          cls =
                            'border-2 border-[#10B981] bg-[#ECFDF5] text-[#047857] dark:border-emerald-500 dark:bg-emerald-950/55 dark:text-emerald-200 shadow-[0_2px_0_0_rgba(16,185,129,0.25)]';
                        } else if (picked && !correctOpt) {
                          cls =
                            'border-2 border-[#F43F5E] bg-[#FFF1F2] text-[#BE123C] dark:border-rose-500 dark:bg-rose-950/55 dark:text-rose-200 shadow-[0_2px_0_0_rgba(244,63,94,0.25)]';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              handleSelectPractice(
                                currentPractice.id,
                                opt,
                                currentPractice.correctAnswer
                              )
                            }
                            className={`min-h-[58px] w-full rounded-2xl px-5 py-3.5 text-center text-base sm:text-lg font-extrabold transition-all cursor-pointer ${cls}`}
                          >
                            <LtrText>{opt}</LtrText>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 3: Sequential Mini-Check -> Exit Ticket */}
                {step === 3 && (
                  <div className="mx-auto w-full max-w-xl py-2">
                    {currentMiniItem ? (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2563EB] dark:text-sky-400">
                            <Award className="h-4 w-4" aria-hidden="true" />
                            <span>{t.assessmentHeading}</span>
                          </span>
                          <span className="font-mono-tabular text-xs font-extrabold text-[#2563EB] dark:text-sky-400">
                            {safeMiniIdx + 1} / {miniCheckItems.length}
                          </span>
                        </div>

                        {/* Prompt Header + Target Clue + Circular Blue Speaker Button */}
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1 space-y-1.5 text-start">
                            <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-[var(--lk-text)]">
                              {t.lessonChooseCorrectPrompt}
                            </h2>
                            <p className="text-base sm:text-lg font-bold text-[#2563EB] dark:text-sky-400">
                              {currentMiniItem.target.arabicHint}
                              {currentMiniItem.target.frenchHint ? (
                                <span className="font-medium text-[var(--lk-muted)]">
                                  {' '}
                                  · {currentMiniItem.target.frenchHint}
                                </span>
                              ) : null}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSpeak(currentMiniItem.target.word)}
                            aria-label={t.listenBtn}
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:text-sky-400 transition-transform active:scale-95 cursor-pointer"
                          >
                            <Volume2 className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>

                        {/* Full-Width Stacked Option Buttons */}
                        <div className="flex flex-col gap-3">
                          {currentMiniItem.options.map((opt) => {
                            const chosen = miniCheckAnswers[currentMiniItem.id];
                            const picked = chosen === opt;
                            const correctOpt = opt === currentMiniItem.target.word;
                            let cls =
                              'border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-text)] shadow-[0_2px_0_0_rgba(148,163,184,0.2)] hover:border-[#2563EB] dark:hover:border-sky-400';
                            if (picked && correctOpt) {
                              cls =
                                'border-2 border-[#10B981] bg-[#ECFDF5] text-[#047857] dark:border-emerald-500 dark:bg-emerald-950/55 dark:text-emerald-200 shadow-[0_2px_0_0_rgba(16,185,129,0.25)]';
                            } else if (picked && !correctOpt) {
                              cls =
                                'border-2 border-[#F43F5E] bg-[#FFF1F2] text-[#BE123C] dark:border-rose-500 dark:bg-rose-950/55 dark:text-rose-200 shadow-[0_2px_0_0_rgba(244,63,94,0.25)]';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  handleSelectMiniCheck(
                                    currentMiniItem.id,
                                    opt,
                                    currentMiniItem.target.word
                                  )
                                }
                                className={`min-h-[58px] w-full rounded-2xl px-5 py-3.5 text-center text-base sm:text-lg font-extrabold transition-all cursor-pointer ${cls}`}
                              >
                                <LtrText>{opt}</LtrText>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* Clean Exit Ticket Card */
                      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-5 sm:p-7 shadow-[0_2px_0_0_rgba(148,163,184,0.16)] space-y-5">
                        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--lk-text)]">
                          <Sparkles className="h-5 w-5 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
                          <span>{t.exitTicketTitle}</span>
                        </h2>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label className="space-y-1.5 text-xs font-bold text-[var(--lk-text)]">
                            <span>{t.exitLearnedLabel}</span>
                            <input
                              type="text"
                              value={learnedNote}
                              onChange={(e) => setLearnedNote(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] px-3.5 py-2.5 text-sm text-[var(--lk-text)]"
                            />
                          </label>

                          <label className="space-y-1.5 text-xs font-bold text-[var(--lk-text)]">
                            <span>{t.exitNeedHelpLabel}</span>
                            <input
                              type="text"
                              value={needHelpNote}
                              onChange={(e) => setNeedHelpNote(e.target.value)}
                              placeholder={section.vocabulary[0]?.word ?? ''}
                              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] px-3.5 py-2.5 text-sm text-[var(--lk-text)]"
                            />
                          </label>
                        </div>

                        <div className="space-y-2">
                          <span className="text-xs font-bold text-[var(--lk-text)]">
                            {t.exitFeelingLabel}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {(
                              [
                                { id: 'excited', label: t.feelingExcited, emoji: '🤩' },
                                { id: 'happy', label: t.feelingHappy, emoji: '😊' },
                                { id: 'unsure', label: t.feelingUnsure, emoji: '🤔' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  onPlayTap();
                                  setFeeling(opt.id);
                                }}
                                className={`inline-flex min-h-[42px] items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-extrabold cursor-pointer transition-all ${
                                  feeling === opt.id
                                    ? 'border-[#2563EB] bg-[#EBF3FF] text-[#2563EB] dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                                    : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                                }`}
                              >
                                <span aria-hidden="true">{opt.emoji}</span>
                                <span>{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {sectionJustCompleted ? (
                          <div className="rounded-2xl border border-emerald-300 dark:border-emerald-700/60 bg-[#ECFDF5] dark:bg-emerald-950/40 p-4 space-y-3">
                            <div className="flex items-start gap-2.5 text-[#047857] dark:text-emerald-200">
                              <Smile className="h-5 w-5 shrink-0 text-[#10B981]" aria-hidden="true" />
                              <p className="text-sm font-extrabold">{t.lessonCompletedBanner}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              {hasNextLesson && (
                                <button
                                  type="button"
                                  onClick={() => jumpToLessonPage(safeLessonIdx + 1)}
                                  className="rounded-2xl bg-[#10B981] hover:bg-[#059669] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer"
                                >
                                  {t.lessonNextPageBtn} →
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  onPlayTap();
                                  setActiveTab('review');
                                }}
                                className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border border-emerald-400 dark:border-emerald-600 bg-white dark:bg-[var(--lk-surface)] px-4 py-2 text-xs font-extrabold text-[#047857] dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
                              >
                                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                <span>{t.reviewVocabBtn}</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleCompleteCurrentSection}
                            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] px-6 py-3 text-base font-extrabold text-white shadow-[0_4px_0_0_#1D4ED8] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                          >
                            <Star className="h-5 w-5 fill-white" aria-hidden="true" />
                            <span>{t.finishLessonBtn}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Floating Feedback Sheet OR Clean Primary Continue Footer */}
            <div className="shrink-0 mx-auto w-full max-w-xl px-4 pb-4 pt-1">
              {activeQuizFeedback ? (
                <div
                  className={`rounded-3xl p-5 text-white shadow-lg space-y-4 transition-all ${
                    activeQuizFeedback.isCorrect
                      ? 'bg-[#10B981] dark:bg-emerald-700 shadow-[0_10px_28px_rgba(16,185,129,0.28)]'
                      : 'bg-[#F43F5E] dark:bg-rose-700 shadow-[0_10px_28px_rgba(244,63,94,0.28)]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white ${
                        activeQuizFeedback.isCorrect ? 'text-[#10B981]' : 'text-[#F43F5E]'
                      }`}
                    >
                      {activeQuizFeedback.isCorrect ? (
                        <Check className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                      ) : (
                        <X className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-lg font-extrabold leading-tight">
                        {activeQuizFeedback.isCorrect ? t.lessonCorrectTitle : t.lessonWrongTitle}
                      </p>
                      <p className="text-sm font-medium text-white/95">
                        {activeQuizFeedback.isLtrSubtitle ? (
                          <LtrText>{activeQuizFeedback.subtitle}</LtrText>
                        ) : (
                          activeQuizFeedback.subtitle
                        )}
                      </p>
                    </div>
                  </div>

                  {activeQuizFeedback.isCorrect ? (
                    <button
                      type="button"
                      onClick={handleFooterNext}
                      className="w-full min-h-[50px] rounded-2xl bg-white hover:bg-emerald-50 text-base font-extrabold text-[#059669] shadow-xs transition-transform active:scale-[0.99] cursor-pointer"
                    >
                      {t.homeContinueBtn}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={activeQuizFeedback.onRetry}
                        className="flex-1 min-h-[48px] rounded-2xl bg-white hover:bg-rose-50 text-sm sm:text-base font-extrabold text-[#E11D48] shadow-xs transition-transform active:scale-[0.99] cursor-pointer"
                      >
                        {t.lessonRetryBtn}
                      </button>
                      <button
                        type="button"
                        onClick={handleFooterNext}
                        className="min-h-[48px] rounded-2xl bg-white/20 hover:bg-white/30 px-4 text-sm font-extrabold text-white transition-colors cursor-pointer"
                      >
                        {t.homeContinueBtn}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  {canGoPrev && (
                    <button
                      type="button"
                      onClick={handleFooterPrev}
                      aria-label={t.prevBtn}
                      className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] px-4 text-sm font-extrabold text-[var(--lk-text)] shadow-[0_2px_0_0_rgba(148,163,184,0.18)] hover:border-[#2563EB] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      <span className="hidden sm:inline">{t.prevBtn}</span>
                    </button>
                  )}

                  {!isOnExitTicket ? (
                    <button
                      type="button"
                      onClick={handleFooterNext}
                      className="flex-1 min-h-[52px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-blue-600 dark:hover:bg-blue-500 px-6 text-base font-extrabold text-white shadow-[0_4px_0_0_#1D4ED8] dark:shadow-[0_4px_0_0_#1E40AF] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                    >
                      {t.homeContinueBtn}
                    </button>
                  ) : hasNextLesson && sectionJustCompleted ? (
                    <button
                      type="button"
                      onClick={() => jumpToLessonPage(safeLessonIdx + 1)}
                      className="flex-1 min-h-[52px] rounded-2xl bg-[#10B981] hover:bg-[#059669] px-6 text-base font-extrabold text-white shadow-[0_4px_0_0_#047857] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                    >
                      {t.lessonNextPageBtn}
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Collapsible Lesson Sidebar Drawer (Show/Hide on demand) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          <aside className="relative z-10 flex h-full w-80 max-w-[86vw] flex-col justify-between gap-4 overflow-y-auto border-e border-[var(--lk-border)] bg-[var(--lk-surface)] p-4 shadow-2xl">
            <div className="space-y-5">
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-2 border-b border-[var(--lk-border)] pb-3">
                <div className="text-sm font-extrabold text-[var(--lk-text)]">
                  {t.lessonsTabLabel} · <LtrText className="text-[#2563EB] dark:text-sky-400">{curriculum.code}</LtrText>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={t.closeLabel}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--lk-border)] text-[var(--lk-muted)] hover:text-[var(--lk-text)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Sequence Subtitle */}
              <div className="rounded-xl bg-[var(--lk-surface-alt)] px-3 py-2 text-xs font-semibold text-[var(--lk-muted)]">
                {t.sequencePrefix} {sequence.number}:{' '}
                <span className="font-bold text-[var(--lk-text)]">{getSequenceTitle(sequence)}</span>
              </div>

              {/* Lessons vs Spaced Review Switcher */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setActiveTab('lessons');
                    setDrawerOpen(false);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold cursor-pointer ${
                    activeTab === 'lessons'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[var(--lk-text)]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.lessonsTabLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setActiveTab('review');
                    setDrawerOpen(false);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold cursor-pointer ${
                    activeTab === 'review'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[var(--lk-text)]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono-tabular">
                    {t.srsReviewTabLabel} ({dueCount})
                  </span>
                </button>
              </div>

              {/* 4 Lesson Step Tabs */}
              {activeTab === 'lessons' && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--lk-muted)]">
                    {t.lessonBookPageLabel} {activeEntry.pageNumber}
                  </div>
                  <div className="space-y-1.5">
                    {stepLabels.map((label, idx) => {
                      const sIdx = idx as LessonStep;
                      const active = step === sIdx;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => {
                            onPlayTap();
                            setStep(sIdx);
                            setDrawerOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-start text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#2563EB] bg-[#EBF3FF] text-[#2563EB] dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                              : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[#2563EB]'
                          }`}
                        >
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Numbered Book Pages (1, 2, 3, ...) */}
              {activeTab === 'lessons' && (
                <div className="space-y-2 border-t border-[var(--lk-border)] pt-3">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[var(--lk-muted)]">
                    <span>
                      {t.lessonBookPageLabel} ({bookLessons.length})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={!hasPrevLesson}
                        onClick={() => {
                          jumpToLessonPage(safeLessonIdx - 1);
                          setDrawerOpen(false);
                        }}
                        title={t.lessonPrevPageBtn}
                        aria-label={t.lessonPrevPageBtn}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={!hasNextLesson}
                        onClick={() => {
                          jumpToLessonPage(safeLessonIdx + 1);
                          setDrawerOpen(false);
                        }}
                        title={t.lessonNextPageBtn}
                        aria-label={t.lessonNextPageBtn}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {bookLessons.map((entry, idx) => {
                      const isCurrent = idx === safeLessonIdx;
                      const done = profile.stats.completedSectionIds.includes(entry.section.id);
                      return (
                        <button
                          key={entry.section.id}
                          type="button"
                          onClick={() => {
                            jumpToLessonPage(idx);
                            setDrawerOpen(false);
                          }}
                          title={`${t.lessonBookPageLabel} ${entry.pageNumber}: ${getSectionTitle(entry.section)}`}
                          className={`flex h-9 items-center justify-center gap-0.5 rounded-lg border font-mono-tabular text-xs font-extrabold transition-all cursor-pointer ${
                            isCurrent
                              ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-xs'
                              : done
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-500 dark:border-emerald-700/60 dark:bg-emerald-950/45 dark:text-emerald-200 dark:hover:border-emerald-500'
                                : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[#2563EB]'
                          }`}
                        >
                          <span>{entry.pageNumber}</span>
                          {done && !isCurrent && (
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onPlayTap();
                setDrawerOpen(false);
                onExit();
              }}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-2 text-xs font-bold text-[var(--lk-text)] hover:border-[#2563EB] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              <span>{t.backToHubBtn}</span>
            </button>
          </aside>
        </div>
      )}
      <SmartTutorDrawer
        open={assistantOpen}
        levelId={curriculum.levelId}
        section={section}
        profile={profile}
        uiLanguage={uiLanguage}
        isOnline={isOnline}
        onSpeak={onSpeak}
        onPlayTap={onPlayTap}
        onClose={() => setAssistantOpen(false)}
        t={t}
      />
    </div>
  );
}
