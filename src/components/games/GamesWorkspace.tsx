import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Flame,
  Gamepad2,
  Grid2x2,
  GripHorizontal,
  Headphones,
  ListOrdered,
  Lock,
  Sparkles,
  SpellCheck,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AVATAR_CATALOG, BADGE_CATALOG } from '../../constants/rewards';
import type { TranslationDictionary } from '../../i18n/translations';
import type { GameModeId } from '../../services/progressService';
import type { LevelCurriculum, UiLanguage } from '../../types/curriculum';
import type { LearnerProfile } from '../../types/learner';
import { LearnerAvatar } from '../common/LearnerAvatar';
import { LtrText } from '../common/LtrText';
import { DragDropGame } from './DragDropGame';
import { ListeningQuizGame } from './ListeningQuizGame';
import { MatchingGame } from './MatchingGame';
import { MemoryCardsGame } from './MemoryCardsGame';
import { SentenceScrambleGame } from './SentenceScrambleGame';
import { SpellingBuilderGame } from './SpellingBuilderGame';
import { TimedChallengeGame } from './TimedChallengeGame';
import { collectSentenceCandidates, collectVocabularyPool } from './gameDataUtils';

interface GamesWorkspaceProps {
  curriculum: LevelCurriculum;
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onRecordGameReward: (
    gameMode: GameModeId,
    xpEarned: number,
    starsEarned: number,
    scoreCount: number
  ) => void;
  onSelectAvatar: (avatarId: string) => void;
  onExit: () => void;
  t: TranslationDictionary;
}

const GAME_MODES: Array<{ id: GameModeId; icon: typeof Gamepad2 }> = [
  { id: 'matching', icon: Grid2x2 },
  { id: 'memory', icon: Sparkles },
  { id: 'dragdrop', icon: GripHorizontal },
  { id: 'spelling', icon: SpellCheck },
  { id: 'listening', icon: Headphones },
  { id: 'scramble', icon: ListOrdered },
  { id: 'timed', icon: Timer },
];

