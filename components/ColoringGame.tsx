"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  COLORING_H,
  COLORING_PICTURES,
  COLORING_W,
} from "@/lib/coloring-pictures";

/** 32 colors — basics for mixing, neutrals, and bright hues */
const PALETTE = [
  "#1c1917",
  "#44403c",
  "#78716c",
  "#a8a29e",
  "#d6d3d1",
  "#fafaf9",
  "#fef2f2",
  "#fecaca",
  "#f43f5e",
  "#9f1239",
  "#ffedd5",
  "#fb923c",
  "#ea580c",
  "#fef9c3",
  "#facc15",
  "#ca8a04",
  "#ecfccb",
  "#84cc16",
  "#15803d",
  "#d1fae5",
  "#34d399",
  "#047857",
  "#cffafe",
  "#22d3ee",
  "#0e7490",
  "#dbeafe",
  "#60a5fa",
  "#1d4ed8",
  "#ede9fe",
  "#a78bfa",
  "#6b21a8",
  "#fce7f3",
  "#f472b6",
  "#be185d",
] as const;

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h[0]! + h[0]! + h[1]! + h[1]! + h[2]! + h[2]! : h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Draw messy “bristle” dabs along a segment */
function paintBrushSegment(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  colorHex: string,
  brushRadius: number,
  strength: number,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const step = Math.max(1.5, brushRadius * 0.22);
  const steps = Math.max(1, Math.ceil(dist / step));
  const bristleCount = Math.min(22, Math.max(6, Math.round(6 + brushRadius * 0.55)));

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + dx * t;
    const y = y0 + dy * t;
    for (let b = 0; b < bristleCount; b++) {
      const jitterX = (Math.random() - 0.5) * brushRadius * 1.35;
      const jitterY = (Math.random() - 0.5) * brushRadius * 1.35;
      const dotR = brushRadius * (0.12 + Math.random() * 0.42);
      const alpha = strength * (0.28 + Math.random() * 0.62);
      ctx.fillStyle = hexToRgba(colorHex, Math.min(1, alpha));
      ctx.beginPath();
      ctx.arc(x + jitterX, y + jitterY, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Thin pencil stroke — clean line, uses + crosshair in UI */
function paintPencilSegment(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  colorHex: string,
  brushRadius: number,
  strength: number,
) {
  const lineW = Math.max(0.9, brushRadius * 0.22);
  ctx.save();
  ctx.strokeStyle = colorHex;
  ctx.globalAlpha = Math.min(1, strength * 0.92);
  ctx.lineWidth = lineW;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
}

function preparePaintLayer(
  ctx: CanvasRenderingContext2D,
  paperColor: string,
) {
  ctx.fillStyle = paperColor;
  ctx.fillRect(0, 0, COLORING_W, COLORING_H);
}

function setupCanvasHiDpi(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  canvas.width = Math.round(COLORING_W * dpr);
  canvas.height = Math.round(COLORING_H * dpr);
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const PAPER = "#f0f9ff";

const PAINTING_TIPS = [
  "Drag slowly — paint builds up like real brush strokes, it doesn’t flood the whole shape at once.",
  "Start with a light hand: use low “paint strength” and go over the same spot again to make it darker.",
  "Big brush for sky and grass, small brush for windows — pencil (✛) is best for thin lines and edges.",
  "Layer two colors on top of each other to “mix” them a little, like watercolors.",
  "Scribbles and messy strokes are OK — that’s how painting practice works.",
];

type Tool = "brush" | "pencil";

export function ColoringGame() {
  const paintRef = useRef<HTMLCanvasElement>(null);
  const outlineRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [pictureIndex, setPictureIndex] = useState(0);
  const [tool, setTool] = useState<Tool>("brush");
  const [color, setColor] = useState<string>(PALETTE[20]!);
  const [brushSize, setBrushSize] = useState(18);
  const [strength, setStrength] = useState(0.55);
  const [showTips, setShowTips] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);

  /** Normalized 0–1 position inside the stage for ✛ crosshair (pencil) */
  const [crosshair, setCrosshair] = useState<{ nx: number; ny: number } | null>(
    null,
  );

  const paintingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);

  const picture = COLORING_PICTURES[pictureIndex] ?? COLORING_PICTURES[0]!;

  const redrawOutline = useCallback(() => {
    const outlineEl = outlineRef.current;
    if (!outlineEl) return;
    const oCtx = outlineEl.getContext("2d");
    if (!oCtx) return;
    setupCanvasHiDpi(outlineEl, oCtx);
    picture.draw(oCtx);
  }, [picture]);

  const redrawPaintPaper = useCallback(() => {
    const paintEl = paintRef.current;
    if (!paintEl) return;
    const pCtx = paintEl.getContext("2d");
    if (!pCtx) return;
    setupCanvasHiDpi(paintEl, pCtx);
    preparePaintLayer(pCtx, PAPER);
  }, []);

  const initLayers = useCallback(() => {
    redrawPaintPaper();
    redrawOutline();
  }, [redrawPaintPaper, redrawOutline]);

  useEffect(() => {
    initLayers();
    setStrokeCount(0);
  }, [initLayers, pictureIndex]);

  const getLocalCoords = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = paintRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * COLORING_W,
      y: ((e.clientY - rect.top) / rect.height) * COLORING_H,
    };
  }, []);

  const updateCrosshairFromEvent = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      setCrosshair({ nx, ny });
    },
    [],
  );

  const paintSegment = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      x0: number,
      y0: number,
      x1: number,
      y1: number,
    ) => {
      if (tool === "pencil") {
        paintPencilSegment(ctx, x0, y0, x1, y1, color, brushSize, strength);
      } else {
        paintBrushSegment(ctx, x0, y0, x1, y1, color, brushSize, strength);
      }
    },
    [tool, color, brushSize, strength],
  );

  const drawStrokeTo = useCallback(
    (x: number, y: number) => {
      const canvas = paintRef.current;
      const last = lastRef.current;
      if (!canvas || !last) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      paintSegment(ctx, last.x, last.y, x, y);
      lastRef.current = { x, y };
      setStrokeCount((n) => n + 1);
    },
    [paintSegment],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    updateCrosshairFromEvent(e);
    const pt = getLocalCoords(e);
    if (!pt) return;
    (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
    paintingRef.current = true;
    lastRef.current = pt;
    const canvas = paintRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintSegment(ctx, pt.x, pt.y, pt.x, pt.y);
    setStrokeCount((n) => n + 1);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updateCrosshairFromEvent(e);
    if (!paintingRef.current) return;
    const pt = getLocalCoords(e);
    if (!pt) return;
    drawStrokeTo(pt.x, pt.y);
  };

  const endPaint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      (e.currentTarget as HTMLCanvasElement).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    paintingRef.current = false;
    lastRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = paintRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    preparePaintLayer(ctx, PAPER);
    setStrokeCount(0);
  };

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="rounded-3xl border-2 border-white/90 bg-white/90 p-4 shadow-lg backdrop-blur-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-fredoka text-lg font-bold text-violet-950 sm:text-xl">
              Paint &amp; pencil
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-violet-900/85">
              Pick a coloring page ({COLORING_PICTURES.length} pictures). Use the
              brush for soft, scribbly paint — or the pencil with a{" "}
              <span className="font-semibold">✛</span> cross to draw neat lines.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTips((v) => !v)}
            className="shrink-0 rounded-xl border-2 border-violet-200 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900 hover:bg-violet-100"
          >
            {showTips ? "Hide tips" : "Show painting tips"}
          </button>
        </div>

        <label className="mt-4 block text-sm font-semibold text-violet-900">
          Coloring picture
          <select
            value={pictureIndex}
            onChange={(e) => setPictureIndex(Number(e.target.value))}
            className="mt-1 w-full max-w-md rounded-xl border-2 border-violet-200 bg-white px-3 py-2 font-fredoka text-violet-950"
          >
            {COLORING_PICTURES.map((p, i) => (
              <option key={p.id} value={i}>
                {i + 1}. {p.title}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs font-normal text-violet-700/80">
            Changing the picture clears your paint so you can start fresh.
          </span>
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="mr-1 self-center text-sm font-semibold text-violet-900">
            Tool:
          </span>
          <button
            type="button"
            onClick={() => setTool("brush")}
            className={[
              "rounded-xl border-2 px-4 py-2 text-sm font-semibold transition",
              tool === "brush"
                ? "border-violet-600 bg-violet-600 text-white"
                : "border-violet-200 bg-white text-violet-900 hover:bg-violet-50",
            ].join(" ")}
          >
            Brush
          </button>
          <button
            type="button"
            onClick={() => setTool("pencil")}
            aria-label="Pencil with plus crosshair"
            className={[
              "inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-semibold transition",
              tool === "pencil"
                ? "border-violet-600 bg-violet-600 text-white"
                : "border-violet-200 bg-white text-violet-900 hover:bg-violet-50",
            ].join(" ")}
          >
            <span className="relative inline-flex h-5 w-5 items-center justify-center">
              <span className="absolute h-3.5 w-0.5 rounded-full bg-current opacity-90" />
              <span className="absolute h-0.5 w-3.5 rounded-full bg-current opacity-90" />
            </span>
            Pencil (✛)
          </button>
        </div>

        {showTips && (
          <ul className="mt-4 list-inside list-disc space-y-1 rounded-2xl bg-violet-50/80 p-4 text-sm text-violet-900/90">
            {PAINTING_TIPS.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        )}

        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-violet-800/70">
          {PALETTE.length} colors — tap a swatch
        </p>
        <div className="mt-2 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pr-1 sm:max-h-none">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Paint color ${c}`}
              onClick={() => setColor(c)}
              className={[
                "h-8 w-8 shrink-0 rounded-full border-2 sm:h-9 sm:w-9",
                color === c
                  ? "scale-110 border-violet-800 ring-2 ring-violet-400 ring-offset-2 ring-offset-white"
                  : "border-white/80 shadow-sm",
              ].join(" ")}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-violet-900">
            Brush / pencil size
            <input
              type="range"
              min={4}
              max={42}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="mt-1 w-full accent-violet-600"
            />
            <span className="text-xs font-normal text-violet-700/80">
              {brushSize}px — thin for details
            </span>
          </label>
          <label className="block text-sm font-semibold text-violet-900">
            Paint strength (layers)
            <input
              type="range"
              min={15}
              max={100}
              value={Math.round(strength * 100)}
              onChange={(e) => setStrength(Number(e.target.value) / 100)}
              className="mt-1 w-full accent-fuchsia-600"
            />
            <span className="text-xs font-normal text-violet-700/80">
              Low = soft wash · High = darker, faster
            </span>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={clearCanvas}
            className="rounded-xl border-2 border-violet-300 bg-white px-4 py-2 text-sm font-semibold text-violet-900 hover:bg-violet-50"
          >
            Clear &amp; new paper
          </button>
          <span className="text-sm text-violet-800/75">
            Strokes: ~{strokeCount}
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border-2 border-white/90 bg-white/95 p-3 shadow-xl sm:p-4">
        <div
          ref={stageRef}
          className="relative mx-auto w-full max-w-[720px] overflow-hidden rounded-xl bg-stone-200/40 shadow-inner"
          style={{ aspectRatio: `${COLORING_W} / ${COLORING_H}` }}
          onPointerLeave={() => setCrosshair(null)}
        >
          <canvas
            ref={paintRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endPaint}
            onPointerCancel={endPaint}
            onPointerLeave={(e) => {
              if (paintingRef.current) endPaint(e);
            }}
            className={[
              "absolute inset-0 z-0 h-full w-full touch-none",
              tool === "pencil" ? "cursor-none" : "cursor-crosshair",
            ].join(" ")}
          />
          <canvas
            ref={outlineRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {tool === "pencil" && crosshair && (
            <div
              className="pointer-events-none absolute z-20"
              style={{
                left: `${crosshair.nx * 100}%`,
                top: `${crosshair.ny * 100}%`,
                transform: "translate(-50%, -50%)",
              }}
              aria-hidden
            >
              <div className="relative h-7 w-7">
                <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 rounded-full bg-violet-900 shadow-sm ring-1 ring-white/90" />
                <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-full bg-violet-900 shadow-sm ring-1 ring-white/90" />
              </div>
            </div>
          )}
        </div>
        <p className="mt-2 text-center text-xs text-violet-800/65">
          Lines stay on top. With pencil, follow the <strong>✛</strong> cross.
        </p>
      </div>
    </div>
  );
}
