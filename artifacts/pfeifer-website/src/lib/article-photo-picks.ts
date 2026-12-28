import { ARTICLES, type Article } from "@/data/articles";
import { encodeAiPreviewJpeg } from "@/lib/browser-image-prep";
import { galleryForPathname } from "@/lib/gallery-routes";
import { articlePhotoSlotId, type InlinePhotoManifest, type InlinePhotoSlotId } from "@/lib/inline-photos";
import { normalizeHeroPath } from "@/lib/page-heroes";
import type { PageHeroMap } from "@/lib/page-heroes.functions";
import {
  phpAskArticlePhotos,
  phpAssignInlinePhoto,
  phpAssignPageHero,
  phpLoadPageHeroes,
  phpLoadPublicGalleryAlbums,
  phpLoadPublicInlinePhotos,
  phpResetInlinePhoto,
  phpResetPageHero,
} from "@/lib/php-bridge";

export type LibraryPick = {
  id: string;
  src: string;
  fullSrc: string;
  alt: string;
  about: string;
  portrait: boolean;
};

export type ArticleSpot = { slotId: InlinePhotoSlotId; label: string };

/** Articles whose address has its own page layout, so their in-article spots never appear. */
const OWN_LAYOUT = new Set(["/outdoor-living/"]);

export function articleSpots(article: Article): ArticleSpot[] {
  if (OWN_LAYOUT.has(article.href)) return [];
  return (article.blocks ?? []).flatMap((block, index) => {
    // Blocks with their own slotId are already in the fixed list of page spots.
    if (block.type === "photo" && !block.slotId) {
      return [{ slotId: articlePhotoSlotId(article.href, index), label: block.label }];
    }
    if (block.type === "gallery") {
      return block.photos.map((photo, i) => ({
        slotId: articlePhotoSlotId(article.href, index, i),
        label: photo.label,
      }));
    }
    return [];
  });
}

function articleSummary(article: Article): string {
  const body = article.blocks?.length
    ? article.blocks.flatMap((b) => (b.type === "heading" || b.type === "paragraph" ? [b.text] : []))
    : article.sections.flatMap((s) => [s.heading, ...s.paragraphs]);
  return [article.lede, ...body].join(" ").slice(0, 1800);
}

export async function loadPickState(): Promise<{
  manifest: InlinePhotoManifest;
  heroes: PageHeroMap;
}> {
  const [manifest, heroes] = await Promise.all([phpLoadPublicInlinePhotos(), phpLoadPageHeroes()]);
  // Without the current choices we could overwrite one made by hand.
  if (!manifest) throw new Error("Could not read the current page photos. Nothing was changed.");
  return { manifest, heroes };
}

async function loadLibrary(): Promise<LibraryPick[]> {
  const albums = await phpLoadPublicGalleryAlbums();
  if (!albums) throw new Error("Could not read the photo galleries.");
  return Object.values(albums)
    .flatMap((album) => album.photos.map((photo) => ({ album: album.category, photo })))
    .sort((a, b) => (b.photo.date ?? "").localeCompare(a.photo.date ?? ""))
    .map(({ album, photo }, i) => ({
      id: `p${i + 1}`,
      src: photo.src,
      fullSrc: photo.fullSrc,
      alt: photo.alt,
      about: [photo.style ?? album, photo.city, photo.alt].filter(Boolean).join("; "),
      portrait: Boolean(photo.width && photo.height && photo.height > photo.width),
    }));
}

async function previewJpeg(src: string): Promise<string> {
  const res = await fetch(src);
  if (!res.ok) throw new Error("Could not open a gallery photo.");
  const blob = await res.blob();
  return encodeAiPreviewJpeg(new File([blob], "photo", { type: blob.type }));
}

/**
 * Fill the empty photo spots of each article. Spots that already have a photo,
 * whether chosen by hand or by an earlier run, are never touched.
 */
