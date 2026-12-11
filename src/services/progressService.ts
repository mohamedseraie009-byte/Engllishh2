import { CURRICULUM_BY_LEVEL, getCurriculumForLevel } from '../../curriculum';
import { getUnlockedAvatarIdsForStars } from '../constants/rewards';
import type { CycleId, LevelCurriculum, LevelId, UiLanguage } from '../types/curriculum';
import type {
  LearnerProfile,
  SectionExitFeedback,
  VocabularyMasteryRecord,
} from '../types/learner';

const LEGACY_PROFILE_KEY = 'linguakids_profile_v1';
const PROFILES_STORAGE_KEY = 'linguakids_profiles_v2';
const ACTIVE_PROFILE_ID_KEY = 'linguakids_active_profile_id_v2';
const DB_NAME = 'linguakids_offline_db';
const DB_VERSION = 1;
const STORE_CURRICULUM = 'curriculum_cache';
const STORE_PROFILE = 'learner_profile';
const DAY_MS = 24 * 60 * 60 * 1000;

export type SrsQuality = 'hard' | 'good' | 'easy';
export type GameModeId =
  | 'matching'
  | 'memory'
  | 'dragdrop'
  | 'spelling'
  | 'listening'
  | 'scramble'
  | 'timed';

export type CreativeModeId = 'guided_color' | 'free_draw' | 'describe_picture';

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayIsoDate(): string {
  return new Date(Date.now() - DAY_MS).toISOString().slice(0, 10);
}

export function inferCycleFromLevel(levelId: LevelId): CycleId {
  if (levelId === '3ap' || levelId === '4ap' || levelId === '5ap') return 'primary';
  if (levelId === '1am' || levelId === '2am' || levelId === '3am' || levelId === '4am') return 'middle';
  if (levelId === '1as' || levelId === '2as' || levelId === '3as') return 'secondary';
  return 'professional';
}

