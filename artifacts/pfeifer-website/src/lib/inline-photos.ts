export type InlinePhotoAspect = "4/3" | "16/9" | "1/1";

export type InlinePhotoGroup =
  | "Homepage"
  | "About & Team"
  | "City Pages"
  | "Service & Materials Pages";

export type InlinePhotoSlot = {
  id: InlinePhotoSlotId;
  group: InlinePhotoGroup;
  page: string;
  pageLabel: string;
  label: string;
  reference: string;
  aspect: InlinePhotoAspect;
  defaultSrc?: string;
  defaultAlt?: string;
  /** The page shows a stock picture, not an empty box, until a photo is chosen. */
  stock?: boolean;
};

export type InlinePhotoEntry = {
  src: string;
  alt?: string;
  updatedAt: string;
  source: "upload" | "library";
  /** Chosen by xAI, so it can be listed and undone. */
  ai?: boolean;
  focusX?: number;
  focusY?: number;
};

export type InlinePhotoManifest = Record<string, InlinePhotoEntry>;

export type ResolvedInlinePhoto = {
  src: string;
  alt: string;
  isOverride: boolean;
  updatedAt?: string;
  focusX?: number;
  focusY?: number;
};

export const INLINE_PHOTO_SLOTS = [
  // Homepage
  {
    id: "home-story",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "The Pfeifer Building Co. Story — Featured photo",
    reference: "2025/02/IMG_2152025112250.png",
    aspect: "4/3",
    defaultSrc: "/images/pfeifer-top-500-newspaper.webp",
    defaultAlt:
      "Newspaper feature recognizing Pfeifer Building Company among the top 500 remodelers in the country, with founder Duey Pfeifer",
  },
  {
    id: "home-team-duey",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "Duey Pfeifer portrait",
    reference: "2025/02/466047163_10229615828073549_2886962570054559265_n-1024x1024.jpg",
    aspect: "1/1",
  },
  {
    id: "home-team-brooks",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "Brooks Pfeifer portrait",
    reference: "2025/02/467243144_10227117843468135_7115367060810748680_n-e1739652407837.jpg",
    aspect: "1/1",
  },
  {
    id: "home-team-brian",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "Brian Selleck portrait",
    reference: "2025/02/20220606_192316-scaled-e1739652465851-1024x872.jpg",
    aspect: "1/1",
  },
  {
    id: "home-team-tricia",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "Rebecca Selleck portrait",
    reference: "2025/03/IMG_0158-768x1024.jpg",
    aspect: "1/1",
  },
  {
    id: "home-team-project-manager",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "Matthew Head portrait",
    reference: "Matthew Head portrait — upload via admin",
    aspect: "1/1",
  },
  {
    id: "home-porch-before",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "Recent Covered Porch — Before photo",
    reference: "2025/10/20250916_124852-scaled.jpg",
    aspect: "4/3",
  },
  {
    id: "home-porch-after",
    group: "Homepage",
    page: "/",
    pageLabel: "Homepage",
    label: "Recent Covered Porch — After photo",
    reference: "2025/10/20251021_090428-scaled.jpg",
    aspect: "4/3",
  },

  // About & Team
  {
    id: "about-top-500",
    group: "About & Team",
    page: "/about/",
    pageLabel: "About",
    label: "About Pfeifer — Newspaper / Top 500 recognition photo",
    reference: "2025/02/IMG_2152025112250-1024x797.png",
    aspect: "4/3",
    defaultSrc: "/images/pfeifer-top-500-newspaper.webp",
    defaultAlt:
      "Newspaper feature recognizing Pfeifer Building Company among the top 500 remodelers in the country, with founder Duey Pfeifer",
  },
  {
    id: "about-project",
    group: "About & Team",
    page: "/about/",
    pageLabel: "About",
    label: "About Pfeifer — Company project photo",
    reference: "2025/01/2019-08-27-12.55.46-1024x576.jpg",
    aspect: "4/3",
  },
  {
    id: "about-team-duey",
    group: "About & Team",
    page: "/about/",
    pageLabel: "About",
    label: "Duane (Duey) Pfeifer portrait",
    reference:
      "2025/02/149026783_10221298170057297_4362922297850853594_n-e1739653028783-1024x904.jpg",
    aspect: "1/1",
  },
  {
    id: "about-team-brooks",
    group: "About & Team",
    page: "/about/",
    pageLabel: "About",
    label: "Brooks Pfeifer portrait",
    reference:
      "2025/02/68670985_10215274325227581_9209729197793083392_n-e1739653703839.jpg",
    aspect: "1/1",
  },
  {
    id: "about-team-brian",
    group: "About & Team",
    page: "/about/",
    pageLabel: "About",
    label: "Brian Selleck portrait",
    reference: "2025/02/20220610_174836-scaled-e1739653353936-922x1024.jpg",
    aspect: "1/1",
  },
  {
    id: "about-team-tricia",
    group: "About & Team",
    page: "/about/",
    pageLabel: "About",
    label: "Rebecca Selleck portrait",
    reference: "2025/03/IMG_0158-768x1024.jpg",
    aspect: "1/1",
  },
  {
    id: "about-team-project-manager",
    group: "About & Team",
    page: "/about/",
    pageLabel: "About",
    label: "Matthew Head portrait",
    reference: "Matthew Head portrait — upload via admin",
    aspect: "1/1",
  },
  {
    id: "contact-storefront",
    group: "About & Team",
    page: "/contact/",
    pageLabel: "Contact",
    label: "Tyrone Office — Storefront photo",
    reference: "1415 Senoia Road, Suite B — upload via admin",
    aspect: "4/3",
  },

  // City Pages
  {
    id: "city-peachtree-city",
    group: "City Pages",
    page: "/peachtree-city-ga/",
    pageLabel: "Peachtree City, GA",
    label: "Peachtree City, GA inline project photo",
    reference: "2025/08/20250709_165010-1024x768.jpg",
    aspect: "4/3",
  },
  {
    id: "city-tyrone",
    group: "City Pages",
    page: "/tyrone-ga/",
    pageLabel: "Tyrone, GA",
    label: "Tyrone, GA inline project photo",
    reference: "2025/05/20250709_120755-1024x768.jpg",
    aspect: "4/3",
  },
  {
    id: "city-fayetteville",
    group: "City Pages",
    page: "/fayetteville-ga/",
    pageLabel: "Fayetteville, GA",
    label: "Fayetteville, GA inline project photo",
    reference: "2025/04/20250421_143253-1024x768.jpg",
    aspect: "4/3",
  },
  {
    id: "city-brooks",
    group: "City Pages",
    page: "/brooks-ga/",
    pageLabel: "Brooks, GA",
    label: "Brooks, GA inline project photo",
    reference: "2025/02/20161111_125348-1-698x1024.jpg",
    aspect: "4/3",
  },
  {
    id: "city-newnan",
    group: "City Pages",
    page: "/newnan-ga/",
    pageLabel: "Newnan, GA",
    label: "Newnan, GA inline project photo",
    reference: "2025/04/JM-RICH.jpg",
    aspect: "4/3",
  },
  {
    id: "city-senoia",
    group: "City Pages",
    page: "/senoia-ga/",
    pageLabel: "Senoia, GA",
    label: "Senoia, GA inline project photo",
    reference: "2025/04/20220905_165503-768x1024.jpg",
    aspect: "4/3",
  },
  {
    id: "city-grantville",
    group: "City Pages",
    page: "/grantville-ga/",
    pageLabel: "Grantville, GA",
    label: "Grantville, GA inline project photo",
    reference: "2025/04/Copy-of-20250421_132127-1024x768.jpg",
    aspect: "4/3",
  },

  // Service & Materials Pages
  {
    id: "garages-new-detached",
    stock: true,
    group: "Service & Materials Pages",
    page: "/detached-garages/",
    pageLabel: "Detached Garages",
    label: "New Detached Garages inline photo",
    reference: "2025/02/20160914_141330-1024x768.jpg",
    aspect: "4/3",
  },
  {
    id: "garages-single-story",
    stock: true,
    group: "Service & Materials Pages",
    page: "/detached-garages/",
    pageLabel: "Detached Garages",
    label: "New Single-Story Garages inline photo",
    reference: "2025/02/20130712_150253-1024x768.jpg",
    aspect: "4/3",
  },
  {
    id: "garages-bonus-room",
    stock: true,
    group: "Service & Materials Pages",
    page: "/detached-garages/",
    pageLabel: "Detached Garages",
    label: "Garage with Bonus Room inline photo",
    reference: "2025/02/20250123_085812-1024x768.jpg",
    aspect: "4/3",
  },
  {
    id: "porches-before",
    group: "Service & Materials Pages",
    page: "/covered-porches-by-pfeifer/",
    pageLabel: "Covered Porches",
    label: "Covered porch — Before photo",
    reference: "2025/10/20250409_091118-scaled.jpg",
    aspect: "4/3",
  },
  {
    id: "porches-after",
    group: "Service & Materials Pages",
    page: "/covered-porches-by-pfeifer/",
    pageLabel: "Covered Porches",
    label: "Covered porch — After photo",
    reference: "2025/10/20250731_162901-scaled.jpg",
    aspect: "4/3",
  },
  {
    id: "decks-wood-rebuild",
    stock: true,
    group: "Service & Materials Pages",
    page: "/decks-by-pfeifer/",
    pageLabel: "Decks by Pfeifer",
    label: "Wood deck rebuild in Fayette or Coweta County",
    reference: "Deck rebuild project photography",
    aspect: "4/3",
  },
  {
    id: "decks-composite-install",
    stock: true,
    group: "Service & Materials Pages",
    page: "/decks-by-pfeifer/",
    pageLabel: "Decks by Pfeifer",
    label: "Composite deck installation by Pfeifer Building Company",
    reference: "Composite deck project photography",
    aspect: "4/3",
  },
  {
    id: "decks-covered-project",
    stock: true,
    group: "Service & Materials Pages",
    page: "/decks-by-pfeifer/",
    pageLabel: "Decks by Pfeifer",
    label: "Completed covered deck and outdoor living project",
    reference: "Covered deck project photography",
    aspect: "4/3",
  },
  {
    id: "city-newnan-project",
    group: "Service & Materials Pages",
    page: "/newnan-ga/",
    pageLabel: "Newnan",
    label: "Big Horn detached garage",
    reference: "Newnan featured project photography",
    aspect: "4/3",
  },
  {
    id: "city-senoia-project",
    group: "Service & Materials Pages",
    page: "/senoia-ga/",
    pageLabel: "Senoia",
    label: "Fox Hall screened porch",
    reference: "Senoia featured project photography",
    aspect: "4/3",
  },
  {
    id: "city-sharpsburg-project",
    group: "Service & Materials Pages",
    page: "/sharpsburg-ga/",
    pageLabel: "Sharpsburg",
    label: "Home addition with front porch",
    reference: "Sharpsburg featured project photography",
    aspect: "4/3",
  },
  {
    id: "city-fayetteville-project",
    group: "Service & Materials Pages",
    page: "/fayetteville-ga/",
    pageLabel: "Fayetteville",
    label: "Laurel Ridge detached garage",
    reference: "Fayetteville featured project photography",
    aspect: "4/3",
  },
  {
    id: "decks-railing",
    stock: true,
    group: "Service & Materials Pages",
    page: "/decks-by-pfeifer/",
    pageLabel: "Decks by Pfeifer",
    label: "Deck with cable railing",
    reference: "Deck railing project photography",
    aspect: "4/3",
  },
  {
    id: "kitchens-remodel",
    stock: true,
    group: "Service & Materials Pages",
    page: "/kitchens/",
    pageLabel: "Kitchen Remodels",
    label: "Kitchen renovation project",
    reference: "Kitchen remodeling project photography",
    aspect: "4/3",
  },
  {
    id: "bathrooms-remodel",
    stock: true,
    group: "Service & Materials Pages",
    page: "/bathroom-remodels/",
    pageLabel: "Bathroom Remodels",
    label: "Bathroom renovation project",
    reference: "Bathroom remodeling project photography",
    aspect: "4/3",
  },
  {
    id: "basements-remodel",
    stock: true,
    group: "Service & Materials Pages",
    page: "/basement-remodels/",
    pageLabel: "Basement Remodels",
    label: "Finished basement project",
    reference: "Basement renovation project photography",
    aspect: "4/3",
  },
  {
    id: "additions-types-construction",
    group: "Service & Materials Pages",
    page: "/home-addition-contractor/",
    pageLabel: "Home Additions",
    label: "Addition types: construction photo",
    reference: "Addition construction photography",
    aspect: "4/3",
    defaultSrc: "/images/addition-construction-2.jpg",
    defaultAlt:
      "Two-story home addition framed and sheathed during construction",
  },
  {
    id: "additions-process-construction",
    group: "Service & Materials Pages",
    page: "/home-addition-contractor/",
    pageLabel: "Home Additions",
    label: "Addition process: construction photo",
    reference: "Addition construction photography",
    aspect: "4/3",
    defaultSrc: "/images/addition-construction-1.jpg",
    defaultAlt:
      "Home addition with roof framing under way and lumber staged on site",
  },
  {
    id: "additions-why-construction",
    group: "Service & Materials Pages",
    page: "/home-addition-contractor/",
    pageLabel: "Home Additions",
    label: "Why Pfeifer: construction photo",
    reference: "Addition construction photography",
    aspect: "4/3",
    defaultSrc: "/images/addition-construction-3.jpg",
    defaultAlt:
      "Garage addition under construction, tied into the existing roofline of a home",
  },
  {
    id: "commercial-building",
    stock: true,
    group: "Service & Materials Pages",
    page: "/commercial-buildings/",
    pageLabel: "Commercial Construction",
    label: "Commercial construction project",
    reference: "Commercial building project photography",
    aspect: "4/3",
  },
  {
    id: "porches-screened",
    stock: true,
    group: "Service & Materials Pages",
    page: "/covered-porches-by-pfeifer/",
    pageLabel: "Covered Porches",
    label: "Screened porch project",
    reference: "Covered porch project photography",
    aspect: "4/3",
  },
  {
    id: "decking-kdat-lumber",
    group: "Service & Materials Pages",
    page: "/decking-options/",
    pageLabel: "Decking Options",
    label: "Kiln-Dried After Treatment (KDAT) Lumber photo",
    reference: "2025/05/kdat-lumber-1024x576.jpg",
    aspect: "4/3",
  },
  {
    id: "outdoor-living-overview",
    group: "Service & Materials Pages",
    page: "/outdoor-living/",
    pageLabel: "Outdoor Living",
    label: "Finished outdoor living space",
    reference: "Outdoor living project photography",
    aspect: "4/3",
  },
  {
    id: "outdoor-living-kitchen",
    group: "Service & Materials Pages",
    page: "/outdoor-living/",
    pageLabel: "Outdoor Living",
    label: "Outdoor kitchen project",
    reference: "Outdoor living project photography",
    aspect: "4/3",
  },
  {
    id: "outdoor-living-structure",
    group: "Service & Materials Pages",
    page: "/outdoor-living/",
    pageLabel: "Outdoor Living",
    label: "Covered porch or pavilion project",
    reference: "Outdoor living project photography",
    aspect: "4/3",
  },
  {
    id: "outdoor-living-fireplace",
    group: "Service & Materials Pages",
    page: "/outdoor-living/",
    pageLabel: "Outdoor Living",
    label: "Outdoor fireplace or evening lighting",
    reference: "Outdoor living project photography",
    aspect: "4/3",
  },
] as const;

