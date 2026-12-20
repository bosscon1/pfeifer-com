import { Link } from "@tanstack/react-router";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { useSiteContact } from "@/components/site-contact-provider";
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
  variant = "default",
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
  variant?: "default" | "banded";
}) {
  const contact = useSiteContact();
  const paragraphs = whyParagraphs ?? (why ? [why] : []);

  if (variant === "default") {
    return (
      <main>
        <PageHero
          image="/images/full-home.jpg"
          alt={`${city}, Georgia homes`}
          eyebrow={county}
          title={title}
          lede={lede}
        />
        <article className="mx-auto max-w-3xl px-4 py-14">
          <div className="mb-8">
            <Link
              to="/contact/"
              className="inline-flex min-h-11 items-center bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark"
            >
              Contact Us
            </Link>
          </div>

          {photoLabel ? (
            <InlinePhotoPlaceholder
              slotId={photoSlotId}
              label={photoLabel}
              reference={photoReference}
            />
          ) : null}

          <h2 className="mt-10 font-display text-2xl text-ink">
            Why Choose Us in {city}?
          </h2>

          {paragraphs.map((p) => (
            <p key={p.slice(0, 40)} className="mt-4 leading-relaxed text-muted">
              {p}
            </p>
          ))}

          {highlights && highlights.length > 0 ? (
            <ul className="mt-6 space-y-3 border-l-2 border-pfeifer/40 pl-5">
              {highlights.map((item) => (
                <li key={item.lead} className="leading-relaxed text-muted">
                  <strong className="text-ink">{item.lead}</strong> — {item.body}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-10 border-t border-line pt-8">
            <h3 className="font-display text-xl text-ink">Contact Us</h3>
            <p className="mt-2 text-sm text-muted">
              Here’s how you can contact us for any questions or concerns.
            </p>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-sans text-xs font-bold uppercase tracking-wide text-ink">
                  Address
                </dt>
                <dd className="mt-1 text-muted">
                  {contact.addressLine}, {contact.cityLine}
                </dd>
              </div>
              <div>
                <dt className="font-sans text-xs font-bold uppercase tracking-wide text-ink">
                  Phone
                </dt>
                <dd className="mt-1">
                  <a href={contact.phoneHref} className="text-pfeifer no-underline hover:underline">
                    {contact.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-sans text-xs font-bold uppercase tracking-wide text-ink">
                  Email
                </dt>
                <dd className="mt-1">
                  <a href={contact.emailHref} className="text-pfeifer no-underline hover:underline">
                    {contact.email}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-10 border-t border-line pt-8">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
              Services in {city}
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {SERVICES.map((s) => (
                <li key={s.href}>
                  <Link to={s.href} className="text-sm text-pfeifer no-underline hover:underline">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </article>
        <CtaBand title={`Remodeling in ${city}`} />
      </main>
    );
  }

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
            <div className={photoLabel ? "lg:col-span-7" : ""}>
              <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                {county}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                Why Choose Us in {city}?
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

              <div className="mt-8">
                <Link
                  to="/contact/"
                  className="inline-flex min-h-11 items-center bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {photoLabel ? (
              <div className="lg:col-span-5">
                <InlinePhotoPlaceholder
                  slotId={photoSlotId}
                  label={photoLabel}
                  reference={photoReference}
                  className="my-0 shadow-[12px_12px_0_0_rgba(0,74,173,0.08)]"
                />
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

      {/* Section 3: Local Office Contact (White Paper — neutral buffer before blue CtaBand) */}
      <section className="bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Contact Us</h2>
          <p className="mt-2 text-base text-muted">
            Here’s how you can contact us for any questions or concerns.
          </p>
          <dl className="mt-6 grid gap-5 sm:grid-cols-3">
            <div className="border border-line bg-cream/60 p-5">
              <dt className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-wide text-pfeifer">
                <MapPin className="size-4" />
                Address
              </dt>
              <dd className="mt-2 text-sm text-ink">
                {contact.addressLine}, {contact.cityLine}
              </dd>
            </div>
            <div className="border border-line bg-cream/60 p-5">
              <dt className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-wide text-pfeifer">
                <Phone className="size-4" />
                Phone
              </dt>
              <dd className="mt-2 text-sm">
                <a
                  href={contact.phoneHref}
                  className="font-semibold text-ink no-underline hover:text-pfeifer hover:underline"
                >
                  {contact.phone}
                </a>
              </dd>
            </div>
            <div className="border border-line bg-cream/60 p-5">
              <dt className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-wide text-pfeifer">
                <Mail className="size-4" />
                Email
              </dt>
              <dd className="mt-2 text-sm">
                <a
                  href={contact.emailHref}
                  className="break-all font-semibold text-ink no-underline hover:text-pfeifer hover:underline"
                >
                  {contact.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <CtaBand title={`Remodeling in ${city}`} />
    </main>
  );
}
