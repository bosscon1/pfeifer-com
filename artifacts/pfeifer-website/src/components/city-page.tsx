import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { SERVICES } from "@/data/site";
import type { InlinePhotoSlotId } from "@/lib/inline-photos";

export type CityHighlight = {
  lead: string;
  body: string;
};

export function CityPage({
  city,
  county,
  title,
  lede,
  why,
  whyParagraphs,
  highlights,
  photoSlotId,
  photoLabel,
  photoReference,
  photoCaption,
  largePhoto = false,
}: {
  city: string;
  county: string;
  title: string;
  lede: string;
  why?: string;
  whyParagraphs?: string[];
  highlights?: CityHighlight[];
  photoSlotId?: InlinePhotoSlotId;
  photoLabel?: string;
  photoReference?: string;
  photoCaption?: string;
  largePhoto?: boolean;
}) {
  const paragraphs = whyParagraphs ?? (why ? [why] : []);

  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt={`${city}, Georgia homes`}
        eyebrow={county}
        title={title}
        lede={lede}
      />

      {/* Section 1: Why Choose Us (White Paper) */}
      <section className="bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className={`grid gap-10 ${photoLabel ? "items-center lg:grid-cols-12" : "max-w-3xl"}`}>
            <div className={photoLabel ? (largePhoto ? "lg:col-span-6" : "lg:col-span-7") : ""}>
              <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                {county}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                Why choose us in {city}?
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

              <div className="mt-8 flex justify-center">
                <Link
                  to="/contact/"
                  className="inline-flex min-h-11 items-center bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {photoLabel ? (
              <div className={largePhoto ? "lg:col-span-6" : "lg:col-span-5"}>
                <InlinePhotoPlaceholder
                  slotId={photoSlotId}
                  label={photoLabel}
                  reference={photoReference}
                  className={
                    largePhoto
                      ? "my-0 shadow-[12px_12px_0_0_rgba(0,74,173,0.08)] lg:aspect-auto lg:h-[428px] lg:w-full"
                      : "my-0 shadow-[12px_12px_0_0_rgba(0,74,173,0.08)]"
                  }
                />
                {photoCaption ? (
                  <p className="mt-4 text-center text-base font-medium text-muted">{photoCaption}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Section 2: Services in {city} (Warm Cream) */}
      <section className="border-y border-line bg-cream py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
            What we build
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Services in {city}
          </h2>
          <p className="mt-2 text-base text-muted">
            Click a service below to discover more about what we offer in your area.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <li key={s.href}>
                <Link
                  to={s.href}
                  className="group flex items-center justify-between border border-line bg-paper px-5 py-4 text-sm font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
                >
                  <span>{s.title}</span>
                  <ArrowRight className="size-4 shrink-0 text-pfeifer transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title={`Remodeling in ${city}`} />
    </main>
  );
}