export type StaticInlinePhotoSlotId = (typeof INLINE_PHOTO_SLOTS)[number]["id"];
export type DynamicArticlePhotoSlotId = `article-${string}`;
export type InlinePhotoSlotId = StaticInlinePhotoSlotId | DynamicArticlePhotoSlotId;

export const INLINE_PHOTO_GROUPS: readonly InlinePhotoGroup[] = [
  "Homepage",
  "About & Team",
  "City Pages",
  "Service & Materials Pages",
];

const SLOT_BY_ID = new Map<string, InlinePhotoSlot>(
  INLINE_PHOTO_SLOTS.map((slot) => [slot.id, slot]),
);

const ARTICLE_SLOT_ID_RE = /^article-[a-z0-9][a-z0-9-]{0,54}$/;

export function isArticlePhotoSlotId(value: string): value is DynamicArticlePhotoSlotId {
  return ARTICLE_SLOT_ID_RE.test(value);
}

export function articlePhotoSlotId(
  articleHref: string,
  blockIndex: number,
  pairIndex?: number,
): DynamicArticlePhotoSlotId {
  const slug =
    articleHref
      .replace(/^\/+|\/+$/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 44)
      .replace(/-+$/, "") || "post";
  const suffix = pairIndex === undefined ? `${blockIndex}` : `${blockIndex}-${pairIndex}`;
  return `article-${slug}-${suffix}` as DynamicArticlePhotoSlotId;
}

