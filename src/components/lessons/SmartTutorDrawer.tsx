import {
  AlertCircle,
  BookOpen,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  TUTOR_SYSTEM_PROMPTS,
  type TutorTeachingMode,
} from '../../constants/tutorPrompts';
import type { TranslationDictionary } from '../../i18n/translations';
import { aiService, OfflineOrAiError } from '../../services/aiService';
import { GeminiError } from '../../services/geminiClient';
import { speechService } from '../../services/speechService';
import type {
  CurriculumSection,
  LevelId,
  UiLanguage,
} from '../../types/curriculum';
import type { LearnerProfile } from '../../types/learner';
import { LtrText } from '../common/LtrText';

interface AssistantMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  recastCorrection?: string;
  grammarNote?: string;
  arabicTip?: string;
}

interface SmartTutorDrawerProps {
  open: boolean;
  levelId: LevelId;
  section: CurriculumSection;
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  isOnline: boolean;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onClose: () => void;
  t: TranslationDictionary;
}

export function SmartTutorDrawer({
  open,
  levelId,
  section,
  profile,
  uiLanguage,
  isOnline,
  onSpeak,
  onPlayTap,
  onClose,
  t,
}: SmartTutorDrawerProps) {
  const tutorConfig = TUTOR_SYSTEM_PROMPTS[levelId] ?? TUTOR_SYSTEM_PROMPTS['3ap'];
  const [teachingMode, setTeachingMode] = useState<TutorTeachingMode>('explain');
  const [autoSpeak, setAutoSpeak] = useState(profile.parentalSettings.autoReadAloud);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sectionTitle =
    uiLanguage === 'ar'
      ? section.titleAr
      : uiLanguage === 'fr'
        ? section.titleFr
        : section.titleEn;

  const allowedWords = useMemo(
    () => section.vocabulary.map((v) => v.word).slice(0, 20),
    [section.vocabulary]
  );

  const initialGreeting = useMemo(() => {
    const cleanName = (profile.nickname ?? '').trim();
    const hello = cleanName ? `Hello ${cleanName}!` : 'Hello!';
    const firstWord = section.vocabulary[0]?.word;
    return firstWord
      ? `${hello} I am ${tutorConfig.tutorName}. Today we are learning "${section.titleEn}" (like "${firstWord}"). Ask me anything or tap a quick button below!`
      : `${hello} I am ${tutorConfig.tutorName}. Ask me to explain "${section.titleEn}", check pronunciation, or quiz you!`;
  }, [profile.nickname, section.titleEn, section.vocabulary, tutorConfig.tutorName]);

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: `init-${section.id}`,
      role: 'model',
      text: initialGreeting,
    },
  ]);
  const [suggestedReplies, setSuggestedReplies] = useState<string[]>(() =>
    section.vocabulary.slice(0, 2).map((w) => `How do I use "${w.word}"?`)
  );

  const stopMicRef = useRef<(() => void) | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const sttSupported = speechService.isSttSupported();

  // Reset conversation cleanly when changing lesson section
  useEffect(() => {
    stopMicRef.current?.();
    setListening(false);
    setMessages([
      {
        id: `init-${section.id}`,
        role: 'model',
        text: initialGreeting,
      },
    ]);
    setSuggestedReplies(
      section.vocabulary.slice(0, 2).map((w) => `How do I use "${w.word}"?`)
    );
    setDraft('');
    setErrorMsg(null);
  }, [section.id, initialGreeting, section.vocabulary]);

  useEffect(() => {
    if (!open) {
      stopMicRef.current?.();
      setListening(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
      speechService.stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, sending, open]);

  if (!open) return null;

  const sendAssistantMessage = async (
    rawMessage: string,
    overrideMode?: TutorTeachingMode,
    displayUserText?: string
  ) => {
    const clean = rawMessage.trim();
    if (!clean || sending) return;

    if (!isOnline) {
      setErrorMsg(t.chatOfflineHint);
      return;
    }

    const activeMode = overrideMode ?? teachingMode;
    if (overrideMode) {
      setTeachingMode(overrideMode);
    }

    onPlayTap();
    setErrorMsg(null);
    setDraft('');

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: displayUserText ?? clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await aiService.sendTutorMessage({
        levelId,
        message: clean,
        learnerName: profile.nickname,
        allowedWords,
        arabicSupportLevel: profile.parentalSettings.arabicSupportLevel,
        teachingMode: activeMode,
        speechAccent: profile.parentalSettings.speechAccent,
        lessonContext: {
          title: section.titleEn,
          grammarFocus: section.grammarFocus,
          phonicsFocus: section.phonicsFocus
            ? [
                `${section.phonicsFocus.targetSounds.join(', ')}: ${section.phonicsFocus.examples.join(', ')}`,
              ]
            : undefined,
        },
        history: messages.slice(-8).map((m) => ({
          role: m.role,
          text: m.text,
        })),
      });

      const modelMsg: AssistantMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: res.reply,
        recastCorrection: res.recastCorrection || undefined,
        grammarNote: res.grammarNote || undefined,
        arabicTip: res.arabicTip || undefined,
      };
      setMessages((prev) => [...prev, modelMsg]);

      if (Array.isArray(res.suggestedReplies) && res.suggestedReplies.length > 0) {
        setSuggestedReplies(res.suggestedReplies);
      }
      if (autoSpeak) {
        onSpeak(res.reply);
      }
    } catch (error) {
      if (error instanceof GeminiError) {
        setErrorMsg(error.message);
      } else if (error instanceof OfflineOrAiError) {
        if (error.code === 'OFFLINE') {
          setErrorMsg(t.chatOfflineHint);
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
      setSending(false);
    }
  };

  const toggleMic = () => {
    if (!sttSupported) {
      setErrorMsg(t.chatMicUnsupported);
      return;
    }
    if (listening) {
      stopMicRef.current?.();
      stopMicRef.current = null;
      setListening(false);
      return;
    }
    onPlayTap();
    setErrorMsg(null);
    speechService.stopSpeaking();
    setListening(true);

    stopMicRef.current = speechService.listenOnce(
      profile.parentalSettings.speechAccent,
      (transcript) => {
        setListening(false);
        stopMicRef.current = null;
        if (isOnline) {
          void sendAssistantMessage(transcript);
        } else {
          setDraft(transcript);
          setErrorMsg(t.chatOfflineHint);
        }
      },
      (reason) => {
        setListening(false);
        stopMicRef.current = null;
        if (reason === 'not-allowed' || reason === 'service-not-allowed') {
          setErrorMsg(t.chatMicPermissionDenied);
        } else if (reason !== 'aborted') {
          setErrorMsg(t.chatMicRetryHint);
        }
      },
      () => {
        setListening(false);
        stopMicRef.current = null;
      }
    );
  };

  const quickActions: Array<{
    mode: TutorTeachingMode;
    label: string;
    prompt: string;
    icon: typeof BookOpen;
  }> = [
    {
      mode: 'explain',
      label: t.lessonAssistantExplainPrompt,
      prompt: `Please explain this lesson "${section.titleEn}" simply with clear examples using our lesson vocabulary.`,
      icon: BookOpen,
    },
    {
      mode: 'pronunciation',
      label: t.lessonAssistantPronouncePrompt,
      prompt: `Help me pronounce the key words in this lesson clearly: ${allowedWords.slice(0, 5).join(', ')}.`,
      icon: Volume2,
    },
    {
      mode: 'quiz',
      label: t.lessonAssistantQuizPrompt,
      prompt: `Give me 1 short interactive mini-quiz question to test my understanding of "${section.titleEn}".`,
      icon: HelpCircle,
    },
    {
      mode: 'conversation',
      label: t.lessonAssistantDialoguePrompt,
      prompt: `Start a short, fun practice dialogue with me using the words from "${section.titleEn}".`,
      icon: Sparkles,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:justify-end bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.lessonAssistantTitle}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex h-[88dvh] sm:h-full w-full sm:max-w-md flex-col overflow-hidden rounded-t-3xl sm:rounded-none border-t sm:border-t-0 sm:border-s border-[var(--lk-border)] bg-[var(--lk-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--lk-border)] bg-gradient-to-r from-[#EFF6FF] to-[#F8FAFC] dark:from-[#10203A] dark:to-[#0F172A] px-4 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-xs">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-extrabold text-[var(--lk-text)]">
                {t.lessonAssistantTitle} · <LtrText>{tutorConfig.tutorName}</LtrText>
              </h2>
              <p className="truncate text-[11px] font-medium text-[var(--lk-muted)]">
                {sectionTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setAutoSpeak((prev) => !prev)}
              aria-label={t.chatAutoSpeakLabel}
              title={t.chatAutoSpeakLabel}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border cursor-pointer ${
                autoSpeak
                  ? 'border-[#2563EB] bg-[#EBF3FF] text-[#2563EB] dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                  : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-muted)]'
              }`}
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                onPlayTap();
                setMessages([{ id: `reset-${Date.now()}`, role: 'model', text: initialGreeting }]);
                setErrorMsg(null);
              }}
              aria-label={t.chatResetBtn}
              title={t.chatResetBtn}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-muted)] hover:text-[var(--lk-text)] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                onPlayTap();
                onClose();
              }}
              aria-label={t.closeLabel}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-muted)] hover:text-[var(--lk-text)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mode Switcher + Quick Lesson Starters */}
        <div className="border-b border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-2.5 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {quickActions.map((act) => {
              const Icon = act.icon;
              const active = teachingMode === act.mode;
              return (
                <button
                  key={act.mode}
                  type="button"
                  disabled={sending || !isOnline}
                  onClick={() => void sendAssistantMessage(act.prompt, act.mode, act.label)}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-start text-[11px] font-bold transition-colors disabled:opacity-50 cursor-pointer ${
                    active
                      ? 'border-[#2563EB] bg-[#EBF3FF] text-[#1D4ED8] dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-200'
                      : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:border-[#2563EB]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
                  <span className="line-clamp-1">{act.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Thread */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3">
          {messages.map((msg) => {
            const isModel = msg.role === 'model';
            return (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 ${isModel ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    isModel
                      ? 'border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                      : 'bg-[#2563EB] text-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p
                      dir="auto"
                      className="font-medium whitespace-pre-wrap"
                    >
                      {msg.text}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSpeak(msg.text)}
                      aria-label={t.listenBtn}
                      className={`shrink-0 rounded-lg p-1 cursor-pointer ${
                        isModel
                          ? 'text-[#2563EB] dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-slate-800'
                          : 'text-white/90 hover:bg-white/15'
                      }`}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {isModel && msg.recastCorrection && (
                    <div className="mt-2 rounded-xl border border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/45 px-2.5 py-1.5 text-xs text-emerald-950 dark:text-emerald-200 flex items-center justify-between gap-2">
                      <LtrText className="font-semibold">{msg.recastCorrection}</LtrText>
                      <button
                        type="button"
                        onClick={() => onSpeak(msg.recastCorrection ?? '')}
                        aria-label={t.listenBtn}
                        className="shrink-0 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {isModel && msg.grammarNote && (
                    <div className="mt-2 rounded-xl border border-sky-500/25 bg-sky-50/80 dark:bg-sky-950/45 px-2.5 py-1.5 text-xs text-sky-950 dark:text-sky-100 flex items-start gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <span className="font-bold me-1">{t.tutorGrammarNoteLabel}</span>
                        <LtrText>{msg.grammarNote}</LtrText>
                      </div>
                    </div>
                  )}

                  {isModel && msg.arabicTip && (
                    <p className="mt-2 text-xs font-medium text-[var(--lk-muted)]">
                      {msg.arabicTip}
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-[var(--lk-muted)]">
              <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" aria-hidden="true" />
              <span>{t.chatThinkingLabel}</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Footer Controls */}
        <div className="border-t border-[var(--lk-border)] bg-[var(--lk-surface)] p-3 space-y-2.5">
          {!isOnline && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/35 p-2.5 text-xs text-amber-900 dark:text-amber-200">
              <WifiOff className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.chatOfflineHint}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-50/80 dark:bg-rose-950/35 p-2.5 text-xs font-medium text-rose-900 dark:text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {suggestedReplies.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {suggestedReplies.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={sending || !isOnline}
                  onClick={() => void sendAssistantMessage(chip)}
                  className="rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-2.5 py-1 text-[11px] font-semibold text-[var(--lk-text)] hover:border-[#2563EB] disabled:opacity-50 cursor-pointer"
                >
                  <LtrText>{chip}</LtrText>
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendAssistantMessage(draft);
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? t.chatStopMicBtn : t.chatStartMicBtn}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border cursor-pointer ${
                listening
                  ? 'border-rose-500 bg-rose-600 text-white'
                  : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[#2563EB]'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-[#2563EB]" />}
            </button>

            <input
              type="text"
              dir="auto"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.chatInputPlaceholder}
              disabled={sending}
              className="min-h-[44px] flex-1 min-w-0 rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-2 text-sm text-[var(--lk-text)] focus:border-[#2563EB] focus:outline-none"
            />

            <button
              type="submit"
              disabled={sending || !draft.trim() || !isOnline}
              aria-label={t.chatSendBtn}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
