import { useEffect, useMemo, useState } from 'react';
import { getCurriculumForLevel } from '../curriculum';
import { ParentalGateModal } from './components/common/ParentalGateModal';
import { ConversationWorkspace } from './components/conversation/ConversationWorkspace';
import { DrawWorkspace } from './components/draw/DrawWorkspace';
import { GamesWorkspace } from './components/games/GamesWorkspace';
import { AppSidebar, type WorkspaceViewId } from './components/layout/AppSidebar';
import { BottomNavBar } from './components/layout/BottomNavBar';
import { TopNav } from './components/layout/TopNav';
import { LessonWorkspace } from './components/lessons/LessonWorkspace';
import { LearnerWelcomeScreen } from './components/levels/LearnerWelcomeScreen';
import { PlacementQuizModal } from './components/levels/PlacementQuizModal';
import { LearningHomeHub } from './components/modules/LearningHomeHub';
import { ProgressWorkspace } from './components/progress/ProgressWorkspace';
import { SettingsWorkspace } from './components/settings/SettingsWorkspace';
import { CurriculumPreviewDrawer } from './components/syllabus/CurriculumPreviewDrawer';
import { getLevelMeta } from './constants/levels';
import { AVATAR_CATALOG } from './constants/rewards';
import { useLanguage } from './hooks/useLanguage';
import { useLearnerProfile } from './hooks/useLearnerProfile';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useSpeech } from './hooks/useSpeech';
import { progressService } from './services/progressService';
import type { LevelId, UiLanguage } from './types/curriculum';