export function isInlinePhotoSlotId(value: string): value is InlinePhotoSlotId {
  return SLOT_BY_ID.has(value) || isArticlePhotoSlotId(value);
}

export function getInlinePhotoSlot(
  slotId: string,
  fallback?: { label?: string; reference?: string; aspect?: InlinePhotoAspect },
): InlinePhotoSlot | undefined {
  const registered = SLOT_BY_ID.get(slotId);
  if (registered) return registered;
  if (isArticlePhotoSlotId(slotId)) {
    return {
      id: slotId,
      group: "Service & Materials Pages",
      page: "/blog/",
      pageLabel: "Blog Article",
      label: fallback?.label || "Article inline photo",
      reference: fallback?.reference || slotId,
      aspect: fallback?.aspect || "4/3",
    };
  }
  return undefined;
}

export function isSafeLocalImagePath(src: string): boolean {
  if (!src.startsWith("/images/") && !src.startsWith("/uploads/")) return false;
  if (src.includes("..") || src.includes("\\") || src.includes("?") || src.includes("#")) {
    return false;
  }
  return /\.(jpe?g|png|webp)$/i.test(src);
}

export function resolveInlinePhoto(
  slotId: InlinePhotoSlotId | undefined,
  manifest: InlinePhotoManifest,
  fallbackAlt?: string,
): ResolvedInlinePhoto | null {
  if (!slotId) return null;
  const slot = SLOT_BY_ID.get(slotId);
  const override = manifest[slotId];
  if (override && isSafeLocalImagePath(override.src)) {
    return {
      src: override.src,
      alt: override.alt?.trim() || slot?.defaultAlt || fallbackAlt || slot?.label || "",
      isOverride: true,
      updatedAt: override.updatedAt,
      focusX: typeof override.focusX === "number" ? override.focusX : undefined,
      focusY: typeof override.focusY === "number" ? override.focusY : undefined,
    };
  }
  if (slot?.defaultSrc && isSafeLocalImagePath(slot.defaultSrc)) {
    return {
      src: slot.defaultSrc,
      alt: slot.defaultAlt || fallbackAlt || slot.label,
      isOverride: false,
    };
  }
  return null;
}

export const INLINE_PHOTOS_UPDATED_EVENT = "pfeifer:inline-photos-updated";

export function notifyInlinePhotosUpdated(manifest: InlinePhotoManifest): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<InlinePhotoManifest>(INLINE_PHOTOS_UPDATED_EVENT, { detail: manifest }),
  );
}

export async function prepareInlinePhotoDataUrl(file: File, maxEdge = 1600): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });

  if (typeof document === "undefined" || typeof Image === "undefined") {
    return rawDataUrl;
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image."));
      el.src = rawDataUrl;
    });

    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    if (!longest || (longest <= maxEdge && file.size <= 1_200_000)) {
      return rawDataUrl;
    }

    const scale = longest > maxEdge ? maxEdge / longest : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return rawDataUrl;
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return rawDataUrl;
  }
}
