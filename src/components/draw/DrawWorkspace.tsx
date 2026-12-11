import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Palette,
  PenTool,
  Sparkles,
  Star,
  Undo2,
  Volume2,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import {
  aiService,
  OfflineOrAiError,
  type VisionAnalyzeResponse,
  type VisionEnhanceResponse,
} from '../../services/aiService';
import type { CreativeModeId } from '../../services/progressService';
import type { LevelCurriculum, UiLanguage } from '../../types/curriculum';
import type { LearnerProfile } from '../../types/learner';
import { LtrText } from '../common/LtrText';
import { DrawCanvasBoard, type DrawCanvasHandle } from './DrawCanvasBoard';
import {
  GUIDED_COLOR_CHALLENGES,
  PICTURE_DESCRIPTION_SCENES,
  checkTargetColorPresence,
} from './drawTemplates';

interface DrawWorkspaceProps {
  curriculum: LevelCurriculum;
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  isOnline: boolean;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onRecordCreativeReward: (mode: CreativeModeId, xpEarned: number, starsEarned: number) => void;
  onExit: () => void;
  t: TranslationDictionary;
}

export function DrawWorkspace({
  curriculum,
  profile,
  uiLanguage,
  isOnline,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onRecordCreativeReward,
  onExit,
  t,
}: DrawWorkspaceProps) {
  const isPrimary = curriculum.cycle === 'primary';
  const defaultMode: CreativeModeId = isPrimary ? 'guided_color' : 'free_draw';

  const [mode, setMode] = useState<CreativeModeId>(defaultMode);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [descriptionText, setDescriptionText] = useState('');

  // True full-screen drawing workspace by default; optional compact card mode if toggled
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);

  const [autoRecognize, setAutoRecognize] = useState(true);
  const [pendingAutoAnalyze, setPendingAutoAnalyze] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [aiResult, setAiResult] = useState<VisionAnalyzeResponse | null>(null);
  const [enhancedResult, setEnhancedResult] = useState<VisionEnhanceResponse | null>(null);
  const [localCheckState, setLocalCheckState] = useState<'idle' | 'passed' | 'retry'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rewardBanner, setRewardBanner] = useState<{ xp: number; stars: number } | null>(null);

  const canvasBoardRef = useRef<DrawCanvasHandle | null>(null);
  const indicatorTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const strokeVersionRef = useRef(0);
  const analyzedVersionRef = useRef(0);
  const rewardedSessionRef = useRef(false);
  const requestSeqRef = useRef(0);
  const analyzingRef = useRef(false);

  const clearAutoTimers = useCallback(() => {
    if (indicatorTimerRef.current !== null) {
      window.clearTimeout(indicatorTimerRef.current);
      indicatorTimerRef.current = null;
    }
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setPendingAutoAnalyze(false);
  }, []);

  useEffect(() => {
    return () => {
      if (indicatorTimerRef.current !== null) window.clearTimeout(indicatorTimerRef.current);
      if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    clearAutoTimers();
    requestSeqRef.current += 1;
    strokeVersionRef.current = 0;
    analyzedVersionRef.current = 0;
    rewardedSessionRef.current = false;
    analyzingRef.current = false;
    setAnalyzing(false);
    setEnhancing(false);
    setMode(curriculum.cycle === 'primary' ? 'guided_color' : 'free_draw');
    setAiResult(null);
    setEnhancedResult(null);
    setLocalCheckState('idle');
    setErrorMsg(null);
    setRewardBanner(null);
  }, [curriculum.cycle, clearAutoTimers]);

  const levelScenes = useMemo(() => {
    const matching = PICTURE_DESCRIPTION_SCENES.filter((s) => s.cycles.includes(curriculum.cycle));
    return matching.length > 0 ? matching : PICTURE_DESCRIPTION_SCENES;
  }, [curriculum.cycle]);

  const activeChallenge = GUIDED_COLOR_CHALLENGES[challengeIdx % GUIDED_COLOR_CHALLENGES.length];
  const activeScene = levelScenes[sceneIdx % levelScenes.length];

  const resetFeedback = useCallback(() => {
    setAiResult(null);
    setEnhancedResult(null);
    setLocalCheckState('idle');
    setErrorMsg(null);
    setRewardBanner(null);
  }, []);

  const handleModeChange = (nextMode: CreativeModeId) => {
    onPlayTap();
    clearAutoTimers();
    requestSeqRef.current += 1;
    strokeVersionRef.current = 0;
    analyzedVersionRef.current = 0;
    rewardedSessionRef.current = false;
    analyzingRef.current = false;
    setAnalyzing(false);
    setEnhancing(false);
    setMode(nextMode);
    setSheetOpen(nextMode === 'describe_picture');
    resetFeedback();
  };

  const handleLocalGuidedCheck = () => {
    onPlayTap();
    setErrorMsg(null);
    const ctx = canvasBoardRef.current?.getContext();
    if (!ctx) return;

    const check = checkTargetColorPresence(ctx, activeChallenge.targetColorId);
    if (check.passed) {
      setLocalCheckState('passed');
      onPlaySuccess();
      const namePart = profile.nickname.trim() ? `, ${profile.nickname.trim()}` : '';
      onSpeak(`Well done${namePart}! The ${activeChallenge.word} is ${activeChallenge.targetColorId}!`);
      if (!rewardedSessionRef.current) {
        onRecordCreativeReward('guided_color', 15, 1);
        rewardedSessionRef.current = true;
        setRewardBanner({ xp: 15, stars: 1 });
      }
    } else {
      setLocalCheckState('retry');
      onSpeak(activeChallenge.instructionEn);
    }
  };

  const runVisionAnalysis = useCallback(
    async (autoTriggered = false) => {
      if (!isOnline) {
        if (!autoTriggered) setErrorMsg(t.drawAiOfflineHint);
        return;
      }

      if (mode === 'describe_picture' && descriptionText.trim().length < 8) {
        if (!autoTriggered) {
          setErrorMsg(t.drawWriteMoreHint);
          setSheetOpen(true);
        }
        return;
      }

      if (autoTriggered && !canvasBoardRef.current?.hasContent()) {
        return;
      }

      const dataUrl = canvasBoardRef.current?.exportPngBase64() ?? '';
      if (!dataUrl) return;

      if (!autoTriggered) {
        clearAutoTimers();
        onPlayTap();
      }

      const capturedVersion = strokeVersionRef.current;
      const reqId = ++requestSeqRef.current;

      analyzingRef.current = true;
      setAnalyzing(true);
      setErrorMsg(null);

      try {
        const payload = await aiService.analyzeDrawing({
          levelId: curriculum.levelId,
          mode,
          imageBase64: dataUrl,
          mimeType: 'image/png',
          targetPrompt: mode === 'guided_color' ? activeChallenge.instructionEn : undefined,
          userDescription: mode === 'describe_picture' ? descriptionText.trim() : undefined,
          learnerName: profile.nickname,
          arabicSupportLevel: profile.parentalSettings.arabicSupportLevel,
        });

        if (reqId !== requestSeqRef.current) return;

        analyzedVersionRef.current = capturedVersion;
        setEnhancedResult(null);
        setAiResult(payload);
        onPlaySuccess();

        if (!rewardedSessionRef.current) {
          const xp = mode === 'describe_picture' ? 25 : 20;
          const stars = mode === 'describe_picture' ? 2 : 1;
          onRecordCreativeReward(mode, xp, stars);
          rewardedSessionRef.current = true;
          setRewardBanner({ xp, stars });
        }

        const shouldAutoSpeak = mode === 'free_draw' || profile.parentalSettings.autoReadAloud;
        if (shouldAutoSpeak) {
          const spokenLine = [payload.identifiedWord, payload.simpleSentence, payload.encouragement]
            .filter((part) => typeof part === 'string' && part.trim().length > 0)
            .join('. ');
          if (spokenLine) {
            onSpeak(spokenLine);
          }
        }
      } catch (error) {
        if (reqId !== requestSeqRef.current) return;
        if (error instanceof OfflineOrAiError) {
          if (error.code === 'OFFLINE') {
            setErrorMsg(t.drawAiOfflineHint);
          } else if (error.code === 'AI_UNAVAILABLE') {
            setErrorMsg(t.aiUnavailableError);
          } else if (error.code === 'QUOTA_EXCEEDED') {
            setErrorMsg(t.aiQuotaError);
          } else {
            setErrorMsg(error.message || t.aiGenericError);
          }
        } else {
          setErrorMsg(t.aiGenericError);
        }
      } finally {
        if (reqId === requestSeqRef.current) {
          analyzingRef.current = false;
          setAnalyzing(false);
        }
      }
    },
    [
      activeChallenge.instructionEn,
      clearAutoTimers,
      curriculum.levelId,
      descriptionText,
      isOnline,
      mode,
      onPlaySuccess,
      onPlayTap,
      onRecordCreativeReward,
      onSpeak,
      profile.nickname,
      profile.parentalSettings.arabicSupportLevel,
      profile.parentalSettings.autoReadAloud,
      t.aiGenericError,
      t.aiQuotaError,
      t.aiUnavailableError,
      t.drawAiOfflineHint,
      t.drawWriteMoreHint,
    ]
  );

  const handleCreativeEnhance = async () => {
    if (!isOnline) {
      setErrorMsg(t.drawAiOfflineHint);
      return;
    }

    if (mode === 'free_draw' && !canvasBoardRef.current?.hasContent()) {
      setErrorMsg(t.drawNeedSketchHint);
      return;
    }

    const dataUrl = canvasBoardRef.current?.exportPngBase64() ?? '';
    if (!dataUrl) return;

    clearAutoTimers();
    onPlayTap();
    const reqId = ++requestSeqRef.current;
    analyzingRef.current = false;
    setAnalyzing(false);
    setEnhancing(true);
    setErrorMsg(null);

    try {
      const payload = await aiService.enhanceDrawing({
        levelId: curriculum.levelId,
        imageBase64: dataUrl,
        mimeType: 'image/png',
        learnerName: profile.nickname,
        creativeStyle: isPrimary ? 'storybook' : 'cartoon',
      });

      if (reqId !== requestSeqRef.current) return;

      const drawn = await canvasBoardRef.current?.drawSvgOnCanvas(payload.svgArtwork);
      if (!drawn) {
        setErrorMsg(t.aiGenericError);
        return;
      }

      strokeVersionRef.current += 1;
      analyzedVersionRef.current = strokeVersionRef.current;
      setEnhancedResult(payload);
      onPlaySuccess();

      if (!rewardedSessionRef.current) {
        onRecordCreativeReward(mode, 25, 2);
        rewardedSessionRef.current = true;
        setRewardBanner({ xp: 25, stars: 2 });
      }

      const spoken = [payload.title, payload.englishSentence]
        .filter((part) => typeof part === 'string' && part.trim().length > 0)
        .join('. ');
      if (spoken) {
        onSpeak(spoken);
      }
    } catch (error) {
      if (reqId !== requestSeqRef.current) return;
      if (error instanceof OfflineOrAiError) {
        if (error.code === 'OFFLINE') {
          setErrorMsg(t.drawAiOfflineHint);
        } else if (error.code === 'AI_UNAVAILABLE') {
          setErrorMsg(t.aiUnavailableError);
        } else if (error.code === 'QUOTA_EXCEEDED') {
          setErrorMsg(t.aiQuotaError);
        } else {
          setErrorMsg(error.message || t.aiGenericError);
        }
      } else {
        setErrorMsg(t.aiGenericError);
      }
    } finally {
      if (reqId === requestSeqRef.current) {
        setEnhancing(false);
      }
    }
  };

  // Delayed indicator prevents any React re-render during rapid multi-stroke sketching
  const handleStrokeStart = useCallback(() => {
    if (mode !== 'free_draw') return;
    if (indicatorTimerRef.current !== null) {
      window.clearTimeout(indicatorTimerRef.current);
      indicatorTimerRef.current = null;
    }
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setPendingAutoAnalyze((prev) => (prev ? false : prev));
    if (analyzingRef.current) {
      requestSeqRef.current += 1;
      analyzingRef.current = false;
      setAnalyzing(false);
    }
  }, [mode]);

  const handleStrokeEnd = useCallback(
    (hasContent: boolean) => {
      if (mode !== 'free_draw' || !autoRecognize || !isOnline || !hasContent) return;
      strokeVersionRef.current += 1;
      if (indicatorTimerRef.current !== null) window.clearTimeout(indicatorTimerRef.current);
      if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);

      indicatorTimerRef.current = window.setTimeout(() => {
        setPendingAutoAnalyze(true);
      }, 550);

      autoTimerRef.current = window.setTimeout(() => {
        indicatorTimerRef.current = null;
        autoTimerRef.current = null;
        setPendingAutoAnalyze(false);
        if (strokeVersionRef.current !== analyzedVersionRef.current) {
          void runVisionAnalysis(true);
        }
      }, 1500);
    },
    [autoRecognize, isOnline, mode, runVisionAnalysis]
  );

  const handleCanvasCleared = useCallback(() => {
    clearAutoTimers();
    requestSeqRef.current += 1;
    strokeVersionRef.current = 0;
    analyzedVersionRef.current = 0;
    rewardedSessionRef.current = false;
    analyzingRef.current = false;
    setAnalyzing(false);
    setEnhancing(false);
    resetFeedback();
  }, [clearAutoTimers, resetFeedback]);

  const availableModes: Array<{ id: CreativeModeId; label: string }> = isPrimary
    ? [
        { id: 'free_draw', label: t.drawModeFree },
        { id: 'guided_color', label: t.drawModeGuided },
      ]
    : [
        { id: 'free_draw', label: t.drawModeFree },
        { id: 'describe_picture', label: t.drawModeDescribe },
      ];

  const extraTopControls = (
    <>
      {mode === 'free_draw' && (
        <>
          <button
            type="button"
            title={t.drawAutoRecognizeLabel}
            aria-label={t.drawAutoRecognizeLabel}
            aria-pressed={autoRecognize}
            onClick={() => {
              onPlayTap();
              const next = !autoRecognize;
              setAutoRecognize(next);
              if (!next) clearAutoTimers();
            }}
            className={`inline-flex h-7 items-center gap-1 rounded-full border px-2 text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
              autoRecognize
                ? 'border-emerald-500/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-muted)]'
            }`}
          >
            <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.drawAutoRecognizeLabel}</span>
          </button>

          <button
            type="button"
            disabled={enhancing || analyzing || !isOnline}
            onClick={handleCreativeEnhance}
            title={t.drawEnhanceAiBtn}
            className="inline-flex h-7 items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-2.5 text-[11px] font-extrabold text-white shadow-2xs hover:brightness-105 disabled:opacity-45 whitespace-nowrap cursor-pointer"
          >
            {enhancing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Wand2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{enhancing ? t.drawEnhancingBtn : t.drawEnhanceAiBtn}</span>
          </button>

          <button
            type="button"
            disabled={analyzing || enhancing || !isOnline}
            onClick={() => void runVisionAnalysis(false)}
            title={t.drawIdentifyAiBtn}
            aria-label={t.drawIdentifyAiBtn}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)] disabled:opacity-45 cursor-pointer"
          >
            {analyzing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </>
      )}

      {mode === 'guided_color' && (
        <>
          <button
            type="button"
            onClick={() => onSpeak(activeChallenge.instructionEn)}
            title={t.listenBtn}
            aria-label={t.listenBtn}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-accent)] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleLocalGuidedCheck}
            className="inline-flex h-7 items-center gap-1 rounded-full bg-[#2563EB] px-2.5 text-[11px] font-bold text-white whitespace-nowrap cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.drawCheckColorsBtn}</span>
          </button>
          <button
            type="button"
            disabled={analyzing || !isOnline}
            onClick={() => void runVisionAnalysis(false)}
            title={t.drawAskBiboBtn}
            aria-label={t.drawAskBiboBtn}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-accent)] disabled:opacity-45 cursor-pointer"
          >
            {analyzing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </>
      )}

      {mode === 'describe_picture' && (
        <button
          type="button"
          onClick={() => {
            onPlayTap();
            setSheetOpen((prev) => !prev);
          }}
          className="inline-flex h-7 items-center gap-1 rounded-full bg-[#2563EB] px-2.5 text-[11px] font-bold text-white whitespace-nowrap cursor-pointer"
        >
          <PenTool className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.drawWriteLabel}</span>
        </button>
      )}
    </>
  );

  return (
    <section
      className={
        isFullscreen
          ? 'fixed inset-0 z-40 flex flex-col gap-1.5 bg-[#F8FAFC] dark:bg-[var(--lk-canvas)] p-2 sm:p-3 overflow-hidden'
          : 'mx-auto flex h-[calc(100dvh-16px)] max-w-5xl flex-col gap-2 px-3 py-2 sm:px-5'
      }
    >
      {/* Ultra-Slim Single-Row Top Header */}
      <header className="flex shrink-0 items-center justify-between gap-2 px-0.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onPlayTap();
              onExit();
            }}
            aria-label={t.backToHubBtn}
            title={t.backToHubBtn}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </button>

          {/* Compact Mode Switcher */}
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-0.5">
            {availableModes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                  mode === m.id
                    ? 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                    : 'text-[var(--lk-muted)] hover:text-[var(--lk-text)]'
                }`}
              >
                {m.id === 'describe_picture' ? (
                  <PenTool className="h-3 w-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Palette className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {/* Compact Challenge / Scene Selector inline */}
          {mode === 'guided_color' && (
            <div className="hidden md:flex items-center gap-1 overflow-x-auto">
              {GUIDED_COLOR_CHALLENGES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setChallengeIdx(idx);
                    resetFeedback();
                  }}
                  className={`h-7 rounded-full border px-2.5 text-[11px] font-bold capitalize whitespace-nowrap cursor-pointer ${
                    idx === challengeIdx % GUIDED_COLOR_CHALLENGES.length
                      ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-muted)]'
                  }`}
                >
                  <LtrText>{item.word}</LtrText>
                </button>
              ))}
            </div>
          )}

          {mode === 'describe_picture' && (
            <div className="hidden md:flex items-center gap-1 overflow-x-auto">
              {levelScenes.map((scene, idx) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setSceneIdx(idx);
                    setDescriptionText('');
                    resetFeedback();
                  }}
                  className={`h-7 rounded-full border px-2.5 text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                    idx === sceneIdx % levelScenes.length
                      ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] text-[var(--lk-muted)]'
                  }`}
                >
                  {uiLanguage === 'ar' ? scene.titleAr : uiLanguage === 'fr' ? scene.titleFr : scene.titleEn}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Compact Stars Pill */}
        <div className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-amber-200/80 dark:border-amber-700/60 bg-[#FEF3C7] dark:bg-amber-950/70 px-2.5 text-xs font-extrabold text-[#B45309] dark:text-amber-200">
          <span className="font-mono-tabular">{profile.stats.stars}</span>
          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
        </div>
      </header>

      {/* Compact Guided Prompt Sub-chip on mobile/all */}
      {mode === 'guided_color' && (
        <div className="flex shrink-0 items-center justify-between gap-2 rounded-full border border-slate-200/80 dark:border-slate-700 bg-white/90 dark:bg-[var(--lk-surface)] px-3 py-1 text-xs">
          <span className="truncate font-bold text-[var(--lk-text)]">
            {uiLanguage === 'ar' ? activeChallenge.hintAr : activeChallenge.instructionEn}
          </span>
          <div className="flex shrink-0 items-center gap-1 md:hidden">
            {GUIDED_COLOR_CHALLENGES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onPlayTap();
                  setChallengeIdx(idx);
                  resetFeedback();
                }}
                className={`h-5 w-5 rounded-full text-[10px] font-bold cursor-pointer ${
                  idx === challengeIdx % GUIDED_COLOR_CHALLENGES.length
                    ? 'bg-[var(--lk-accent)] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-[var(--lk-muted)]'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Slim Non-blocking Status / Recognition Pill */}
      {(pendingAutoAnalyze ||
        analyzing ||
        enhancing ||
        errorMsg ||
        enhancedResult ||
        aiResult ||
        localCheckState !== 'idle' ||
        !isOnline) && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-[var(--lk-surface)] px-3 py-1.5 text-xs shadow-2xs">
          {(pendingAutoAnalyze || analyzing || enhancing) && (
            <div role="status" className="flex items-center gap-2 font-bold text-[var(--lk-accent)]">
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
              <span>
                {enhancing
                  ? t.drawEnhancingBtn
                  : analyzing
                    ? t.drawAnalyzingBtn
                    : t.drawAutoWaitingHint}
              </span>
            </div>
          )}

          {!pendingAutoAnalyze && !analyzing && !enhancing && enhancedResult && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 font-bold text-violet-800 dark:text-violet-200">
                <Wand2 className="h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden="true" />
                <LtrText className="truncate font-extrabold">{enhancedResult.title}</LtrText>
                {rewardBanner && (
                  <span className="font-mono-tabular text-[11px] text-amber-600 dark:text-amber-300">
                    +{rewardBanner.stars}★
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSpeak(enhancedResult.englishSentence)}
                  className="inline-flex h-6 items-center gap-1 rounded-full bg-violet-100 dark:bg-violet-900/50 px-2 text-[11px] font-bold text-violet-700 dark:text-violet-200 cursor-pointer"
                >
                  <Volume2 className="h-3 w-3" aria-hidden="true" />
                  <span>{t.listenBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    canvasBoardRef.current?.undo();
                    setEnhancedResult(null);
                  }}
                  className="inline-flex h-6 items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 px-2 text-[11px] font-bold text-[var(--lk-text)] cursor-pointer"
                >
                  <Undo2 className="h-3 w-3" aria-hidden="true" />
                  <span>{t.gameUndoBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEnhancedResult(null)}
                  aria-label={t.closeLabel}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--lk-muted)] cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {!pendingAutoAnalyze && !analyzing && !enhancing && !enhancedResult && aiResult && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-200">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                <LtrText className="font-extrabold">{aiResult.identifiedWord}</LtrText>
                <span className="hidden sm:inline truncate text-[var(--lk-muted)] font-medium">
                  · {aiResult.simpleSentence}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSpeak(`${aiResult.identifiedWord}. ${aiResult.simpleSentence}`)}
                  className="inline-flex h-6 items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-200 cursor-pointer"
                >
                  <Volume2 className="h-3 w-3" aria-hidden="true" />
                  <span>{t.listenBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  className="inline-flex h-6 items-center rounded-full border border-slate-200 dark:border-slate-700 px-2 text-[11px] font-bold text-[var(--lk-text)] cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setAiResult(null)}
                  aria-label={t.closeLabel}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--lk-muted)] cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {localCheckState === 'passed' && !aiResult && (
            <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.correctFeedback}</span>
            </div>
          )}

          {localCheckState === 'retry' && !aiResult && (
            <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.drawTryColorHint}</span>
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="flex w-full items-center justify-between gap-2 text-rose-700 dark:text-rose-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                aria-label={t.closeLabel}
                className="flex h-5 w-5 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          )}

          {!isOnline && !errorMsg && (
            <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-medium">
              <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.drawAiOfflineHint}</span>
            </div>
          )}
        </div>
      )}

      {/* Full-Screen Drawing Canvas Stage */}
      <div className="flex flex-1 min-h-0 flex-col">
        <DrawCanvasBoard
          ref={canvasBoardRef}
          uiLanguage={uiLanguage}
          mode={mode}
          guidedChallengeId={activeChallenge.id}
          scenePromptId={activeScene.id}
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => {
            onPlayTap();
            setIsFullscreen((prev) => !prev);
          }}
          extraTopControls={extraTopControls}
          onSpeak={onSpeak}
          onPlayTap={onPlayTap}
          onStrokeStart={handleStrokeStart}
          onStrokeEnd={handleStrokeEnd}
          onCanvasCleared={handleCanvasCleared}
          t={t}
        />
      </div>

      {/* On-Demand Floating Sheet for Picture Description & Detailed AI Feedback */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/45 p-3 backdrop-blur-xs">
          <div className="lk-card max-h-[85dvh] w-full max-w-lg overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--lk-border)] pb-3">
              <h2 className="text-sm font-extrabold text-[var(--lk-text)]">
                {mode === 'describe_picture' ? activeScene.titleEn : t.drawAiResultTitle}
              </h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label={t.closeLabel}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--lk-border)] text-[var(--lk-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {mode === 'describe_picture' && (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 text-xs text-[var(--lk-text)]">
                  <LtrText as="p" className="font-semibold">
                    {activeScene.promptEn}
                  </LtrText>
                  <button
                    type="button"
                    onClick={() => onSpeak(activeScene.promptEn)}
                    aria-label={t.listenBtn}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--lk-accent-soft)] text-[var(--lk-accent)] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  {activeScene.keyWords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => onSpeak(kw)}
                      className="rounded-full border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-2.5 py-0.5 font-semibold text-[var(--lk-text)] cursor-pointer"
                    >
                      <LtrText>{kw}</LtrText>
                    </button>
                  ))}
                </div>

                <textarea
                  dir="ltr"
                  rows={4}
                  value={descriptionText}
                  onChange={(e) => setDescriptionText(e.target.value)}
                  placeholder="Write in English about this scene..."
                  className="w-full rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-3 text-sm text-[var(--lk-text)] focus:border-[var(--lk-accent)] focus:outline-none"
                />

                <button
                  type="button"
                  disabled={analyzing || !isOnline}
                  onClick={() => void runVisionAnalysis(false)}
                  className="lk-btn-primary inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold disabled:opacity-50 cursor-pointer"
                >
                  {analyzing ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{analyzing ? t.drawAnalyzingBtn : t.drawFeedbackAiBtn}</span>
                </button>
              </div>
            )}

            {aiResult && (
              <div className="space-y-3 rounded-2xl bg-[var(--lk-surface-alt)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <LtrText className="text-lg font-extrabold text-[var(--lk-text)]">
                    {aiResult.identifiedWord}
                  </LtrText>
                  <button
                    type="button"
                    onClick={() => onSpeak(`${aiResult.identifiedWord}. ${aiResult.simpleSentence}`)}
                    className="inline-flex h-7 items-center gap-1 rounded-full bg-[var(--lk-accent-soft)] px-2.5 text-xs font-bold text-[var(--lk-accent)] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.listenBtn}</span>
                  </button>
                </div>
                <LtrText as="p" className="text-sm font-bold text-[var(--lk-text)]">
                  {aiResult.simpleSentence}
                </LtrText>
                <LtrText as="p" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {aiResult.encouragement}
                </LtrText>
                {aiResult.grammarTip && (
                  <LtrText as="p" className="text-xs text-[var(--lk-muted)]">
                    {aiResult.grammarTip}
                  </LtrText>
                )}
                {aiResult.arabicHint && (
                  <p className="text-xs text-[var(--lk-muted)]">{aiResult.arabicHint}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
