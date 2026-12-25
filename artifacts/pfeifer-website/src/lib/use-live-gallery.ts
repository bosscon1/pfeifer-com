import { useCallback, useEffect, useState } from "react";
import type { GalleryCategory } from "@/lib/gallery";
import { loadGalleryAlbum, type GalleryAlbum } from "@/lib/gallery.functions";
import { GALLERY_UPDATED_EVENT } from "@/lib/gallery-routes";
import { isLivePfeiferHost, phpLoadPublicGalleryAlbum } from "@/lib/php-bridge";

/** The current uploaded album for a gallery, refreshed after staff change it. */
export function useLiveGallery(category: GalleryCategory | null): GalleryAlbum | null {
  const [liveAlbum, setLiveAlbum] = useState<GalleryAlbum | null>(null);

  const fetchLive = useCallback(async (cat: GalleryCategory) => {
    try {
      const album = isLivePfeiferHost()
        ? await phpLoadPublicGalleryAlbum(cat)
        : await loadGalleryAlbum({ data: { category: cat } });
      if (album) setLiveAlbum(album);
    } catch {
      // Keep built-in fallback photos if live gallery fetch is unavailable.
    }
  }, []);

  useEffect(() => {
    setLiveAlbum(null);
    if (!category) return;
    void fetchLive(category);
  }, [category, fetchLive]);

  useEffect(() => {
    if (!category) return;
    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ category?: string }>).detail;
      if (!detail?.category || detail.category === category) {
        void fetchLive(category);
      }
    };
    window.addEventListener(GALLERY_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(GALLERY_UPDATED_EVENT, onUpdated);
  }, [category, fetchLive]);

  return liveAlbum;
}
