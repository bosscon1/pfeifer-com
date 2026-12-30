import seed from "@/data/heroes-seed.json";
import type { PageHeroMap } from "@/lib/page-heroes.functions";

type GalleryHero = { featuredUrl: string | null; overlay: number; videoUrl: string | null };

// Only the live-site build shows uploaded photos.
const LIVE = import.meta.env.VITE_PHP_CMS_ENABLED === "true";

export const PAGE_HERO_SNAPSHOT: PageHeroMap = LIVE ? (seed.pages as unknown as PageHeroMap) : {};
export const GALLERY_HERO_SNAPSHOT: Record<string, GalleryHero | undefined> = LIVE ? seed.galleries : {};
