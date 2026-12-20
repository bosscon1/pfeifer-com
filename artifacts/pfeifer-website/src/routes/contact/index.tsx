import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { BidForm } from "@/components/bid-form";
import { CtaBand } from "@/components/cta-band";
import { FinancingSection } from "@/components/financing-section";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { SixReasons } from "@/components/six-reasons";
import { SITE } from "@/data/site";
import { orgJsonLd, routeHead } from "@/lib/seo";

const GOOGLE_MAPS_EMBED_SRC =
  "https://www.google.com/maps?q=1415+Senoia+Road+Suite+B+Tyrone+GA+30290&output=embed";

export const Route = createFileRoute("/contact/")({
  head: () =>
    routeHead({
      title: "Get in Touch",
      description:
        "Contact Pfeifer Building Company in Tyrone, GA. Call 770-487-1380 or email office@pfeiferbuild.com.",
      path: "/contact/",
    }),
  component: Contact,
});

function Contact() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgJsonLd() }} />
      <PageHero
        image="/images/garage.jpg"
        alt="Tyrone office area garage project"
        eyebrow="Tyrone office"
        title="Get in Touch"
        lede="There are many ways you can get in touch with us. Our office is available by phone from 9am to 4pm on weekdays, although your project manager is available via phone or text anytime you need them. We are ready to assist."
      />

      {/* Section 1: Call or Email Us */}
      <section className="bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-pfeifer" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-pfeifer">
              01
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
                Call or Email Us
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">
                Speak directly with our Tyrone office team to talk through your remodel, addition, or
                outdoor living project.
              </p>
            </div>
            <p className="inline-flex items-center gap-2 text-sm text-muted">
              <Clock className="size-4 shrink-0 text-pfeifer" />
              <span>{SITE.hours}</span>
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <a
              href={SITE.phoneHref}
              className="group flex items-start gap-5 border border-line bg-cream/60 p-6 no-underline transition-colors hover:border-pfeifer hover:bg-cream sm:p-8"
            >
              <div className="flex size-12 shrink-0 items-center justify-center bg-pfeifer text-paper">
                <Phone className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                  Call the office
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-ink group-hover:text-pfeifer sm:text-3xl">
                  {SITE.phone}
                </p>
                <p className="mt-2 text-sm text-muted">
                  Weekdays 9am–4pm · Project managers available by phone or text
                </p>
              </div>
            </a>

            <a
              href={SITE.emailHref}
              className="group flex items-start gap-5 border border-line bg-cream/60 p-6 no-underline transition-colors hover:border-pfeifer hover:bg-cream sm:p-8"
            >
              <div className="flex size-12 shrink-0 items-center justify-center bg-pfeifer text-paper">
                <Mail className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                  Email us
                </p>
                <p className="mt-2 break-all font-display text-2xl font-bold text-ink group-hover:text-pfeifer sm:text-3xl">
                  {SITE.email}
                </p>
                <p className="mt-2 text-sm text-muted">
                  Send plans, photos, or questions anytime — we respond promptly
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Visit Us */}
      <section className="border-y border-line bg-cream py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-pfeifer" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-pfeifer">
              02
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
                Visit Us
              </h2>
              <div className="mt-4 flex items-start gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-pfeifer" />
                <div>
                  <p className="font-display text-xl font-bold text-ink sm:text-2xl">
                    {SITE.addressLine}
                  </p>
                  <p className="font-display text-lg font-medium text-ink/85 sm:text-xl">
                    {SITE.cityLine}
                  </p>
                </div>
              </div>
            </div>
            <a
              href={SITE.mapsHref}
              className="inline-flex min-h-11 items-center gap-2 border border-pfeifer bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper no-underline transition-colors hover:bg-pfeifer-dark"
              target="_blank"
              rel="noreferrer"
            >
              <span>Get Directions</span>
              <ArrowUpRight className="size-4" />
            </a>
          </div>

          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-2">
            <div className="overflow-hidden border border-line bg-paper">
              <div className="aspect-[4/3] w-full">
                <iframe
                  title="Map to Pfeifer Building Company in Tyrone, GA"
                  src={GOOGLE_MAPS_EMBED_SRC}
                  referrerPolicy="no-referrer-when-downgrade"
                  className="size-full border-0"
                />
              </div>
            </div>

            <InlinePhotoPlaceholder
              slotId="contact-storefront"
              label="Tyrone Office Storefront"
              reference="1415 Senoia Road, Suite B — upload via admin"
              aspect="4/3"
              className="my-0"
            />
          </div>
        </div>
      </section>

      {/* Section 3: Send Us a Message */}
      <section className="bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-pfeifer" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-pfeifer">
              03
            </span>
          </div>
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Send Us a Message
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">
            Use the form below to tell us what you have in mind. We’ll review your note and follow
            up to schedule a conversation.
          </p>
          <div className="mt-8">
            <BidForm />
          </div>
        </div>
      </section>

      <SixReasons />
      <FinancingSection />
      <CtaBand
        title="Let’s build something together"
        body="Connect with us to explore how Pfeifer can make your vision a reality. Join us in shaping the future."
      />
    </main>
  );
}
