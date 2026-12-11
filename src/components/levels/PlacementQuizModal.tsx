import { CheckCircle2, X } from 'lucide-react';
import { useState } from 'react';
import { getLevelMeta } from '../../constants/levels';
import type { TranslationDictionary } from '../../i18n/translations';
import type { LevelId, UiLanguage } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';

interface PlacementQuizModalProps {
  uiLanguage: UiLanguage;
  t: TranslationDictionary;
  onSelectRecommended: (levelId: LevelId) => void;
  onClose: () => void;
}

interface PlacementQuestion {
  promptEn: string;
  options: Array<{ label: string; score: number }>;
}

const QUESTIONS: PlacementQuestion[] = [
  {
    promptEn: '1. Choose the correct reply: "Hello! How are you?"',
    options: [
      { label: 'I am fine, thank you.', score: 1 },
      { label: 'My book is blue.', score: 0 },
      { label: 'I have eleven years.', score: 0 },
    ],
  },
  {
    promptEn: '2. Complete: "Yesterday, my family _____ Timgad."',
    options: [
      { label: 'visit', score: 0 },
      { label: 'visited', score: 1 },
      { label: 'visiting', score: 0 },
    ],
  },
  {
    promptEn: '3. Choose the best connector: "_____ it rained, we completed our project."',
    options: [
      { label: 'Although', score: 2 },
      { label: 'Because', score: 0 },
      { label: 'Therefore', score: 0 },
    ],
  },
  {
    promptEn: '4. Which workplace email line is most diplomatic?',
    options: [
      { label: 'Send me the report today.', score: 0 },
      { label: 'Could we align on the updated delivery timeline by Thursday?', score: 2 },
      { label: 'Why is the report late?', score: 0 },
    ],
  },
];

function mapScoreToLevel(totalScore: number): LevelId {
  if (totalScore <= 1) return '3ap';
  if (totalScore === 2) return '1am';
  if (totalScore === 3) return '4am';
  if (totalScore <= 5) return '3as';
  return 'pro';
}

export function PlacementQuizModal({
  uiLanguage,
  t,
  onSelectRecommended,
  onClose,
}: PlacementQuizModalProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const currentQuestion = QUESTIONS[step];
  const totalScore = answers.reduce((acc, v) => acc + v, 0);
  const recommendedLevelId = mapScoreToLevel(totalScore);
  const recommendedMeta = getLevelMeta(recommendedLevelId);

  const recommendedLabel =
    uiLanguage === 'ar'
      ? recommendedMeta.yearLabelAr
      : uiLanguage === 'fr'
        ? recommendedMeta.yearLabelFr
        : recommendedMeta.yearLabelEn;

  const handleNext = () => {
    if (selectedOption === null) return;
    const score = currentQuestion.options[selectedOption]?.score ?? 0;
    const nextAnswers = [...answers, score];
    setAnswers(nextAnswers);
    setSelectedOption(null);

    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
    } else {
      setFinished(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="placement-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div className="lk-card w-full max-w-lg p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="placement-title" className="text-xl font-bold text-[var(--lk-text)]">
              {t.placementTitle}
            </h2>
            <p className="mt-1 text-xs text-[var(--lk-muted)]">{t.placementSubtitle}</p>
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

        {!finished ? (
          <div className="space-y-4">
            <div className="font-mono-tabular text-xs font-medium text-[var(--lk-muted)]">
              {step + 1} / {QUESTIONS.length}
            </div>

            <LtrText as="p" className="text-base font-semibold text-[var(--lk-text)]">
              {currentQuestion.promptEn}
            </LtrText>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const active = selectedOption === idx;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] font-semibold text-[var(--lk-text)]'
                        : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)]'
                    }`}
                  >
                    <LtrText>{opt.label}</LtrText>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={selectedOption === null}
              onClick={handleNext}
              className="lk-btn-primary w-full px-4 py-2.5 text-sm font-semibold disabled:opacity-45 cursor-pointer"
            >
              {step + 1 < QUESTIONS.length ? t.placementNextBtn : t.placementFinishBtn}
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--lk-accent)]" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm text-[var(--lk-muted)]">{t.placementResultPrefix}</div>
              <div className="text-2xl font-bold text-[var(--lk-text)]">
                <LtrText className="font-mono-tabular text-[var(--lk-accent)]">
                  {recommendedMeta.code}
                </LtrText>{' '}
                · {recommendedLabel}
              </div>
              <div className="font-mono-tabular text-xs text-[var(--lk-muted)]">
                {recommendedMeta.cefr}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectRecommended(recommendedLevelId);
                onClose();
              }}
              className="lk-btn-primary w-full px-4 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {t.placementApplyBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
