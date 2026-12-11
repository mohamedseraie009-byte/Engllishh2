import { Globe, Menu, Moon, Settings, Sun, Volume2, VolumeX, WifiOff } from 'lucide-react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { UiLanguage } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';

interface TopNavProps {
  t: TranslationDictionary;
  pageTitle: string;
  learnerName?: string;
  learnerLevelCode?: string;
  uiLanguage: UiLanguage;
  soundEnabled: boolean;
  isDarkMode: boolean;
  isOnline: boolean;
  onOpenMobileMenu: () => void;
  onChangeLanguage: (lang: UiLanguage) => void;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
}

export function TopNav({
  t,
  pageTitle,
  learnerName,
  learnerLevelCode,
  uiLanguage,
  soundEnabled,
  isDarkMode,
  isOnline,
  onOpenMobileMenu,
  onChangeLanguage,
  onToggleSound,
  onToggleDarkMode,
  onOpenSettings,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--lk-border)] bg-[var(--lk-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={t.openMenuLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[var(--lk-accent)] lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-extrabold text-[var(--lk-text)] sm:text-lg">
                {pageTitle}
              </span>
              {learnerLevelCode && (
                <LtrText className="hidden sm:inline font-mono-tabular text-xs font-extrabold text-[var(--lk-accent)] uppercase">
                  · {learnerLevelCode}
                </LtrText>
              )}
            </div>
            {learnerName && (
              <div className="truncate text-[11px] font-medium text-[var(--lk-muted)] sm:hidden">
                {t.accountHelloPrefix} {learnerName}
                {learnerLevelCode ? ` · ${learnerLevelCode}` : ''}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-0.5">
            <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-[var(--lk-muted)] sm:block" aria-hidden="true" />
            {(
              [
                { id: 'ar', label: 'ع' },
                { id: 'fr', label: 'FR' },
                { id: 'en', label: 'EN' },
              ] as Array<{ id: UiLanguage; label: string }>
            ).map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onChangeLanguage(lang.id)}
                className={`rounded-lg px-2 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  uiLanguage === lang.id
                    ? 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                    : 'text-[var(--lk-text)] hover:bg-[var(--lk-surface)]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            title={isDarkMode ? t.themeLightLabel : t.themeDarkLabel}
            aria-label={isDarkMode ? t.themeLightLabel : t.themeDarkLabel}
            className="flex h-9 w-9 items-center justify-center rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? t.soundOn : t.soundOff}
            aria-label={soundEnabled ? t.soundOn : t.soundOff}
            className="flex h-9 w-9 items-center justify-center rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[var(--lk-muted)]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title={t.sidebarSettingsLabel}
            aria-label={t.sidebarSettingsLabel}
            className="flex h-9 w-9 items-center justify-center rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
          >
            <Settings className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {!isOnline && (
        <div
          role="status"
          className="border-t border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/60 px-4 py-2 text-xs font-semibold text-amber-950 dark:text-amber-100"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
            <span>{t.offlineBanner}</span>
          </div>
        </div>
      )}
    </header>
  );
}
