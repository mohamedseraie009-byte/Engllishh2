import { Check } from 'lucide-react';
import type { LevelMeta } from '../../constants/levels';
import type { CycleId, UiLanguage } from '../../types/curriculum';

interface LevelCardProps {
  level: LevelMeta;
  selected: boolean;
  cycle: CycleId;
  uiLanguage: UiLanguage;
  onSelect: (levelId: LevelMeta['id']) => void;
}

export function LevelCard({
  level,
  selected,
  cycle,
  uiLanguage,
  onSelect,
}: LevelCardProps) {
  const title =
    uiLanguage === 'ar'
      ? level.yearLabelAr
      : uiLanguage === 'fr'
        ? level.yearLabelFr
        : level.yearLabelEn;

  const focus =
    uiLanguage === 'ar'
      ? level.focusAr
      : uiLanguage === 'fr'
        ? level.focusFr
        : level.focusEn;

  const isPrimary = cycle === 'primary';

  return (
    <button
      type="button"
      onClick={() => onSelect(level.id)}
      aria-pressed={selected}
      className={`lk-card flex flex-col justify-between gap-3 text-start transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)] ${
        isPrimary ? 'p-6 min-h-40' : 'p-5 min-h-36'
      } ${
        selected
          ? 'ring-2 ring-[var(--lk-accent)] bg-[var(--lk-accent-soft)]'
          : 'hover:bg-[var(--lk-surface-alt)]'
      }`}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--lk-muted)]">
            <span dir="ltr" className="ltr-isolate font-mono-tabular font-semibold text-[var(--lk-accent)]">
              {level.code}
            </span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="ltr-isolate font-mono-tabular">
              {level.cefr}
            </span>
            {level.examBadge && (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="ltr-isolate">
                  {level.examBadge}
                </span>
              </>
            )}
          </div>
          <h3 className={`mt-1.5 font-bold text-[var(--lk-text)] ${isPrimary ? 'text-xl' : 'text-lg'}`}>
            {title}
          </h3>
        </div>

        {selected && (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--lk-accent)] text-white"
          >
            <Check className="h-4 w-4" />
          </span>
        )}
      </div>

      <p className="text-sm leading-relaxed text-[var(--lk-muted)]">{focus}</p>
    </button>
  );
}
