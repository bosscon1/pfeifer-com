import { useCallback, useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { PhotoGrid } from "@/components/photo-grid";
import { SixReasons } from "@/components/six-reasons";
import type { LightboxPhoto } from "@/components/lightbox";
import type { GalleryCategory } from "@/lib/gallery";
import { loadGalleryAlbum, type GalleryAlbum } from "@/lib/gallery.functions";
import { GALLERY_UPDATED_EVENT, galleryForPathname } from "@/lib/gallery-routes";
import type { InlinePhotoSlotId } from "@/lib/inline-photos";
import { isLivePfeiferHost, phpLoadPublicGalleryAlbum } from "@/lib/php-bridge";

export type ServiceSection = {
  heading: string;
  body?: string;
  paragraphs?: string[];
  bullets?: Array<{ lead?: string; text: string }>;
  faqs?: Array<{ q: string; a: string }>;
  photo?: { slotId?: InlinePhotoSlotId; label: string; reference?: string };
  beforeAfter?: {
    title?: string;
    intro?: string;
    before: { slotId?: InlinePhotoSlotId; label: string; reference?: string };
    after: { slotId?: InlinePhotoSlotId; label: string; reference?: string };
  };
};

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
  sections: ServiceSection[];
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
            {s.photo ? (
              <InlinePhotoPlaceholder
                slotId={s.photo.slotId}
                label={s.photo.label}
                reference={s.photo.reference}
              />
            ) : null}
            <h2 className="font-display text-2xl text-ink">{s.heading}</h2>
            {s.body ? (
              <p className="mt-3 text-base leading-relaxed text-muted">{s.body}</p>
            ) : null}
            {s.paragraphs?.map((p) => (
              <p key={p.slice(0, 40)} className="mt-3 text-base leading-relaxed text-muted">
                {p}
              </p>
            ))}
            {s.bullets && s.bullets.length > 0 ? (
              <ul className="mt-4 space-y-2.5 border-l-2 border-pfeifer/40 pl-5">
                {s.bullets.map((b) => (
                  <li key={`${b.lead ?? ""}-${b.text.slice(0, 30)}`} className="text-base leading-relaxed text-muted">
                    {b.lead ? <strong className="text-ink">{b.lead}</strong> : null}
                    {b.lead ? " " : ""}
                    {b.text}
                  </li>
                ))}
              </ul>
            ) : null}
            {s.faqs && s.faqs.length > 0 ? (
              <dl className="mt-6 divide-y divide-line border-y border-line">
                {s.faqs.map((faq) => (
                  <div key={faq.q} className="py-4">
                    <dt className="font-sans text-base font-bold text-ink">{faq.q}</dt>
                    <dd className="mt-2 text-base leading-relaxed text-muted">{faq.a}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {s.beforeAfter ? (
              <div className="mt-6">
                {s.beforeAfter.intro ? (
                  <p className="text-base leading-relaxed text-muted">{s.beforeAfter.intro}</p>
                ) : null}
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <InlinePhotoPlaceholder
                    slotId={s.beforeAfter.before.slotId}
                    label={s.beforeAfter.before.label}
                    reference={s.beforeAfter.before.reference}
                    className="my-0"
                  />
                  <InlinePhotoPlaceholder
                    slotId={s.beforeAfter.after.slotId}
                    label={s.beforeAfter.after.label}
                    reference={s.beforeAfter.after.reference}
                    className="my-0"
                  />
                </div>
              </div>
            ) : null}
          </section>
        ))}
      </article>
      <PhotoGrid items={effectivePhotos} layout={effectiveLayout} />
      <SixReasons />
      <CtaBand />
    </main>
  );
}
