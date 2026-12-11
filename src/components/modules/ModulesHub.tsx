import {
  BarChart3,
  BookOpen,
  Gamepad2,
  MessageCircle,
  Palette,
} from 'lucide-react';
import { LEARNING_MODULES, type ModuleMeta } from '../../constants/modules';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId, LevelId, UiLanguage } from '../../types/curriculum';

interface ModulesHubProps {
  cycle: CycleId;
  levelId: LevelId;
  uiLanguage: UiLanguage;
  t: TranslationDictionary;
  onOpenLessons: () => void;
  onOpenGames: () => void;
  onOpenDraw: () => void;
  onOpenConversation: () => void;
  onOpenProgress: () => void;
}

const MODULE_ICONS = {
  lessons: BookOpen,
  games: Gamepad2,
  draw: Palette,
  conversation: MessageCircle,
  progress: BarChart3,
};

export function ModulesHub({
  cycle,
  uiLanguage,
  t,
  onOpenLessons,
  onOpenGames,
  onOpenDraw,
  onOpenConversation,
  onOpenProgress,
}: ModulesHubProps) {
  const getTitle = (mod: ModuleMeta) =>
    uiLanguage === 'ar' ? mod.titleAr : uiLanguage === 'fr' ? mod.titleFr : mod.titleEn;

  const handleOpen = (modId: ModuleMeta['id']) => {
    if (modId === 'lessons') onOpenLessons();
    else if (modId === 'games') onOpenGames();
    else if (modId === 'draw') onOpenDraw();
    else if (modId === 'conversation') onOpenConversation();
    else if (modId === 'progress') onOpenProgress();
  };

  return (
    <section id="modules" className="space-y-6">
      <div className="max-w-2xl space-y-2">
        <h2 className="text-2xl font-bold text-[var(--lk-text)] sm:text-3xl">
          {t.modulesHeading}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--lk-muted)] sm:text-base">
          {t.modulesSubheading}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LEARNING_MODULES.map((mod) => {
          const Icon = MODULE_ICONS[mod.id];
          const summary = mod.adaptedSummaryByCycle[cycle][uiLanguage];
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleOpen(mod.id)}
              className="lk-card flex flex-col justify-between gap-4 p-5 text-start transition-colors hover:bg-[var(--lk-surface-alt)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[var(--lk-text)]">{getTitle(mod)}</h3>
                <p className="text-sm leading-relaxed text-[var(--lk-muted)]">{summary}</p>
              </div>

              <span className="text-xs font-semibold text-[var(--lk-accent)]">
                {t.openWorkspaceBtn} →
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
