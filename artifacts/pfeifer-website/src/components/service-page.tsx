import { useCallback, useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { CtaBand } from "@/components/cta-band";
import { FinancingSection } from "@/components/financing-section";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { PhotoGrid } from "@/components/photo-grid";
import { ReviewBanner } from "@/components/review-banner";
import { SixReasons } from "@/components/six-reasons";
import type { LightboxPhoto } from "@/components/lightbox";
import { PRIORITY_CITIES } from "@/data/site";
import type { GalleryCategory } from "@/lib/gallery";
import { loadGalleryAlbum, type GalleryAlbum } from "@/lib/gallery.functions";
import { GALLERY_UPDATED_EVENT, galleryForPathname } from "@/lib/gallery-routes";
import type { InlinePhotoSlotId } from "@/lib/inline-photos";
import { isLivePfeiferHost, phpLoadPublicGalleryAlbum } from "@/lib/php-bridge";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";

export type ServiceSection = {
  heading: string;
  body?: string;
  paragraphs?: string[];
  bullets?: Array<{ lead?: string; text: string }>;
  faqs?: Array<{ q: string; a: string }>;
  links?: Array<{ href: string; label: string }>;
  photo?: {
    slotId?: InlinePhotoSlotId;
    label: string;
    reference?: string;
    fallbackSrc?: string;
  };
  badge?: {
    src: string;
    alt: string;
  };
  beforeAfter?: {
    title?: string;
    intro?: string;
    before: { slotId?: InlinePhotoSlotId; label: string; reference?: string };
    after: { slotId?: InlinePhotoSlotId; label: string; reference?: string };
  };
};

export type ServiceFaqBand = {
  eyebrow?: string;
  heading: string;
  intro?: string;
  faqs: ReadonlyArray<{ q: string; a: string }>;
  ctaHeading?: string;
  ctaBody?: string;
  ctaHref?: string;
  ctaLabel?: string;
  secondaryLink?: { href: string; label: string };
};

export function ServicePage({
  image,
  video,
  overlay = 55,
  eyebrow,
  title,
  lede,
  primaryCtaLabel = "Get a Free Quote",
  serviceType,
  serviceDescription,
  breadcrumbName,
  sections,
  faqBand,
  photos,
  photoLayout = "grid",
  galleryCategory,
  relatedLinks,
}: {
  image: string;
  video?: string;
  overlay?: number;
  eyebrow?: string;
  title: string;
  lede: string;
  primaryCtaLabel?: string;
  serviceType?: string;
  serviceDescription?: string;
  breadcrumbName?: string;
  sections: ServiceSection[];
  faqBand?: ServiceFaqBand;
  photos: LightboxPhoto[];
  photoLayout?: "grid" | "masonry";
  galleryCategory?: GalleryCategory;
  relatedLinks?: Array<{ href: string; label: string }>;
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

  const serviceSchema = serviceType
    ? serviceJsonLd({
        name: breadcrumbName ?? title,
        serviceType,
        description: serviceDescription ?? lede,
        path: pathname,
      })
    : null;
  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: breadcrumbName ?? title, path: pathname },
  ]);

  const isStandaloneFaqSection = (s: ServiceSection) =>
    Boolean(
      s.faqs &&
        s.faqs.length > 0 &&
        !s.body &&
        !s.paragraphs?.length &&
        !s.bullets?.length &&
        !s.photo &&
        !s.beforeAfter,
    );
  const liftedFaqSection = !faqBand ? sections.find(isStandaloneFaqSection) : undefined;
  const editorialSections = liftedFaqSection
    ? sections.filter((s) => s !== liftedFaqSection)
    : sections;
  const resolvedFaqBand: ServiceFaqBand | undefined =
    faqBand ??
    (liftedFaqSection?.faqs
      ? {
          eyebrow: liftedFaqSection.heading,
          heading: "Answers Before You Build",
          intro: `Straight answers on timelines, permits, and fixed-price or cost-plus contracts for ${(breadcrumbName ?? title).toLowerCase()} in Fayette and Coweta counties.`,
          faqs: liftedFaqSection.faqs,
        }
      : undefined);

  return (
    <main>
      {serviceSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serviceSchema }} />
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbSchema }} />
      <PageHero
        image={effectiveImage}
        video={effectiveVideo}
        overlay={effectiveOverlay}
        alt={title}
        eyebrow={eyebrow}
        title={title}
        lede={lede}
        showCtas
        primaryCtaLabel={primaryCtaLabel}
      />
      <article className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        {editorialSections.map((s, index) => {
          const hasRightBadge = !s.photo && Boolean(s.badge);
          return (
          <section
            key={s.heading}
            className={`relative grid gap-7 border-b border-line/90 py-9 first:pt-0 last:border-b-0 md:grid-cols-12 md:gap-10 md:py-12 ${
              s.photo || hasRightBadge ? "items-center" : "md:grid-cols-1"
            }`}
          >
            <div
              className={
                s.photo
                  ? "md:col-span-7"
                  : hasRightBadge
                    ? "md:col-span-8"
                    : "md:col-span-12"
              }
            >
              <div className="mb-3 flex items-center gap-3" aria-hidden="true">
                <span className="h-px w-10 bg-pfeifer" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-pfeifer">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h2 className="max-w-2xl font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                {s.heading}
              </h2>
              {s.body ? (
                <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{s.body}</p>
              ) : null}
              {s.paragraphs?.map((p) => (
                <p key={p.slice(0, 40)} className="mt-3 max-w-2xl text-base leading-8 text-muted">
                  {p}
                </p>
              ))}
              {s.bullets && s.bullets.length > 0 ? (
                <ul className="mt-5 space-y-2.5 border-l-2 border-pfeifer/40 pl-5">
                  {s.bullets.map((b) => (
                    <li key={`${b.lead ?? ""}-${b.text.slice(0, 30)}`} className="text-base leading-relaxed text-muted">
                      {b.lead ? <strong className="text-ink">{b.lead}</strong> : null}
                      {b.lead ? " " : ""}
                      {b.text}
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.faqs && s.faqs.length > 0 ? <FaqAccordion faqs={s.faqs} /> : null}
              {s.links && s.links.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  {s.links.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-cream/60 px-4 py-2 font-sans text-sm font-semibold text-pfeifer no-underline transition-colors hover:border-pfeifer hover:bg-paper"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}
              {s.beforeAfter ? (
                <div className="mt-6">
                  {s.beforeAfter.intro ? (
                    <p className="text-base leading-relaxed text-muted">{s.beforeAfter.intro}</p>
                  ) : null}
                  <BeforeAfterSlider
                    before={s.beforeAfter.before}
                    after={s.beforeAfter.after}
                    className="mt-4"
                    gridClassName="grid gap-4 sm:grid-cols-2"
                  />
                </div>
              ) : null}
            </div>
            {s.photo ? (
              <div
                className={`md:col-span-5 ${
                  index % 2 === 0 ? "md:translate-y-2" : "md:translate-y-7"
                }`}
              >
                <InlinePhotoPlaceholder
                  slotId={s.photo.slotId}
                  label={s.photo.label}
                  reference={s.photo.reference}
                  fallbackSrc={s.photo.fallbackSrc}
                  className="my-0 shadow-[12px_12px_0_0_rgba(0,74,173,0.08)]"
                />
              </div>
            ) : hasRightBadge && s.badge ? (
              <div className="flex justify-center md:col-span-4 md:justify-end">
                <img
                  src={s.badge.src}
                  alt={s.badge.alt}
                  width={220}
                  height={220}
                  loading="lazy"
                  className="h-auto w-40 object-contain drop-shadow-[0_8px_18px_rgba(12,26,46,0.14)] sm:w-48 md:w-52"
                />
              </div>
            ) : null}
            <div className="absolute bottom-0 left-0 h-[2px] w-16 bg-pfeifer/75" aria-hidden="true" />
          </section>
          );
        })}
      </article>
      {resolvedFaqBand ? <ServiceFaqSection band={resolvedFaqBand} /> : null}
      <ReviewBanner />
      <PhotoGrid
        items={effectivePhotos}
        layout={effectiveLayout}
        photosPerPage={liveAlbum?.photosPerPage}
      />
      <SixReasons />
      <FinancingSection />
      <section className="border-y border-line bg-cream py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
            Service area
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink">Where we build</h2>
          <p className="mt-2 max-w-2xl text-base text-muted">
            Based in Tyrone, GA, Pfeifer Building Company serves homeowners and businesses across
            Fayette and Coweta counties.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRIORITY_CITIES.map((city) => (
              <li key={city.href}>
                <Link
                  to={city.href}
                  className="group flex min-h-12 items-center justify-between border border-line bg-paper px-5 py-3 text-sm font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
                >
                  <span>{city.name}, GA</span>
                  <ArrowRight className="size-4 shrink-0 text-pfeifer transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <Link
              to="/service-area/"
              className="inline-flex items-center gap-1.5 font-semibold text-pfeifer no-underline hover:underline"
            >
              <span>View our entire service area</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            {relatedLinks?.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="font-semibold text-ink no-underline hover:text-pfeifer hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </main>
  );
}

export function ServiceFaqSection({ band }: { band: ServiceFaqBand }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative border-y border-line bg-cream py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-pfeifer" aria-hidden="true" />
            <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
              {band.eyebrow ?? "Common questions"}
            </p>
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            {band.heading}
          </h2>
          {band.intro ? (
            <p className="mt-4 text-base leading-relaxed text-muted">{band.intro}</p>
          ) : null}
          <div className="mt-7 border-l-4 border-pfeifer bg-pfeifer-light p-5">
            <p className="font-display text-base font-semibold text-ink">
              {band.ctaHeading ?? "Have a specific lot or permit question?"}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {band.ctaBody ??
                "Tell us your town and what you want to build — we’ll walk through setbacks, permits, and contract options with you."}
            </p>
            <Link
              to={band.ctaHref ?? "/contact/"}
              className="mt-4 inline-flex items-center gap-1.5 font-sans text-sm font-bold text-pfeifer no-underline transition-colors hover:text-pfeifer-dark hover:underline"
            >
              <span>{band.ctaLabel ?? "Request a free quote"}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {band.secondaryLink ? (
            <div className="mt-5">
              <Link
                to={band.secondaryLink.href}
                className="inline-flex min-h-10 items-center gap-1.5 font-sans text-sm font-bold uppercase tracking-wide text-pfeifer no-underline hover:text-pfeifer-dark hover:underline"
              >
                <span>{band.secondaryLink.label}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>

        <div className="space-y-3 lg:col-span-8">
          {band.faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.q}
                className={`border bg-paper transition-colors ${
                  isOpen
                    ? "border-pfeifer/50 border-l-4 border-l-pfeifer shadow-[0_8px_24px_rgba(0,74,173,0.08)]"
                    : "border-line hover:border-pfeifer/50"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-sans text-base font-semibold transition-colors sm:px-6 ${
                    isOpen ? "bg-pfeifer-light/55 text-pfeifer-dark" : "text-ink hover:text-pfeifer"
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={`inline-flex size-7 shrink-0 items-center justify-center font-mono text-xs font-bold transition-colors ${
                        isOpen ? "bg-pfeifer text-paper" : "bg-pfeifer-light text-pfeifer"
                      }`}
                      aria-hidden="true"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{faq.q}</span>
                  </span>
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center border transition-colors ${
                      isOpen
                        ? "border-pfeifer bg-pfeifer text-paper"
                        : "border-line bg-cream/70 text-pfeifer"
                    }`}
                    aria-hidden="true"
                  >
                    {isOpen ? <Minus className="size-4" /> : <Plus className="size-4" />}
                  </span>
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-200 ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-line/60 px-5 py-4 pl-[3.75rem] text-base leading-relaxed text-muted sm:px-6 sm:pl-[4.25rem]">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FaqAccordion({ faqs }: { faqs: ReadonlyArray<{ q: string; a: string }> }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="mt-6 divide-y divide-line border-y border-line">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={faq.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 py-4 text-left font-sans text-base font-semibold text-ink transition-colors hover:text-pfeifer"
            >
              <span>{faq.q}</span>
              <span
                className={`flex size-8 shrink-0 items-center justify-center border transition-colors ${
                  isOpen
                    ? "border-pfeifer bg-pfeifer text-paper"
                    : "border-line bg-cream/60 text-pfeifer"
                }`}
                aria-hidden="true"
              >
                {isOpen ? <Minus className="size-4" /> : <Plus className="size-4" />}
              </span>
            </button>
            <div
              className={`grid transition-[grid-template-rows] duration-200 ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-5 pr-12 text-base leading-relaxed text-muted">{faq.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
