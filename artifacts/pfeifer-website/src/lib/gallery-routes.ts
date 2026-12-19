import type { GalleryCategory } from "@/lib/gallery";

export const ROUTE_GALLERY_MAP: ReadonlyArray<{
  path: string;
  category: GalleryCategory;
  label: string;
}> = [
  { path: "/decks-by-pfeifer", category: "decks", label: "Decks" },
  { path: "/kitchens", category: "kitchens", label: "Kitchen Remodels" },
  { path: "/bathroom-remodels", category: "bathrooms", label: "Bathroom Remodels" },
  { path: "/detached-garages", category: "garages", label: "Detached Garages" },
  { path: "/home-addition-contractor", category: "additions", label: "Home Additions" },
  { path: "/sunroom", category: "additions", label: "Home Additions" },
  { path: "/basement-remodels", category: "basements", label: "Basement Remodels" },
  { path: "/commercial-buildings", category: "commercial", label: "Commercial" },
  { path: "/full-home-remodels", category: "full-home-remodels", label: "Full Home Remodels" },
  { path: "/covered-porches-by-pfeifer", category: "porches", label: "Covered Porches" },
  { path: "/pool-houses-by-pfeifer", category: "poolhouses", label: "Pool Houses" },
  { path: "/outdoor-kitchen", category: "outdoor-spaces", label: "Outdoor Spaces" },
];

export function galleryForPathname(
  pathname: string,
): { category: GalleryCategory; label: string } | null {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  const hit = ROUTE_GALLERY_MAP.find((entry) => entry.path === normalized);
  return hit ? { category: hit.category, label: hit.label } : null;
}

export const GALLERY_UPDATED_EVENT = "pfeifer:gallery-updated";

export function notifyGalleryUpdated(category: GalleryCategory): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(GALLERY_UPDATED_EVENT, { detail: { category } }));
}
