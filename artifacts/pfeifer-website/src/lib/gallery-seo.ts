import { slugPart, type GalleryCategory } from "./gallery";

export type CategorySeoProfile = {
  styleSlug: string;
  styleLabel: string;
  quickChips: readonly string[];
};

export const CATEGORY_SEO_PROFILES: Record<GalleryCategory, CategorySeoProfile> = {
  decks: {
    styleSlug: "custom-deck",
    styleLabel: "Custom Deck",
    quickChips: ["Composite", "Cedar", "Multi-Level", "Screened", "Under-Deck", "Cable Railing"],
  },
  kitchens: {
    styleSlug: "kitchen-remodel",
    styleLabel: "Kitchen Remodel",
    quickChips: ["Custom Island", "White Oak", "Quartz", "Open Concept", "Cabinetry", "Pantry"],
  },
  bathrooms: {
    styleSlug: "bathroom-remodel",
    styleLabel: "Bathroom Remodel",
    quickChips: ["Walk-In Shower", "Freestanding Tub", "Double Vanity", "Tile Work", "Primary Bath"],
  },
  garages: {
    styleSlug: "detached-garage",
    styleLabel: "Detached Garage",
    quickChips: ["2-Car", "3-Car", "Workshop", "Apartment Above", "Hardie Siding", "Brick"],
  },
  additions: {
    styleSlug: "home-addition",
    styleLabel: "Home Addition",
    quickChips: ["Primary Suite", "Second Story", "Sunroom", "In-Law Suite", "Family Room"],
  },
  basements: {
    styleSlug: "finished-basement",
    styleLabel: "Finished Basement",
    quickChips: ["Wet Bar", "Home Theater", "Guest Suite", "Rec Room", "Walkout"],
  },
  commercial: {
    styleSlug: "commercial-build",
    styleLabel: "Commercial Build",
    quickChips: ["Office Buildout", "Retail", "Metal Building", "Storefront", "Warehouse"],
  },
  "full-home-remodels": {
    styleSlug: "full-home-remodel",
    styleLabel: "Full Home Remodel",
    quickChips: ["Open Floor Plan", "Exterior Facelift", "Whole House", "Structural", "Custom Trim"],
  },
  porches: {
    styleSlug: "covered-porch",
    styleLabel: "Covered Porch",
    quickChips: ["Screened Porch", "Gable Roof", "Tongue & Groove", "Stone Fireplace", "Front Porch"],
  },
  poolhouses: {
    styleSlug: "pool-house",
    styleLabel: "Pool House",
    quickChips: ["Outdoor Kitchen", "Cabana", "Full Bath", "Bar Seating", "Fireplace"],
  },
  "outdoor-spaces": {
    styleSlug: "outdoor-living",
    styleLabel: "Outdoor Living",
    quickChips: ["Outdoor Kitchen", "Fire Pit", "Patio", "Pergola", "Pavilion"],
  },
  fireplaces: {
    styleSlug: "custom-fireplace",
    styleLabel: "Custom Fireplace",
    quickChips: ["Stacked Stone", "Outdoor Fireplace", "Built-Ins", "Brick", "Wood Mantel"],
  },
  "hd-renderings": {
    styleSlug: "3d-rendering",
    styleLabel: "3D Rendering",
    quickChips: ["Exterior", "Deck Design", "Garage Plan", "Porch Concept", "Kitchen Layout"],
  },
};

export type ServiceAreaTown = {
  name: string;
  slug: string;
  state: string;
  lat: number;
  lng: number;
};

export const SERVICE_AREA_TOWNS: readonly ServiceAreaTown[] = [
  { name: "Peachtree City", slug: "peachtree-city", state: "GA", lat: 33.3968, lng: -84.5958 },
  { name: "Newnan", slug: "newnan", state: "GA", lat: 33.3807, lng: -84.7997 },
  { name: "Fayetteville", slug: "fayetteville", state: "GA", lat: 33.4487, lng: -84.4549 },
  { name: "Senoia", slug: "senoia", state: "GA", lat: 33.3023, lng: -84.5538 },
  { name: "Tyrone", slug: "tyrone", state: "GA", lat: 33.4712, lng: -84.5974 },
  { name: "Brooks", slug: "brooks", state: "GA", lat: 33.2921, lng: -84.4566 },
  { name: "Sharpsburg", slug: "sharpsburg", state: "GA", lat: 33.3379, lng: -84.6499 },
  { name: "Woolsey", slug: "woolsey", state: "GA", lat: 33.3629, lng: -84.4071 },
  { name: "Turin", slug: "turin", state: "GA", lat: 33.3262, lng: -84.6352 },
  { name: "Haralson", slug: "haralson", state: "GA", lat: 33.2265, lng: -84.5716 },
  { name: "Fairburn", slug: "fairburn", state: "GA", lat: 33.5671, lng: -84.581 },
  { name: "Palmetto", slug: "palmetto", state: "GA", lat: 33.5162, lng: -84.6685 },
  { name: "Grantville", slug: "grantville", state: "GA", lat: 33.2348, lng: -84.8355 },
  { name: "Moreland", slug: "moreland", state: "GA", lat: 33.2857, lng: -84.7694 },
  { name: "Hampton", slug: "hampton", state: "GA", lat: 33.3871, lng: -84.2827 },
  { name: "Griffin", slug: "griffin", state: "GA", lat: 33.2468, lng: -84.2641 },
  { name: "McDonough", slug: "mcdonough", state: "GA", lat: 33.4473, lng: -84.1469 },
  { name: "Stockbridge", slug: "stockbridge", state: "GA", lat: 33.5443, lng: -84.2338 },
  { name: "LaGrange", slug: "lagrange", state: "GA", lat: 33.0393, lng: -85.0313 },
  { name: "Atlanta", slug: "atlanta", state: "GA", lat: 33.749, lng: -84.388 },
];

