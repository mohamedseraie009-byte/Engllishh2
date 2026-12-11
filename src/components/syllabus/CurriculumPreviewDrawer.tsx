import { BookOpen, CheckCircle2, FileText, Headphones, Play, Sparkles, Volume2, X } from 'lucide-react';
import { useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { LevelCurriculum, UiLanguage } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';

interface CurriculumPreviewDrawerProps {
  curriculum: LevelCurriculum;
  uiLanguage: UiLanguage;
  t: TranslationDictionary;
  completedSectionIds: string[];
  onSpeak: (text: string) => void;
  onStartSection: (sequenceIndex: number, sectionIndex: number) => void;
  onClose: () => void;
}

export function CurriculumPreviewDrawer({
  curriculum,
  uiLanguage,
  t,
  completedSectionIds,
  onSpeak,
  onStartSection,
  onClose,
}: CurriculumPreviewDrawerProps) {
  const [seqIndex, setSeqIndex] = useState(0);
  const [secIndex, setSecIndex] = useState(0);

  const safeSeqIndex = Math.min(seqIndex, Math.max(0, curriculum.sequences.length - 1));
  const sequence = curriculum.sequences[safeSeqIndex];
  const safeSecIndex = sequence ? Math.min(secIndex, Math.max(0, sequence.sections.length - 1)) : 0;
  const section = sequence?.sections[safeSecIndex];

  const isOfficialCnp = curriculum.officialSyllabusPlaceholder.status !== 'PLACEHOLDER_FOR_OFFICIAL_MEN_SYLLABUS';

  const getSequenceTitle = (seq: LevelCurriculum['sequences'][number]) =>
    uiLanguage === 'ar' ? seq.titleAr : uiLanguage === 'fr' ? seq.titleFr : seq.titleEn;

  const getSectionTitle = (sec: LevelCurriculum['sequences'][number]['sections'][number]) =>
    uiLanguage === 'ar' ? sec.titleAr : uiLanguage === 'fr' ? sec.titleFr : sec.titleEn;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="syllabus-drawer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div className="lk-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--lk-border)] px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--lk-muted)]">
              <LtrText className="font-mono-tabular font-semibold text-[var(--lk-accent)]">
                {curriculum.code}
              </LtrText>
              <span aria-hidden="true">·</span>
              <LtrText className="font-mono-tabular">{curriculum.cefrRange}</LtrText>
              {curriculum.examAlignment && (
                <>
                  <span aria-hidden="true">·</span>
                  <LtrText>{curriculum.examAlignment}</LtrText>
                </>
              )}
              {curriculum.projectTitle && (
                <>
                  <span aria-hidden="true">·</span>
                  <LtrText>{curriculum.projectTitle}</LtrText>
                </>
              )}
            </div>
            <h2 id="syllabus-drawer-title" className="mt-1 text-lg font-bold text-[var(--lk-text)]">
              {t.syllabusDrawerTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--lk-border)] text-[var(--lk-muted)] hover:text-[var(--lk-text)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          <div className="lk-surface-alt p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--lk-text)]">
              {isOfficialCnp ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <FileText className="h-4 w-4 text-[var(--lk-accent)] shrink-0" aria-hidden="true" />
              )}
              <span>
                {isOfficialCnp ? t.officialCnpBadgeTitle : t.officialPlaceholderTitle}
              </span>
            </div>

            {isOfficialCnp ? (
              <div className="space-y-1.5 text-xs leading-relaxed text-[var(--lk-muted)]">
                <LtrText as="p" className="font-medium text-[var(--lk-text)]">
                  {curriculum.officialSyllabusPlaceholder.pasteOfficialSyllabusHere}
                </LtrText>
                {curriculum.globalCompetence && (
                  <LtrText as="p">{curriculum.globalCompetence}</LtrText>
                )}
              </div>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-[var(--lk-muted)]">
                  {t.officialPlaceholderHint}
                </p>
                <p className="mt-2 rounded-md border border-dashed border-[var(--lk-border)] bg-[var(--lk-surface)] p-3 text-xs text-[var(--lk-muted)]">
                  <LtrText>{curriculum.officialSyllabusPlaceholder.pasteOfficialSyllabusHere}</LtrText>
                </p>
              </>
            )}
          </div>

          {curriculum.sequences.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {curriculum.sequences.map((seq, idx) => {
                  const active = idx === safeSeqIndex;
                  return (
                    <button
                      key={seq.id}
                      type="button"
                      onClick={() => {
                        setSeqIndex(idx);
                        setSecIndex(0);
                      }}
                      className={`rounded-[var(--lk-radius-btn)] border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--lk-accent)] bg-[var(--lk-accent)] text-white'
                          : 'border-[var(--lk-border)] bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:bg-[var(--lk-accent-soft)]'
                      }`}
                    >
                      {t.sequencePrefix} {seq.number} · {getSequenceTitle(seq)}
                    </button>
                  );
                })}
              </div>

              {sequence && sequence.sections.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {sequence.sections.map((sec, sIdx) => {
                    const active = sIdx === safeSecIndex;
                    const done = completedSectionIds.includes(sec.id);
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setSecIndex(sIdx)}
                        className={`inline-flex items-center gap-1.5 rounded-[var(--lk-radius-btn)] border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]'
                            : 'border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-muted)] hover:text-[var(--lk-text)]'
                        }`}
                      >
                        {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />}
                        <span>
                          {t.sectionPrefix} {sIdx + 1}: {getSectionTitle(sec)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {sequence && section && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--lk-border)] pb-3">
                <div>
                  <div className="text-xs font-medium text-[var(--lk-accent)]">
                    {t.sequencePrefix} {sequence.number} · {sequence.estimatedMinutes} min
                  </div>
                  <h3 className="mt-1 text-xl font-bold text-[var(--lk-text)]">
                    {getSequenceTitle(sequence)} — {getSectionTitle(section)}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartSection(safeSeqIndex, safeSecIndex);
                  }}
                  className="lk-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{t.startThisLessonBtn}</span>
                </button>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--lk-text)]">
                  <BookOpen className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
                  <span>
                    {t.vocabularyHeading} ({section.vocabulary.length})
                  </span>
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {section.vocabulary.map((item) => (
                    <div
                      key={item.id}
                      className="lk-surface-alt flex items-center justify-between gap-3 p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {item.visualEmoji && <span aria-hidden="true">{item.visualEmoji}</span>}
                          <LtrText className="text-base font-bold text-[var(--lk-text)]">
                            {item.word}
                          </LtrText>
                          {item.phonetic && (
                            <LtrText className="font-mono-tabular text-xs text-[var(--lk-muted)]">
                              {item.phonetic}
                            </LtrText>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--lk-muted)]">
                          {item.arabicHint}
                          {item.frenchHint ? ` · ${item.frenchHint}` : ''}
                        </div>
                        <LtrText as="p" className="mt-1 text-xs text-[var(--lk-text)]">
                          {item.exampleSentence}
                        </LtrText>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSpeak(`${item.word}. ${item.exampleSentence}`)}
                        aria-label={`${t.listenBtn}: ${item.word}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-accent)] hover:bg-[var(--lk-accent-soft)] cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {(section.phonicsFocus || section.handwritingNote) && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {section.phonicsFocus && (
                    <div className="lk-surface-alt p-4 space-y-1.5">
                      <h4 className="flex items-center gap-2 text-sm font-bold text-[var(--lk-text)]">
                        <Sparkles className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
                        <span>{t.phonicsHeading}</span>
                      </h4>
                      <LtrText as="p" className="text-xs font-semibold text-[var(--lk-accent)]">
                        {section.phonicsFocus.targetSounds.join(' · ')}
                      </LtrText>
                      <LtrText as="p" className="text-xs text-[var(--lk-muted)]">
                        {section.phonicsFocus.examples.join(', ')}
                      </LtrText>
                    </div>
                  )}

                  {section.handwritingNote && (
                    <div className="lk-surface-alt p-4 space-y-1.5">
                      <h4 className="text-sm font-bold text-[var(--lk-text)]">{t.handwritingHeading}</h4>
                      <LtrText as="p" className="text-xs leading-relaxed text-[var(--lk-muted)]">
                        {section.handwritingNote}
                      </LtrText>
                    </div>
                  )}
                </div>
              )}

              {(section.listeningScript || section.readingText) && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {section.listeningScript && (
                    <div className="lk-surface-alt p-4 space-y-2">
                      <h4 className="flex items-center gap-2 text-sm font-bold text-[var(--lk-text)]">
                        <Headphones className="h-4 w-4 text-[var(--lk-accent)]" aria-hidden="true" />
                        <LtrText>{section.listeningScript.title ?? 'Dialogue'}</LtrText>
                      </h4>
                      <div className="space-y-1 text-xs text-[var(--lk-muted)]">
                        {section.listeningScript.lines.map((line, i) => (
                          <LtrText key={i} as="p">
                            {line.speaker ? <strong>{line.speaker}: </strong> : null}
                            {line.text}
                          </LtrText>
                        ))}
                      </div>
                    </div>
                  )}

                  {section.readingText && (
                    <div className="lk-surface-alt p-4 space-y-2">
                      <h4 className="text-sm font-bold text-[var(--lk-text)]">
                        <LtrText>{section.readingText.title ?? 'Reading Text'}</LtrText>
                      </h4>
                      <LtrText as="p" className="text-xs leading-relaxed text-[var(--lk-muted)]">
                        {section.readingText.text}
                      </LtrText>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="lk-surface-alt p-4 space-y-2">
                  <h4 className="text-sm font-bold text-[var(--lk-text)]">{t.grammarHeading}</h4>
                  <ul className="space-y-1 text-xs text-[var(--lk-muted)]">
                    {section.grammarFocus.map((g) => (
                      <li key={g}>
                        <LtrText>• {g}</LtrText>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lk-surface-alt p-4 space-y-2">
                  <h4 className="text-sm font-bold text-[var(--lk-text)]">{t.functionsHeading}</h4>
                  <ul className="space-y-1 text-xs text-[var(--lk-muted)]">
                    {section.communicativeFunctions.map((fn) => (
                      <li key={fn}>
                        <LtrText>• {fn}</LtrText>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lk-surface-alt p-4 space-y-2">
                <h4 className="text-sm font-bold text-[var(--lk-text)]">{t.situationsHeading}</h4>
                {section.learningSituations.map((sit) => (
                  <div key={sit.id} className="text-xs leading-relaxed text-[var(--lk-muted)]">
                    <span className="font-semibold text-[var(--lk-text)]">
                      {uiLanguage === 'ar' ? sit.titleAr : sit.titleEn}:
                    </span>{' '}
                    <LtrText>{sit.objectiveEn}</LtrText>
                  </div>
                ))}
                <div className="pt-2 border-t border-[var(--lk-border)] text-xs text-[var(--lk-muted)]">
                  <span className="font-semibold text-[var(--lk-text)]">
                    {t.assessmentHeading}:{' '}
                  </span>
                  <LtrText>{section.formativeAssessment}</LtrText>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
