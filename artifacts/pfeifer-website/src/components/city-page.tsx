import { Link } from "@tanstack/react-router";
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
}) {
  const contact = useSiteContact();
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
                1415 Senoia Road Ste. B Tyrone GA 30290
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