/** Cities and towns in Fayette and Coweta counties (Palmetto straddles Coweta and Fulton). */
export const FAYETTE_COWETA_CITIES: readonly string[] = [
  "Brooks",
  "Fayetteville",
  "Grantville",
  "Haralson",
  "Moreland",
  "Newnan",
  "Palmetto",
  "Peachtree City",
  "Senoia",
  "Sharpsburg",
  "Turin",
  "Tyrone",
  "Woolsey",
];

export type PhotoMetaEntry = {
  alt?: string;
  city?: string;
  style?: string;
  feature?: string;
  width?: number;
  height?: number;
  takenAt?: string;
  uploadedAt?: string;
  watermarked?: boolean;
};

function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Match EXIF GPS coordinates to the nearest Georgia service-area town within 18 miles. */
export function matchNearestServiceTown(
  lat: number,
  lng: number,
  maxMiles = 18,
): { town: ServiceAreaTown; distanceMiles: number } | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  let best: { town: ServiceAreaTown; distanceMiles: number } | null = null;
  for (const town of SERVICE_AREA_TOWNS) {
    const distanceMiles = haversineMiles(lat, lng, town.lat, town.lng);
    if (distanceMiles <= maxMiles && (!best || distanceMiles < best.distanceMiles)) {
      best = { town, distanceMiles };
    }
  }
  return best;
}

/** Deduplicate repeated hyphen-separated tokens (e.g. "custom-deck-deck-porch" -> "custom-deck-porch"). */
function dedupeSlugTokens(parts: string[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of parts) {
    for (const tok of slugPart(raw).split("-")) {
      if (!tok || seen.has(tok)) continue;
      seen.add(tok);
      out.push(tok);
    }
  }
  return out.join("-").slice(0, 72).replace(/-+$/, "");
}

/**
 * Build the SEO base stem (without sequence number or extension):
 * e.g. `custom-deck-composite-peachtree-city-ga`
 */
export function buildSeoStemBase(opts: {
  category: GalleryCategory;
  feature?: string;
  city?: string;
}): string {
  const profile = CATEGORY_SEO_PROFILES[opts.category];
  const styleSlug = profile?.styleSlug ?? slugPart(opts.category);
  const featureSlug = slugPart(opts.feature ?? "");
  const citySlug = slugPart(opts.city ?? "");

  const segments: string[] = [styleSlug];
  if (featureSlug) segments.push(featureSlug);
  if (citySlug) {
    segments.push(citySlug);
    if (!citySlug.endsWith("-ga")) segments.push("ga");
  }
  const stem = dedupeSlugTokens(segments);
  return stem || "pfeifer-project";
}

export function buildSeoFileName(opts: {
  category: GalleryCategory;
  feature?: string;
  city?: string;
  seq: number;
  ext?: "webp" | "jpg";
}): string {
  const base = buildSeoStemBase(opts);
  const pad = String(Math.max(1, Math.round(opts.seq))).padStart(2, "0");
  return `${base}-${pad}.${opts.ext ?? "webp"}`;
}

/** Build a natural, human-readable SEO alt text from category, feature, and city. */
export function buildSeoAlt(opts: {
  category: GalleryCategory;
  feature?: string;
  city?: string;
}): string {
  const profile = CATEGORY_SEO_PROFILES[opts.category];
  const styleLabel = profile?.styleLabel ?? "Custom construction project";
  const feature = (opts.feature ?? "").trim();
  const city = (opts.city ?? "").trim();

  const subject = feature
    ? feature.toLowerCase().includes(styleLabel.toLowerCase())
      ? feature
      : `${styleLabel} with ${feature.toLowerCase()}`
    : styleLabel;

  const formattedSubject = subject.charAt(0).toUpperCase() + subject.slice(1);
  if (city) {
    const cityWithState = /,\s*[A-Z]{2}$/.test(city) ? city : `${city}, GA`;
    return `${formattedSubject} in ${cityWithState} by Pfeifer Building Company`;
  }
  return `${formattedSubject} by Pfeifer Building Company`;
}
