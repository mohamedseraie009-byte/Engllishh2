import {
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  Gem,
  Globe,
  GraduationCap,
  Menu,
  MessageSquare,
  Mic,
  Moon,
  Palette,
  RotateCcw,
  Settings,
  Star,
  Sun,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { getLevelMeta } from '../../constants/levels';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, LevelId, SpeechAccent, UiLanguage } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { ResilientImage } from '../common/ResilientImage';

const HERO_PATH_IMAGE = '/src/assets/images/study_desk_path_1796927538527.jpg';
const WORD_JOURNEY_IMAGE = '/src/assets/images/word_journey_explorer_1796927539525.jpg';
const DEFAULT_TUTOR_PORTRAIT = '/src/assets/images/ai_tutor_portrait_1796927538599.jpg';

interface LearningHomeHubProps {
  cycle: CycleId;
  levelId: LevelId;
  learnerName: string;
  avatarImage?: string;
  speechAccent: SpeechAccent;
  stars: number;
  streakDays: number;
  xp: number;
  completedSections: number;
  totalSections: number;
  dueWordsCount: number;
  nextLessonNumber: number;
  nextLessonTitle: string;
  sampleWord: string;
  sampleSentence: string;
  uiLanguage: UiLanguage;
  soundEnabled: boolean;
  isDarkMode: boolean;
  isOnline: boolean;
  t: TranslationDictionary;
  onSpeak: (text: string) => void;
  onOpenMobileMenu: () => void;
  onChangeLanguage: (lang: UiLanguage) => void;
  onToggleDarkMode: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenLessons: (tab: 'lessons' | 'review') => void;
  onOpenGames: () => void;
  onOpenDraw: () => void;
  onOpenConversation: () => void;
  onOpenProgress: () => void;
}

