import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CityGallery } from "@/components/city-gallery";
import { CtaBand } from "@/components/cta-band";
import { FinancingSection } from "@/components/financing-section";
import { Lightbox } from "@/components/lightbox";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { ReviewBanner } from "@/components/review-banner";
import { ServiceFaqSection } from "@/components/service-page";
import { CORE_SERVICES, PRIORITY_CITIES } from "@/data/site";
import { faqsForTown } from "@/lib/faq";
import { useFaqs } from "@/lib/faq-store";
import type { InlinePhotoSlotId } from "@/lib/inline-photos";
import { responsiveImage } from "@/lib/responsive-image";
import { breadcrumbJsonLd } from "@/lib/seo";

export type CityHighlight = {
  lead: string;
  body: string;
};

export type CityLocalSection = {
  heading: string;
  body: string;
  bullets?: ReadonlyArray<string>;
  links?: ReadonlyArray<{ href: string; label: string }>;
};

export type CityProject = {
  name: string;
  paragraphs: ReadonlyArray<string>;
  href?: string;
  photoSlotId: InlinePhotoSlotId;
  photoLabel: string;
  photoSrc?: string;
  morePhotos?: ReadonlyArray<{ src: string; alt: string }>;
};

export type CityRecentProjects = {
  intro: string;
  items: ReadonlyArray<{ neighborhood: string; name: string; body: string;
    quote?: string;
    photos?: ReadonlyArray<{ src: string; alt: string }>;
  }>;
};

/** Every photo of one project; tap one to see it whole. */
function ProjectPhotos({ photos }: { photos: ReadonlyArray<{ src: string; alt: string }> }) {
  const [open, setOpen] = useState<number | null>(null);
  const step = (by: number) =>
    setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length));

  return (
    <>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`View larger: ${photo.alt}`}
            className="block cursor-zoom-in overflow-hidden bg-cream"
          >
            <img
              {...responsiveImage(photo.src, "(min-width: 768px) 280px, 50vw")}
              alt={photo.alt}
              width={1200}
              height={1200}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full object-cover"
            />
          </button>
        ))}
      </div>
      {open !== null ? (
        <Lightbox
          items={photos.map((p) => ({ ...p }))}
          index={open}
          onClose={() => setOpen(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      ) : null}
    </>
  );
}

