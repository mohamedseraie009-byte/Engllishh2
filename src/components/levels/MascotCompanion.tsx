import { Volume2 } from 'lucide-react';
import { CYCLES } from '../../constants/levels';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CycleId } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';
import { ResilientImage } from '../common/ResilientImage';

interface MascotCompanionProps {
  cycle: CycleId;
  levelCode: string;
  learnerName?: string;
  sampleWord: string;
  sampleSentence: string;
  onSpeak: (text: string) => void;
  t: TranslationDictionary;
}

export function MascotCompanion({
  cycle,
  levelCode,
  learnerName,
  sampleWord,
  sampleSentence,
  onSpeak,
  t,
}: MascotCompanionProps) {
  const cycleMeta = CYCLES[cycle];
  const isPrimary = cycle === 'primary';
  const imageSrc = isPrimary && cycleMeta.mascotImagePath ? cycleMeta.mascotImagePath : cycleMeta.imagePath;
  const cleanName = (learnerName ?? '').trim();

  const spokenGreeting = cleanName
    ? `Hello ${cleanName}! ${sampleWord}. ${sampleSentence}`
    : `${sampleWord}. ${sampleSentence}`;

  return (
    <div className="lk-card flex h-full flex-col justify-between overflow-hidden">
      <div className="relative h-64 w-full overflow-hidden bg-[var(--lk-surface-alt)] sm:h-72">
        <ResilientImage
          src={imageSrc}
          alt={isPrimary ? 'Bibo the Algerian Fennec Fox mascot' : `${levelCode} study illustration`}
          fallbackTitle={`LinguaKids AI · ${levelCode}`}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col gap-3 p-5">
        <p className="text-sm leading-relaxed text-[var(--lk-muted)]">
          {cleanName ? (
            <span className="font-bold text-[var(--lk-accent)]">
              {t.accountHelloPrefix} {cleanName}!{' '}
            </span>
          ) : null}
          {isPrimary ? t.mascotGreetingPrimary : t.mascotGreetingOlder}
        </p>

        <div className="lk-surface-alt flex items-center justify-between gap-3 p-3.5">
          <div className="min-w-0">
            <LtrText as="div" className="text-base font-bold text-[var(--lk-text)]">
              {sampleWord}
            </LtrText>
            <LtrText as="p" className="mt-0.5 truncate text-xs text-[var(--lk-muted)]">
              {sampleSentence}
            </LtrText>
          </div>

          <button
            type="button"
            onClick={() => onSpeak(spokenGreeting)}
            className="lk-btn-primary flex items-center gap-2 px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.listenBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
