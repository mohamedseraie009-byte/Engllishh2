import { BarChart3, BookOpen, Gamepad2, Home, Palette } from 'lucide-react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { WorkspaceViewId } from './AppSidebar';

interface BottomNavBarProps {
  activeView: WorkspaceViewId;
  onSelectView: (view: WorkspaceViewId) => void;
  t: TranslationDictionary;
}

export function BottomNavBar({ activeView, onSelectView, t }: BottomNavBarProps) {
  const tabs: Array<{
    id: WorkspaceViewId;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'hub', label: t.navHomeShort, icon: Home },
    { id: 'lessons', label: t.navLessonsShort, icon: BookOpen },
    { id: 'games', label: t.navGamesShort, icon: Gamepad2 },
    { id: 'draw', label: t.navDrawShort, icon: Palette },
    { id: 'progress', label: t.navProgressShort, icon: BarChart3 },
  ];

  return (
    <nav
      aria-label={t.navModules}
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--lk-border)] bg-[var(--lk-surface)]/95 backdrop-blur-md shadow-[0_-6px_22px_-10px_rgba(15,23,42,0.12)] lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectView(tab.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors cursor-pointer ${
                active
                  ? 'text-[#0EA5E9] dark:text-sky-400'
                  : 'text-[var(--lk-muted)] hover:text-[var(--lk-text)]'
              }`}
            >
              <Icon
                className={`h-5 w-5 transition-transform duration-150 ${
                  active ? 'scale-110 stroke-[2.4]' : 'stroke-[2]'
                }`}
                aria-hidden="true"
              />
              <span
                className={`text-[11px] leading-tight whitespace-nowrap truncate max-w-full ${
                  active ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
