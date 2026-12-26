import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Loader2, Search } from "lucide-react";
import { loadAllAlbums } from "@/components/gallery-photo-picker";
import { InlinePhotoSwapModal } from "@/components/inline-photo-swap-modal";
import {
  useInlinePhotosManifest,
  useSetInlinePhotosManifest,
} from "@/components/inline-photos-provider";
import { ARTICLES } from "@/data/articles";
import { articleSpots } from "@/lib/article-photo-picks";
import { galleryLabel, type GalleryCategory } from "@/lib/gallery";
import {
  INLINE_PHOTO_SLOTS,
  resolveInlinePhoto,
  type InlinePhotoManifest,
  type InlinePhotoSlot,
  type InlinePhotoSlotId,
} from "@/lib/inline-photos";
import { isLivePfeiferHost, phpLoadPublicInlinePhotos } from "@/lib/php-bridge";
import { withBase } from "@/lib/preview-base";

type Spot = {
  slotId: InlinePhotoSlotId;
  page: string;
  pageLabel: string;
  label: string;
  stock: boolean;
};

/** Every spot on the site that can be given a photo. */
const SPOTS: Spot[] = [
  ...(INLINE_PHOTO_SLOTS as readonly InlinePhotoSlot[]).map((slot) => ({
    slotId: slot.id,
    page: slot.page,
    pageLabel: slot.pageLabel,
    label: slot.label,
    stock: Boolean(slot.stock),
  })),
  ...ARTICLES.flatMap((article) =>
    articleSpots(article).map((spot) => ({
      slotId: spot.slotId,
      page: article.href,
      pageLabel: article.title,
      label: spot.label,
      stock: false,
    })),
  ),
];

async function loads(src: string): Promise<boolean> {
  try {
    const res = await fetch(withBase(src), { method: "HEAD", cache: "no-store" });
    return res.ok && (res.headers.get("content-type") ?? "").startsWith("image/");
  } catch {
    return false;
  }
}

export function AdminMissingPhotos() {
  const manifest = useInlinePhotosManifest();
  const setManifest = useSetInlinePhotosManifest();
  const [scan, setScan] = useState<{ broken: Set<string>; galleries: GalleryCategory[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [active, setActive] = useState<Spot | null>(null);

  async function runScan() {
    setBusy(true);
    setError("");
    setScan(null);
    try {
      let current: InlinePhotoManifest = manifest;
      if (isLivePfeiferHost()) {
        const live = await phpLoadPublicInlinePhotos();
        if (!live) throw new Error("Could not read the current page photos. Please try again.");
        current = { ...manifest, ...live };
        setManifest(current);
      }
      const chosen = [
        ...new Set(SPOTS.flatMap((s) => resolveInlinePhoto(s.slotId, current)?.src ?? [])),
      ];
      const broken = new Set<string>();
      // A few at a time, to be gentle on the server.
      for (let i = 0; i < chosen.length; i += 6) {
        await Promise.all(
          chosen.slice(i, i + 6).map(async (src) => {
            if (!(await loads(src))) broken.add(src);
          }),
        );
      }
      const galleries = (await loadAllAlbums())
        .filter((album) => album.photos.length === 0)
        .map((album) => album.category as GalleryCategory);
      setScan({ broken, galleries });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The check did not finish.");
    } finally {
      setBusy(false);
    }
  }

  const pages = useMemo(() => {
    if (!scan) return [];
    const byPage = new Map<string, { label: string; spots: (Spot & { problem: string })[] }>();
    for (const spot of SPOTS) {
      const photo = resolveInlinePhoto(spot.slotId, manifest);
      const problem = !photo
        ? spot.stock
          ? "Showing a stock picture"
          : "Empty box"
        : scan.broken.has(photo.src)
          ? "Photo no longer loads"
          : "";
      if (!problem) continue;
      const page = byPage.get(spot.page) ?? { label: spot.pageLabel, spots: [] };
      page.spots.push({ ...spot, problem });
      byPage.set(spot.page, page);
    }
    return [...byPage.entries()];
  }, [scan, manifest]);

  const total = pages.reduce((sum, [, page]) => sum + page.spots.length, 0);

  return (
    <section className="mt-6 border border-line bg-paper p-5">
      <h2 className="font-display text-xl text-ink">Check for missing photos</h2>
      <p className="mt-1 text-sm text-muted">
        Looks through every page and blog article for photo spots that are empty, still showing a
        stock picture, or broken, and for galleries with no photos.
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={() => void runScan()}
        className="mt-3 inline-flex min-h-11 items-center gap-2 bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-wide text-paper disabled:opacity-40"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
        {busy ? "Checking..." : "Check for missing photos"}
      </button>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}

      {scan ? (
        <div className="mt-4">
          <p role="status" className="text-sm font-semibold text-ink">
            {total === 0
              ? "Every photo spot is filled."
              : `${total} photo ${total === 1 ? "spot needs" : "spots need"} attention on ${pages.length} ${pages.length === 1 ? "page" : "pages"}.`}
          </p>
          {scan.galleries.length > 0 ? (
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
              Galleries with no photos:
              {scan.galleries.map((category) => (
                <a
                  key={category}
                  href={withBase(`/admin/photos?gallery=${category}`)}
                  className="font-semibold text-pfeifer"
                >
                  Upload to {galleryLabel(category)}
                </a>
              ))}
            </p>
          ) : null}
          {total > 0 ? (
            <ul className="mt-3 max-h-[32rem] overflow-y-auto border border-line">
              {pages.map(([href, page]) => (
                <li key={href} className="border-b border-line p-3 last:border-b-0">
                  <Link
                    to={href as "/"}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-pfeifer no-underline hover:underline"
                  >
                    {page.label}
                    <ExternalLink className="size-3" />
                  </Link>
                  <ul>
                    {page.spots.map((spot) => (
                      <li
                        key={spot.slotId}
                        className="flex flex-wrap items-center justify-between gap-2 py-1.5"
                      >
                        <span className="min-w-0 break-words text-sm text-ink">
                          {spot.label}
                          <span className="ml-2 text-xs text-muted">{spot.problem}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActive(spot)}
                          className="min-h-9 border border-pfeifer px-3 font-sans text-xs font-bold uppercase tracking-wide text-pfeifer hover:bg-pfeifer hover:text-paper"
                        >
                          Add photo
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {active ? (
        <InlinePhotoSwapModal
          slotId={active.slotId}
          fallbackLabel={active.label}
          manifest={manifest}
          onUpdated={setManifest}
          onClose={() => setActive(null)}
        />
      ) : null}
    </section>
  );
}
