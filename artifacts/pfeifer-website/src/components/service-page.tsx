import { useCallback, useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { PhotoGrid } from "@/components/photo-grid";
import { SixReasons } from "@/components/six-reasons";
import type { LightboxPhoto } from "@/components/lightbox";
import type { GalleryCategory } from "@/lib/gallery";
import { loadGalleryAlbum, type GalleryAlbum } from "@/lib/gallery.functions";
import { GALLERY_UPDATED_EVENT, galleryForPathname } from "@/lib/gallery-routes";
import { isLivePfeiferHost, phpLoadPublicGalleryAlbum } from "@/lib/php-bridge";

export function ServicePage({
  image,
  video,
  overlay = 55,
  eyebrow,
  title,
  lede,
  sections,
  photos,
  photoLayout = "grid",
  galleryCategory,
}: {
  image: string;
  video?: string;
  overlay?: number;
  eyebrow?: string;
  title: string;
  lede: string;
  sections: { heading: string; body: string }[];
  photos: LightboxPhoto[];
  photoLayout?: "grid" | "masonry";
  galleryCategory?: GalleryCategory;
}) {
  const { pathname, hash } = useRouterState({
    select: (s) => ({ pathname: s.location.pathname, hash: s.location.hash }),
  });
  const category = galleryCategory ?? galleryForPathname(pathname)?.category ?? null;
  const [liveAlbum, setLiveAlbum] = useState<GalleryAlbum | null>(null);

  useEffect(() => {
    if (hash !== "gallery" && hash !== "#gallery") return;
    const id = window.setTimeout(() => {
      document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    return () => window.clearTimeout(id);
  }, [pathname, hash]);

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

  const effectiveImage = liveAlbum?.featuredUrl || image;
  const effectiveVideo = liveAlbum ? liveAlbum.videoUrl || undefined : video;
  const effectiveOverlay = liveAlbum ? liveAlbum.overlay : overlay;
  const effectivePhotos = liveAlbum && liveAlbum.photos.length > 0 ? liveAlbum.photos : photos;
  const effectiveLayout = liveAlbum && liveAlbum.photos.length > 0 ? "masonry" : photoLayout;

  return (
    <main>
      <PageHero
        image={effectiveImage}
        video={effectiveVideo}
        overlay={effectiveOverlay}
        alt={title}
        eyebrow={eyebrow}
        title={title}
        lede={lede}
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        {sections.map((s) => (
          <section key={s.heading} className="mb-10">
            <h2 className="font-display text-2xl text-ink">{s.heading}</h2>
            <p className="mt-3 text-base leading-relaxed text-muted">{s.body}</p>
          </section>
        ))}
      </article>
      <PhotoGrid items={effectivePhotos} layout={effectiveLayout} />
      <SixReasons />
      <CtaBand />
    </main>
  );
}