export function CityPage({
  city,
  county,
  title,
  lede,
  whyHeading,
  why,
  whyParagraphs,
  highlights,
  localSections,
  photoSlotId,
  photoLabel,
  photoReference,
  photoCaption,
  project,
  recentProjects,
}: {
  city: string;
  county: string;
  title: string;
  lede: string;
  whyHeading?: string;
  why?: string;
  whyParagraphs?: string[];
  highlights?: CityHighlight[];
  localSections?: ReadonlyArray<CityLocalSection>;
  photoSlotId?: InlinePhotoSlotId;
  photoLabel?: string;
  photoReference?: string;
  photoCaption?: string;
  project?: CityProject;
  recentProjects?: CityRecentProjects;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const faqs = faqsForTown(useFaqs(), city.toLowerCase().replace(/ /g, "-")).map((f) => ({
    q: f.question,
    a: f.answer,
  }));
  const paragraphs = whyParagraphs ?? (why ? [why] : []);
  const caption = photoCaption ?? `${county}, GA`;
  const nearbyTowns = PRIORITY_CITIES.filter((c) => c.href !== pathname);
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Service Area", path: "/service-area/" },
    { name: `${city}, GA`, path: pathname },
  ]);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbs }} />
      <PageHero
        image="/images/full-home.jpg"
        alt={`${city}, Georgia homes`}
        eyebrow={county}
        title={title}
        lede={lede}
        showCtas
        financingLink
      />

      {/* Section 1: Local Overview (White Paper) */}
      <section className="bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className={`grid gap-10 ${photoLabel ? "items-center lg:grid-cols-12" : "max-w-3xl"}`}>
            <div className={photoLabel ? "lg:col-span-6" : ""}>
              <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                {county}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                {whyHeading ?? `Why choose Pfeifer in ${city}?`}
              </h2>

              {paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="mt-4 text-base leading-8 text-muted">
                  {p}
                </p>
              ))}

              {highlights && highlights.length > 0 ? (
                <ul className="mt-6 space-y-3 border-l-2 border-pfeifer/40 pl-5">
                  {highlights.map((item) => (
                    <li key={item.lead} className="text-base leading-relaxed text-muted">
                      <strong className="text-ink">{item.lead}</strong> — {item.body}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-8 flex justify-center sm:justify-start">
                <Link
                  to="/contact/"
                  className="inline-flex min-h-11 items-center bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {photoLabel ? (
              <div className="lg:col-span-6">
                <InlinePhotoPlaceholder
                  slotId={photoSlotId}
                  label={photoLabel}
                  reference={photoReference}
                  className="my-0 shadow-[12px_12px_0_0_rgba(0,74,173,0.08)] lg:aspect-auto lg:h-[428px] lg:w-full"
                />
                {caption ? (
                  <p className="mt-4 text-center text-base font-medium text-muted">{caption}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Section 2: Our Services in {city} (Warm Cream) */}
      <section className="border-y border-line bg-cream py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
            What we build
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Our Services in {city}
          </h2>
          <p className="mt-2 max-w-2xl text-base text-muted">
            Select a service below to learn how Pfeifer Building Company plans, permits, and builds
            projects in {city}.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_SERVICES.map((s) => (
              <li key={s.href}>
                <Link
                  to={s.href}
                  className="group flex h-full flex-col justify-between border border-line bg-paper p-5 text-ink no-underline transition-colors hover:border-pfeifer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-semibold group-hover:text-pfeifer">
                        {s.title}
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-pfeifer transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{s.blurb}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 3: Local Know-How & Highlights (White Paper) */}
      {localSections && localSections.length > 0 ? (
        <section className="bg-paper py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {project ? (
              <div className="mb-14 grid items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <InlinePhotoPlaceholder
                    slotId={project.photoSlotId}
                    label={project.photoLabel}
                    fallbackSrc={project.photoSrc}
                    className="my-0"
                  />
                </div>
                <div className="lg:col-span-7">
                  <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                    Featured {city} project
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-semibold text-ink">{project.name}</h2>
                  {project.paragraphs.map((p) => (
                    <p key={p.slice(0, 40)} className="mt-4 text-base leading-8 text-muted">
                      {p}
                    </p>
                  ))}
                  {project.href ? (
                    <Link
                      to={project.href}
                      className="mt-4 inline-flex min-h-10 items-center gap-1.5 font-sans text-sm font-semibold text-pfeifer no-underline hover:underline"
                    >
                      <span>See how we built it</span>
                      <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
                {project.morePhotos && project.morePhotos.length > 3 ? (
                  <div className="lg:col-span-12">
                    <ProjectPhotos photos={project.morePhotos} />
                  </div>
                ) : project.morePhotos ? (
                  <div className="grid gap-4 sm:grid-cols-3 lg:col-span-12">
                    {project.morePhotos.map((photo) => (
                      <img
                        key={photo.src}
                        {...responsiveImage(photo.src, "(min-width: 640px) 360px, 100vw")}
                        alt={photo.alt}
                        width={1200}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
            {recentProjects ? (
              <div className="mb-14">
                <h2 className="font-display text-3xl font-semibold text-ink">
                  More {city} projects
                </h2>
                <p className="mt-3 max-w-3xl text-base leading-8 text-muted">{recentProjects.intro}</p>
                <div className="mt-8 space-y-10">
                  {recentProjects.items.map((item) => (
                    <article key={item.name} className="border-t border-line pt-5">
                      <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                        {item.neighborhood}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-semibold text-ink">{item.name}</h3>
                      <p className="mt-3 max-w-3xl text-base leading-7 text-muted">{item.body}</p>
                      {item.quote ? (
                        <p className="mt-3 max-w-3xl text-base italic leading-7 text-muted">{item.quote}</p>
                      ) : null}
                      {item.photos ? <ProjectPhotos photos={item.photos} /> : null}
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="grid gap-10 md:grid-cols-2">
              {localSections.map((sec) => (
                <article key={sec.heading} className="border-t-2 border-pfeifer/70 pt-5">
                  <h2 className="font-display text-2xl font-semibold text-ink">{sec.heading}</h2>
                  <p className="mt-3 text-base leading-8 text-muted">{sec.body}</p>
                  {sec.bullets && sec.bullets.length > 0 ? (
                    <ul className="mt-4 space-y-2 border-l-2 border-pfeifer/35 pl-4 text-sm leading-relaxed text-muted">
                      {sec.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  ) : null}
                  {sec.links && sec.links.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {sec.links.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          className="inline-flex min-h-10 items-center gap-1.5 font-sans text-sm font-semibold text-pfeifer no-underline hover:underline"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CityGallery city={city} />

      <FinancingSection />

      <ReviewBanner />

      {/* Section 4: Town FAQs (Warm Cream Colored Band) */}
      {faqs.length > 0 ? (
        <ServiceFaqSection
          band={{
            eyebrow: `${city} FAQs`,
            heading: `Questions About Building in ${city}`,
            intro: `Common questions from ${city} and ${county} homeowners about permits, scope, and fixed-price or cost-plus contracts.`,
            ctaHeading: `Planning a project in ${city}?`,
            ctaBody: `Tell us what you want to build in ${city} — we’ll walk through local permits, timelines, and contract options with you.`,
            faqs,
          }}
        />
      ) : null}

      {/* Section 5: Nearby Towns (White Paper for clean contrast with Cream FAQs & Blue CTA) */}
      <section className="bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
            Service area
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink">Nearby towns we serve</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyTowns.map((town) => (
              <li key={town.href}>
                <Link
                  to={town.href}
                  className="group flex min-h-12 items-center justify-between border border-line bg-cream/55 px-5 py-3 text-sm font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:bg-paper hover:text-pfeifer"
                >
                  <span>{town.name}, GA</span>
                  <ArrowRight className="size-4 shrink-0 text-pfeifer transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm">
            <Link
              to="/service-area/"
              className="inline-flex items-center gap-1.5 font-semibold text-pfeifer no-underline hover:underline"
            >
              <span>View our entire Fayette &amp; Coweta County service area</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <CtaBand title={`Remodeling in ${city}`} />
    </main>
  );
}
