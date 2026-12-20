import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, ExternalLink, ImageIcon, Upload } from "lucide-react";
import { InlinePhotoSwapModal } from "@/components/inline-photo-swap-modal";
import {
  useInlinePhotosManifest,
  useSetInlinePhotosManifest,
} from "@/components/inline-photos-provider";
import {
  INLINE_PHOTO_GROUPS,
  INLINE_PHOTO_SLOTS,
  resolveInlinePhoto,
  type InlinePhotoGroup,
  type InlinePhotoSlotId,
} from "@/lib/inline-photos";
import { isLivePfeiferHost } from "@/lib/php-bridge";
import { withBase } from "@/lib/preview-base";

type StatusFilter = "all" | "needs-photo" | "populated";

export function AdminInlinePhotosPanel() {
  const manifest = useInlinePhotosManifest();
  const setManifest = useSetInlinePhotosManifest();
  const [groupFilter, setGroupFilter] = useState<InlinePhotoGroup | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [activeSlot, setActiveSlot] = useState<InlinePhotoSlotId | null>(null);
  const liveHost = isLivePfeiferHost();

  const stats = useMemo(() => {
    let populated = 0;
    for (const slot of INLINE_PHOTO_SLOTS) {
      if (resolveInlinePhoto(slot.id, manifest)) populated += 1;
    }
    return { populated, total: INLINE_PHOTO_SLOTS.length };
  }, [manifest]);

  const visibleGroups = useMemo(() => {
    const groups = groupFilter === "all" ? INLINE_PHOTO_GROUPS : [groupFilter];
    return groups
      .map((group) => {
        const slots = INLINE_PHOTO_SLOTS.filter((slot) => {
          if (slot.group !== group) return false;
          const hasPhoto = Boolean(resolveInlinePhoto(slot.id, manifest));
          if (statusFilter === "needs-photo") return !hasPhoto;
          if (statusFilter === "populated") return hasPhoto;
          return true;
        });
        return { group, slots };
      })
      .filter((entry) => entry.slots.length > 0);
  }, [groupFilter, statusFilter, manifest]);

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-paper p-5">
        <div>
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-pfeifer">
            Inline page photos
          </p>
          <p className="mt-1 text-sm text-muted">
            Swap placeholder cards on the homepage, About page, city pages, and service pages with
            real team portraits and project photos. Existing photo galleries are untouched.
          </p>
        </div>
        <div className="shrink-0 border border-line bg-cream px-4 py-2 text-right">
          <p className="font-display text-2xl text-ink">
            {stats.populated} / {stats.total}
          </p>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Slots populated
          </p>
        </div>
      </div>

      {liveHost ? (
        <div className="border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Inline photo swaps save directly into <code>public/images/inline/</code> in the workspace
          before running the static build. Use the workspace preview admin to upload or assign
          inline photos.
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...INLINE_PHOTO_GROUPS] as const).map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setGroupFilter(group)}
              className={`min-h-9 border px-3 font-sans text-xs font-semibold uppercase tracking-wide ${
                groupFilter === group
                  ? "border-pfeifer bg-pfeifer text-paper"
                  : "border-line bg-paper text-ink hover:border-pfeifer"
              }`}
            >
              {group === "all" ? "All pages" : group}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "needs-photo", label: "Needs photo" },
              { id: "populated", label: "Populated" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-9 border px-3 font-sans text-xs font-semibold uppercase tracking-wide ${
                statusFilter === tab.id
                  ? "border-charcoal bg-charcoal text-paper"
                  : "border-line bg-paper text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visibleGroups.length === 0 ? (
        <div className="border border-line bg-paper p-8 text-center text-sm text-muted">
          No inline photo slots match the current filter.
        </div>
      ) : (
        visibleGroups.map(({ group, slots }) => (
          <section key={group} className="border border-line bg-paper">
            <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3">
              <h2 className="font-display text-xl text-ink">{group}</h2>
              <span className="font-sans text-xs font-semibold uppercase tracking-wide text-muted">
                {slots.length} {slots.length === 1 ? "slot" : "slots"}
              </span>
            </div>
            <ul className="divide-y divide-line">
              {slots.map((slot) => {
                const resolved = resolveInlinePhoto(slot.id, manifest);
                const imgUrl = resolved
                  ? resolved.updatedAt
                    ? `${withBase(resolved.src)}?v=${encodeURIComponent(resolved.updatedAt)}`
                    : withBase(resolved.src)
                  : null;
                return (
                  <li
                    key={slot.id}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden border border-line bg-cream/70">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={resolved?.alt || slot.label}
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="size-6 text-pfeifer/50" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-sans text-sm font-semibold text-ink">{slot.label}</p>
                          {resolved ? (
                            <span className="inline-flex items-center gap-1 bg-emerald-100 px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                              <CheckCircle2 className="size-3" />
                              {resolved.isOverride ? "Custom" : "Curated"}
                            </span>
                          ) : (
                            <span className="bg-cream px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wide text-muted">
                              Placeholder
                            </span>
                          )}
                        </div>
                        <p className="mt-1 break-all font-mono text-[11px] text-muted">
                          Original: {slot.reference}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
                          <Link
                            to={slot.page as "/"}
                            className="inline-flex items-center gap-1 text-pfeifer no-underline hover:underline"
                          >
                            <span>{slot.pageLabel}</span>
                            <ExternalLink className="size-3" />
                          </Link>
                          <span className="text-muted">Aspect {slot.aspect}</span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <button
                        type="button"
                        disabled={liveHost}
                        onClick={() => setActiveSlot(slot.id)}
                        className="inline-flex min-h-10 items-center gap-1.5 border border-pfeifer bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-40"
                      >
                        <Upload className="size-3.5" />
                        {resolved ? "Swap photo" : "Add photo"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}

      {activeSlot ? (
        <InlinePhotoSwapModal
          slotId={activeSlot}
          manifest={manifest}
          onUpdated={setManifest}
          onClose={() => setActiveSlot(null)}
        />
      ) : null}
    </div>
  );
}
