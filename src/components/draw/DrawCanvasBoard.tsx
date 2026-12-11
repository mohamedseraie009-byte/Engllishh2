import {
  Eraser,
  Maximize2,
  Minimize2,
  PaintBucket,
  Paintbrush,
  Palette,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { speechService } from '../../services/speechService';
import type { UiLanguage } from '../../types/curriculum';
import {
  DRAW_COLOR_PALETTE,
  floodFillCanvas,
  renderBlankCanvas,
  renderGuidedTemplate,
  renderScenePrompt,
  type GuidedColorChallenge,
  type PictureDescriptionScene,
} from './drawTemplates';

export type DrawToolMode = 'brush' | 'fill' | 'eraser';

export interface DrawCanvasHandle {
  exportPngBase64: () => string;
  getContext: () => CanvasRenderingContext2D | null;
  hasContent: () => boolean;
  undo: () => void;
  clear: () => void;
  drawSvgOnCanvas: (svgMarkup: string) => Promise<boolean>;
}

interface DrawCanvasBoardProps {
  uiLanguage: UiLanguage;
  mode: 'guided_color' | 'free_draw' | 'describe_picture';
  guidedChallengeId?: GuidedColorChallenge['id'];
  scenePromptId?: PictureDescriptionScene['id'];
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  extraTopControls?: React.ReactNode;
  onSpeak: (text: string) => void;
  onPlayTap: () => void;
  onStrokeStart?: () => void;
  onStrokeEnd?: (hasContent: boolean) => void;
  onCanvasCleared?: () => void;
  t: TranslationDictionary;
}

const BRUSH_SIZE_PRESETS = [3, 7, 12, 20, 30] as const;

export const DrawCanvasBoard = forwardRef<DrawCanvasHandle, DrawCanvasBoardProps>(
  function DrawCanvasBoard(
    {
      uiLanguage,
      mode,
      guidedChallengeId = 'apple',
      scenePromptId = 'classroom',
      isFullscreen = true,
      onToggleFullscreen,
      extraTopControls,
      onSpeak,
      onPlayTap,
      onStrokeStart,
      onStrokeEnd,
      onCanvasCleared,
      t,
    },
    ref
  ) {
    const stageRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

    // GPU-only offscreen canvas snapshots avoid slow synchronous getImageData stalls on pointerDown
    const historyRef = useRef<HTMLCanvasElement[]>([]);
    const isDrawingRef = useRef(false);
    const lastPosRef = useRef<{ x: number; y: number } | null>(null);
    const lastMidRef = useRef<{ x: number; y: number } | null>(null);
    const cachedRectRef = useRef<DOMRect | null>(null);
    const hasDrawnRef = useRef(false);

    const [tool, setTool] = useState<DrawToolMode>(mode === 'guided_color' ? 'fill' : 'brush');
    const [selectedHex, setSelectedHex] = useState<string>(DRAW_COLOR_PALETTE[0].hex);
    const [brushSize, setBrushSize] = useState<number>(8);
    const [canUndo, setCanUndo] = useState(false);

    const getCtx = useCallback((): CanvasRenderingContext2D | null => {
      if (ctxRef.current && ctxRef.current.canvas === canvasRef.current) {
        return ctxRef.current;
      }
      const canvas = canvasRef.current;
      if (!canvas) return null;
      // Do NOT set willReadFrequently: true so the browser keeps full GPU hardware acceleration
      const ctx = canvas.getContext('2d');
      ctxRef.current = ctx;
      return ctx;
    }, []);

    const pushHistorySnapshot = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas || canvas.width === 0 || canvas.height === 0) return;
      const snap = document.createElement('canvas');
      snap.width = canvas.width;
      snap.height = canvas.height;
      const snapCtx = snap.getContext('2d');
      if (!snapCtx) return;
      snapCtx.drawImage(canvas, 0, 0);
      historyRef.current = [...historyRef.current.slice(-14), snap];
      setCanUndo(true);
    }, []);

    const initCanvasContent = useCallback(() => {
      const canvas = canvasRef.current;
      const ctx = getCtx();
      if (!canvas || !ctx) return;

      if (mode === 'guided_color') {
        renderGuidedTemplate(ctx, canvas.width, canvas.height, guidedChallengeId);
      } else if (mode === 'describe_picture') {
        renderScenePrompt(ctx, canvas.width, canvas.height, scenePromptId);
      } else {
        renderBlankCanvas(ctx, canvas.width, canvas.height);
      }

      historyRef.current = [];
      hasDrawnRef.current = false;
      setCanUndo(false);
    }, [getCtx, guidedChallengeId, mode, scenePromptId]);

    const handleUndo = useCallback(() => {
      if (historyRef.current.length === 0) return;
      onPlayTap();
      const canvas = canvasRef.current;
      const ctx = getCtx();
      if (!canvas || !ctx) return;

      const last = historyRef.current[historyRef.current.length - 1];
      historyRef.current = historyRef.current.slice(0, -1);

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(last, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      const remaining = historyRef.current.length > 0;
      hasDrawnRef.current = remaining;
      setCanUndo(remaining);
      if (remaining) {
        onStrokeEnd?.(true);
      } else {
        onCanvasCleared?.();
      }
    }, [getCtx, onCanvasCleared, onPlayTap, onStrokeEnd]);

    useImperativeHandle(
      ref,
      () => ({
        exportPngBase64: () => {
          const canvas = canvasRef.current;
          if (!canvas) return '';
          return canvas.toDataURL('image/png');
        },
        getContext: () => getCtx(),
        hasContent: () => hasDrawnRef.current || historyRef.current.length > 0,
        undo: handleUndo,
        clear: () => {
          initCanvasContent();
          onCanvasCleared?.();
        },
        drawSvgOnCanvas: (svgMarkup: string) => {
          return new Promise<boolean>((resolve) => {
            const canvas = canvasRef.current;
            const ctx = getCtx();
            if (!canvas || !ctx || !svgMarkup.trim()) {
              resolve(false);
              return;
            }

            pushHistorySnapshot();
            const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const img = new Image();

            img.onload = () => {
              ctx.save();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              // Fit 560x360 artwork harmoniously inside the full-screen canvas
              const scale = Math.max(canvas.width / 560, canvas.height / 360);
              const drawW = 560 * scale;
              const drawH = 360 * scale;
              const dx = (canvas.width - drawW) / 2;
              const dy = (canvas.height - drawH) / 2;
              ctx.drawImage(img, dx, dy, drawW, drawH);
              ctx.restore();
              hasDrawnRef.current = true;
              URL.revokeObjectURL(url);
              resolve(true);
            };

            img.onerror = () => {
              historyRef.current = historyRef.current.slice(0, -1);
              setCanUndo(historyRef.current.length > 0);
              URL.revokeObjectURL(url);
              resolve(false);
            };

            img.src = url;
          });
        },
      }),
      [getCtx, handleUndo, initCanvasContent, onCanvasCleared, pushHistorySnapshot]
    );

    // Responsive edge-to-edge backing buffer sized to container while preserving strokes across resizes
    useEffect(() => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!stage || !canvas) return;

      const syncCanvasSize = () => {
        const rect = stage.getBoundingClientRect();
        if (rect.width < 20 || rect.height < 20) return;

        // Cap longest edge around 960px so drawing stays buttery 60-120fps & PNG upload is light
        const dprCap = Math.min(window.devicePixelRatio || 1, 1.5);
        const rawW = rect.width * dprCap;
        const rawH = rect.height * dprCap;
        const scale = Math.min(1, 960 / Math.max(rawW, rawH));
        const targetW = Math.max(320, Math.round(rawW * scale));
        const targetH = Math.max(220, Math.round(rawH * scale));

        if (canvas.width === targetW && canvas.height === targetH) return;

        let prevSnap: HTMLCanvasElement | null = null;
        if (hasDrawnRef.current && canvas.width > 0 && canvas.height > 0) {
          prevSnap = document.createElement('canvas');
          prevSnap.width = canvas.width;
          prevSnap.height = canvas.height;
          prevSnap.getContext('2d')?.drawImage(canvas, 0, 0);
        }

        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = getCtx();
        if (!ctx) return;

        if (prevSnap) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
          const fit = Math.min(targetW / prevSnap.width, targetH / prevSnap.height);
          const dw = prevSnap.width * fit;
          const dh = prevSnap.height * fit;
          ctx.drawImage(prevSnap, (targetW - dw) / 2, (targetH - dh) / 2, dw, dh);
        } else {
          initCanvasContent();
        }
      };

      syncCanvasSize();
      const ro = new ResizeObserver(syncCanvasSize);
      ro.observe(stage);
      return () => ro.disconnect();
    }, [getCtx, initCanvasContent]);

    useEffect(() => {
      setTool(mode === 'guided_color' ? 'fill' : 'brush');
      initCanvasContent();
    }, [mode, guidedChallengeId, scenePromptId, initCanvasContent]);

    const toCanvasPoint = (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      const rect = cachedRectRef.current ?? canvas?.getBoundingClientRect();
      if (!canvas || !rect || rect.width === 0 || rect.height === 0) {
        return { x: 0, y: 0 };
      }
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      speechService.unlockTts();

      const canvas = canvasRef.current;
      const ctx = getCtx();
      if (!ctx || !canvas) return;

      cachedRectRef.current = canvas.getBoundingClientRect();
      onStrokeStart?.();
      const pos = toCanvasPoint(e.clientX, e.clientY);

      if (tool === 'fill') {
        pushHistorySnapshot();
        const filled = floodFillCanvas(ctx, pos.x, pos.y, selectedHex);
        if (!filled) {
          historyRef.current = historyRef.current.slice(0, -1);
          setCanUndo(historyRef.current.length > 0);
        } else {
          hasDrawnRef.current = true;
          onStrokeEnd?.(true);
        }
        return;
      }

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic pointers
      }
      pushHistorySnapshot();
      isDrawingRef.current = true;
      hasDrawnRef.current = true;
      lastPosRef.current = pos;
      lastMidRef.current = pos;

      const strokeColor = tool === 'eraser' ? '#ffffff' : selectedHex;
      const strokeWidth = tool === 'eraser' ? Math.max(26, brushSize * 2.5) : brushSize;

      // Configure context once per stroke for zero-overhead pointermove rendering
      ctx.strokeStyle = strokeColor;
      ctx.fillStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, strokeWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current || !lastPosRef.current || !lastMidRef.current) return;
      const ctx = getCtx();
      if (!ctx) return;

      const nativeEvt = e.nativeEvent as PointerEvent;
      const coalesced =
        typeof nativeEvt.getCoalescedEvents === 'function'
          ? nativeEvt.getCoalescedEvents()
          : null;
      const events = coalesced && coalesced.length > 0 ? coalesced : [nativeEvt];

      ctx.beginPath();
      ctx.moveTo(lastMidRef.current.x, lastMidRef.current.y);

      for (const evt of events) {
        const pt = toCanvasPoint(evt.clientX, evt.clientY);
        const mid = {
          x: (lastPosRef.current.x + pt.x) / 2,
          y: (lastPosRef.current.y + pt.y) / 2,
        };
        ctx.quadraticCurveTo(lastPosRef.current.x, lastPosRef.current.y, mid.x, mid.y);
        lastPosRef.current = pt;
        lastMidRef.current = mid;
      }

      ctx.stroke();
    };

    const finishStroke = (e?: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      const ctx = getCtx();
      if (ctx && lastPosRef.current && lastMidRef.current) {
        ctx.beginPath();
        ctx.moveTo(lastMidRef.current.x, lastMidRef.current.y);
        ctx.lineTo(lastPosRef.current.x, lastPosRef.current.y);
        ctx.stroke();
      }
      if (e) {
        try {
          if (canvasRef.current?.hasPointerCapture(e.pointerId)) {
            canvasRef.current.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
      }
      isDrawingRef.current = false;
      lastPosRef.current = null;
      lastMidRef.current = null;
      cachedRectRef.current = null;
      onStrokeEnd?.(hasDrawnRef.current || historyRef.current.length > 0);
    };

    const previewDotSize = Math.max(4, Math.min(18, Math.round(brushSize * 0.55)));
    const isPresetColor = DRAW_COLOR_PALETTE.some(
      (c) => c.hex.toLowerCase() === selectedHex.toLowerCase()
    );

    return (
      <div className="relative flex flex-1 min-h-0 flex-col gap-1.5">
        {/* Compact Sleek Mini Icon Toolbar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 px-0.5">
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-[var(--lk-surface)] p-1 shadow-2xs">
            <button
              type="button"
              title={t.drawToolBrush}
              aria-label={t.drawToolBrush}
              onClick={() => {
                onPlayTap();
                setTool('brush');
              }}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                tool === 'brush'
                  ? 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                  : 'text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)]'
              }`}
            >
              <Paintbrush className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              title={t.drawToolFill}
              aria-label={t.drawToolFill}
              onClick={() => {
                onPlayTap();
                setTool('fill');
              }}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                tool === 'fill'
                  ? 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)]'
                  : 'text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)]'
              }`}
            >
              <PaintBucket className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              title={t.drawToolEraser}
              aria-label={t.drawToolEraser}
              onClick={() => {
                onPlayTap();
                setTool('eraser');
              }}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                tool === 'eraser'
                  ? 'bg-rose-500 text-white'
                  : 'text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)]'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />

            <button
              type="button"
              disabled={!canUndo}
              title={t.gameUndoBtn}
              aria-label={t.gameUndoBtn}
              onClick={handleUndo}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              title={t.gameClearBtn}
              aria-label={t.gameClearBtn}
              onClick={() => {
                onPlayTap();
                initCanvasContent();
                onCanvasCleared?.();
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                title={isFullscreen ? t.drawExitFullscreenBtn : t.drawFullscreenBtn}
                aria-label={isFullscreen ? t.drawExitFullscreenBtn : t.drawFullscreenBtn}
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  isFullscreen
                    ? 'bg-[var(--lk-accent-soft)] text-[var(--lk-accent)]'
                    : 'text-[var(--lk-muted)] hover:bg-[var(--lk-surface-alt)]'
                }`}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          {extraTopControls && (
            <div className="flex flex-wrap items-center gap-1.5">{extraTopControls}</div>
          )}
        </div>

        {/* Edge-to-edge Full Drawing Paper Stage */}
        <div
          ref={stageRef}
          className="relative flex-1 min-h-[240px] w-full overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white shadow-xs"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="block h-full w-full touch-none cursor-crosshair select-none"
          />

          {/* Compact Floating Line Color & Stroke Size Dock anchored cleanly at bottom center */}
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center px-2">
            <div className="pointer-events-auto flex max-w-full flex-col gap-1.5 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/92 px-2.5 py-2 shadow-md backdrop-blur-xs">
              {/* Row 1: Stroke Size (الحجم) */}
              {tool !== 'fill' && (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="inline-block rounded-full border border-slate-900/15 dark:border-white/25 shrink-0"
                      style={{
                        width: previewDotSize,
                        height: previewDotSize,
                        backgroundColor: tool === 'eraser' ? '#f43f5e' : selectedHex,
                      }}
                    />
                    <span className="text-[11px] font-extrabold text-[var(--lk-muted)]">
                      {t.drawStrokeSizeLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {BRUSH_SIZE_PRESETS.map((sz) => {
                      const dotPx = Math.max(4, Math.min(14, Math.round(sz * 0.45)));
                      const active = brushSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          title={`${t.drawStrokeSizeLabel}: ${sz}px`}
                          aria-label={`${t.drawStrokeSizeLabel} ${sz}`}
                          onClick={() => {
                            onPlayTap();
                            setBrushSize(sz);
                          }}
                          className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                            active
                              ? 'border-[var(--lk-accent)] bg-[var(--lk-accent-soft)]'
                              : 'border-transparent hover:bg-[var(--lk-surface-alt)]'
                          }`}
                        >
                          <span
                            className="block rounded-full bg-[var(--lk-text)]"
                            style={{ width: dotPx, height: dotPx }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="range"
                    min={2}
                    max={36}
                    value={brushSize}
                    aria-label={t.drawStrokeSizeLabel}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-16 sm:w-24 accent-[var(--lk-accent)] cursor-pointer"
                  />

                  <span className="w-8 text-end font-mono-tabular text-[11px] font-bold text-[var(--lk-text)]">
                    {brushSize}px
                  </span>
                </div>
              )}

              {/* Row 2: Line Color (لون الخط) */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                <span className="shrink-0 text-[11px] font-extrabold text-[var(--lk-muted)] pe-1">
                  {t.drawStrokeColorLabel}
                </span>

                {DRAW_COLOR_PALETTE.map((swatch) => {
                  const active =
                    selectedHex.toLowerCase() === swatch.hex.toLowerCase() && tool !== 'eraser';
                  const label =
                    uiLanguage === 'ar'
                      ? swatch.nameAr
                      : uiLanguage === 'fr'
                        ? swatch.nameFr
                        : swatch.name;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      title={`${swatch.name} (${label})`}
                      aria-label={`${swatch.name} (${label})`}
                      onClick={() => {
                        setSelectedHex(swatch.hex);
                        if (tool === 'eraser') setTool('brush');
                        onSpeak(swatch.name);
                      }}
                      className={`h-6 w-6 shrink-0 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? 'scale-115 border-slate-900 dark:border-white ring-2 ring-[var(--lk-accent)] ring-offset-1'
                          : 'border-slate-900/15 hover:scale-110'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}

                {/* Custom Line Color Picker */}
                <label
                  title={t.drawCustomColorLabel}
                  aria-label={t.drawCustomColorLabel}
                  className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-transform cursor-pointer ${
                    !isPresetColor && tool !== 'eraser'
                      ? 'scale-115 border-slate-900 dark:border-white ring-2 ring-[var(--lk-accent)] ring-offset-1'
                      : 'border-slate-300 dark:border-slate-600 hover:scale-110'
                  }`}
                  style={{
                    background:
                      !isPresetColor && tool !== 'eraser'
                        ? selectedHex
                        : 'conic-gradient(#ef4444, #facc15, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)',
                  }}
                >
                  <Palette className="h-3 w-3 text-white drop-shadow-xs" aria-hidden="true" />
                  <input
                    type="color"
                    value={selectedHex}
                    aria-label={t.drawCustomColorLabel}
                    onChange={(e) => {
                      setSelectedHex(e.target.value);
                      if (tool === 'eraser') setTool('brush');
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