export default function App() {
  const {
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
  } = useLearnerProfile();

  const [welcomeLanguage, setWelcomeLanguage] = useState<UiLanguage>(profile.uiLanguage);
  const activeUiLanguage = hasSelectedAccount ? profile.uiLanguage : welcomeLanguage;

  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      hasSelectedAccount ? Boolean(profile.parentalSettings.darkMode) : false
    );
  }, [hasSelectedAccount, profile.parentalSettings.darkMode]);

  const isOnline = useOnlineStatus();
  const { t } = useLanguage(activeUiLanguage, profile.selectedCycle);
  const { speak, playTap, playSuccess } = useSpeech(
    profile.parentalSettings.speechAccent,
    profile.parentalSettings.soundEffectsEnabled
  );

  const [activeView, setActiveView] = useState<WorkspaceViewId>('hub');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [lessonLaunchTab, setLessonLaunchTab] = useState<'lessons' | 'review'>('lessons');
  const [lessonInitialSeq, setLessonInitialSeq] = useState(0);
  const [lessonInitialSec, setLessonInitialSec] = useState(0);

  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);

  const activeLevelMeta = getLevelMeta(profile.selectedLevel);
  const activeCurriculum = getCurriculumForLevel(profile.selectedLevel);

  const levelStats = useMemo(() => {
    let totalSections = 0;
    let completedCount = 0;
    let nextLessonTarget = { seqIndex: 0, secIndex: 0 };
    let nextLessonNumber = 1;
    let foundNext = false;
    const wordIds = new Set<string>();

    activeCurriculum.sequences.forEach((seq, seqIndex) => {
      seq.sections.forEach((sec, secIndex) => {
        totalSections += 1;
        const done = profile.stats.completedSectionIds.includes(sec.id);
        if (done) {
          completedCount += 1;
        } else if (!foundNext) {
          nextLessonTarget = { seqIndex, secIndex };
          nextLessonNumber = totalSections;
          foundNext = true;
        }
        sec.vocabulary.forEach((v) => wordIds.add(v.id));
      });
    });

    const targetSec =
      activeCurriculum.sequences[nextLessonTarget.seqIndex]?.sections[nextLessonTarget.secIndex];
    const nextLessonTitle = targetSec
      ? profile.uiLanguage === 'ar'
        ? targetSec.titleAr
        : profile.uiLanguage === 'fr'
          ? targetSec.titleFr
          : targetSec.titleEn
      : activeCurriculum.code;

    const dueWordsCount = progressService.getDueVocabularyIds(
      profile,
      Array.from(wordIds)
    ).queueIds.length;

    return {
      totalSections,
      completedCount,
      dueWordsCount,
      nextLessonTarget,
      nextLessonNumber,
      nextLessonTitle,
    };
  }, [activeCurriculum, profile]);

  const firstVocab = activeCurriculum.sequences[0]?.sections[0]?.vocabulary[0];
  const activeLevelName =
    profile.uiLanguage === 'ar'
      ? activeLevelMeta.yearLabelAr
      : profile.uiLanguage === 'fr'
        ? activeLevelMeta.yearLabelFr
        : activeLevelMeta.yearLabelEn;

  const activeAvatar =
    AVATAR_CATALOG.find((a) => a.id === profile.stats.selectedAvatar) ?? AVATAR_CATALOG[0];

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const nextView = (event.state as { lkView?: WorkspaceViewId } | null)?.lkView;
      if (nextView) {
        setActiveView(nextView);
      } else {
        setActiveView('hub');
      }
      setMobileSidebarOpen(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openView = (view: WorkspaceViewId) => {
    playTap();
    if (view !== activeView) {
      window.history.pushState({ lkView: view }, '');
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLessonsWorkspace = (
    tab: 'lessons' | 'review' = 'lessons',
    seqIndex = 0,
    secIndex = 0
  ) => {
    playTap();
    if (activeView !== 'lessons') {
      window.history.pushState({ lkView: 'lessons' }, '');
    }
    setLessonLaunchTab(tab);
    setLessonInitialSeq(seqIndex);
    setLessonInitialSec(secIndex);
    setActiveView('lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLevel = (levelId: LevelId) => {
    playTap();
    selectLevel(levelId);
  };

  const pageTitleMap: Record<WorkspaceViewId, string> = {
    hub: t.sidebarHomeLabel,
    lessons: t.lessonsTabLabel,
    games: t.gamesTitle,
    draw: t.drawTitle,
    conversation: t.chatTitle,
    progress: t.progressTitle,
    settings: t.settingsPageTitle,
  };

  if (!hasSelectedAccount) {
    return (
      <LearnerWelcomeScreen
        profiles={profiles}
        uiLanguage={welcomeLanguage}
        onChangeLanguage={(lang) => setWelcomeLanguage(lang)}
        onSelectProfile={(id) => {
          setActiveView('hub');
          enterProfile(id);
        }}
        onCreateProfile={(name, levelId, lang, avatarImage) => {
          setActiveView('hub');
          createAndEnterProfile(name, levelId, lang, 'fennec-scholar', avatarImage);
        }}
        onDeleteProfile={removeProfile}
        onPlayTap={playTap}
        t={t}
      />
    );
  }

  if (activeView === 'lessons') {
    return (
      <LessonWorkspace
        curriculum={activeCurriculum}
        profile={profile}
        uiLanguage={profile.uiLanguage}
        isOnline={isOnline}
        initialTab={lessonLaunchTab}
        initialSequenceIndex={lessonInitialSeq}
        initialSectionIndex={lessonInitialSec}
        onSpeak={speak}
        onPlayTap={playTap}
        onPlaySuccess={playSuccess}
        onReviewWord={reviewVocabularyWord}
        onCompleteSection={completeSection}
        onExit={() => openView('hub')}
        t={t}
      />
    );
  }

  return (
    <div
      id="top"
      data-cycle={profile.selectedCycle}
      className="flex min-h-screen bg-[var(--lk-canvas)] text-[var(--lk-text)] transition-colors duration-200"
    >
      <AppSidebar
        activeView={activeView}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSelectView={(view) => {
          if (view === 'lessons') {
            openLessonsWorkspace(
              'lessons',
              levelStats.nextLessonTarget.seqIndex,
              levelStats.nextLessonTarget.secIndex
            );
          } else {
            openView(view);
          }
        }}
        onOpenSyllabus={() => {
          playTap();
          setSyllabusOpen(true);
        }}
        onOpenPlacement={() => {
          playTap();
          setPlacementOpen(true);
        }}
        onSwitchAccount={() => {
          playTap();
          setWelcomeLanguage(profile.uiLanguage);
          openProfileSwitcher();
        }}
        profile={profile}
        avatarEmoji={activeAvatar.emoji}
        levelCode={activeLevelMeta.code}
        levelName={activeLevelName}
        t={t}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className={activeView === 'hub' ? 'hidden lg:block' : 'block'}>
          <TopNav
            t={t}
            pageTitle={pageTitleMap[activeView]}
            learnerName={profile.nickname}
            learnerLevelCode={activeLevelMeta.code}
            uiLanguage={profile.uiLanguage}
            soundEnabled={profile.parentalSettings.soundEffectsEnabled}
            isDarkMode={Boolean(profile.parentalSettings.darkMode)}
            isOnline={isOnline}
            onOpenMobileMenu={() => {
              playTap();
              setMobileSidebarOpen(true);
            }}
            onChangeLanguage={(lang) => {
              playTap();
              setUiLanguage(lang);
            }}
            onToggleSound={() =>
              updateParentalSettings({
                soundEffectsEnabled: !profile.parentalSettings.soundEffectsEnabled,
              })
            }
            onToggleDarkMode={() => {
              playTap();
              updateParentalSettings({
                darkMode: !profile.parentalSettings.darkMode,
              });
            }}
            onOpenSettings={() => openView('settings')}
          />
        </div>

        <main className={`flex-1 ${activeView === 'hub' ? '' : 'pb-20 lg:pb-0'}`}>
          {activeView === 'games' ? (
            <GamesWorkspace
              curriculum={activeCurriculum}
              profile={profile}
              uiLanguage={profile.uiLanguage}
              onSpeak={speak}
              onPlayTap={playTap}
              onPlaySuccess={playSuccess}
              onRecordGameReward={recordGameReward}
              onSelectAvatar={selectAvatar}
              onExit={() => openView('hub')}
              t={t}
            />
          ) : activeView === 'draw' ? (
            <DrawWorkspace
              curriculum={activeCurriculum}
              profile={profile}
              uiLanguage={profile.uiLanguage}
              isOnline={isOnline}
              onSpeak={speak}
              onPlayTap={playTap}
              onPlaySuccess={playSuccess}
              onRecordCreativeReward={recordCreativeReward}
              onExit={() => openView('hub')}
              t={t}
            />
          ) : activeView === 'conversation' ? (
            <ConversationWorkspace
              curriculum={activeCurriculum}
              profile={profile}
              uiLanguage={profile.uiLanguage}
              isOnline={isOnline}
              onSpeak={speak}
              onPlayTap={playTap}
              onPlaySuccess={playSuccess}
              onRecordConversationReward={recordConversationReward}
              onExit={() => openView('hub')}
              t={t}
            />
          ) : activeView === 'progress' ? (
            <ProgressWorkspace
              curriculum={activeCurriculum}
              profile={profile}
              uiLanguage={profile.uiLanguage}
              onPlayTap={playTap}
              onSelectAvatar={selectAvatar}
              onUpdateAvatarImage={updateAvatarImage}
              onUpdateNickname={updateNickname}
              onUpdateParentalSettings={updateParentalSettings}
              onOpenPlacement={() => setPlacementOpen(true)}
              onOpenLessonSection={(seqIdx, secIdx) => openLessonsWorkspace('lessons', seqIdx, secIdx)}
              onOpenReview={() => openLessonsWorkspace('review', 0, 0)}
              onOpenParentGateModal={() => setParentGateOpen(true)}
              onExit={() => openView('hub')}
              t={t}
            />
          ) : activeView === 'settings' ? (
            <SettingsWorkspace
              profile={profile}
              uiLanguage={profile.uiLanguage}
              onSelectCycle={(cycle) => {
                playTap();
                selectCycle(cycle);
              }}
              onSelectLevel={handleSelectLevel}
              onChangeLanguage={(lang) => {
                playTap();
                setUiLanguage(lang);
              }}
              onUpdateParentalSettings={updateParentalSettings}
              onOpenParentGateModal={() => setParentGateOpen(true)}
              onPlayTap={playTap}
              onExit={() => openView('hub')}
              t={t}
            />
          ) : (
            <LearningHomeHub
              cycle={profile.selectedCycle}
              levelId={profile.selectedLevel}
              learnerName={profile.nickname}
              avatarImage={profile.avatarImage}
              speechAccent={profile.parentalSettings.speechAccent}
              stars={profile.stats.stars}
              streakDays={profile.stats.streakDays}
              xp={profile.stats.xp}
              completedSections={levelStats.completedCount}
              totalSections={levelStats.totalSections}
              dueWordsCount={levelStats.dueWordsCount}
              nextLessonNumber={levelStats.nextLessonNumber}
              nextLessonTitle={levelStats.nextLessonTitle}
              sampleWord={firstVocab?.word ?? 'Hello'}
              sampleSentence={firstVocab?.exampleSentence ?? 'Hello! Let us learn English together!'}
              uiLanguage={profile.uiLanguage}
              soundEnabled={profile.parentalSettings.soundEffectsEnabled}
              isDarkMode={Boolean(profile.parentalSettings.darkMode)}
              isOnline={isOnline}
              t={t}
              onSpeak={speak}
              onOpenMobileMenu={() => {
                playTap();
                setMobileSidebarOpen(true);
              }}
              onChangeLanguage={(lang) => {
                playTap();
                setUiLanguage(lang);
              }}
              onToggleDarkMode={() => {
                playTap();
                updateParentalSettings({
                  darkMode: !profile.parentalSettings.darkMode,
                });
              }}
              onToggleSound={() =>
                updateParentalSettings({
                  soundEffectsEnabled: !profile.parentalSettings.soundEffectsEnabled,
                })
              }
              onOpenSettings={() => openView('settings')}
              onOpenLessons={(tab) =>
                tab === 'lessons'
                  ? openLessonsWorkspace(
                      'lessons',
                      levelStats.nextLessonTarget.seqIndex,
                      levelStats.nextLessonTarget.secIndex
                    )
                  : openLessonsWorkspace('review', 0, 0)
              }
              onOpenGames={() => openView('games')}
              onOpenDraw={() => openView('draw')}
              onOpenConversation={() => openView('conversation')}
              onOpenProgress={() => openView('progress')}
            />
          )}
        </main>
      </div>

      <BottomNavBar
        activeView={activeView}
        onSelectView={(view) => {
          if (view === 'lessons') {
            openLessonsWorkspace(
              'lessons',
              levelStats.nextLessonTarget.seqIndex,
              levelStats.nextLessonTarget.secIndex
            );
          } else {
            openView(view);
          }
        }}
        t={t}
      />

      {syllabusOpen && (
        <CurriculumPreviewDrawer
          curriculum={activeCurriculum}
          uiLanguage={profile.uiLanguage}
          t={t}
          completedSectionIds={profile.stats.completedSectionIds}
          onSpeak={speak}
          onStartSection={(seqIdx, secIdx) => openLessonsWorkspace('lessons', seqIdx, secIdx)}
          onClose={() => setSyllabusOpen(false)}
        />
      )}

      {parentGateOpen && (
        <ParentalGateModal
          settings={profile.parentalSettings}
          t={t}
          onUpdateSettings={updateParentalSettings}
          onResetProgress={resetProgress}
          onClose={() => setParentGateOpen(false)}
        />
      )}

      {placementOpen && (
        <PlacementQuizModal
          uiLanguage={profile.uiLanguage}
          t={t}
          onSelectRecommended={(levelId) => setPlacementRecommendation(levelId)}
          onClose={() => setPlacementOpen(false)}
        />
      )}
    </div>
  );
}
