import { responsiveImage } from "@/lib/responsive-image";
import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent, lazy, Suspense } from "react";
import { ChevronLeft, ChevronRight, Upload } from "lucide-react";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import {
  useInlinePhoto,
  useInlinePhotosManifest,
  useSetInlinePhotosManifest,
} from "@/components/inline-photos-provider";
import { useStaffSession } from "@/components/staff-admin-bar";
import {
  DEFAULT_SLIDER_POSITION,
  nextPositionForKey,
  positionFromClientX,
} from "@/lib/before-after";
import type { InlinePhotoAspect, InlinePhotoSlotId } from "@/lib/inline-photos";
import { withBase } from "@/lib/preview-base";

// Staff only, so visitors never download it.
const InlinePhotoSwapModal = lazy(() =>
  import("@/components/inline-photo-swap-modal").then((m) => ({ default: m.InlinePhotoSwapModal })),
);

export type BeforeAfterSlot = {
  slotId?: InlinePhotoSlotId;
  label: string;
  reference?: string;
};

function buildImageUrl(src: string, updatedAt?: string): string {
  const base = withBase(src);
  return updatedAt ? `${base}?v=${encodeURIComponent(updatedAt)}` : base;
}

export function BeforeAfterSlider({
  before,
  after,
  aspect = "4/3",
  className = "",
  gridClassName = "grid gap-4 sm:grid-cols-2",
  sliderClassName = "",
}: {
  before: BeforeAfterSlot;
  after: BeforeAfterSlot;
  aspect?: InlinePhotoAspect;
  className?: string;
  gridClassName?: string;
  sliderClassName?: string;
}) {
  const resolvedBefore = useInlinePhoto(before.slotId, before.label);
  const resolvedAfter = useInlinePhoto(after.slotId, after.label);
  const manifest = useInlinePhotosManifest();
  const setManifest = useSetInlinePhotosManifest();
  const staff = useStaffSession();

  const [position, setPosition] = useState(DEFAULT_SLIDER_POSITION);
  const [dragging, setDragging] = useState(false);
  const [swapSlotId, setSwapSlotId] = useState<InlinePhotoSlotId | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition(positionFromClientX(clientX, rect.left, rect.width));
  }, []);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable in synthetic events.
      }
      setDragging(true);
      updateFromClientX(event.clientX);
    },
    [updateFromClientX],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      updateFromClientX(event.clientX);
    },
    [dragging, updateFromClientX],
  );

  const handlePointerEnd = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    const next = nextPositionForKey(position, event.key, event.shiftKey);
    if (next === null) return;
    event.preventDefault();
    setPosition(next);
  }, [position]);

  if (!resolvedBefore || !resolvedAfter) {
    return (
      <div className={`${className} ${gridClassName}`.trim()}>
        <InlinePhotoPlaceholder
          slotId={before.slotId}
          label={before.label}
          reference={before.reference}
          aspect={aspect}
          className="my-0"
        />
        <InlinePhotoPlaceholder
          slotId={after.slotId}
          label={after.label}
          reference={after.reference}
          aspect={aspect}
          className="my-0"
        />
      </div>
    );
  }

  const aspectClass =
    aspect === "16/9"
      ? "aspect-video"
      : aspect === "1/1"
        ? "aspect-square"
        : "aspect-[4/3]";

  const beforeUrl = buildImageUrl(resolvedBefore.src, resolvedBefore.updatedAt);
  const afterUrl = buildImageUrl(resolvedAfter.src, resolvedAfter.updatedAt);
  const roundedPosition = Math.round(position);
  const canSwap = Boolean(staff && (before.slotId || after.slotId));

  return (
    <div className={`${className} ${sliderClassName}`.trim()}>
      <figure className="m-0">
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className={`relative w-full cursor-ew-resize overflow-hidden border border-line bg-cream/50 select-none touch-pan-y ${aspectClass}`}
        >
          {/* After photo (base layer, visible to the right of the divider) */}
          <img
            {...responsiveImage(afterUrl, "(min-width: 768px) 700px, 100vw")}
            loading="lazy"
            alt={resolvedAfter.alt || after.label}
            width={1200}
            height={900}
            decoding="async"
            draggable={false}
            style={{
              objectPosition: `${typeof resolvedAfter.focusX === "number" ? resolvedAfter.focusX : 50}% ${typeof resolvedAfter.focusY === "number" ? resolvedAfter.focusY : 50}%`,
            }}
            className="pointer-events-none size-full object-cover select-none"
          />

          {/* Before photo (clipped layer, visible to the left of the divider) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <img
              {...responsiveImage(beforeUrl, "(min-width: 768px) 700px, 100vw")}
              loading="lazy"
              alt={resolvedBefore.alt || before.label}
              width={1200}
              height={900}
              decoding="async"
              draggable={false}
              style={{
                objectPosition: `${typeof resolvedBefore.focusX === "number" ? resolvedBefore.focusX : 50}% ${typeof resolvedBefore.focusY === "number" ? resolvedBefore.focusY : 50}%`,
              }}
              className="pointer-events-none size-full object-cover select-none"
            />
          </div>

          {/* Corner labels */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-3 top-3 bg-charcoal/85 px-2.5 py-1 font-sans text-xs font-bold uppercase tracking-[0.14em] text-paper transition-opacity ${
              position < 14 ? "opacity-0" : "opacity-100"
            }`}
          >
            Before
          </span>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute right-3 top-3 bg-charcoal/85 px-2.5 py-1 font-sans text-xs font-bold uppercase tracking-[0.14em] text-paper transition-opacity ${
              position > 86 ? "opacity-0" : "opacity-100"
            }`}
          >
            After
          </span>

          {/* Vertical divider line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-paper shadow-[0_0_8px_rgba(0,0,0,0.45)]"
            style={{ left: `${position}%` }}
          />

          {/* Centered diamond-shaped slider handle */}
          <div
            role="slider"
            tabIndex={0}
            aria-label={`Before and after comparison: ${before.label} vs ${after.label}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={roundedPosition}
            aria-valuetext={`${roundedPosition}% before, ${100 - roundedPosition}% after`}
            onKeyDown={handleKeyDown}
            style={{ left: `${position}%` }}
            className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2 touch-none focus-visible:outline-none"
          >
            <div
              className={`flex size-11 rotate-45 items-center justify-center border-2 border-paper bg-pfeifer text-paper shadow-md transition-transform group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-pfeifer group-focus-visible:ring-offset-2 ${
                dragging ? "scale-105 bg-pfeifer-dark" : ""
              }`}
            >
              <span className="-rotate-45 flex items-center justify-center gap-0.5" aria-hidden="true">
                <ChevronLeft className="size-4 -mr-0.5" />
                <ChevronRight className="size-4 -ml-0.5" />
              </span>
            </div>
          </div>
        </div>
        <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>Drag the diamond slider or use left and right arrow keys to compare before and after.</span>
          {canSwap ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              {before.slotId ? (
                <button
                  type="button"
                  onClick={() => setSwapSlotId(before.slotId ?? null)}
                  className="inline-flex min-h-8 items-center gap-1.5 bg-charcoal/90 px-2.5 font-sans text-[11px] font-semibold uppercase tracking-wide text-paper transition-colors hover:bg-pfeifer"
                >
                  <Upload className="size-3" />
                  Swap before
                </button>
              ) : null}
              {after.slotId ? (
                <button
                  type="button"
                  onClick={() => setSwapSlotId(after.slotId ?? null)}
                  className="inline-flex min-h-8 items-center gap-1.5 bg-charcoal/90 px-2.5 font-sans text-[11px] font-semibold uppercase tracking-wide text-paper transition-colors hover:bg-pfeifer"
                >
                  <Upload className="size-3" />
                  Swap after
                </button>
              ) : null}
            </span>
          ) : null}
        </figcaption>
      </figure>

      {swapSlotId ? (
        <Suspense>
        <InlinePhotoSwapModal
          slotId={swapSlotId}
          fallbackLabel={swapSlotId === before.slotId ? before.label : after.label}
          fallbackAspect={aspect}
          manifest={manifest}
          onUpdated={setManifest}
          onClose={() => setSwapSlotId(null)}
        />
        </Suspense>
      ) : null}
    </div>
  );
}