export function GamesWorkspace({
  curriculum,
  profile,
  uiLanguage,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onRecordGameReward,
  onSelectAvatar,
  onExit,
  t,
}: GamesWorkspaceProps) {
  const [activeMode, setActiveMode] = useState<GameModeId>('matching');
  const [selectedSequenceId, setSelectedSequenceId] = useState<string>('all');
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [lastReward, setLastReward] = useState<{ xp: number; stars: number } | null>(null);

  const pool = useMemo(
    () => collectVocabularyPool(curriculum, selectedSequenceId),
    [curriculum, selectedSequenceId]
  );

  const sentences = useMemo(
    () => collectSentenceCandidates(curriculum, selectedSequenceId),
    [curriculum, selectedSequenceId]
  );

  const activeAvatar =
    AVATAR_CATALOG.find((av) => av.id === profile.stats.selectedAvatar) ?? AVATAR_CATALOG[0];

  const handleCompleteRound = (
    mode: GameModeId,
    xpEarned: number,
    starsEarned: number,
    scoreCount: number
  ) => {
    setLastReward({ xp: xpEarned, stars: starsEarned });
    onRecordGameReward(mode, xpEarned, starsEarned, scoreCount);
  };

  const getSequenceTitle = (seq: LevelCurriculum['sequences'][number]) =>
    uiLanguage === 'ar' ? seq.titleAr : uiLanguage === 'fr' ? seq.titleFr : seq.titleEn;

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="lk-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onPlayTap();
              onExit();
            }}
            className="inline-flex min-h-[var(--lk-touch-min)] items-center gap-2 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-2 text-xs font-semibold text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            <span>{t.backToHubBtn}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--lk-muted)]">
            <LearnerAvatar
              avatarImage={profile.avatarImage}
              avatarEmoji={activeAvatar.emoji}
              alt={profile.nickname || t.accountUnnamedLearner}
              className="h-8 w-8 rounded-xl"
              emojiClassName="text-lg"
            />
            <LtrText className="font-mono-tabular text-sm font-bold text-[var(--lk-accent)]">
              {curriculum.code}
            </LtrText>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[var(--lk-text)]">
              <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              {profile.stats.stars}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[var(--lk-text)]">
              <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
              {profile.stats.streakDays}d
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular font-semibold text-[var(--lk-text)]">
              {profile.stats.xp} XP
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onPlayTap();
            setRewardsOpen((prev) => !prev);
          }}
          className={`inline-flex min-h-[var(--lk-touch-min)] items-center gap-2 rounded-[var(--lk-radius-btn)] border px-4 py-2 text-xs font-semibold cursor-pointer ${
            rewardsOpen
              ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
              : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)]'
          }`}
        >
          <Trophy className="h-4 w-4" aria-hidden="true" />
          <span>
            {t.gamesRewardsToggle} ({profile.stats.unlockedBadges.length}/{BADGE_CATALOG.length})
          </span>
        </button>
      </div>

      {rewardsOpen && (
        <div className="lk-card p-5 sm:p-6 space-y-6">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-[var(--lk-text)]">
              <Sparkles className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
              <span>{t.gamesAvatarsTitle}</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {AVATAR_CATALOG.map((av) => {
                const unlocked = profile.stats.unlockedAvatars.includes(av.id);
                const equipped = profile.stats.selectedAvatar === av.id;
                const name =
                  uiLanguage === 'ar' ? av.nameAr : uiLanguage === 'fr' ? av.nameFr : av.nameEn;

                return (
                  <button
                    key={av.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      onPlayTap();
                      onSelectAvatar(av.id);
                    }}
                    className={`flex flex-col items-center justify-between gap-2 rounded-[var(--lk-radius-card)] border p-3 text-center transition-colors ${
                      equipped
                        ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)]'
                        : unlocked
                          ? 'border-[var(--lk-border)] bg-[var(--lk-surface)] hover:bg-[var(--lk-surface-alt)] cursor-pointer'
                          : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-3xl leading-none" aria-hidden="true">
                      {av.emoji}
                    </span>
                    <span className="text-xs font-bold text-[var(--lk-text)]">{name}</span>
                    {equipped ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--lk-accent)]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>{t.gamesEquippedLabel}</span>
                      </span>
                    ) : unlocked ? (
                      <span className="text-[11px] font-semibold text-[var(--lk-muted)]">
                        {t.gamesEquipAvatarBtn}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-[var(--lk-muted)]">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {t.gamesUnlockStarsPrefix} {av.requiredStars} ★
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-[var(--lk-border)] pt-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-[var(--lk-text)]">
              <Award className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
              <span>{t.gamesBadgesTitle}</span>
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {BADGE_CATALOG.map((badge) => {
                const earned = profile.stats.unlockedBadges.includes(badge.id);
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
                    className={`rounded-[var(--lk-radius-card)] border p-3 space-y-1 ${
                      earned
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/60 dark:bg-emerald-950/45 dark:text-emerald-100'
                        : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xl leading-none" aria-hidden="true">
                        {badge.emoji}
                      </span>
                      {earned ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-[var(--lk-muted)]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="text-xs font-bold">{title}</div>
                    <p className="text-[11px] leading-snug opacity-80">{desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {lastReward && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--lk-radius-card)] border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/45 px-5 py-3 text-sm font-bold text-emerald-900 dark:text-emerald-100">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>
              {t.gameRewardBannerPrefix}{' '}
              <span className="font-mono-tabular">
                +{lastReward.xp} XP · +{lastReward.stars} ★
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLastReward(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            {t.closeLabel}
          </button>
        </div>
      )}

      <div className="lk-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-lg sm:text-xl font-bold text-[var(--lk-text)]">
            <Gamepad2 className="h-5 w-5 text-[var(--lk-accent)]" aria-hidden="true" />
            <span>{t.gamesTitle}</span>
          </h1>

          {curriculum.sequences.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onPlayTap();
                  setSelectedSequenceId('all');
                }}
                className={`rounded-[var(--lk-radius-btn)] border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  selectedSequenceId === 'all'
                    ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
                    : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                }`}
              >
                {t.gamesAllSequences}
              </button>
              {curriculum.sequences.map((seq) => (
                <button
                  key={seq.id}
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setSelectedSequenceId(seq.id);
                  }}
                  className={`rounded-[var(--lk-radius-btn)] border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    selectedSequenceId === seq.id
                      ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
                      : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                  }`}
                >
                  {t.sequencePrefix} {seq.number}: {getSequenceTitle(seq)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {GAME_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = activeMode === mode.id;
            const clearedBefore = (profile.stats.completedGameModes ?? []).includes(mode.id);
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  onPlayTap();
                  setActiveMode(mode.id);
                  setLastReward(null);
                }}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-[var(--lk-radius-btn)] border px-2 py-3 text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
                    : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)]'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {clearedBefore && !active && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  )}
                </div>
                <span className="text-xs font-bold leading-tight">
                  {t.gameModeNames[mode.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lk-card p-5 sm:p-7">
        {activeMode === 'matching' && (
          <MatchingGame
            pool={pool}
            cycle={curriculum.cycle}
            onSpeak={onSpeak}
            onPlayTap={onPlayTap}
            onPlaySuccess={onPlaySuccess}
            onCompleteRound={(xp, stars, count) => handleCompleteRound('matching', xp, stars, count)}
            t={t}
          />
        )}
        {activeMode === 'memory' && (
          <MemoryCardsGame
            pool={pool}
            cycle={curriculum.cycle}
            onSpeak={onSpeak}
            onPlayTap={onPlayTap}
            onPlaySuccess={onPlaySuccess}
            onCompleteRound={(xp, stars, count) => handleCompleteRound('memory', xp, stars, count)}
            t={t}
          />
        )}
        {activeMode === 'dragdrop' && (
          <DragDropGame
            pool={pool}
            cycle={curriculum.cycle}
            onSpeak={onSpeak}
            onPlayTap={onPlayTap}
            onPlaySuccess={onPlaySuccess}
            onCompleteRound={(xp, stars, count) => handleCompleteRound('dragdrop', xp, stars, count)}
            t={t}
          />
        )}
        {activeMode === 'spelling' && (
          <SpellingBuilderGame
            pool={pool}
            cycle={curriculum.cycle}
            autoReadAloud={profile.parentalSettings.autoReadAloud}
            onSpeak={onSpeak}
            onPlayTap={onPlayTap}
            onPlaySuccess={onPlaySuccess}
            onCompleteRound={(xp, stars, count) => handleCompleteRound('spelling', xp, stars, count)}
            t={t}
          />
        )}
        {activeMode === 'listening' && (
          <ListeningQuizGame
            pool={pool}
            cycle={curriculum.cycle}
            autoReadAloud={profile.parentalSettings.autoReadAloud}
            onSpeak={onSpeak}
            onPlayTap={onPlayTap}
            onPlaySuccess={onPlaySuccess}
            onCompleteRound={(xp, stars, count) => handleCompleteRound('listening', xp, stars, count)}
            t={t}
          />
        )}
        {activeMode === 'scramble' && (
          <SentenceScrambleGame
            sentences={sentences}
            onSpeak={onSpeak}
            onPlayTap={onPlayTap}
            onPlaySuccess={onPlaySuccess}
            onCompleteRound={(xp, stars, count) => handleCompleteRound('scramble', xp, stars, count)}
            t={t}
          />
        )}
        {activeMode === 'timed' && (
          <TimedChallengeGame
            pool={pool}
            cycle={curriculum.cycle}
            onSpeak={onSpeak}
            onPlayTap={onPlayTap}
            onPlaySuccess={onPlaySuccess}
            onCompleteRound={(xp, stars, count) => handleCompleteRound('timed', xp, stars, count)}
            t={t}
          />
        )}
      </div>
    </section>
  );
}
