import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Gamepad2,
  ImagePlus,
  Lock,
  MessageCircle,
  Palette,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { getLevelMeta } from '../../constants/levels';
import { AVATAR_CATALOG, BADGE_CATALOG } from '../../constants/rewards';
import type { TranslationDictionary } from '../../i18n/translations';
import { progressService } from '../../services/progressService';
import type { LevelCurriculum, UiLanguage } from '../../types/curriculum';
import type { LearnerProfile, ParentalSettings } from '../../types/learner';
import { processGalleryAvatarFile } from '../../utils/avatarImage';
import { LearnerAvatar } from '../common/LearnerAvatar';
import { LtrText } from '../common/LtrText';

interface ProgressWorkspaceProps {
  curriculum: LevelCurriculum;
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  onPlayTap: () => void;
  onSelectAvatar: (avatarId: string) => void;
  onUpdateAvatarImage: (avatarImage?: string) => void;
  onUpdateNickname: (nickname: string) => void;
  onUpdateParentalSettings: (patch: Partial<ParentalSettings>) => void;
  onOpenPlacement: () => void;
  onOpenLessonSection: (seqIdx: number, secIdx: number) => void;
  onOpenReview: () => void;
  onOpenParentGateModal: () => void;
  onExit: () => void;
  t: TranslationDictionary;
}

