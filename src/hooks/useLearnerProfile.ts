import { useCallback, useEffect, useState } from 'react';
import {
  createDefaultProfile,
  progressService,
  type CreativeModeId,
  type GameModeId,
  type SrsQuality,
} from '../services/progressService';
import type { CycleId, LevelId, UiLanguage } from '../types/curriculum';
import type { LearnerProfile, ParentalSettings, SectionExitFeedback } from '../types/learner';

export function useLearnerProfile() {
  const [profiles, setProfiles] = useState<LearnerProfile[]>(() =>
    progressService.listProfilesSync()
  );
  const [profile, setProfile] = useState<LearnerProfile>(() => progressService.loadProfileSync());
  // Always start on the learner welcome/account picker screen so siblings on one phone stay separated
  const [hasSelectedAccount, setHasSelectedAccount] = useState(false);

  useEffect(() => {
    void progressService.cacheAllCurriculaForOffline();
  }, []);

  const persistUpdate = useCallback((updater: (prev: LearnerProfile) => LearnerProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      void progressService.saveProfile(next);
      setProfiles((prevList) => {
        const idx = prevList.findIndex((item) => item.id === next.id);
        return idx >= 0
          ? prevList.map((item) => (item.id === next.id ? next : item))
          : [...prevList, next];
      });
      return next;
    });
  }, []);

  const createAndEnterProfile = useCallback(
    (
      name: string,
      levelId: LevelId,
      uiLanguage: UiLanguage,
      avatarId = 'fennec-scholar',
      avatarImage?: string
    ) => {
      const created = createDefaultProfile({
        nickname: name,
        avatarImage,
        selectedLevel: levelId,
        uiLanguage,
        selectedAvatar: avatarId,
      });
      void progressService.saveProfile(created);
      setProfile(created);
      setProfiles((prev) => [...prev, created]);
      setHasSelectedAccount(true);
    },
    []
  );

  const enterProfile = useCallback((profileId: string) => {
    const all = progressService.listProfilesSync();
    const chosen = all.find((p) => p.id === profileId);
    if (!chosen) return;
    progressService.setActiveProfileIdSync(chosen.id);
    setProfile(chosen);
    setProfiles(all);
    setHasSelectedAccount(true);
  }, []);

  const openProfileSwitcher = useCallback(() => {
    setProfiles(progressService.listProfilesSync());
    setHasSelectedAccount(false);
  }, []);

  const removeProfile = useCallback(
    async (profileId: string) => {
      const remaining = await progressService.deleteProfile(profileId);
      setProfiles(remaining);
      if (profile.id === profileId) {
        setHasSelectedAccount(false);
        setProfile(remaining[0] ?? createDefaultProfile({ id: 'draft-learner' }));
      }
    },
    [profile.id]
  );

  const selectCycle = useCallback(
    (cycle: CycleId) => {
      const defaultLevelByCycle: Record<CycleId, LevelId> = {
        primary: '3ap',
        middle: '1am',
        secondary: '1as',
        professional: 'pro',
      };
      persistUpdate((prev) => {
        const nextLevel =
          progressService.inferCycleFromLevel(prev.selectedLevel) === cycle
            ? prev.selectedLevel
            : defaultLevelByCycle[cycle];
        return {
          ...prev,
          selectedCycle: cycle,
          selectedLevel: nextLevel,
        };
      });
    },
    [persistUpdate]
  );

  const selectLevel = useCallback(
    (levelId: LevelId) => {
      const cycle = progressService.inferCycleFromLevel(levelId);
      persistUpdate((prev) => ({
        ...prev,
        selectedCycle: cycle,
        selectedLevel: levelId,
      }));
    },
    [persistUpdate]
  );

  const setUiLanguage = useCallback(
    (uiLanguage: UiLanguage) => {
      persistUpdate((prev) => ({ ...prev, uiLanguage }));
    },
    [persistUpdate]
  );

  const updateParentalSettings = useCallback(
    (patch: Partial<ParentalSettings>) => {
      persistUpdate((prev) => ({
        ...prev,
        parentalSettings: {
          ...prev.parentalSettings,
          ...patch,
        },
      }));
    },
    [persistUpdate]
  );

  const setPlacementRecommendation = useCallback(
    (levelId: LevelId) => {
      const cycle = progressService.inferCycleFromLevel(levelId);
      persistUpdate((prev) => ({
        ...prev,
        selectedCycle: cycle,
        selectedLevel: levelId,
        placementRecommendedLevel: levelId,
      }));
    },
    [persistUpdate]
  );

  const reviewVocabularyWord = useCallback(
    (wordId: string, levelId: LevelId, quality: SrsQuality) => {
      persistUpdate((prev) => progressService.applyVocabularyReview(prev, wordId, levelId, quality));
    },
    [persistUpdate]
  );

  const completeSection = useCallback(
    (
      levelId: LevelId,
      sectionId: string,
      wordIds: string[],
      xpEarned: number,
      starsEarned: number,
      exitFeedback?: Omit<SectionExitFeedback, 'updatedAt'>
    ) => {
      persistUpdate((prev) =>
        progressService.applySectionCompletion(
          prev,
          levelId,
          sectionId,
          wordIds,
          xpEarned,
          starsEarned,
          exitFeedback
        )
      );
    },
    [persistUpdate]
  );

  const recordGameReward = useCallback(
    (gameMode: GameModeId, xpEarned: number, starsEarned: number, scoreCount: number) => {
      persistUpdate((prev) =>
        progressService.applyGameReward(prev, gameMode, xpEarned, starsEarned, scoreCount)
      );
    },
    [persistUpdate]
  );

  const recordCreativeReward = useCallback(
    (mode: CreativeModeId, xpEarned: number, starsEarned: number) => {
      persistUpdate((prev) => progressService.applyCreativeReward(prev, mode, xpEarned, starsEarned));
    },
    [persistUpdate]
  );

  const recordConversationReward = useCallback(
    (xpEarned: number, starsEarned: number) => {
      persistUpdate((prev) => progressService.applyConversationReward(prev, xpEarned, starsEarned));
    },
    [persistUpdate]
  );

  const selectAvatar = useCallback(
    (avatarId: string) => {
      persistUpdate((prev) => progressService.applyAvatarSelection(prev, avatarId));
    },
    [persistUpdate]
  );

  const updateNickname = useCallback(
    (nickname: string) => {
      const cleaned = nickname.trim().slice(0, 24);
      persistUpdate((prev) => ({ ...prev, nickname: cleaned }));
    },
    [persistUpdate]
  );

  const updateAvatarImage = useCallback(
    (avatarImage?: string) => {
      persistUpdate((prev) => ({ ...prev, avatarImage }));
    },
    [persistUpdate]
  );

  const resetProgress = useCallback(async () => {
    const fresh = await progressService.resetCurrentProfile(profile);
    setProfile(fresh);
    setProfiles(progressService.listProfilesSync());
  }, [profile]);

  return {
    profiles,
    profile,
    hasSelectedAccount,
    createAndEnterProfile,
    enterProfile,
    openProfileSwitcher,
    removeProfile,
    selectCycle,
    selectLevel,
    setUiLanguage,
    updateParentalSettings,
    setPlacementRecommendation,
    reviewVocabularyWord,
    completeSection,
    recordGameReward,
    recordCreativeReward,
    recordConversationReward,
    selectAvatar,
    updateAvatarImage,
    updateNickname,
    resetProgress,
  };
}
