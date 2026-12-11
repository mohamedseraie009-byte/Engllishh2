import { Lock, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import AiConnectionSettings from '../settings/AiConnectionSettings';
import { progressService } from '../../services/progressService';
import type { SpeechAccent } from '../../types/curriculum';
import type { ParentalSettings } from '../../types/learner';

interface ParentalGateModalProps {
  settings: ParentalSettings;
  t: TranslationDictionary;
  onUpdateSettings: (patch: Partial<ParentalSettings>) => void;
  onResetProgress: () => Promise<void>;
  onClose: () => void;
}

export function ParentalGateModal({
  settings,
  t,
  onUpdateSettings,
  onResetProgress,
  onClose,
}: ParentalGateModalProps) {
  const challenge = useMemo(() => {
    const a = 12 + Math.floor(Math.random() * 8);
    const b = 6 + Math.floor(Math.random() * 9);
    return { a, b, answer: a + b };
  }, []);

  const [inputValue, setInputValue] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(inputValue.trim()) === challenge.answer) {
      setUnlocked(true);
      setErrorMsg('');
    } else {
      setErrorMsg(t.parentGateWrongAnswer);
    }
  };

  const handleCacheOffline = async () => {
    await progressService.cacheAllCurriculaForOffline();
    setStatusMessage(t.settingCacheDone);
  };

  const handleReset = async () => {
    await onResetProgress();
    setStatusMessage(t.settingResetConfirm);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div className="lk-card max-h-[70dvh] w-full max-w-sm overflow-y-auto p-4 space-y-4 shadow-xl sm:max-w-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
              {unlocked ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </span>
            <div>
              <h2 id="parent-gate-title" className="text-lg font-bold text-[var(--lk-text)]">
                {unlocked ? t.parentSettingsTitle : t.parentGateTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--lk-border)] text-[var(--lk-muted)] hover:text-[var(--lk-text)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="space-y-4">
            <p className="text-sm text-[var(--lk-muted)]">{t.parentGateSubtitle}</p>
            <div className="lk-surface-alt p-4 text-center">
              <div className="text-xs text-[var(--lk-muted)]">{t.parentGateQuestionPrefix}</div>
              <div dir="ltr" className="ltr-isolate mt-1 font-mono-tabular text-2xl font-bold text-[var(--lk-text)]">
                {challenge.a} + {challenge.b} = ?
              </div>
            </div>

            <input
              type="number"
              inputMode="numeric"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] px-4 py-2.5 text-base font-semibold text-[var(--lk-text)] focus-visible:outline-2 focus-visible:outline-[var(--lk-accent)]"
              placeholder="?"
              autoFocus
            />

            {errorMsg && <p className="text-xs font-medium text-red-600">{errorMsg}</p>}

            <button type="submit" className="lk-btn-primary w-full px-4 py-2.5 text-sm font-semibold cursor-pointer">
              {t.parentGateUnlockBtn}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <label className="flex items-center justify-between gap-3 text-sm text-[var(--lk-text)] cursor-pointer">
              <span>{t.settingSoundLabel}</span>
              <input
                type="checkbox"
                checked={settings.soundEffectsEnabled}
                onChange={(e) => onUpdateSettings({ soundEffectsEnabled: e.target.checked })}
                className="h-5 w-5 accent-[var(--lk-accent)]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-sm text-[var(--lk-text)] cursor-pointer">
              <span>{t.settingAutoSpeakLabel}</span>
              <input
                type="checkbox"
                checked={settings.autoReadAloud}
                onChange={(e) => onUpdateSettings({ autoReadAloud: e.target.checked })}
                className="h-5 w-5 accent-[var(--lk-accent)]"
              />
            </label>

            <div className="space-y-1.5">
              <label htmlFor="arabic-support-select" className="block text-sm font-medium text-[var(--lk-text)]">
                {t.settingArabicSupportLabel}
              </label>
              <select
                id="arabic-support-select"
                value={settings.arabicSupportLevel}
                onChange={(e) =>
                  onUpdateSettings({
                    arabicSupportLevel: e.target.value as ParentalSettings['arabicSupportLevel'],
                  })
                }
                className="w-full rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3 py-2 text-sm text-[var(--lk-text)]"
              >
                <option value="always">{t.arabicSupportOptions.always}</option>
                <option value="when_needed">{t.arabicSupportOptions.when_needed}</option>
                <option value="minimal">{t.arabicSupportOptions.minimal}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="accent-select" className="block text-sm font-medium text-[var(--lk-text)]">
                {t.settingAccentLabel}
              </label>
              <select
                id="accent-select"
                value={settings.speechAccent}
                onChange={(e) =>
                  onUpdateSettings({ speechAccent: e.target.value as SpeechAccent })
                }
                className="w-full rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] px-3 py-2 text-sm text-[var(--lk-text)]"
              >
                <option value="en-GB">British English (en-GB)</option>
                <option value="en-US">American English (en-US)</option>
              </select>
            </div>

            <AiConnectionSettings />

            <div className="flex flex-col gap-2 pt-2 border-t border-[var(--lk-border)]">
              <button
                type="button"
                onClick={handleCacheOffline}
                className="rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] px-4 py-2 text-sm font-semibold text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
              >
                {t.settingCacheOfflineBtn}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                {t.settingResetProgressBtn}
              </button>

              {statusMessage && (
                <p className="text-center text-xs font-medium text-[var(--lk-accent)]">
                  {statusMessage}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