function AccentFlagBadge({ accent }: { accent: SpeechAccent }) {
  if (accent === 'en-US') {
    return (
      <svg
        viewBox="0 0 24 16"
        className="h-4 w-6 rounded-[3px] ring-2 ring-white shadow-xs"
        aria-hidden="true"
      >
        <rect width="24" height="16" fill="#FFFFFF" />
        <rect width="24" height="2.3" y="0" fill="#DC2626" />
        <rect width="24" height="2.3" y="4.6" fill="#DC2626" />
        <rect width="24" height="2.3" y="9.2" fill="#DC2626" />
        <rect width="24" height="2.3" y="13.7" fill="#DC2626" />
        <rect width="10.5" height="9.2" fill="#1D4ED8" />
        <circle cx="3" cy="2.5" r="0.8" fill="#FFFFFF" />
        <circle cx="6.5" cy="2.5" r="0.8" fill="#FFFFFF" />
        <circle cx="4.8" cy="4.6" r="0.8" fill="#FFFFFF" />
        <circle cx="3" cy="6.7" r="0.8" fill="#FFFFFF" />
        <circle cx="6.5" cy="6.7" r="0.8" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 16"
      className="h-4 w-6 rounded-[3px] ring-2 ring-white shadow-xs"
      aria-hidden="true"
    >
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.4" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.6" />
    </svg>
  );
}

export function LearningHomeHub({
  cycle: _cycle,
  levelId,
  learnerName,
  avatarImage,
  speechAccent,
  stars,
  streakDays,
  xp,
  completedSections,
  totalSections,
  dueWordsCount,
  nextLessonNumber,
  nextLessonTitle,
  sampleWord,
  sampleSentence,
  uiLanguage,
  soundEnabled,
  isDarkMode,
  isOnline,
  t,
  onSpeak,
  onOpenMobileMenu,
  onChangeLanguage,
  onToggleDarkMode,
  onToggleSound,
  onOpenSettings,
  onOpenLessons,
  onOpenGames,
  onOpenDraw,
  onOpenConversation,
  onOpenProgress,
}: LearningHomeHubProps) {
  const levelMeta = getLevelMeta(levelId);
  const isRtl = uiLanguage === 'ar';
  const cleanName = learnerName.trim() || t.accountUnnamedLearner;
  const levelName =
    uiLanguage === 'ar'
      ? levelMeta.yearLabelAr
      : uiLanguage === 'fr'
        ? levelMeta.yearLabelFr
        : levelMeta.yearLabelEn;

  const spokenGreeting = learnerName.trim()
    ? `Hello ${learnerName.trim()}! ${sampleWord}. ${sampleSentence}`
    : `${sampleWord}. ${sampleSentence}`;

  const progressPct =
    totalSections > 0 ? Math.min(100, Math.round((completedSections / totalSections) * 100)) : 0;

  const cycleNextLanguage = () => {
    const order: UiLanguage[] = ['ar', 'fr', 'en'];
    const next = order[(order.indexOf(uiLanguage) + 1) % order.length];
    onChangeLanguage(next);
  };

  const ChevronCue = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="pb-24 lg:pb-10">
      {/* Sky-Blue Hero Section with Scalloped Cloud Wave */}
      <section className="relative bg-gradient-to-b from-[#33BDF9] via-[#4EC8FB] to-[#68D3FC] dark:from-[#0C2B47] dark:via-[#123A5E] dark:to-[#174975] pt-3 sm:pt-5">
        <div className="mx-auto max-w-6xl space-y-4 px-4 pb-6 sm:px-6">
          {/* Mobile Compact Quick Utility Strip (keeps Theme/Lang/Sound/Menu reachable without cluttering TopNav) */}
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label={t.openMenuLabel}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-slate-900 dark:text-white backdrop-blur-xs hover:bg-white/40 cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleNextLanguage}
                aria-label={t.settingsInterfaceLangLabel}
                className="inline-flex h-10 items-center gap-1 rounded-full bg-white/25 px-3 text-xs font-extrabold text-slate-900 dark:text-white backdrop-blur-xs hover:bg-white/40 cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="uppercase">{uiLanguage === 'ar' ? 'ع' : uiLanguage}</span>
              </button>

              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={isDarkMode ? t.themeLightLabel : t.themeDarkLabel}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-slate-900 dark:text-white backdrop-blur-xs hover:bg-white/40 cursor-pointer"
              >
                {isDarkMode ? (
                  <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? t.soundOn : t.soundOff}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-slate-900 dark:text-white backdrop-blur-xs hover:bg-white/40 cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 opacity-70" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                aria-label={t.sidebarSettingsLabel}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-slate-900 dark:text-white backdrop-blur-xs hover:bg-white/40 cursor-pointer"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!isOnline && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-2xl bg-amber-50/95 dark:bg-amber-950/80 px-3.5 py-2 text-xs font-semibold text-amber-950 dark:text-amber-100 shadow-xs lg:hidden"
            >
              <WifiOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <span>{t.offlineBanner}</span>
            </div>
          )}

          {/* Top Identity & Metric Badges Row (Matches Screenshot Layout) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenSettings}
              className="group flex items-center gap-3 text-start cursor-pointer"
            >
              <div className="relative shrink-0">
                <div className="h-14 w-14 sm:h-16 sm:w-16 overflow-hidden rounded-full border-2 border-white/95 bg-sky-100 shadow-sm">
                  <ResilientImage
                    src={avatarImage || DEFAULT_TUTOR_PORTRAIT}
                    alt={cleanName}
                    fallbackTitle={cleanName.slice(0, 2).toUpperCase()}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="absolute -bottom-0.5 -end-0.5">
                  <AccentFlagBadge accent={speechAccent} />
                </span>
              </div>

              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900/90 dark:text-sky-100 sm:text-base">
                  {t.accountHelloPrefix}
                </div>
                <h1 className="truncate text-xl font-extrabold text-slate-950 dark:text-white sm:text-2xl">
                  {cleanName}
                </h1>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenProgress}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/95 dark:bg-slate-900/90 px-3.5 text-sm font-extrabold text-slate-900 dark:text-white shadow-xs hover:scale-[1.03] transition-transform cursor-pointer"
              >
                <span className="font-mono-tabular">{streakDays}</span>
                <Flame className="h-4.5 w-4.5 fill-amber-500 text-orange-500" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenProgress}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/95 dark:bg-slate-900/90 px-3.5 text-sm font-extrabold text-slate-900 dark:text-white shadow-xs hover:scale-[1.03] transition-transform cursor-pointer"
              >
                <span className="font-mono-tabular">{stars}</span>
                <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenProgress}
                title={`${xp} XP`}
                aria-label={`${xp} XP`}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#FFD54A] to-[#F59E0B] text-white shadow-xs hover:scale-105 transition-transform cursor-pointer"
              >
                <Gem className="h-4.5 w-4.5 fill-white/30" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Warm Yellow Featured Learning Path Card (Matches Screenshot Centerpiece) */}
          <div className="rounded-[1.65rem] border border-[#F5D661] bg-gradient-to-br from-[#FFF9C7] via-[#FEF3AC] to-[#FCE588] dark:border-amber-700/60 dark:from-[#2B2410] dark:via-[#241D0C] dark:to-[#1E1809] p-4 sm:p-5 shadow-[0_10px_26px_-10px_rgba(12,74,110,0.3)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5 sm:items-center flex-1 min-w-0">
                <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-white/90 dark:border-amber-700/50 bg-white shadow-xs">
                  <ResilientImage
                    src={HERO_PATH_IMAGE}
                    alt={nextLessonTitle || levelName}
                    fallbackTitle={levelMeta.code}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="text-xs font-extrabold text-[#B87A00] dark:text-amber-400">
                    {t.homeLearningPathKicker} · {t.lessonBookPageLabel} {nextLessonNumber}
                  </div>
                  <h2 className="text-lg font-extrabold leading-snug text-slate-900 dark:text-amber-50 sm:text-xl">
                    {nextLessonTitle}
                  </h2>
                  <div className="text-xs font-bold text-[#8B6F1B] dark:text-amber-300/90">
                    <LtrText className="font-mono-tabular uppercase">{levelMeta.code}</LtrText>
                    {' · '}
                    <span>{levelName}</span>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/85 dark:bg-amber-950/60">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#E58E00] transition-all duration-300"
                        style={{ width: `${Math.max(progressPct, completedSections > 0 ? 8 : 0)}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-xs font-extrabold text-slate-800 dark:text-amber-200 shrink-0">
                      {completedSections}/{totalSections}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:flex-col sm:items-end shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenLessons('lessons')}
                  className="min-h-[44px] flex-1 sm:flex-none rounded-full bg-gradient-to-b from-[#F4A70A] to-[#DC8A00] hover:from-[#EB9F07] hover:to-[#C87D00] px-7 py-2.5 text-sm font-extrabold text-white shadow-sm whitespace-nowrap transition-transform active:scale-95 cursor-pointer"
                >
                  {t.homeContinueBtn}
                </button>

                <button
                  type="button"
                  onClick={() => onSpeak(spokenGreeting)}
                  aria-label={`${t.listenBtn}: ${sampleWord}`}
                  title={sampleWord}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-amber-400/60 bg-white/80 dark:bg-amber-950/50 dark:border-amber-700/60 px-3.5 text-xs font-bold text-slate-800 dark:text-amber-100 hover:bg-white cursor-pointer"
                >
                  <Volume2 className="h-4 w-4 text-[#D97706] dark:text-amber-400" aria-hidden="true" />
                  <LtrText className="max-w-[90px] truncate">{sampleWord}</LtrText>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scalloped White/Canvas Cloud Wave Edge */}
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="block h-7 w-full sm:h-10"
          aria-hidden="true"
        >
          <path
            fill="var(--lk-canvas)"
            d="M0,44 C60,12 130,12 180,44 C240,8 320,8 370,42 C430,10 510,10 565,44 C625,10 705,10 760,42 C820,8 900,8 960,44 C1020,10 1100,10 1160,42 C1220,10 1300,10 1360,44 C1395,22 1420,24 1440,36 L1440,72 L0,72 Z"
          />
        </svg>
      </section>

      {/* Vibrant Playful Cards Grid */}
      <section className="mx-auto max-w-6xl px-4 pt-2 sm:px-6">
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-12">
          {/* Card 1: Roleplay Conversation (Mint Emerald) */}
          <button
            type="button"
            onClick={onOpenConversation}
            className="group relative col-span-1 lg:col-span-6 flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#47D79B] to-[#23B378] dark:from-[#0F553B] dark:to-[#0A3D2A] p-4 sm:p-5 text-start text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)]"
          >
            {/* Subtle decorative bar motif */}
            <div className="pointer-events-none absolute inset-y-4 end-3 flex items-end gap-2 opacity-15" aria-hidden="true">
              <span className="h-16 w-4 rounded-t-xl bg-white" />
              <span className="h-24 w-4 rounded-t-xl bg-white" />
              <span className="h-20 w-4 rounded-t-xl bg-white" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-full border-2 border-white/80 bg-[#1B8A5B] shadow-xs">
                <MessageSquare className="h-6 w-6 text-white" aria-hidden="true" />
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/15 transition-transform group-hover:scale-105">
                <ChevronCue className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
            </div>

            <div className="relative z-10 mt-3 space-y-1">
              <h3 className="text-base sm:text-xl font-extrabold leading-tight">
                {t.homeRoleplayTitle}
              </h3>
              <p className="line-clamp-2 text-xs leading-relaxed text-white/90 sm:text-sm">
                {t.homeRoleplayDesc}
              </p>
            </div>

            <div className="relative z-10 mt-3 flex justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-700 shadow-xs dark:bg-emerald-950/90 dark:text-emerald-200">
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.homeRoleplayTag}</span>
              </span>
            </div>
          </button>

          {/* Card 2: AI Guided Course / Lessons (Warm Orange) */}
          <button
            type="button"
            onClick={() => onOpenLessons('lessons')}
            className="group relative col-span-1 lg:col-span-6 flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#FFB067] to-[#FF8E2B] dark:from-[#6B380B] dark:to-[#4B2505] p-4 sm:p-5 text-start text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)]"
          >
            <div className="pointer-events-none absolute inset-y-4 end-3 flex items-end gap-2 opacity-15" aria-hidden="true">
              <span className="h-20 w-4 rounded-t-xl bg-white" />
              <span className="h-14 w-4 rounded-t-xl bg-white" />
              <span className="h-24 w-4 rounded-t-xl bg-white" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-full border-2 border-white/80 bg-[#DC6608] shadow-xs">
                <GraduationCap className="h-6 w-6 text-white" aria-hidden="true" />
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/15 transition-transform group-hover:scale-105">
                <ChevronCue className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
            </div>

            <div className="relative z-10 mt-3 space-y-1">
              <h3 className="text-base sm:text-xl font-extrabold leading-tight">
                {t.homeCourseTitle}
              </h3>
              <p className="line-clamp-2 text-xs leading-relaxed text-white/95 sm:text-sm">
                {t.homeCourseDesc}
              </p>
            </div>

            <div className="relative z-10 mt-3 flex justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-amber-700 shadow-xs dark:bg-amber-950/90 dark:text-amber-200">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                <span>{t.homeCourseTag}</span>
              </span>
            </div>
          </button>

          {/* Card 3: Talk with AI (Full-width Azure Sky Blue Banner) */}
          <button
            type="button"
            onClick={onOpenConversation}
            className="group relative col-span-2 lg:col-span-6 flex min-h-[144px] items-center justify-between gap-4 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#69B8F8] to-[#3B8AE6] dark:from-[#123E6A] dark:to-[#0C2A4B] p-4 sm:p-5 text-start text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)]"
          >
            <div className="pointer-events-none absolute inset-y-3 end-10 flex items-end gap-2.5 opacity-15" aria-hidden="true">
              <span className="h-14 w-5 rounded-t-xl bg-white" />
              <span className="h-24 w-5 rounded-t-xl bg-white" />
              <span className="h-18 w-5 rounded-t-xl bg-white" />
            </div>

            <div className="relative z-10 flex items-center gap-3.5 min-w-0 flex-1">
              <span className="flex h-15 w-15 sm:h-17 sm:w-17 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#178AFF] to-[#0057D6] ring-4 ring-white/85 shadow-md transition-transform group-hover:scale-105">
                <AudioLines className="h-8 w-8 text-white" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="text-lg sm:text-xl font-extrabold leading-tight">
                  {t.homeVoiceAiTitle}
                </h3>
                <p className="line-clamp-2 text-xs sm:text-sm text-white/95">
                  {t.homeVoiceAiDesc}
                </p>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-sky-700 shadow-xs dark:bg-sky-950/90 dark:text-sky-200">
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.homeRoleplayTag}</span>
                  </span>
                </div>
              </div>
            </div>

            <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/15">
              <ChevronCue className="h-4.5 w-4.5 text-white" aria-hidden="true" />
            </span>
          </button>

          {/* Card 4: Word Journey Games (Full-width Lilac-Pink Banner) */}
          <button
            type="button"
            onClick={onOpenGames}
            className="group relative col-span-2 lg:col-span-6 flex min-h-[144px] items-center justify-between gap-3.5 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#B87AFF] via-[#CE7AF7] to-[#E57AE7] dark:from-[#3C1B66] dark:via-[#461C5D] dark:to-[#4F1A51] p-4 sm:p-5 text-start text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)]"
          >
            <div className="relative z-10 flex items-center gap-3.5 min-w-0 flex-1">
              <div className="h-24 w-20 sm:h-26 sm:w-22 shrink-0 overflow-hidden rounded-2xl bg-white p-1 shadow-sm">
                <ResilientImage
                  src={WORD_JOURNEY_IMAGE}
                  alt={t.homeWordJourneyTitle}
                  fallbackTitle="ABC"
                  className="h-full w-full rounded-xl object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="text-lg sm:text-xl font-extrabold leading-tight">
                  <LtrText>{t.homeWordJourneyTitle}</LtrText>
                </h3>
                <p className="line-clamp-2 text-xs sm:text-sm text-white/95">
                  {t.homeWordJourneyDesc}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-purple-700 shadow-xs dark:bg-purple-950/90 dark:text-purple-200">
                    <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.homeWordsSpellingTag}</span>
                  </span>
                </div>
              </div>
            </div>

            <span className="relative z-10 shrink-0 rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-purple-700 shadow-sm transition-transform group-hover:scale-105 dark:bg-purple-950/90 dark:text-purple-100">
              {t.homePlayBtn}
            </span>
          </button>

          {/* Card 5: Draw & Color AI (Coral Rose) */}
          <button
            type="button"
            onClick={onOpenDraw}
            className="group relative col-span-1 lg:col-span-6 flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#FF7B9C] to-[#EA4C78] dark:from-[#5D172E] dark:to-[#430E20] p-4 sm:p-5 text-start text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/80 bg-[#C82D59] shadow-xs">
                <Palette className="h-5 w-5 text-white" aria-hidden="true" />
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/15">
                <ChevronCue className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-2.5 space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold leading-tight">{t.drawBtn}</h3>
              <p className="line-clamp-2 text-xs text-white/90">{t.drawSubtitle}</p>
            </div>
          </button>

          {/* Card 6: Spaced Repetition Review (Indigo Violet) */}
          <button
            type="button"
            onClick={() => onOpenLessons('review')}
            className="group relative col-span-1 lg:col-span-6 flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#6D7CFF] to-[#4E56E6] dark:from-[#1F2563] dark:to-[#151A48] p-4 sm:p-5 text-start text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/80 bg-[#3B42BD] shadow-xs">
                <RotateCcw className="h-5 w-5 text-white" aria-hidden="true" />
              </span>
              {dueWordsCount > 0 ? (
                <span className="font-mono-tabular rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/90 dark:text-indigo-200">
                  {dueWordsCount}
                </span>
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/15">
                  <ChevronCue className="h-4 w-4 text-white" aria-hidden="true" />
                </span>
              )}
            </div>
            <div className="mt-2.5 space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                {t.srsReviewTabLabel}
              </h3>
              <p className="line-clamp-2 text-xs text-white/90">{t.homeReviewSummary}</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
