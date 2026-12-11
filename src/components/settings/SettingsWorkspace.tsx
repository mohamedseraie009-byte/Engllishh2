import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Globe,
  Lock,
  Moon,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import type { TranslationDictionary } from '../../i18n/translations';
import { LEVELS } from '../../constants/levels';
import {
  aiService,
  getMonthlyAiUsage,
  getStoredApiBaseUrl,
  getStoredCachedModels,
  getStoredSelectedModel,
  resetMonthlyAiUsage,
  setStoredApiBaseUrl,
  setStoredSelectedModel,
  type AiModelOption,
  type MonthlyAiUsage,
} from '../../services/aiService';
import type { CycleId, LevelId, SpeechAccent, UiLanguage } from '../../types/curriculum';
import type { LearnerProfile, ParentalSettings } from '../../types/learner';
import { CycleTabs } from '../levels/CycleTabs';
import { LevelCard } from '../levels/LevelCard';

interface SettingsWorkspaceProps {
  profile: LearnerProfile;
  uiLanguage: UiLanguage;
  onSelectCycle: (cycle: CycleId) => void;
  onSelectLevel: (levelId: LevelId) => void;
  onChangeLanguage: (lang: UiLanguage) => void;
  onUpdateParentalSettings: (patch: Partial<ParentalSettings>) => void;
  onOpenParentGateModal: () => void;
  onPlayTap: () => void;
  onExit: () => void;
  t: TranslationDictionary;
}

