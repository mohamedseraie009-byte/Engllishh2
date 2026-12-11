import { CYCLES } from '../../constants/levels';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId } from '../../types/curriculum';

interface CycleTabsProps {
  selectedCycle: CycleId;
  onSelectCycle: (cycle: CycleId) => void;
  t: TranslationDictionary;
}

const CYCLE_ORDER: CycleId[] = ['primary', 'middle', 'secondary', 'professional'];

export function CycleTabs({ selectedCycle, onSelectCycle, t }: CycleTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={t.selectCycleHeading}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {CYCLE_ORDER.map((cycleId) => {
        const active = selectedCycle === cycleId;
        const cycle = CYCLES[cycleId];
        return (
          <button
            key={cycleId}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onSelectCycle(cycleId)}
            className={`lk-card flex flex-col items-start gap-1.5 p-4 text-start transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lk-accent)] ${
              active
                ? 'ring-2 ring-[var(--lk-accent)] bg-[var(--lk-accent-soft)]'
                : 'hover:bg-[var(--lk-surface-alt)]'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-base font-bold text-[var(--lk-text)]">
                {t.cycleNames[cycleId]}
              </span>
              <span className="font-mono-tabular text-xs font-medium text-[var(--lk-muted)] whitespace-nowrap shrink-0">
                {cycle.cefrLabel}
              </span>
            </div>
            <span className="text-xs text-[var(--lk-muted)]">{t.cycleTaglines[cycleId]}</span>
          </button>
        );
      })}
    </div>
  );
}