export function ProgressWorkspace({
  curriculum,
  profile,
  uiLanguage,
  onPlayTap,
  onSelectAvatar,
  onUpdateAvatarImage,
  onUpdateNickname,
  onUpdateParentalSettings,
  onOpenPlacement,
  onOpenLessonSection,
  onOpenReview,
  onOpenParentGateModal,
  onExit,
  t,
}: ProgressWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'learner' | 'parent'>('learner');
  const [nicknameDraft, setNicknameDraft] = useState(profile.nickname);
  const [nicknameSaved, setNicknameSaved] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Lightweight arithmetic check for Parent/Teacher report view
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [gateAnswer, setGateAnswer] = useState('');
  const [gateError, setGateError] = useState(false);
  const challenge = useMemo(() => ({ a: 14, b: 9, sum: 23 }), []);

  const levelMeta = getLevelMeta(curriculum.levelId);
  const equippedAvatar =
    AVATAR_CATALOG.find((a) => a.id === profile.stats.selectedAvatar) ?? AVATAR_CATALOG[0];

  const allLevelSections = useMemo(() => {
    const items: Array<{ seqIdx: number; secIdx: number; id: string; titleEn: string }> = [];
    curriculum.sequences.forEach((seq, seqIdx) => {
      seq.sections.forEach((sec, secIdx) => {
        items.push({ seqIdx, secIdx, id: sec.id, titleEn: sec.titleEn });
      });
    });
    return items;
  }, [curriculum]);

  const completedInLevel = allLevelSections.filter((s) =>
    profile.stats.completedSectionIds.includes(s.id)
  ).length;
  const levelPercent =
    allLevelSections.length > 0
      ? Math.round((completedInLevel / allLevelSections.length) * 100)
      : 0;

  const levelWordIds = useMemo(() => {
    const ids: string[] = [];
    for (const seq of curriculum.sequences) {
      for (const sec of seq.sections) {
        for (const v of sec.vocabulary) {
          ids.push(v.id);
        }
      }
    }
    return ids;
  }, [curriculum]);

  const dueStats = useMemo(
    () => progressService.getDueVocabularyIds(profile, levelWordIds),
    [profile, levelWordIds]
  );

  const srsSummary = useMemo(() => {
    const allRecords = Object.values(profile.srsRecords);
    const mastered = allRecords.filter((r) => r.intervalDays >= 3).length;
    const learning = allRecords.length - mastered;
    return { total: allRecords.length, mastered, learning };
  }, [profile.srsRecords]);

  const exitTickets = useMemo(() => {
    const map = profile.stats.sectionExitFeedback ?? {};
    return Object.entries(map)
      .map(([sectionId, entry]) => ({ sectionId, ...entry }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [profile.stats.sectionExitFeedback]);

  const placementMeta = profile.placementRecommendedLevel
    ? getLevelMeta(profile.placementRecommendedLevel)
    : null;

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    onPlayTap();
    onUpdateNickname(nicknameDraft);
    setNicknameSaved(true);
    window.setTimeout(() => setNicknameSaved(false), 1800);
  };

  const handleGalleryPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const processed = await processGalleryAvatarFile(file);
      onPlayTap();
      setPhotoError(false);
      onUpdateAvatarImage(processed);
    } catch {
      setPhotoError(true);
    }
  };

  const handleUnlockParentReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(gateAnswer.trim()) === challenge.sum) {
      onPlayTap();
      setParentUnlocked(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="lk-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onPlayTap();
              onExit();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-1.5 text-xs font-semibold text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            <span>{t.backToHubBtn}</span>
          </button>

          <div className="flex items-center gap-2.5">
            <LearnerAvatar
              avatarImage={profile.avatarImage}
              avatarEmoji={equippedAvatar.emoji}
              alt={profile.nickname || t.accountUnnamedLearner}
              className="h-11 w-11 rounded-xl"
              emojiClassName="text-2xl"
            />
            <div>
              <h1 className="text-lg font-extrabold text-[var(--lk-text)] sm:text-xl">
                {t.progressTitle}
              </h1>
              <div className="text-xs text-[var(--lk-muted)]">
                {profile.nickname ? (
                  <>
                    <span className="font-semibold text-[var(--lk-text)]">{profile.nickname}</span>
                    {' · '}
                  </>
                ) : null}
                <LtrText className="font-mono-tabular uppercase font-semibold text-[var(--lk-accent)]">
                  {levelMeta.code}
                </LtrText>
                {' · '}
                <LtrText className="font-mono-tabular">{levelMeta.cefr}</LtrText>
              </div>
            </div>
          </div>
        </div>

        {/* Learner / Parent-Teacher Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onPlayTap();
              setActiveTab('learner');
            }}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-[var(--lk-radius-btn)] border px-4 py-2 text-xs font-bold cursor-pointer ${
              activeTab === 'learner'
                ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)]'
            }`}
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>{t.progressLearnerTab}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onPlayTap();
              setActiveTab('parent');
            }}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-[var(--lk-radius-btn)] border px-4 py-2 text-xs font-bold cursor-pointer ${
              activeTab === 'parent'
                ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)]'
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{t.progressParentTab}</span>
          </button>
        </div>
      </div>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="lk-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
            <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span>{t.progressKpiStars}</span>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--lk-text)]">
            {profile.stats.stars}
          </div>
        </div>

        <div className="lk-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
            <Sparkles className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
            <span>XP</span>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--lk-text)]">
            {profile.stats.xp}
          </div>
        </div>

        <div className="lk-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
            <Flame className="h-4 w-4 text-orange-500" aria-hidden="true" />
            <span>{t.progressKpiStreak}</span>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--lk-text)]">
            {profile.stats.streakDays}
          </div>
        </div>

        <div className="lk-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
            <BookOpen className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
            <span>{t.progressKpiLessons}</span>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--lk-text)]">
            {completedInLevel}/{allLevelSections.length}
          </div>
        </div>

        <div className="lk-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
            <RotateCcw className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>{t.progressKpiWords}</span>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--lk-text)]">
            {srsSummary.total}
          </div>
        </div>

        <div className="lk-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
            <Gamepad2 className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
            <span>{t.progressKpiActivities}</span>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--lk-text)]">
            {(profile.stats.gamesPlayed ?? 0) +
              (profile.stats.artworksCompleted ?? 0) +
              (profile.stats.conversationTurns ?? 0)}
          </div>
        </div>
      </div>

      {activeTab === 'learner' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Profile, Placement, Sequence Mastery */}
          <div className="space-y-6 lg:col-span-7">
            {/* Learner Profile & Placement */}
            <div className="lk-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[var(--lk-accent)]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[var(--lk-text)]">{t.progressProfileTitle}</h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    onOpenPlacement();
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-1.5 text-xs font-semibold text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
                  <span>{t.takePlacementBtn}</span>
                </button>
              </div>

              <form onSubmit={handleSaveNickname} className="flex flex-wrap items-center gap-2">
                <label htmlFor="learner-nickname-input" className="text-xs font-semibold text-[var(--lk-muted)]">
                  {t.progressNicknameLabel}
                </label>
                <input
                  id="learner-nickname-input"
                  type="text"
                  maxLength={24}
                  value={nicknameDraft}
                  onChange={(e) => setNicknameDraft(e.target.value)}
                  placeholder={t.progressNicknamePlaceholder}
                  className="min-h-[40px] flex-1 min-w-[170px] rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-1.5 text-sm text-[var(--lk-text)] focus:border-[var(--lk-accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="lk-btn-primary px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  {t.progressSaveBtn}
                </button>
                {nicknameSaved && (
                  <span className="text-xs font-semibold text-emerald-600">{t.progressSavedNote}</span>
                )}
              </form>

              {placementMeta && (
                <div className="lk-surface-alt flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
                  <span className="text-[var(--lk-muted)]">{t.placementResultPrefix}</span>
                  <span className="font-bold text-[var(--lk-text)]">
                    <LtrText className="font-mono-tabular text-[var(--lk-accent)]">
                      {placementMeta.code}
                    </LtrText>
                    {' · '}
                    {uiLanguage === 'ar'
                      ? placementMeta.yearLabelAr
                      : uiLanguage === 'fr'
                        ? placementMeta.yearLabelFr
                        : placementMeta.yearLabelEn}
                  </span>
                </div>
              )}

              {/* Custom Gallery Profile Photo */}
              <div className="space-y-2 pt-2 border-t border-[var(--lk-border)]">
                <div className="text-xs font-bold text-[var(--lk-text)]">{t.accountPhotoLabel}</div>
                <div className="flex flex-wrap items-center gap-3 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-3">
                  <LearnerAvatar
                    avatarImage={profile.avatarImage}
                    avatarEmoji={equippedAvatar.emoji}
                    alt={profile.nickname || t.accountUnnamedLearner}
                    className="h-14 w-14 rounded-2xl"
                    emojiClassName="text-3xl"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleGalleryPhotoChange}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3 py-1.5 text-xs font-bold text-[var(--lk-accent)] hover:border-[var(--lk-accent)] cursor-pointer"
                      >
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {profile.avatarImage ? t.accountChangePhotoBtn : t.accountChoosePhotoBtn}
                        </span>
                      </button>

                      {profile.avatarImage && (
                        <button
                          type="button"
                          onClick={() => {
                            onPlayTap();
                            onUpdateAvatarImage(undefined);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-rose-200 dark:border-rose-800/60 bg-[var(--lk-surface)] px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.accountRemovePhotoBtn}</span>
                        </button>
                      )}
                    </div>
                    {photoError ? (
                      <p className="text-[11px] font-semibold text-rose-600">{t.accountPhotoError}</p>
                    ) : (
                      <p className="text-[11px] text-[var(--lk-muted)]">{t.accountPhotoHint}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Avatar Selector */}
              <div className="space-y-2 pt-2 border-t border-[var(--lk-border)]">
                <div className="text-xs font-bold text-[var(--lk-text)]">{t.gamesAvatarsTitle}</div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {AVATAR_CATALOG.map((av) => {
                    const unlocked = profile.stats.unlockedAvatars.includes(av.id);
                    const equipped = profile.stats.selectedAvatar === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          onPlayTap();
                          onSelectAvatar(av.id);
                        }}
                        className={`flex flex-col items-center gap-1 rounded-[var(--lk-radius-btn)] border p-2 text-center transition-colors ${
                          equipped
                            ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)]'
                            : unlocked
                              ? 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] hover:border-[var(--lk-accent)] cursor-pointer'
                              : 'border-[var(--lk-border)] bg-[var(--lk-surface)] opacity-45'
                        }`}
                      >
                        <span className="text-xl">{av.emoji}</span>
                        <span className="text-[11px] font-semibold text-[var(--lk-text)] truncate w-full">
                          {uiLanguage === 'ar' ? av.nameAr : uiLanguage === 'fr' ? av.nameFr : av.nameEn}
                        </span>
                        {!unlocked && (
                          <span className="font-mono-tabular text-[10px] text-[var(--lk-muted)]">
                            {av.requiredStars} ★
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sequence Mastery Breakdown */}
            <div className="lk-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--lk-text)]">
                  {t.progressSequencesTitle}
                </h2>
                <span className="font-mono-tabular text-xs font-bold text-[var(--lk-accent)]">
                  {levelPercent}%
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--lk-surface-alt)]">
                <div
                  className="h-full bg-[var(--lk-accent)] transition-all duration-300"
                  style={{ width: `${levelPercent}%` }}
                />
              </div>

              <div className="space-y-3">
                {curriculum.sequences.map((seq, seqIdx) => {
                  const seqDone = seq.sections.filter((s) =>
                    profile.stats.completedSectionIds.includes(s.id)
                  ).length;
                  const seqTitle =
                    uiLanguage === 'ar' ? seq.titleAr : uiLanguage === 'fr' ? seq.titleFr : seq.titleEn;

                  return (
                    <div
                      key={seq.id}
                      className="rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-bold text-[var(--lk-text)]">
                          {t.sequencePrefix} {seq.number}: {seqTitle}
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--lk-muted)]">
                          {seqDone}/{seq.sections.length} {t.completedLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {seq.sections.map((sec, secIdx) => {
                          const done = profile.stats.completedSectionIds.includes(sec.id);
                          return (
                            <button
                              key={sec.id}
                              type="button"
                              onClick={() => {
                                onPlayTap();
                                onOpenLessonSection(seqIdx, secIdx);
                              }}
                              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                                done
                                  ? 'border-emerald-500/40 bg-emerald-50/70 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                                  : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:border-[var(--lk-accent)]'
                              }`}
                            >
                              {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />}
                              <LtrText>{sec.titleEn}</LtrText>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: SRS Summary + Badges */}
          <div className="space-y-6 lg:col-span-5">
            {/* SRS Vocabulary Retention */}
            <div className="lk-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--lk-text)]">{t.progressSrsTitle}</h2>
                <button
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    onOpenReview();
                  }}
                  className="text-xs font-bold text-[var(--lk-accent)] hover:underline cursor-pointer"
                >
                  {t.reviewVocabBtn} →
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="lk-surface-alt p-3">
                  <div className="font-mono-tabular text-xl font-extrabold text-emerald-600">
                    {srsSummary.mastered}
                  </div>
                  <div className="text-[11px] text-[var(--lk-muted)]">{t.progressSrsMastered}</div>
                </div>
                <div className="lk-surface-alt p-3">
                  <div className="font-mono-tabular text-xl font-extrabold text-[var(--lk-text)]">
                    {srsSummary.learning}
                  </div>
                  <div className="text-[11px] text-[var(--lk-muted)]">{t.progressSrsLearning}</div>
                </div>
                <div className="lk-surface-alt p-3">
                  <div className="font-mono-tabular text-xl font-extrabold text-amber-600">
                    {dueStats.dueReviewedIds.length}
                  </div>
                  <div className="text-[11px] text-[var(--lk-muted)]">{t.progressSrsDue}</div>
                </div>
              </div>
            </div>

            {/* Badges Grid */}
            <div className="lk-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-[var(--lk-accent)]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[var(--lk-text)]">{t.gamesBadgesTitle}</h2>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-[var(--lk-muted)]">
                  {profile.stats.unlockedBadges.length}/{BADGE_CATALOG.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BADGE_CATALOG.map((badge) => {
                  const unlocked = profile.stats.unlockedBadges.includes(badge.id);
                  const title =
                    uiLanguage === 'ar'
                      ? badge.titleAr
                      : uiLanguage === 'fr'
                        ? badge.titleFr
                        : badge.titleEn;
                  const desc =
                    uiLanguage === 'ar'
                      ? badge.descriptionAr
                      : uiLanguage === 'fr'
                        ? badge.descriptionFr
                        : badge.descriptionEn;
                  return (
                    <div
                      key={badge.id}
                      className={`flex items-start gap-2.5 rounded-[var(--lk-radius-btn)] border p-3 ${
                        unlocked
                          ? 'border-[var(--lk-accent)]/40 bg-[var(--lk-surface-alt)]'
                          : 'border-[var(--lk-border)] bg-[var(--lk-surface)] opacity-45'
                      }`}
                    >
                      <span className="text-xl shrink-0">{badge.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--lk-text)]">{title}</div>
                        <p className="mt-0.5 text-[11px] leading-snug text-[var(--lk-muted)]">{desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Parent / Teacher View */
        <div className="space-y-6">
          {!parentUnlocked ? (
            <div className="lk-card mx-auto max-w-md p-6 space-y-4 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-extrabold text-[var(--lk-text)]">{t.parentGateTitle}</h2>
              <p className="text-xs text-[var(--lk-muted)]">{t.parentGateSubtitle}</p>

              <form onSubmit={handleUnlockParentReport} className="space-y-3">
                <div className="lk-surface-alt p-3">
                  <div className="text-xs text-[var(--lk-muted)]">{t.parentGateQuestionPrefix}</div>
                  <LtrText className="mt-1 font-mono-tabular text-xl font-bold text-[var(--lk-text)]">
                    {challenge.a} + {challenge.b} = ?
                  </LtrText>
                </div>

                <input
                  type="number"
                  inputMode="numeric"
                  value={gateAnswer}
                  onChange={(e) => setGateAnswer(e.target.value)}
                  placeholder="?"
                  className="w-full rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-4 py-2.5 text-center text-base font-bold text-[var(--lk-text)]"
                />
                {gateError && <p className="text-xs font-semibold text-rose-600">{t.parentGateWrongAnswer}</p>}
                <button type="submit" className="lk-btn-primary w-full py-2.5 text-sm font-bold cursor-pointer">
                  {t.parentGateUnlockBtn}
                </button>
              </form>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Summary & Activity Breakdown */}
              <div className="lk-card p-5 space-y-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[var(--lk-text)]">
                      {t.progressParentSummaryTitle}
                    </h2>
                    <p className="text-xs text-[var(--lk-muted)]">{t.progressParentSummaryHint}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-1.5 text-xs font-semibold text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
                  >
                    <Printer className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
                    <span>{t.progressPrintBtn}</span>
                  </button>
                </div>

                {/* Activity Counts */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="lk-surface-alt p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.progressKpiLessons}</span>
                    </div>
                    <div className="font-mono-tabular text-lg font-bold text-[var(--lk-text)]">
                      {profile.stats.completedSectionIds.length}
                    </div>
                  </div>
                  <div className="lk-surface-alt p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
                      <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.progressParentGames}</span>
                    </div>
                    <div className="font-mono-tabular text-lg font-bold text-[var(--lk-text)]">
                      {profile.stats.gamesPlayed ?? 0}
                    </div>
                  </div>
                  <div className="lk-surface-alt p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
                      <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.progressParentArt}</span>
                    </div>
                    <div className="font-mono-tabular text-lg font-bold text-[var(--lk-text)]">
                      {profile.stats.artworksCompleted ?? 0}
                    </div>
                  </div>
                  <div className="lk-surface-alt p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--lk-muted)]">
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.progressParentChats}</span>
                    </div>
                    <div className="font-mono-tabular text-lg font-bold text-[var(--lk-text)]">
                      {profile.stats.conversationTurns ?? 0}
                    </div>
                  </div>
                </div>

                {/* Exit Tickets Log */}
                <div className="space-y-2.5 border-t border-[var(--lk-border)] pt-4">
                  <h3 className="text-sm font-bold text-[var(--lk-text)]">{t.progressExitLogTitle}</h3>
                  {exitTickets.length === 0 ? (
                    <p className="text-xs text-[var(--lk-muted)]">{t.progressExitLogEmpty}</p>
                  ) : (
                    <div className="space-y-2.5 max-h-[260px] overflow-y-auto">
                      {exitTickets.map((item) => (
                        <div
                          key={item.sectionId}
                          className="rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-3 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 font-bold text-[var(--lk-text)]">
                            <LtrText>{item.sectionId}</LtrText>
                            <span>
                              {item.feeling === 'excited'
                                ? t.feelingExcited
                                : item.feeling === 'happy'
                                  ? t.feelingHappy
                                  : t.feelingUnsure}
                            </span>
                          </div>
                          {item.learned && (
                            <p className="text-[var(--lk-text)]">
                              <span className="font-semibold">{t.exitLearnedLabel}</span> {item.learned}
                            </p>
                          )}
                          {item.needHelp && (
                            <p className="text-amber-700 dark:text-amber-300">
                              <span className="font-semibold">{t.exitNeedHelpLabel}</span> {item.needHelp}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Daily Goal & Quick Safety Controls */}
              <div className="lk-card p-5 space-y-5 lg:col-span-5">
                <h2 className="text-base font-bold text-[var(--lk-text)]">{t.progressGoalTitle}</h2>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--lk-text)]">
                    <span>{t.progressDailyTargetLabel}</span>
                    <span className="font-mono-tabular text-[var(--lk-accent)]">
                      {profile.parentalSettings.dailyGoalMinutes} min
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[10, 15, 20, 30].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          onPlayTap();
                          onUpdateParentalSettings({ dailyGoalMinutes: mins });
                        }}
                        className={`min-h-[38px] rounded-[var(--lk-radius-btn)] border px-3.5 py-1.5 font-mono-tabular text-xs font-bold cursor-pointer ${
                          profile.parentalSettings.dailyGoalMinutes === mins
                            ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                            : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-[var(--lk-border)] pt-4">
                  <h3 className="text-sm font-bold text-[var(--lk-text)]">{t.parentSettingsTitle}</h3>
                  <p className="text-xs leading-relaxed text-[var(--lk-muted)]">
                    {t.privacyFooterNote}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayTap();
                      onOpenParentGateModal();
                    }}
                    className="lk-btn-primary w-full py-2.5 text-xs font-bold cursor-pointer"
                  >
                    {t.navParents}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
