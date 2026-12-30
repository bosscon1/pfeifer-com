import { useState } from "react";
import { ImageIcon, Upload } from "lucide-react";
import { InlinePhotoSwapModal } from "@/components/inline-photo-swap-modal";
import {
  useInlinePhoto,
  useInlinePhotosManifest,
  useSetInlinePhotosManifest,
} from "@/components/inline-photos-provider";
import { useStaffSession } from "@/components/staff-admin-bar";
import type { InlinePhotoAspect, InlinePhotoSlotId } from "@/lib/inline-photos";
import { withBase } from "@/lib/preview-base";

export function InlinePhotoPlaceholder({
  slotId,
  label,
  reference,
  fallbackSrc,
  aspect = "4/3",
  className = "",
}: {
  slotId?: InlinePhotoSlotId;
  label: string;
  reference?: string;
  fallbackSrc?: string;
  aspect?: InlinePhotoAspect;
  className?: string;
}) {
  const resolved = useInlinePhoto(slotId, label);
  const manifest = useInlinePhotosManifest();
  const setManifest = useSetInlinePhotosManifest();
  const staff = useStaffSession();
  const [swapOpen, setSwapOpen] = useState(false);

  const aspectClass =
    aspect === "16/9"
      ? "aspect-video"
      : aspect === "1/1"
        ? "aspect-square"
        : "aspect-[4/3]";

  const canSwap = Boolean(staff && slotId);

  if (resolved || fallbackSrc) {
    const imgUrl = resolved?.updatedAt
      ? `${withBase(resolved.src)}?v=${encodeURIComponent(resolved.updatedAt)}`
      : withBase(resolved?.src ?? fallbackSrc!);

    const focusX = typeof resolved?.focusX === "number" ? resolved.focusX : 50;
    const focusY = typeof resolved?.focusY === "number" ? resolved.focusY : 50;

    return (
      <>
        <figure
          className={`group relative my-6 overflow-hidden border border-line bg-cream/50 ${aspectClass} ${className}`}
        >
          <img
            src={imgUrl}
            alt={resolved?.alt || label}
            width={1200}
            height={aspect === "16/9" ? 675 : aspect === "1/1" ? 1200 : 900}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: `${focusX}% ${focusY}%` }}
            className="size-full object-cover"
          />
          {canSwap ? (
            <button
              type="button"
              onClick={() => setSwapOpen(true)}
              className="absolute right-3 top-3 inline-flex min-h-9 items-center gap-1.5 bg-charcoal/90 px-3 font-sans text-xs font-semibold uppercase tracking-wide text-paper shadow-sm transition-colors hover:bg-pfeifer"
            >
              <Upload className="size-3.5" />
              Swap photo
            </button>
          ) : null}
        </figure>
        {swapOpen && slotId ? (
          <InlinePhotoSwapModal
            slotId={slotId}
            manifest={manifest}
            onUpdated={setManifest}
            onClose={() => setSwapOpen(false)}
            fallbackLabel={label}
            fallbackReference={reference}
            fallbackAspect={aspect}
          />
        ) : null}
      </>
    );
  }

  // Visitors and search engines never see an empty box; staff still do, to fill it.
  if (!staff) return null;

  return (
    <>
      <figure
        className={`relative my-6 flex flex-col items-center justify-center border-2 border-dashed border-line bg-cream/70 px-6 py-8 text-center ${aspectClass} ${className}`}
      >
        <ImageIcon className="size-8 text-pfeifer/60" aria-hidden="true" />
        <figcaption className="mt-3 max-w-md">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
            Photo Placeholder
          </p>
          <p className="mt-1 text-sm font-medium text-ink">{label}</p>
          {reference ? (
            <p className="mt-1 break-all font-mono text-[11px] text-muted">
              Original: {reference}
            </p>
          ) : null}
        </figcaption>
        {canSwap ? (
          <button
            type="button"
            onClick={() => setSwapOpen(true)}
            className="mt-4 inline-flex min-h-9 items-center gap-1.5 bg-pfeifer px-3.5 font-sans text-xs font-semibold uppercase tracking-wide text-paper transition-colors hover:bg-pfeifer-dark"
          >
            <Upload className="size-3.5" />
            Add photo
          </button>
        ) : null}
      </figure>
      {swapOpen && slotId ? (
        <InlinePhotoSwapModal
          slotId={slotId}
          manifest={manifest}
          onUpdated={setManifest}
          onClose={() => setSwapOpen(false)}
        />
      ) : null}
    </>
  );
}