export function createDefaultProfile(options?: {
  id?: string;
  nickname?: string;
  avatarImage?: string;
  selectedLevel?: LevelId;
  uiLanguage?: UiLanguage;
  selectedAvatar?: string;
}): LearnerProfile {
  const selectedLevel = options?.selectedLevel ?? '3ap';
  const selectedAvatar = options?.selectedAvatar ?? 'fennec-scholar';
  return {
    id: options?.id ?? `learner-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    nickname: (options?.nickname ?? '').trim().slice(0, 24),
    avatarImage: options?.avatarImage,
    selectedCycle: inferCycleFromLevel(selectedLevel),
    selectedLevel,
    uiLanguage: options?.uiLanguage ?? 'ar',
    stats: {
      xp: 0,
      stars: 0,
      streakDays: 1,
      lastActiveDate: getTodayIsoDate(),
      completedSectionIds: [],
      unlockedBadges: ['first-step'],
      unlockedAvatars: Array.from(new Set(['fennec-scholar', selectedAvatar])),
      selectedAvatar,
      gamesPlayed: 0,
      completedGameModes: [],
      artworksCompleted: 0,
      conversationTurns: 0,
      sectionExitFeedback: {},
    },
    parentalSettings: {
      soundEffectsEnabled: true,
      autoReadAloud: true,
      arabicSupportLevel: 'when_needed',
      speechAccent: 'en-GB',
      dailyGoalMinutes: 15,
      darkMode: false,
    },
    srsRecords: {},
    updatedAt: Date.now(),
  };
}

function normalizeProfile(raw: Partial<LearnerProfile>): LearnerProfile {
  const base = createDefaultProfile({
    id: raw.id || 'local-learner',
    nickname: raw.nickname ?? '',
    avatarImage: raw.avatarImage,
    selectedLevel: raw.selectedLevel ?? '3ap',
    uiLanguage: raw.uiLanguage ?? 'ar',
    selectedAvatar: raw.stats?.selectedAvatar ?? 'fennec-scholar',
  });
  return {
    ...base,
    ...raw,
    avatarImage: raw.avatarImage,
    selectedCycle: inferCycleFromLevel(raw.selectedLevel ?? base.selectedLevel),
    stats: {
      ...base.stats,
      ...(raw.stats ?? {}),
      sectionExitFeedback: {
        ...(base.stats.sectionExitFeedback ?? {}),
        ...(raw.stats?.sectionExitFeedback ?? {}),
      },
    },
    parentalSettings: { ...base.parentalSettings, ...(raw.parentalSettings ?? {}) },
    srsRecords: { ...(raw.srsRecords ?? {}) },
  };
}

function writeProfilesListToStorage(profiles: LearnerProfile[]): void {
  try {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota issues
  }
}

let cachedDbPromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_CURRICULUM)) {
          db.createObjectStore(STORE_CURRICULUM, { keyPath: 'levelId' });
        }
        if (!db.objectStoreNames.contains(STORE_PROFILE)) {
          db.createObjectStore(STORE_PROFILE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          cachedDbPromise = null;
        };
        db.onclose = () => {
          cachedDbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        cachedDbPromise = null;
        resolve(null);
      };
    } catch {
      cachedDbPromise = null;
      resolve(null);
    }
  });
  return cachedDbPromise;
}

function computeNextInterval(
  existing: VocabularyMasteryRecord | undefined,
  quality: SrsQuality
): { easeFactor: number; intervalDays: number; repetitions: number } {
  const prevEase = existing?.easeFactor ?? 2.5;
  const prevInterval = existing?.intervalDays ?? 0;
  const prevReps = existing?.repetitions ?? 0;

  if (quality === 'hard') {
    const intervalDays = prevInterval > 1 ? Math.max(1, Math.round(prevInterval * 0.8)) : 1;
    return {
      easeFactor: Math.max(1.3, Number((prevEase - 0.15).toFixed(2))),
      intervalDays,
      repetitions: Math.max(1, prevReps),
    };
  }

  const nextReps = prevReps + 1;
  if (quality === 'good') {
    const intervalDays =
      nextReps === 1 ? 1 : nextReps === 2 ? 3 : Math.max(4, Math.round(prevInterval * prevEase));
    return {
      easeFactor: prevEase,
      intervalDays,
      repetitions: nextReps,
    };
  }

  const nextEase = Math.min(2.8, Number((prevEase + 0.1).toFixed(2)));
  const intervalDays =
    nextReps === 1 ? 3 : nextReps === 2 ? 6 : Math.max(7, Math.round(prevInterval * (nextEase + 0.15)));
  return {
    easeFactor: nextEase,
    intervalDays,
    repetitions: nextReps,
  };
}

function updateStreakStats(lastActiveDate: string, currentStreak: number): { streakDays: number; lastActiveDate: string } {
  const today = getTodayIsoDate();
  if (lastActiveDate === today) {
    return { streakDays: Math.max(1, currentStreak), lastActiveDate: today };
  }
  if (lastActiveDate === getYesterdayIsoDate()) {
    return { streakDays: Math.max(1, currentStreak) + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

export const progressService = {
  listProfilesSync(): LearnerProfile[] {
    try {
      const rawList = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (rawList) {
        const parsed = JSON.parse(rawList) as Array<Partial<LearnerProfile>>;
        if (Array.isArray(parsed)) {
          return parsed.map((p) => normalizeProfile(p));
        }
      }

      // Migrate v1 single profile only if it has a name or real learning progress
      const legacyRaw = localStorage.getItem(LEGACY_PROFILE_KEY);
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw) as Partial<LearnerProfile>;
        const normalized = normalizeProfile(legacyParsed);
        const hasActivity =
          Boolean(normalized.nickname.trim()) ||
          normalized.stats.xp > 0 ||
          normalized.stats.completedSectionIds.length > 0 ||
          Object.keys(normalized.srsRecords).length > 0;
        if (hasActivity) {
          const migrated = normalized.nickname.trim()
            ? normalized
            : { ...normalized, nickname: 'متعلم 1' };
          writeProfilesListToStorage([migrated]);
          return [migrated];
        }
      }
      return [];
    } catch {
      return [];
    }
  },

  getActiveProfileIdSync(): string | null {
    try {
      return localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
    } catch {
      return null;
    }
  },

  setActiveProfileIdSync(profileId: string | null): void {
    try {
      if (profileId) {
        localStorage.setItem(ACTIVE_PROFILE_ID_KEY, profileId);
      } else {
        localStorage.removeItem(ACTIVE_PROFILE_ID_KEY);
      }
    } catch {
      // Ignore
    }
  },

  loadProfileSync(): LearnerProfile {
    const all = this.listProfilesSync();
    const activeId = this.getActiveProfileIdSync();
    const found = (activeId ? all.find((p) => p.id === activeId) : undefined) ?? all[0];
    return found ?? createDefaultProfile({ id: 'draft-learner' });
  },

  async saveProfile(profile: LearnerProfile): Promise<void> {
    const updated: LearnerProfile = {
      ...profile,
      updatedAt: Date.now(),
    };

    const existing = this.listProfilesSync();
    const idx = existing.findIndex((p) => p.id === updated.id);
    const nextList =
      idx >= 0
        ? existing.map((p) => (p.id === updated.id ? updated : p))
        : [...existing, updated];

    writeProfilesListToStorage(nextList);
    this.setActiveProfileIdSync(updated.id);

    const db = await openDatabase();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_PROFILE, 'readwrite');
        tx.objectStore(STORE_PROFILE).put(updated);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  },

  async deleteProfile(profileId: string): Promise<LearnerProfile[]> {
    const remaining = this.listProfilesSync().filter((p) => p.id !== profileId);
    writeProfilesListToStorage(remaining);
    if (this.getActiveProfileIdSync() === profileId) {
      this.setActiveProfileIdSync(remaining[0]?.id ?? null);
    }

    const db = await openDatabase();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_PROFILE, 'readwrite');
          tx.objectStore(STORE_PROFILE).delete(profileId);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    return remaining;
  },

  async cacheAllCurriculaForOffline(): Promise<number> {
    const levels = Object.values(CURRICULUM_BY_LEVEL);
    const db = await openDatabase();
    if (!db) return levels.length;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_CURRICULUM, 'readwrite');
        const store = tx.objectStore(STORE_CURRICULUM);
        for (const item of levels) {
          store.put(item);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    return levels.length;
  },

  async getCachedCurriculum(levelId: LevelId): Promise<LevelCurriculum> {
    const db = await openDatabase();
    if (!db) return getCurriculumForLevel(levelId);

    const cached = await new Promise<LevelCurriculum | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_CURRICULUM, 'readonly');
        const req = tx.objectStore(STORE_CURRICULUM).get(levelId);
        req.onsuccess = () => resolve((req.result as LevelCurriculum | undefined) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    return cached ?? getCurriculumForLevel(levelId);
  },

  getNextIntervalPreviewDays(existing?: VocabularyMasteryRecord): Record<SrsQuality, number> {
    return {
      hard: computeNextInterval(existing, 'hard').intervalDays,
      good: computeNextInterval(existing, 'good').intervalDays,
      easy: computeNextInterval(existing, 'easy').intervalDays,
    };
  },

  applyVocabularyReview(
    profile: LearnerProfile,
    wordId: string,
    levelId: LevelId,
    quality: SrsQuality
  ): LearnerProfile {
    const now = Date.now();
    const existing = profile.srsRecords[wordId];
    const next = computeNextInterval(existing, quality);
    const record: VocabularyMasteryRecord = {
      wordId,
      levelId,
      easeFactor: next.easeFactor,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      lastReviewedAt: now,
      nextReviewAt: now + next.intervalDays * DAY_MS,
    };

    const nextSrsRecords = {
      ...profile.srsRecords,
      [wordId]: record,
    };

    const badges = new Set(profile.stats.unlockedBadges);
    if (Object.keys(nextSrsRecords).length >= 20) {
      badges.add('vocab-20');
    }

    const streak = updateStreakStats(profile.stats.lastActiveDate, profile.stats.streakDays);
    const xpBonus = quality === 'easy' ? 6 : 5;

    return {
      ...profile,
      srsRecords: nextSrsRecords,
      stats: {
        ...profile.stats,
        xp: profile.stats.xp + xpBonus,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        unlockedBadges: Array.from(badges),
      },
    };
  },

  getDueVocabularyIds(
    profile: LearnerProfile,
    allWordIds: string[],
    now = Date.now()
  ): { dueReviewedIds: string[]; unreviewedIds: string[]; queueIds: string[] } {
    const dueReviewedIds: string[] = [];
    const unreviewedIds: string[] = [];

    for (const wordId of allWordIds) {
      const rec = profile.srsRecords[wordId];
      if (!rec) {
        unreviewedIds.push(wordId);
      } else if (rec.nextReviewAt <= now) {
        dueReviewedIds.push(wordId);
      }
    }

    return {
      dueReviewedIds,
      unreviewedIds,
      queueIds: [...dueReviewedIds, ...unreviewedIds],
    };
  },

  applySectionCompletion(
    profile: LearnerProfile,
    levelId: LevelId,
    sectionId: string,
    wordIds: string[],
    xpEarned: number,
    starsEarned: number,
    exitFeedback?: Omit<SectionExitFeedback, 'updatedAt'>
  ): LearnerProfile {
    const now = Date.now();
    const alreadyCompleted = profile.stats.completedSectionIds.includes(sectionId);
    const nextCompleted = alreadyCompleted
      ? profile.stats.completedSectionIds
      : [...profile.stats.completedSectionIds, sectionId];

    const nextSrs = { ...profile.srsRecords };
    for (const wordId of wordIds) {
      if (!nextSrs[wordId]) {
        nextSrs[wordId] = {
          wordId,
          levelId,
          easeFactor: 2.5,
          intervalDays: 1,
          repetitions: 1,
          lastReviewedAt: now,
          nextReviewAt: now + DAY_MS,
        };
      }
    }

    const nextStars = profile.stats.stars + (alreadyCompleted ? 0 : starsEarned);
    const streak = updateStreakStats(profile.stats.lastActiveDate, profile.stats.streakDays);

    const badges = new Set(profile.stats.unlockedBadges);
    if (nextCompleted.length >= 1) badges.add('first-lesson');
    if (nextCompleted.length >= 5) badges.add('five-sections');
    if (Object.keys(nextSrs).length >= 20) badges.add('vocab-20');
    if (nextStars >= 25) badges.add('star-25');
    if (streak.streakDays >= 3) badges.add('streak-3');

    const avatars = Array.from(
      new Set([...profile.stats.unlockedAvatars, ...getUnlockedAvatarIdsForStars(nextStars)])
    );

    const nextExitMap = { ...(profile.stats.sectionExitFeedback ?? {}) };
    if (exitFeedback) {
      nextExitMap[sectionId] = {
        ...exitFeedback,
        updatedAt: now,
      };
    }

    return {
      ...profile,
      srsRecords: nextSrs,
      stats: {
        ...profile.stats,
        xp: profile.stats.xp + (alreadyCompleted ? Math.max(10, Math.round(xpEarned / 2)) : xpEarned),
        stars: nextStars,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        completedSectionIds: nextCompleted,
        unlockedBadges: Array.from(badges),
        unlockedAvatars: avatars,
        sectionExitFeedback: nextExitMap,
      },
    };
  },

  applyGameReward(
    profile: LearnerProfile,
    gameMode: GameModeId,
    xpEarned: number,
    starsEarned: number,
    scoreCount: number
  ): LearnerProfile {
    const nextStars = profile.stats.stars + Math.max(0, starsEarned);
    const streak = updateStreakStats(profile.stats.lastActiveDate, profile.stats.streakDays);
    const nextCompletedModes = Array.from(
      new Set([...(profile.stats.completedGameModes ?? []), gameMode])
    );

    const badges = new Set(profile.stats.unlockedBadges);
    badges.add('first-game');
    if (gameMode === 'memory') badges.add('memory-master');
    if (gameMode === 'spelling') badges.add('spelling-star');
    if (gameMode === 'timed' && scoreCount >= 5) badges.add('speed-champion');
    if (nextStars >= 25) badges.add('star-25');
    if (streak.streakDays >= 3) badges.add('streak-3');

    const avatars = Array.from(
      new Set([...profile.stats.unlockedAvatars, ...getUnlockedAvatarIdsForStars(nextStars)])
    );

    return {
      ...profile,
      stats: {
        ...profile.stats,
        xp: profile.stats.xp + Math.max(0, xpEarned),
        stars: nextStars,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        gamesPlayed: (profile.stats.gamesPlayed ?? 0) + 1,
        completedGameModes: nextCompletedModes,
        unlockedBadges: Array.from(badges),
        unlockedAvatars: avatars,
      },
    };
  },

  applyCreativeReward(
    profile: LearnerProfile,
    _mode: CreativeModeId,
    xpEarned: number,
    starsEarned: number
  ): LearnerProfile {
    const nextStars = profile.stats.stars + Math.max(0, starsEarned);
    const streak = updateStreakStats(profile.stats.lastActiveDate, profile.stats.streakDays);

    const badges = new Set(profile.stats.unlockedBadges);
    badges.add('creative-artist');
    if (nextStars >= 25) badges.add('star-25');
    if (streak.streakDays >= 3) badges.add('streak-3');

    const avatars = Array.from(
      new Set([...profile.stats.unlockedAvatars, ...getUnlockedAvatarIdsForStars(nextStars)])
    );

    return {
      ...profile,
      stats: {
        ...profile.stats,
        xp: profile.stats.xp + Math.max(0, xpEarned),
        stars: nextStars,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        artworksCompleted: (profile.stats.artworksCompleted ?? 0) + 1,
        unlockedBadges: Array.from(badges),
        unlockedAvatars: avatars,
      },
    };
  },

  applyConversationReward(
    profile: LearnerProfile,
    xpEarned: number,
    starsEarned: number
  ): LearnerProfile {
    const nextStars = profile.stats.stars + Math.max(0, starsEarned);
    const streak = updateStreakStats(profile.stats.lastActiveDate, profile.stats.streakDays);

    const badges = new Set(profile.stats.unlockedBadges);
    badges.add('chat-starter');
    if (nextStars >= 25) badges.add('star-25');
    if (streak.streakDays >= 3) badges.add('streak-3');

    const avatars = Array.from(
      new Set([...profile.stats.unlockedAvatars, ...getUnlockedAvatarIdsForStars(nextStars)])
    );

    return {
      ...profile,
      stats: {
        ...profile.stats,
        xp: profile.stats.xp + Math.max(0, xpEarned),
        stars: nextStars,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        conversationTurns: (profile.stats.conversationTurns ?? 0) + 1,
        unlockedBadges: Array.from(badges),
        unlockedAvatars: avatars,
      },
    };
  },

  applyAvatarSelection(profile: LearnerProfile, avatarId: string): LearnerProfile {
    if (!profile.stats.unlockedAvatars.includes(avatarId)) {
      return profile;
    }
    return {
      ...profile,
      stats: {
        ...profile.stats,
        selectedAvatar: avatarId,
      },
    };
  },

  async resetCurrentProfile(current: LearnerProfile): Promise<LearnerProfile> {
    const fresh = createDefaultProfile({
      id: current.id,
      nickname: current.nickname,
      avatarImage: current.avatarImage,
      selectedLevel: current.selectedLevel,
      uiLanguage: current.uiLanguage,
      selectedAvatar: current.stats.selectedAvatar,
    });
    await this.saveProfile(fresh);
    return fresh;
  },

  async resetAllProgress(): Promise<LearnerProfile> {
    const fresh = createDefaultProfile({ id: 'local-learner' });
    try {
      localStorage.removeItem(LEGACY_PROFILE_KEY);
      localStorage.removeItem(PROFILES_STORAGE_KEY);
      localStorage.removeItem(ACTIVE_PROFILE_ID_KEY);
    } catch {
      // Ignore
    }
    return fresh;
  },

  inferCycleFromLevel,
};
