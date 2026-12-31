import { responsiveImage } from "@/lib/responsive-image";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Lightbox, type LightboxPhoto } from "@/components/lightbox";
import { WatermarkOverlay } from "@/components/watermark-overlay";
import { clampPhotosPerPage, DEFAULT_GALLERY_PHOTOS_PER_PAGE } from "@/lib/gallery";
import { withBase } from "@/lib/preview-base";

function subscribeColumns(onChange: () => void) {
  const sm = window.matchMedia("(min-width: 640px)");
  const lg = window.matchMedia("(min-width: 1024px)");
  sm.addEventListener("change", onChange);
  lg.addEventListener("change", onChange);
  return () => {
    sm.removeEventListener("change", onChange);
    lg.removeEventListener("change", onChange);
  };
}

function columnCount() {
  if (window.matchMedia("(min-width: 1024px)").matches) return 3;
  if (window.matchMedia("(min-width: 640px)").matches) return 2;
  return 1;
}

/** Round-robin into columns so admin order 1,2,3 sits across the top, then packs down. */
function masonryColumns<T>(items: T[], cols: number): T[][] {
  const columns: T[][] = Array.from({ length: cols }, () => []);
  items.forEach((item, i) => {
    columns[i % cols].push(item);
  });
  return columns;
}

function buildPageList(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  } else if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const out: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i]!;
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev > 1) {
      out.push("ellipsis");
    }
    out.push(p);
  }
  return out;
}

export function PhotoGrid({
  items,
  id = "gallery",
  heading = "Photos of completed projects",
  lede = "Representative work in Fayette and Coweta. Ask to see jobs in your neighborhood.",
  layout = "grid",
  photosPerPage = DEFAULT_GALLERY_PHOTOS_PER_PAGE,
}: {
  items: LightboxPhoto[];
  id?: string;
  heading?: string;
  lede?: string;
  layout?: "grid" | "masonry";
  photosPerPage?: number;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const last = items.length - 1;
  const close = useCallback(() => setOpen(null), []);
  const prev = useCallback(() => setOpen((i) => (i === null ? i : i === 0 ? last : i - 1)), [last]);
  const next = useCallback(() => setOpen((i) => (i === null ? i : i === last ? 0 : i + 1)), [last]);
  const cols = useSyncExternalStore(subscribeColumns, columnCount, () => 3);

  const pageSize = clampPhotosPerPage(photosPerPage);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage((p) => (p > totalPages ? totalPages : p));
  }, [totalPages]);

  if (items.length === 0) return null;

  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(items.length, startIndex + pageSize);
  const visibleItems = items.slice(startIndex, endIndex);

  const masonry = layout === "masonry";
  const indexed = visibleItems.map((item, offset) => ({ item, index: startIndex + offset }));
  const columns = masonryColumns(indexed, cols);
  const pageList = buildPageList(safePage, totalPages);

  function goToPage(nextPage: number) {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    setPage(clamped);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: heading,
    image: items.slice(0, 24).map((item) => ({
      "@type": "ImageObject",
      contentUrl: withBase(item.fullSrc ?? item.src),
      thumbnailUrl: withBase(item.src),
      description: item.alt,
      ...(item.width ? { width: item.width } : {}),
      ...(item.height ? { height: item.height } : {}),
      ...(item.city
        ? {
            contentLocation: {
              "@type": "Place",
              name: /,\s*[A-Z]{2}$/.test(item.city) ? item.city : `${item.city}, GA`,
            },
          }
        : {}),
    })),
  };

  return (
    <section id={id} className="scroll-mt-32 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-3xl text-ink">{heading}</h2>
            <p className="mt-2 text-sm text-muted">{lede}</p>
          </div>
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            {totalPages > 1
              ? `Showing ${startIndex + 1}–${endIndex} of ${items.length} photos`
              : `${items.length} ${items.length === 1 ? "photo" : "photos"}`}
          </p>
        </div>

        {masonry ? (
          <div className="mt-8 flex gap-4">
            {columns.map((column, c) => (
              <div key={c} className="flex min-w-0 flex-1 flex-col gap-4">
                {column.map(({ item, index }) => (
                  <figure key={item.src + item.alt + index} className="overflow-hidden bg-cream">
                    <button
                      type="button"
                      className="relative block w-full cursor-zoom-in text-left"
                      onClick={() => setOpen(index)}
                      aria-label={`View larger: ${item.alt}`}
                    >
                      <img
                        {...responsiveImage(item.src, "(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw")}
                        alt={item.alt}
                        width={1200}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        className="block w-full"
                      />
                      {item.watermarked ? null : <WatermarkOverlay variant="thumbnail" />}
                    </button>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item, offset) => {
              const globalIndex = startIndex + offset;
              return (
                <figure key={item.src + item.alt + globalIndex} className="overflow-hidden bg-cream">
                  <button
                    type="button"
                    className="relative block w-full cursor-zoom-in text-left"
                    onClick={() => setOpen(globalIndex)}
                    aria-label={`View larger: ${item.alt}`}
                  >
                    <img
                      {...responsiveImage(item.src, "(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw")}
                      alt={item.alt}
                      width={1200}
                      height={750}
                      loading="lazy"
                      className="aspect-16/10 w-full object-cover"
                    />
                    {item.watermarked ? null : <WatermarkOverlay variant="thumbnail" />}
                  </button>
                </figure>
              );
            })}
          </div>
        )}

        {totalPages > 1 ? (
          <nav
            aria-label="Gallery pagination"
            className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(safePage - 1)}
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-3.5 font-sans text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-pfeifer hover:text-pfeifer disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-4" />
              <span>Previous</span>
            </button>

            <div className="hidden items-center gap-1.5 sm:flex">
              {pageList.map((entry, idx) =>
                entry === "ellipsis" ? (
                  <span key={`ellipsis-${idx}`} className="px-2 font-sans text-sm text-muted" aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => goToPage(entry)}
                    aria-current={entry === safePage ? "page" : undefined}
                    className={`inline-flex min-h-10 min-w-10 items-center justify-center border px-3 font-sans text-sm font-semibold transition-colors ${
                      entry === safePage
                        ? "border-pfeifer bg-pfeifer text-paper"
                        : "border-line bg-paper text-ink hover:border-pfeifer hover:text-pfeifer"
                    }`}
                  >
                    {entry}
                  </button>
                ),
              )}
            </div>

            <span className="font-sans text-xs font-semibold uppercase tracking-[0.1em] text-muted sm:hidden">
              Page {safePage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-3.5 font-sans text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-pfeifer hover:text-pfeifer disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="size-4" />
            </button>
          </nav>
        ) : null}
      </div>
      {open !== null ? (
        <Lightbox items={items} index={open} onClose={close} onPrev={prev} onNext={next} />
      ) : null}
    </section>
  );
}
