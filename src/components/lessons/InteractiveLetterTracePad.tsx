import { Check, Eraser, Eye, EyeOff, PenTool, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { HandwritingPractice, UiLanguage } from '../../types/curriculum';
import { LtrText } from '../common/LtrText';

interface InteractiveLetterTracePadProps {
  handwritingPractice: HandwritingPractice;
  uiLanguage: UiLanguage;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onPlaySuccess: () => void;
  t: TranslationDictionary;
}

const TRACE_INK_COLORS = [
  { id: 'blue', hex: '#2563EB', label: 'Blue' },
  { id: 'emerald', hex: '#059669', label: 'Green' },
  { id: 'slate', hex: '#0F172A', label: 'Ink' },
] as const;

export function InteractiveLetterTracePad({
  handwritingPractice,
  uiLanguage,
  onSpeak,
  onPlayTap,
  onPlaySuccess,
  t,
}: InteractiveLetterTracePadProps) {
  const letters = handwritingPractice.letters;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [inkHex, setInkHex] = useState<string>(TRACE_INK_COLORS[0].hex);
  const [hasStroke, setHasStroke] = useState(false);
  const [practicedLetters, setPracticedLetters] = useState<string[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const safeIdx = Math.min(selectedIdx, Math.max(0, letters.length - 1));
  const activeLetter = letters[safeIdx] ?? 'a';

  useEffect(() => {
    setSelectedIdx(0);
    setPracticedLetters([]);
    setHasStroke(false);
  }, [handwritingPractice]);

  const clearPad = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  }, []);

  useEffect(() => {
    clearPad();
  }, [activeLetter, clearPad]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkHex;
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    ctx.stroke();
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pt = getCanvasPoint(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkHex;
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleMarkPracticed = () => {
    if (!practicedLetters.includes(activeLetter)) {
      setPracticedLetters((prev) => [...prev, activeLetter]);
    }
    onPlaySuccess();
    if (safeIdx + 1 < letters.length) {
      const nextIdx = safeIdx + 1;
      setSelectedIdx(nextIdx);
      onSpeak(letters[nextIdx]);
    }
  };

  const familyTitle =
    uiLanguage === 'ar' && handwritingPractice.strokeFamilyNameAr
      ? handwritingPractice.strokeFamilyNameAr
      : handwritingPractice.strokeFamilyName;

  return (
    <div className="rounded-3xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[var(--lk-surface)] p-4 sm:p-5 shadow-[0_2px_0_0_rgba(148,163,184,0.16)] space-y-3.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--lk-text)]">
            <PenTool className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
            <span>{t.handwritingTraceTitle}</span>
          </div>
          <p className="text-xs font-semibold text-[var(--lk-muted)]">{familyTitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            onPlayTap();
            onSpeak(activeLetter);
          }}
          aria-label={`${t.listenBtn}: ${activeLetter}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF3FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:text-sky-400 cursor-pointer"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="text-xs text-[var(--lk-muted)]">{t.handwritingTapLetterHint}</p>

      {/* Letter Selector Row */}
      <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
        {letters.map((letter, idx) => {
          const active = idx === safeIdx;
          const done = practicedLetters.includes(letter);
          return (
            <button
              key={`${letter}-${idx}`}
              type="button"
              onClick={() => {
                onPlayTap();
                setSelectedIdx(idx);
                onSpeak(letter);
              }}
              className={`relative inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border px-3 text-base font-extrabold transition-all cursor-pointer ${
                active
                  ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-xs'
                  : done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] text-[var(--lk-text)] hover:border-[#2563EB]'
              }`}
            >
              <span>{letter}</span>
              {done && !active && (
                <Check className="ms-1 h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* 4-Line English Notebook Tracing Canvas */}
      <div
        dir="ltr"
        className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 select-none"
      >
        {/* Lined Ruling Overlay (Ascender / x-height / Baseline / Descender) */}
        <svg
          viewBox="0 0 420 180"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <line x1="0" y1="30" x2="420" y2="30" stroke="#CBD5E1" strokeWidth="1" strokeOpacity="0.65" />
          <line
            x1="0"
            y1="72"
            x2="420"
            y2="72"
            stroke="#60A5FA"
            strokeWidth="1.25"
            strokeDasharray="6 5"
            strokeOpacity="0.8"
          />
          <line x1="0" y1="126" x2="420" y2="126" stroke="#2563EB" strokeWidth="1.5" strokeOpacity="0.55" />
          <line x1="0" y1="158" x2="420" y2="158" stroke="#CBD5E1" strokeWidth="1" strokeOpacity="0.65" />
        </svg>

        {/* Faint Script Ghost Letter Guide */}
        {showGuide && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-sans text-[112px] font-bold leading-none text-slate-300/75 dark:text-slate-600/60"
          >
            {activeLetter}
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={420}
          height={180}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 block h-44 w-full touch-none cursor-crosshair"
        />
      </div>

      {/* Controls: Ink Color + Guide Toggle + Clear + Practiced */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {TRACE_INK_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onPlayTap();
                setInkHex(c.hex);
              }}
              aria-label={c.label}
              className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                inkHex === c.hex
                  ? 'scale-110 border-slate-900 dark:border-white'
                  : 'border-white dark:border-slate-700'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}

          <button
            type="button"
            onClick={() => {
              onPlayTap();
              setShowGuide((prev) => !prev);
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] px-2.5 py-1 text-[11px] font-bold text-[var(--lk-text)] whitespace-nowrap cursor-pointer"
          >
            {showGuide ? (
              <Eye className="h-3.5 w-3.5 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-[var(--lk-muted)]" aria-hidden="true" />
            )}
            <span>{t.handwritingGuideLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onPlayTap();
              clearPad();
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] px-2.5 py-1 text-[11px] font-bold text-[var(--lk-text)] whitespace-nowrap cursor-pointer"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.handwritingClearBtn}</span>
          </button>
        </div>

        <button
          type="button"
          disabled={!hasStroke && !practicedLetters.includes(activeLetter)}
          onClick={handleMarkPracticed}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-45 px-3 py-1.5 text-xs font-extrabold text-white whitespace-nowrap transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.handwritingPracticedBtn}</span>
        </button>
      </div>

      {/* Optional Sample Words from Textbook */}
      {handwritingPractice.sampleWords && handwritingPractice.sampleWords.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 dark:border-slate-700/70 pt-2.5">
          {handwritingPractice.sampleWords.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => onSpeak(word)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[var(--lk-surface-alt)] px-2.5 py-1 text-xs font-bold text-[var(--lk-text)] hover:border-[#2563EB] cursor-pointer"
            >
              <Volume2 className="h-3 w-3 text-[#2563EB] dark:text-sky-400" aria-hidden="true" />
              <LtrText>{word}</LtrText>
            </button>
          ))}
        </div>
      )}

      {handwritingPractice.guideNote && (
        <LtrText as="p" className="text-[11px] leading-relaxed text-[var(--lk-muted)]">
          {handwritingPractice.guideNote}
        </LtrText>
      )}
    </div>
  );
}
