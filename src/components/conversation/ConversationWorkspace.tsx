import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Volume2,
  WifiOff,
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
import type { LevelCurriculum, UiLanguage } from '../../types/curriculum';
import type { LearnerProfile } from '../../types/learner';
import { LtrText } from '../common/LtrText';
import { getScenariosForCycle, type RoleplayScenario } from './roleplayScenarios';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  recastCorrection?: string;
  grammarNote?: string;
  arabicTip?: string;
}

interface ConversationWorkspaceProps {
  curriculum: LevelCurriculum;
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  isOnline: boolean;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  onRecordConversationReward: (xpEarned: number, starsEarned: number) => void;
  onExit: () => void;
  t: TranslationDictionary;
}

function personalizeOpening(openingEn: string, learnerName?: string): string {
  const clean = (learnerName ?? '').trim();
  if (!clean) return openingEn;
  if (/^(Hello|Hi|Good morning|Good afternoon|Welcome)/i.test(openingEn)) {
    return openingEn.replace(
      /^(Hello|Hi|Good morning|Good afternoon|Welcome)(!|\b)/i,
      `$1, ${clean}$2`
    );
  }
  return `Hi ${clean}! ${openingEn}`;
}

export function ConversationWorkspace({
  curriculum,
  profile,
  uiLanguage,
  isOnline,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  onRecordConversationReward,
  onExit,
  t,
}: ConversationWorkspaceProps) {
  const tutorConfig = TUTOR_SYSTEM_PROMPTS[curriculum.levelId] ?? TUTOR_SYSTEM_PROMPTS['3ap'];
  const scenarios = useMemo(() => getScenariosForCycle(curriculum.cycle), [curriculum.cycle]);

  const [selectedSeqIndex, setSelectedSeqIndex] = useState(0);
  const [teachingMode, setTeachingMode] = useState<TutorTeachingMode>('conversation');
  const [scenario, setScenario] = useState<RoleplayScenario>(scenarios[0]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-0',
      role: 'model',
      text: personalizeOpening(scenarios[0].openingEn, profile.nickname),
    },
  ]);
  const [suggestedReplies, setSuggestedReplies] = useState<string[]>(scenarios[0].starterReplies);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(profile.parentalSettings.autoReadAloud);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [turnCount, setTurnCount] = useState(0);

  const stopMicRef = useRef<(() => void) | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const sttSupported = speechService.isSttSupported();

  // Reset scenario cleanly when level or active profile changes
  useEffect(() => {
    const nextScenarios = getScenariosForCycle(curriculum.cycle);
    const first = nextScenarios[0];
    setSelectedSeqIndex(0);
    setScenario(first);
    setMessages([
      {
        id: `welcome-${profile.id}-${curriculum.levelId}`,
        role: 'model',
        text: personalizeOpening(first.openingEn, profile.nickname),
      },
    ]);
    setSuggestedReplies(first.starterReplies);
    setDraft('');
    setErrorMsg(null);
    setTurnCount(0);
  }, [profile.id, profile.nickname, curriculum.levelId, curriculum.cycle]);

  // Cleanup microphone & TTS on unmount
  useEffect(() => {
    return () => {
      stopMicRef.current?.();
      speechService.stopSpeaking();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, sending]);

  const activeSequence = curriculum.sequences[selectedSeqIndex] ?? curriculum.sequences[0];
  const allowedWords = useMemo(() => {
    if (!activeSequence) return [];
    const words: string[] = [];
    for (const sec of activeSequence.sections) {
      for (const v of sec.vocabulary) {
        words.push(v.word);
      }
    }
    return words.slice(0, 20);
  }, [activeSequence]);

  const switchScenario = (next: RoleplayScenario) => {
    onPlayTap();
    stopMicRef.current?.();
    setListening(false);
    setScenario(next);
    const opening = personalizeOpening(next.openingEn, profile.nickname);
    setMessages([{ id: `welcome-${next.id}-${Date.now()}`, role: 'model', text: opening }]);
    setSuggestedReplies(next.starterReplies);
    setErrorMsg(null);
    if (autoSpeakReplies) {
      onSpeak(opening);
    }
  };

  const sendMessageText = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    if (!isOnline) {
      setErrorMsg(t.chatOfflineHint);
      return;
    }

    onPlayTap();
    setErrorMsg(null);
    setDraft('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSending(true);

    try {
      const payload = await aiService.sendTutorMessage({
        levelId: curriculum.levelId,
        message: text,
        scenarioContext: `${scenario.titleEn}: ${scenario.contextPrompt}`,
        learnerName: profile.nickname,
        allowedWords,
        arabicSupportLevel: profile.parentalSettings.arabicSupportLevel,
        teachingMode,
        speechAccent: profile.parentalSettings.speechAccent,
        history: messages.slice(-10).map((m) => ({
          role: m.role,
          text: m.text,
        })),
      });

      const modelMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: payload.reply,
        recastCorrection: payload.recastCorrection || undefined,
        grammarNote: payload.grammarNote || undefined,
        arabicTip: payload.arabicTip || undefined,
      };

      setMessages((prev) => [...prev, modelMsg]);
      if (Array.isArray(payload.suggestedReplies) && payload.suggestedReplies.length > 0) {
        setSuggestedReplies(payload.suggestedReplies);
      }

      const nextTurn = turnCount + 1;
      setTurnCount(nextTurn);
      const earnedStar = nextTurn % 2 === 0 ? 1 : 0;
      onRecordConversationReward(8, earnedStar);
      if (earnedStar > 0) {
        onPlaySuccess();
      }

      if (autoSpeakReplies) {
        onSpeak(payload.reply);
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

  const toggleMicrophone = () => {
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
          void sendMessageText(transcript);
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

  return (
    <section className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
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

          <div>
            <h1 className="text-lg font-extrabold text-[var(--lk-text)] sm:text-xl">
              {t.chatTitle}
            </h1>
            <div className="text-xs text-[var(--lk-muted)]">
              <LtrText className="font-mono-tabular uppercase font-semibold text-[var(--lk-accent)]">
                {curriculum.levelId}
              </LtrText>
              {' · '}
              <LtrText className="font-semibold text-[var(--lk-text)]">{tutorConfig.tutorName}</LtrText>
              {' · '}
              <span>{t.chatSubtitle}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--lk-text)]">
          <button
            type="button"
            onClick={() => setAutoSpeakReplies((prev) => !prev)}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border px-3 py-1 text-xs font-semibold cursor-pointer ${
              autoSpeakReplies
                ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]'
                : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-muted)]'
            }`}
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.chatAutoSpeakLabel}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span className="font-mono-tabular">{profile.stats.stars}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
            <span className="font-mono-tabular">{profile.stats.xp} XP</span>
          </div>
        </div>
      </div>

      {/* Roleplay Scenarios + Sequence Filter */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lk-card p-4 space-y-4 lg:col-span-4">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--lk-text)]">{t.chatScenariosTitle}</h2>
            <div className="space-y-2">
              {scenarios.map((item) => {
                const active = item.id === scenario.id;
                const title =
                  uiLanguage === 'ar'
                    ? item.titleAr
                    : uiLanguage === 'fr'
                      ? item.titleFr
                      : item.titleEn;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchScenario(item)}
                    className={`flex w-full items-center justify-between gap-2 rounded-[var(--lk-radius-btn)] border p-3 text-start text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] text-[var(--lk-text)]'
                        : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-muted)] hover:text-[var(--lk-text)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-lg" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span>{title}</span>
                    </span>
                    <LtrText className="text-[11px] font-medium text-[var(--lk-muted)]">
                      {item.titleEn}
                    </LtrText>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Sequence Vocabulary Strip */}
          <div className="space-y-2 border-t border-[var(--lk-border)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="chat-seq-select" className="text-xs font-bold text-[var(--lk-text)]">
                {t.chatFocusVocabTitle}
              </label>
              <select
                id="chat-seq-select"
                value={selectedSeqIndex}
                onChange={(e) => setSelectedSeqIndex(Number(e.target.value))}
                className="max-w-[170px] rounded-md border border-[var(--lk-border)] bg-[var(--lk-surface)] px-2 py-1 text-xs text-[var(--lk-text)]"
              >
                {curriculum.sequences.map((seq, idx) => (
                  <option key={seq.id} value={idx}>
                    {seq.number}. {uiLanguage === 'ar' ? seq.titleAr : uiLanguage === 'fr' ? seq.titleFr : seq.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {allowedWords.slice(0, 10).map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => {
                    onSpeak(word);
                    setDraft((prev) => (prev ? `${prev} ${word}` : word));
                  }}
                  className="rounded-md border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
                >
                  <LtrText>{word}</LtrText>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Conversation Thread + Voice/Text Input */}
        <div className="lk-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-8 min-h-[480px]">
          {/* Thread Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lk-border)] pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--lk-text)]">
              <span className="text-lg" aria-hidden="true">
                {scenario.emoji}
              </span>
              <LtrText>{scenario.titleEn}</LtrText>
              <span className="text-xs font-normal text-[var(--lk-muted)]">
                ({profile.parentalSettings.speechAccent})
              </span>
            </div>

            <button
              type="button"
              onClick={() => switchScenario(scenario)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--lk-muted)] hover:text-[var(--lk-text)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.chatResetBtn}</span>
            </button>
          </div>

          {/* Smart English Teaching Modes Bar */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {(
              [
                { id: 'conversation', label: t.tutorModes.conversation, icon: MessageSquare },
                { id: 'explain', label: t.tutorModes.explain, icon: BookOpen },
                { id: 'pronunciation', label: t.tutorModes.pronunciation, icon: Volume2 },
                { id: 'quiz', label: t.tutorModes.quiz, icon: HelpCircle },
              ] as Array<{ id: TutorTeachingMode; label: string; icon: typeof MessageSquare }>
            ).map((modeItem) => {
              const ModeIcon = modeItem.icon;
              const active = teachingMode === modeItem.id;
              return (
                <button
                  key={modeItem.id}
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    setTeachingMode(modeItem.id);
                  }}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[var(--lk-radius-btn)] border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                      : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[var(--lk-accent)]'
                  }`}
                >
                  <ModeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{modeItem.label}</span>
                </button>
              );
            })}
          </div>

          {/* Messages */}
          <div className="my-4 flex-1 space-y-4 overflow-y-auto max-h-[380px] pr-1">
            {messages.map((msg) => {
              const isModel = msg.role === 'model';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-1.5 ${isModel ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isModel
                        ? 'border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                        : 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <LtrText as="p" className="font-medium">
                        {msg.text}
                      </LtrText>
                      <button
                        type="button"
                        onClick={() => onSpeak(msg.text)}
                        aria-label={t.listenBtn}
                        className={`shrink-0 rounded-lg p-1.5 cursor-pointer ${
                          isModel
                            ? 'text-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)]'
                            : 'text-[var(--lk-accent-ink)]/90 hover:bg-black/10'
                        }`}
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {isModel && msg.recastCorrection && (
                      <div className="mt-2.5 rounded-xl border border-emerald-500/30 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200">
                        <div className="flex items-center justify-between gap-2">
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
                      </div>
                    )}

                    {isModel && msg.grammarNote && (
                      <div className="mt-2 rounded-xl border border-sky-500/25 bg-sky-50/80 px-3 py-2 text-xs text-sky-950 dark:bg-sky-950/40 dark:text-sky-100 flex items-start gap-1.5">
                        <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <span className="font-bold me-1">{t.tutorGrammarNoteLabel}</span>
                          <LtrText>{msg.grammarNote}</LtrText>
                        </div>
                      </div>
                    )}

                    {isModel && msg.arabicTip && (
                      <p className="mt-2 text-xs text-[var(--lk-muted)]">{msg.arabicTip}</p>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-[var(--lk-muted)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--lk-accent)]" aria-hidden="true" />
                <span>{t.chatThinkingLabel}</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Offline / Error / Mic Alerts */}
          <div className="space-y-3">
            {!isOnline && (
              <div className="flex items-start gap-2 rounded-[var(--lk-radius-btn)] border border-amber-500/30 bg-amber-50/70 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                <WifiOff className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.chatOfflineHint}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[var(--lk-radius-btn)] border border-rose-500/40 bg-rose-50/80 p-3 text-xs font-medium text-rose-900 dark:bg-rose-950/30 dark:text-rose-200"
              >
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Suggested Quick Replies */}
            {suggestedReplies.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-[var(--lk-muted)]">
                  {t.chatSuggestionsLabel}
                </span>
                {suggestedReplies.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    disabled={sending || !isOnline}
                    onClick={() => void sendMessageText(reply)}
                    className="rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-1.5 text-xs font-medium text-[var(--lk-text)] hover:border-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)] disabled:opacity-50 cursor-pointer"
                  >
                    <LtrText>{reply}</LtrText>
                  </button>
                ))}
              </div>
            )}

            {/* Input Form + Voice Microphone */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessageText(draft);
              }}
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              <button
                type="button"
                onClick={toggleMicrophone}
                aria-label={listening ? t.chatStopMicBtn : t.chatStartMicBtn}
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-[var(--lk-radius-btn)] border px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  listening
                    ? 'border-rose-500 bg-rose-600 text-white'
                    : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)]'
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                    <span>{t.chatListeningLabel}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
                    <span>{t.chatSpeakBtn}</span>
                  </>
                )}
              </button>

              <input
                type="text"
                dir="auto"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t.chatInputPlaceholder}
                disabled={sending}
                className="min-h-[46px] flex-1 min-w-[180px] rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-2 text-sm text-[var(--lk-text)] focus:border-[var(--lk-accent)] focus:outline-none"
              />

              <button
                type="submit"
                disabled={sending || !draft.trim() || !isOnline}
                className="lk-btn-primary inline-flex min-h-[46px] items-center gap-2 px-5 py-2 text-sm font-bold disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{t.chatSendBtn}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