export async function chooseArticlePhotos(
  hrefs: string[],
  onProgress: (message: string) => void,
): Promise<string[]> {
  const library = await loadLibrary();
  if (library.length === 0) throw new Error("Upload some gallery photos first.");
  const start = await loadPickState();
  const used = new Set<string>([
    ...Object.values(start.manifest).map((entry) => entry.src),
    ...Object.values(start.heroes).map((hero) => hero.url),
  ]);
  const log: string[] = [];

  for (const [n, href] of hrefs.entries()) {
    const article = ARTICLES.find((a) => a.href === href);
    if (!article) continue;
    onProgress(`Article ${n + 1} of ${hrefs.length}: ${article.title}`);

    // Read again for each article: someone may be editing photos meanwhile.
    const state = await loadPickState();
    const path = normalizeHeroPath(article.href);
    // A gallery page keeps its gallery header, so a choice made here would never show.
    const galleryHeader = Boolean(galleryForPathname(path));
    const needsHeader = !galleryHeader && !state.heroes[path];
    const spots = articleSpots(article).filter((spot) => !state.manifest[spot.slotId]);
    if (!needsHeader && spots.length === 0) {
      log.push(
        galleryHeader
          ? `${article.title}: its header comes from a gallery and it has no empty spots, left as is.`
          : `${article.title}: already has photos, left as is.`,
      );
      continue;
    }

    // Prefer photos no other page uses; repeat only when too few are left.
    const unused = library.filter((p) => !used.has(p.fullSrc));
    const pool = unused.length >= spots.length + 3 ? unused : library;
    const request = {
      title: article.title,
      summary: articleSummary(article),
      spots: spots.map((s) => s.label),
    };
    const first = await phpAskArticlePhotos({
      ...request,
      mode: "shortlist",
      candidates: pool.map(({ id, about }) => ({ id, about })),
    });
    const ids = Array.isArray(first.ids) ? first.ids : [];
    const shortlist = ids.flatMap((id) => pool.find((p) => p.id === id) ?? []).slice(0, 8);
    if (shortlist.length === 0) {
      log.push(`${article.title}: no suitable photo, left as is.`);
      continue;
    }
    const choice = await phpAskArticlePhotos({
      ...request,
      mode: "choose",
      candidates: await Promise.all(
        shortlist.map(async (p) => ({
          id: p.id,
          about: `${p.about}${p.portrait ? "; portrait shape" : ""}`,
          dataUrl: await previewJpeg(p.src),
        })),
      ),
    });

    const taken = new Set<string>();
    const take = (id: unknown): LibraryPick | null => {
      const photo = shortlist.find((p) => p.id === id);
      if (!photo || taken.has(photo.id)) return null;
      taken.add(photo.id);
      used.add(photo.fullSrc);
      return photo;
    };
    let filled = 0;
    const header = needsHeader ? take(choice.header) : null;
    if (header && !header.portrait) {
      await phpAssignPageHero(path, header.fullSrc, header.alt);
      filled += 1;
    }
    for (const [i, spot] of spots.entries()) {
      const photo = take(Array.isArray(choice.spots) ? choice.spots[i] : null);
      if (!photo) continue;
      await phpAssignInlinePhoto(spot.slotId, photo.fullSrc, photo.alt, undefined, true);
      filled += 1;
    }
    const open = spots.length + (needsHeader ? 1 : 0);
    log.push(`${article.title}: filled ${filled} of ${open} empty spots.`);
  }
  return log;
}

/** Articles holding photos that the AI picked, with what it picked. */
export function aiPicks(manifest: InlinePhotoManifest, heroes: PageHeroMap) {
  return ARTICLES.flatMap((article) => {
    const path = normalizeHeroPath(article.href);
    const header = heroes[path]?.ai ? heroes[path]!.url : null;
    const slots = articleSpots(article).filter((s) => manifest[s.slotId]?.ai);
    if (!header && slots.length === 0) return [];
    return [
      {
        href: article.href,
        title: article.title,
        path,
        header,
        slotIds: slots.map((s) => s.slotId),
        images: [...(header ? [header] : []), ...slots.map((s) => manifest[s.slotId]!.src)],
      },
    ];
  });
}

export async function undoAiPicks(wanted: ReturnType<typeof aiPicks>): Promise<void> {
  // Re-read first: a photo swapped by hand since the list loaded must stay.
  const state = await loadPickState();
  const hrefs = new Set(wanted.map((pick) => pick.href));
  for (const pick of aiPicks(state.manifest, state.heroes).filter((p) => hrefs.has(p.href))) {
    if (pick.header) await phpResetPageHero(pick.path);
    for (const slotId of pick.slotIds) await phpResetInlinePhoto(slotId);
  }
}
