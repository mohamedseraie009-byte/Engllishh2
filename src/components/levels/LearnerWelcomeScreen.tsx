import {
  ArrowRight,
  BookOpen,
  ImagePlus,
  Plus,
  Shield,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { LEVELS, getLevelMeta } from '../../constants/levels';
import { AVATAR_CATALOG } from '../../constants/rewards';
import type { TranslationDictionary } from '../../i18n/translations';
import { inferCycleFromLevel } from '../../services/progressService';
import type { CycleId, LevelId, UiLanguage } from '../../types/curriculum';
import type { LearnerProfile } from '../../types/learner';
import { processGalleryAvatarFile } from '../../utils/avatarImage';
import { LearnerAvatar } from '../common/LearnerAvatar';
import { LtrText } from '../common/LtrText';

interface LearnerWelcomeScreenProps {
  profiles: LearnerProfile[];
  uiLanguage: UiLanguage;
  onChangeLanguage: (lang: UiLanguage) => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (
    name: string,
    levelId: LevelId,
    uiLanguage: UiLanguage,
    avatarImage?: string
  ) => void;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onPlayTap: () => void;
  t: TranslationDictionary;
}

const CYCLE_ORDER: CycleId[] = ['primary', 'middle', 'secondary', 'professional'];

export function LearnerWelcomeScreen({
  profiles,
  uiLanguage,
  onChangeLanguage,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onPlayTap,
  t,
}: LearnerWelcomeScreenProps) {
  const [showCreateForm, setShowCreateForm] = useState(profiles.length === 0);
  const [nameInput, setNameInput] = useState('');
  const [avatarImageDraft, setAvatarImageDraft] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<LevelId>('3ap');
  const [nameError, setNameError] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCycle = inferCycleFromLevel(selectedLevel);
  const cycleLevels = LEVELS.filter((lvl) => lvl.cycle === selectedCycle);

  const handleCyclePick = (cycle: CycleId) => {
    onPlayTap();
    const firstLevel = LEVELS.find((lvl) => lvl.cycle === cycle);
    if (firstLevel) {
      setSelectedLevel(firstLevel.id);
    }
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const processed = await processGalleryAvatarFile(file);
      onPlayTap();
      setPhotoError(false);
      setAvatarImageDraft(processed);
    } catch {
      setPhotoError(true);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError(true);
      return;
    }
    onPlayTap();
    setNameError(false);
    onCreateProfile(trimmed, selectedLevel, uiLanguage, avatarImageDraft);
  };

  return (
    <div
      data-cycle={selectedCycle}
      className="min-h-screen bg-[var(--lk-canvas)] text-[var(--lk-text)] flex flex-col justify-between"
    >
      {/* Top Language Bar */}
      <header className="border-b border-[var(--lk-border)] bg-[var(--lk-surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-[var(--lk-text)]">
            <img
              src="/assets/aistudio/cartoon-icon-192_34eeca3a.png"
              alt={t.brandName}
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-2xs"
            />
            <span dir="auto">{t.brandName}</span>
          </div>

          <div className="flex items-center gap-1 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-1">
            {(['ar', 'fr', 'en'] as UiLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  onPlayTap();
                  onChangeLanguage(lang);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  uiLanguage === lang
                    ? 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                    : 'text-[var(--lk-muted)] hover:text-[var(--lk-text)]'
                }`}
              >
                {lang === 'ar' ? 'العربية' : lang === 'fr' ? 'FR' : 'EN'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        {/* Welcome Hero */}
        <div className="text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--lk-accent)]">
            {t.heroKicker}
          </p>
          <h1 className="text-2xl font-extrabold text-[var(--lk-text)] sm:text-4xl">
            {profiles.length > 0 && !showCreateForm ? t.accountPickerTitle : t.accountCreateTitle}
          </h1>
          <p className="mx-auto max-w-xl text-sm text-[var(--lk-muted)]">
            {profiles.length > 0 && !showCreateForm
              ? t.accountPickerSubtitle
              : t.accountCreateSubtitle}
          </p>
        </div>

        {/* Saved Profiles List (when device already has learners) */}
        {profiles.length > 0 && (
          <div className="lk-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--lk-text)]">
                <Users className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
                <span>{t.accountSavedListTitle}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onPlayTap();
                  setShowCreateForm((prev) => !prev);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-1.5 text-xs font-bold text-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.accountAddNewBtn}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {profiles.map((item) => {
                const lvl = getLevelMeta(item.selectedLevel);
                const av =
                  AVATAR_CATALOG.find((a) => a.id === item.stats.selectedAvatar) ?? AVATAR_CATALOG[0];
                const lvlName =
                  uiLanguage === 'ar'
                    ? lvl.yearLabelAr
                    : uiLanguage === 'fr'
                      ? lvl.yearLabelFr
                      : lvl.yearLabelEn;
                const isConfirming = confirmDeleteId === item.id;

                return (
                  <div
                    key={item.id}
                    className="relative rounded-[var(--lk-radius-card)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-4 transition-colors hover:border-[var(--lk-accent)]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onPlayTap();
                        onSelectProfile(item.id);
                      }}
                      className="w-full text-start space-y-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <LearnerAvatar
                          avatarImage={item.avatarImage}
                          avatarEmoji={av.emoji}
                          alt={item.nickname || t.accountUnnamedLearner}
                          className="h-12 w-12 rounded-2xl"
                          emojiClassName="text-2xl"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-base font-extrabold text-[var(--lk-text)]">
                            {item.nickname || t.accountUnnamedLearner}
                          </div>
                          <div className="text-xs font-semibold text-[var(--lk-accent)]">
                            <LtrText className="font-mono-tabular uppercase">{lvl.code}</LtrText>
                            {' · '}
                            <span className="text-[var(--lk-muted)]">{lvlName}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--lk-border)] pt-2.5 text-xs text-[var(--lk-muted)]">
                        <span className="flex items-center gap-1 font-mono-tabular font-bold text-[var(--lk-text)]">
                          <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                          {item.stats.stars}
                        </span>
                        <span className="flex items-center gap-1 font-mono-tabular">
                          <BookOpen className="h-3.5 w-3.5 text-[var(--lk-accent)]" aria-hidden="true" />
                          {item.stats.completedSectionIds.length} {t.completedLabel}
                        </span>
                        <span className="font-bold text-[var(--lk-accent)]">
                          {t.accountEnterBtn} →
                        </span>
                      </div>
                    </button>

                    <div className="mt-2 flex justify-end">
                      {isConfirming ? (
                        <div className="flex items-center gap-2 text-[11px]">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              void onDeleteProfile(item.id);
                            }}
                            className="font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            {t.accountDeleteConfirmBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[var(--lk-muted)] hover:underline cursor-pointer"
                          >
                            {t.closeLabel}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={t.accountDeleteBtn}
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1 text-[11px] text-[var(--lk-muted)] hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.accountDeleteBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Create New Learner Form */}
        {showCreateForm && (
          <form onSubmit={handleCreateSubmit} className="lk-card p-5 sm:p-7 space-y-6">
            <div className="flex items-center gap-2.5 border-b border-[var(--lk-border)] pb-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
                <UserPlus className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-[var(--lk-text)]">
                  {t.accountFormHeading}
                </h2>
                <p className="text-xs text-[var(--lk-muted)]">{t.accountFormHint}</p>
              </div>
            </div>

            {/* Step 1: Child First Name & Optional Gallery Photo */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-start">
              <div className="space-y-2 sm:col-span-7">
                <label htmlFor="welcome-name-input" className="block text-sm font-bold text-[var(--lk-text)]">
                  {t.accountNameLabel}
                </label>
                <input
                  id="welcome-name-input"
                  type="text"
                  maxLength={24}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError && e.target.value.trim()) setNameError(false);
                  }}
                  placeholder={t.accountNamePlaceholder}
                  className="w-full min-h-[48px] rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-4 py-2.5 text-base font-bold text-[var(--lk-text)] focus:border-[var(--lk-accent)] focus:outline-none"
                  autoFocus
                />
                {nameError && (
                  <p className="text-xs font-semibold text-rose-600">{t.accountNameRequiredError}</p>
                )}
              </div>

              <div className="space-y-2 sm:col-span-5">
                <div className="text-sm font-bold text-[var(--lk-text)]">{t.accountPhotoLabel}</div>
                <div className="flex items-center gap-3 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-2.5">
                  <LearnerAvatar
                    avatarImage={avatarImageDraft}
                    avatarEmoji="🦊"
                    alt={nameInput.trim() || t.accountUnnamedLearner}
                    className="h-12 w-12 rounded-2xl"
                    emojiClassName="text-2xl"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelected}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] px-2.5 py-1 text-xs font-bold text-[var(--lk-accent)] hover:border-[var(--lk-accent)] cursor-pointer"
                      >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {avatarImageDraft ? t.accountChangePhotoBtn : t.accountChoosePhotoBtn}
                        </span>
                      </button>

                      {avatarImageDraft && (
                        <button
                          type="button"
                          onClick={() => {
                            onPlayTap();
                            setAvatarImageDraft(undefined);
                          }}
                          aria-label={t.accountRemovePhotoBtn}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {photoError ? (
                  <p className="text-[11px] font-semibold text-rose-600">{t.accountPhotoError}</p>
                ) : (
                  <p className="text-[11px] text-[var(--lk-muted)]">{t.accountPhotoHint}</p>
                )}
              </div>
            </div>

            {/* Step 2: Educational Cycle */}
            <div className="space-y-2.5">
              <div className="text-sm font-bold text-[var(--lk-text)]">{t.selectCycleHeading}</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {CYCLE_ORDER.map((cycleId) => {
                  const active = selectedCycle === cycleId;
                  return (
                    <button
                      key={cycleId}
                      type="button"
                      onClick={() => handleCyclePick(cycleId)}
                      className={`rounded-[var(--lk-radius-btn)] border p-3 text-start transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)]'
                          : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] hover:bg-[var(--lk-surface)]'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-[var(--lk-text)]">
                        {t.cycleNames[cycleId]}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--lk-muted)]">
                        {t.cycleTaglines[cycleId]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Exact Grade Level */}
            <div className="space-y-2.5">
              <div className="text-sm font-bold text-[var(--lk-text)]">{t.selectLevelHeading}</div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {cycleLevels.map((lvl) => {
                  const active = selectedLevel === lvl.id;
                  const label =
                    uiLanguage === 'ar'
                      ? lvl.yearLabelAr
                      : uiLanguage === 'fr'
                        ? lvl.yearLabelFr
                        : lvl.yearLabelEn;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => {
                        onPlayTap();
                        setSelectedLevel(lvl.id);
                      }}
                      className={`rounded-[var(--lk-radius-btn)] border p-3.5 text-start transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                          : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[var(--lk-accent)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <LtrText className="font-mono-tabular text-sm font-extrabold">
                          {lvl.code}
                        </LtrText>
                        <LtrText className="font-mono-tabular text-[11px] opacity-80">
                          {lvl.cefr}
                        </LtrText>
                      </div>
                      <div className="mt-1 text-xs font-semibold opacity-95">{label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="lk-btn-primary inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-base font-extrabold cursor-pointer"
            >
              <span>{t.accountCreateStartBtn}</span>
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </form>
        )}
      </main>

      <footer className="border-t border-[var(--lk-border)] bg-[var(--lk-surface)] py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 px-4 text-xs text-[var(--lk-muted)]">
          <Shield className="h-4 w-4 text-[var(--lk-accent)] shrink-0" aria-hidden="true" />
          <span>{t.privacyFooterNote}</span>
        </div>
      </footer>
    </div>
  );
}