export function SettingsWorkspace({
  profile,
  uiLanguage,
  onSelectCycle,
  onSelectLevel,
  onChangeLanguage,
  onUpdateParentalSettings,
  onOpenParentGateModal,
  onPlayTap,
  onExit,
  t,
}: SettingsWorkspaceProps) {
  const cycleLevels = LEVELS.filter((lvl) => lvl.cycle === profile.selectedCycle);
  const [apiUrlInput, setApiUrlInput] = useState<string>(() => getStoredApiBaseUrl());
  const [apiChecking, setApiChecking] = useState(false);
  const [apiTestStatus, setApiTestStatus] = useState<'idle' | 'connected' | 'error'>('idle');
  const [apiTestMessage, setApiTestMessage] = useState('');

  const [models, setModels] = useState<AiModelOption[]>(() => getStoredCachedModels());
  const [selectedModel, setSelectedModel] = useState<string>(() => getStoredSelectedModel());
  const [modelsRefreshing, setModelsRefreshing] = useState(false);
  const [modelsStatusMsg, setModelsStatusMsg] = useState('');
  const [modelsSource, setModelsSource] = useState<'idle' | 'live' | 'cached'>('idle');
  const [serverAiReady, setServerAiReady] = useState<boolean | null>(null);
  const [monthlyUsage, setMonthlyUsage] = useState<MonthlyAiUsage>(() => getMonthlyAiUsage());

  const refreshModelsList = useCallback(
    async (showStatusFeedback: boolean) => {
      setModelsRefreshing(true);
      const res = await aiService.listModels();
      setModelsRefreshing(false);
      setModels(res.models);
      setServerAiReady(res.ok ? res.aiConfigured : null);

      if (res.models.length > 0 && !res.models.some((m) => m.id === selectedModel)) {
        const fallbackId = res.defaultModel || res.models[0].id;
        setSelectedModel(setStoredSelectedModel(fallbackId));
      }

      if (showStatusFeedback) {
        if (res.ok && res.source === 'live') {
          setModelsSource('live');
          setModelsStatusMsg(t.settingsModelsRefreshedLive);
        } else {
          setModelsSource('cached');
          setModelsStatusMsg(t.settingsModelsRefreshedCached);
        }
      }
    },
    [selectedModel, t.settingsModelsRefreshedCached, t.settingsModelsRefreshedLive]
  );

  useEffect(() => {
    let active = true;
    const loadInitialModels = async () => {
      const res = await aiService.listModels();
      if (!active) return;
      setModels(res.models);
      setServerAiReady(res.ok ? res.aiConfigured : null);
      if (res.models.length > 0 && !res.models.some((m) => m.id === getStoredSelectedModel())) {
        const fallbackId = res.defaultModel || res.models[0].id;
        setSelectedModel(setStoredSelectedModel(fallbackId));
      }
      setMonthlyUsage(getMonthlyAiUsage());
    };
    void loadInitialModels();
    return () => {
      active = false;
    };
  }, []);

  const handleRefreshModelsClick = () => {
    onPlayTap();
    void refreshModelsList(true);
  };

  const handleSelectModel = (modelId: string) => {
    onPlayTap();
    const persisted = setStoredSelectedModel(modelId);
    setSelectedModel(persisted);
  };

  const handleResetMonthlyUsage = () => {
    onPlayTap();
    setMonthlyUsage(resetMonthlyAiUsage());
  };

  const handleSaveAndTestApi = async () => {
    onPlayTap();
    const saved = setStoredApiBaseUrl(apiUrlInput);
    if (!saved.ok) {
      setApiTestStatus('error');
      setApiTestMessage(t.settingsApiInvalidUrlMsg);
      return;
    }

    setApiUrlInput(saved.normalized);
    setApiChecking(true);
    setApiTestStatus('idle');
    setApiTestMessage(t.settingsApiTestingLabel);

    const health = await aiService.checkHealth();
    setApiChecking(false);

    if (health.ok && health.aiConfigured) {
      setApiTestStatus('connected');
      setApiTestMessage(t.settingsApiConnectedMsg);
      setServerAiReady(true);
      void refreshModelsList(false);
    } else if (health.model === 'offline') {
      setApiTestStatus('error');
      setApiTestMessage(t.settingsApiOfflineMsg);
    } else {
      setApiTestStatus('error');
      setApiTestMessage(t.settingsApiUnavailableMsg);
      setServerAiReady(health.ok ? false : null);
    }
  };

  const handleResetApi = () => {
    onPlayTap();
    setStoredApiBaseUrl('');
    setApiUrlInput('');
    setApiTestStatus('idle');
    setApiTestMessage('');
    void refreshModelsList(false);
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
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
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
              <Sliders className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold text-[var(--lk-text)] sm:text-xl">
                {t.settingsPageTitle}
              </h1>
              <p className="text-xs text-[var(--lk-muted)]">{t.settingsPageSubtitle}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Cycle & Grade Level Selection (moved cleanly into Settings) */}
      <div className="lk-card p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-[var(--lk-text)]">
            {t.selectCycleHeading}
          </h2>
          <p className="text-xs text-[var(--lk-muted)]">{t.settingsLevelHint}</p>
        </div>

        <CycleTabs
          selectedCycle={profile.selectedCycle}
          onSelectCycle={(cycle) => {
            onPlayTap();
            onSelectCycle(cycle);
          }}
          t={t}
        />

        <div className="space-y-3 pt-1">
          <h3 className="text-sm font-bold text-[var(--lk-text)]">{t.selectLevelHeading}</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cycleLevels.map((lvl) => (
              <LevelCard
                key={lvl.id}
                level={lvl}
                selected={lvl.id === profile.selectedLevel}
                cycle={profile.selectedCycle}
                uiLanguage={profile.uiLanguage}
                onSelect={(id) => {
                  onPlayTap();
                  onSelectLevel(id);
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Interface Language, Audio & AI Support Preferences */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="lk-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[var(--lk-text)]">
            <Globe className="h-5 w-5 text-[var(--lk-accent)]" aria-hidden="true" />
            <span>{t.settingsLanguageVoiceTitle}</span>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--lk-muted)]">
              {t.settingsInterfaceLangLabel}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'ar', label: 'العربية' },
                  { id: 'fr', label: 'Français' },
                  { id: 'en', label: 'English' },
                ] as Array<{ id: UiLanguage; label: string }>
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    onChangeLanguage(lang.id);
                  }}
                  className={`min-h-[40px] rounded-[var(--lk-radius-btn)] border px-3 py-2 text-xs font-bold cursor-pointer ${
                    uiLanguage === lang.id
                      ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                      : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--lk-muted)]">
              {t.settingAccentLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['en-GB', 'en-US'] as SpeechAccent[]).map((accent) => (
                <button
                  key={accent}
                  type="button"
                  onClick={() => {
                    onPlayTap();
                    onUpdateParentalSettings({ speechAccent: accent });
                  }}
                  className={`min-h-[40px] rounded-[var(--lk-radius-btn)] border px-3 py-2 text-xs font-bold cursor-pointer ${
                    profile.parentalSettings.speechAccent === accent
                      ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                      : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                  }`}
                >
                  <span dir="ltr" className="ltr-isolate">
                    {accent === 'en-GB' ? 'British (en-GB)' : 'American (en-US)'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Audio & Parental Controls */}
        <div className="lk-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[var(--lk-text)]">
            <Volume2 className="h-5 w-5 text-[var(--lk-accent)]" aria-hidden="true" />
            <span>{t.settingsLearningPrefsTitle}</span>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--lk-muted)]">
              {t.settingThemeLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onPlayTap();
                  onUpdateParentalSettings({ darkMode: false });
                }}
                className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--lk-radius-btn)] border px-3 py-2 text-xs font-bold cursor-pointer ${
                  !profile.parentalSettings.darkMode
                    ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                    : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                }`}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>{t.themeLightLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onPlayTap();
                  onUpdateParentalSettings({ darkMode: true });
                }}
                className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--lk-radius-btn)] border px-3 py-2 text-xs font-bold cursor-pointer ${
                  profile.parentalSettings.darkMode
                    ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                    : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)]'
                }`}
              >
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>{t.themeDarkLabel}</span>
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-2.5 text-sm font-medium text-[var(--lk-text)] cursor-pointer">
            <span>{t.settingSoundLabel}</span>
            <input
              type="checkbox"
              checked={profile.parentalSettings.soundEffectsEnabled}
              onChange={(e) => onUpdateParentalSettings({ soundEffectsEnabled: e.target.checked })}
              className="h-5 w-5 accent-[var(--lk-accent)]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-2.5 text-sm font-medium text-[var(--lk-text)] cursor-pointer">
            <span>{t.settingAutoSpeakLabel}</span>
            <input
              type="checkbox"
              checked={profile.parentalSettings.autoReadAloud}
              onChange={(e) => onUpdateParentalSettings({ autoReadAloud: e.target.checked })}
              className="h-5 w-5 accent-[var(--lk-accent)]"
            />
          </label>

          <div className="space-y-1.5">
            <label htmlFor="settings-arabic-support" className="block text-xs font-semibold text-[var(--lk-muted)]">
              {t.settingArabicSupportLabel}
            </label>
            <select
              id="settings-arabic-support"
              value={profile.parentalSettings.arabicSupportLevel}
              onChange={(e) =>
                onUpdateParentalSettings({
                  arabicSupportLevel: e.target.value as ParentalSettings['arabicSupportLevel'],
                })
              }
              className="w-full min-h-[40px] rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-2 text-xs font-semibold text-[var(--lk-text)]"
            >
              <option value="always">{t.arabicSupportOptions.always}</option>
              <option value="when_needed">{t.arabicSupportOptions.when_needed}</option>
              <option value="minimal">{t.arabicSupportOptions.minimal}</option>
            </select>
          </div>

          <div className="border-t border-[var(--lk-border)] pt-3">
            <button
              type="button"
              onClick={() => {
                onPlayTap();
                onOpenParentGateModal();
              }}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-4 py-2 text-xs font-bold text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
            >
              <Lock className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
              <ShieldCheck className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
              <span>{t.parentGateTitle}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 3: AI Model Selection & Monthly Usage Counter */}
      <div className="lk-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[var(--lk-text)] sm:text-lg">
                {t.settingsAiModelSectionTitle}
              </h2>
              {serverAiReady !== null && (
                <p className="text-xs text-[var(--lk-muted)]">
                  <span className="font-semibold text-[var(--lk-text)]">
                    {t.settingsServerKeyStatusLabel}{' '}
                  </span>
                  <span
                    className={
                      serverAiReady
                        ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                        : 'text-amber-700 dark:text-amber-300 font-semibold'
                    }
                  >
                    {serverAiReady ? t.settingsServerKeyReadyNote : t.settingsServerKeyMissingNote}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* AI Model Header + Refresh Button + Dropdown */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="settings-ai-model-select"
              className="text-sm font-bold text-[var(--lk-text)]"
            >
              {t.settingsAiModelLabel}
            </label>
            <button
              type="button"
              disabled={modelsRefreshing}
              onClick={handleRefreshModelsClick}
              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-xl border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-1.5 text-xs font-bold text-[var(--lk-accent)] hover:border-[var(--lk-accent)] disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${modelsRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {modelsRefreshing ? t.settingsRefreshingModelsBtn : t.settingsRefreshModelsBtn}
              </span>
            </button>
          </div>

          <select
            id="settings-ai-model-select"
            dir="ltr"
            value={selectedModel}
            onChange={(e) => handleSelectModel(e.target.value)}
            className="w-full min-h-[46px] rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-2.5 text-sm font-semibold text-[var(--lk-text)] ltr-isolate focus:border-[var(--lk-accent)] focus:outline-none"
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.displayName} ({model.id})
              </option>
            ))}
          </select>

          {modelsStatusMsg && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-[var(--lk-radius-btn)] border px-3 py-2 text-xs font-semibold ${
                modelsSource === 'live'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-muted)]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{modelsStatusMsg}</span>
            </div>
          )}
        </div>

        {/* Monthly Usage Counter (This Device) */}
        <div className="border-t border-[var(--lk-border)] pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Activity className="h-4 w-4 shrink-0 text-[var(--lk-accent)]" aria-hidden="true" />
            <span className="text-sm font-bold text-[var(--lk-text)]">
              {t.settingsUsageTitle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-sm font-bold text-[var(--lk-accent)]">
              <span>{t.settingsUsageRequestsLabel} </span>
              <span className="font-mono-tabular">{monthlyUsage.count}</span>
            </div>
            {monthlyUsage.count > 0 && (
              <button
                type="button"
                onClick={handleResetMonthlyUsage}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--lk-muted)] hover:border-[var(--lk-accent)] hover:text-[var(--lk-text)] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{t.settingsUsageResetBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Section 4: AI Backend API Server URL (for standalone Android APK / custom host) */}
      <div className="lk-card p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
            <Server className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[var(--lk-text)] sm:text-lg">
              {t.settingsApiTitle}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--lk-muted)]">
              {t.settingsApiDesc}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="settings-api-base-url"
            className="block text-xs font-semibold text-[var(--lk-muted)]"
          >
            {t.settingsApiUrlLabel}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="settings-api-base-url"
              type="url"
              dir="ltr"
              value={apiUrlInput}
              onChange={(e) => {
                setApiUrlInput(e.target.value);
                if (apiTestStatus !== 'idle') {
                  setApiTestStatus('idle');
                  setApiTestMessage('');
                }
              }}
              placeholder={t.settingsApiUrlPlaceholder}
              className="w-full flex-1 min-h-[42px] rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3.5 py-2 text-xs font-medium text-[var(--lk-text)] ltr-isolate focus:border-[var(--lk-accent)] focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={apiChecking}
                onClick={() => void handleSaveAndTestApi()}
                className="lk-btn-primary inline-flex min-h-[42px] items-center justify-center gap-2 px-4 py-2 text-xs font-bold disabled:opacity-60 cursor-pointer"
              >
                <span>{apiChecking ? t.settingsApiTestingLabel : t.settingsApiSaveTestBtn}</span>
              </button>
              <button
                type="button"
                disabled={apiChecking}
                onClick={handleResetApi}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-3 py-2 text-xs font-bold text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.settingsApiResetBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {apiTestMessage && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-[var(--lk-radius-btn)] border px-3.5 py-2.5 text-xs font-semibold ${
              apiTestStatus === 'connected'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                : apiTestStatus === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700/60 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-muted)]'
            }`}
          >
            {apiTestStatus === 'connected' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : apiTestStatus === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
            <span>{apiTestMessage}</span>
          </div>
        )}

        <p className="text-[11px] font-medium text-[var(--lk-muted)]">
          {t.settingsApiSecurityNote}
        </p>
      </div>
    </section>
  );
}
