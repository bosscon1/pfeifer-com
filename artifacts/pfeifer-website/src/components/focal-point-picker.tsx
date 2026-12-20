import { useRef, useState, type PointerEvent } from "react";
import { Crosshair, Monitor, RotateCcw, Smartphone } from "lucide-react";

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function FocalPointPicker({
  src,
  alt,
  focusX,
  focusY,
  onChange,
  aspect = "4/3",
  overlay,
  showViewportToggle = false,
  disabled = false,
}: {
  src: string;
  alt: string;
  focusX: number;
  focusY: number;
  onChange: (next: { focusX: number; focusY: number }) => void;
  aspect?: "banner" | "16/9" | "4/3" | "1/1";
  overlay?: number;
  showViewportToggle?: boolean;
  disabled?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  function updateFromPointer(e: PointerEvent<HTMLDivElement>) {
    const el = frameRef.current;
    if (!el || disabled) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onChange({ focusX: clampPercent(x), focusY: clampPercent(y) });
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (disabled) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    updateFromPointer(e);
  }

  function handlePointerEnd(e: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  const isCentered = focusX === 50 && focusY === 50;
  const wash = typeof overlay === "number" ? Math.max(0, Math.min(80, overlay)) / 100 : 0;

  const previewClass =
    showViewportToggle && viewport === "mobile"
      ? "mx-auto aspect-[4/5] w-44"
      : aspect === "banner"
        ? "aspect-[16/7] w-full"
        : aspect === "16/9"
          ? "aspect-video w-full"
          : aspect === "1/1"
            ? "mx-auto aspect-square w-48"
            : "aspect-[4/3] w-full";

  return (
    <div className="space-y-2.5 border border-line bg-cream/40 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
          <Crosshair className="size-3.5 text-pfeifer" />
          <span>Focal point</span>
          <span className="font-mono text-[11px] font-normal text-muted">
            {focusX}% × {focusY}%
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {showViewportToggle ? (
            <div className="inline-flex border border-line bg-paper">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`inline-flex items-center gap-1 px-2 py-1 font-sans text-[11px] font-semibold ${
                  viewport === "desktop" ? "bg-pfeifer text-paper" : "text-muted hover:text-ink"
                }`}
              >
                <Monitor className="size-3" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`inline-flex items-center gap-1 px-2 py-1 font-sans text-[11px] font-semibold ${
                  viewport === "mobile" ? "bg-pfeifer text-paper" : "text-muted hover:text-ink"
                }`}
              >
                <Smartphone className="size-3" />
                Mobile
              </button>
            </div>
          ) : null}

          <button
            type="button"
            disabled={disabled || isCentered}
            onClick={() => onChange({ focusX: 50, focusY: 50 })}
            className="inline-flex items-center gap-1 border border-line bg-paper px-2 py-1 font-sans text-[11px] font-semibold text-ink hover:bg-cream disabled:opacity-40"
          >
            <RotateCcw className="size-3" />
            Center
          </button>
        </div>
      </div>

      <p className="text-[11px] text-muted">
        Click or drag anywhere on the preview to keep that subject centered when the site crops for
        different screen sizes.
      </p>

      <div
        ref={frameRef}
        role="slider"
        aria-label="Photo focal point"
        aria-valuetext={`Horizontal ${focusX} percent, vertical ${focusY} percent`}
        tabIndex={disabled ? -1 : 0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={(e) => {
          if (disabled) return;
          const step = e.shiftKey ? 10 : 5;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            onChange({ focusX: clampPercent(focusX - step), focusY });
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            onChange({ focusX: clampPercent(focusX + step), focusY });
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            onChange({ focusX, focusY: clampPercent(focusY - step) });
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            onChange({ focusX, focusY: clampPercent(focusY + step) });
          }
        }}
        className={`relative cursor-crosshair overflow-hidden border border-line bg-charcoal select-none touch-none ${previewClass}`}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{ objectPosition: `${focusX}% ${focusY}%` }}
          className="pointer-events-none size-full object-cover"
        />
        {wash > 0 ? (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: `rgba(28, 31, 36, ${wash})` }}
          />
        ) : null}
        <div
          aria-hidden="true"
          style={{ left: `${focusX}%`, top: `${focusY}%` }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        >
          <span className="flex size-7 items-center justify-center rounded-full border-2 border-paper bg-pfeifer/85 shadow-md ring-2 ring-charcoal/50">
            <span className="size-1.5 rounded-full bg-paper" />
          </span>
        </div>
      </div>
    </div>
  );
}
