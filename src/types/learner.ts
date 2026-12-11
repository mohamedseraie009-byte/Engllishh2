import type { CycleId, LevelId, SpeechAccent, UiLanguage } from './curriculum';

export interface VocabularyMasteryRecord {
  wordId: string;
  levelId: LevelId;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lastReviewedAt: number;
}

export interface ParentalSettings {
  soundEffectsEnabled: boolean;
  autoReadAloud: boolean;
  arabicSupportLevel: 'always' | 'when_needed' | 'minimal';
  speechAccent: SpeechAccent;
  dailyGoalMinutes: number;
  darkMode?: boolean;
}

export interface SectionExitFeedback {
  learned: string;
  needHelp: string;
  feeling: 'happy' | 'unsure' | 'excited';
  updatedAt: number;
}

export interface LearnerProgressStats {
  xp: number;
  stars: number;
  streakDays: number;
  lastActiveDate: string;
  completedSectionIds: string[];
  unlockedBadges: string[];
  unlockedAvatars: string[];
  selectedAvatar: string;
  gamesPlayed?: number;
  completedGameModes?: string[];
  artworksCompleted?: number;
  conversationTurns?: number;
  sectionExitFeedback?: Record<string, SectionExitFeedback>;
}

export interface LearnerProfile {
  id: string;
  nickname: string;
  avatarImage?: string;
  selectedCycle: CycleId;
  selectedLevel: LevelId;
  uiLanguage: UiLanguage;
  placementRecommendedLevel?: LevelId;
  stats: LearnerProgressStats;
  parentalSettings: ParentalSettings;
  srsRecords: Record<string, VocabularyMasteryRecord>;
  updatedAt: number;
}

export type ModuleId = 'lessons' | 'games' | 'draw' | 'conversation' | 'progress';
