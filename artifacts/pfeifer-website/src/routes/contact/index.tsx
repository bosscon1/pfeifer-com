import { createFileRoute } from "@tanstack/react-router";
import { BidForm } from "@/components/bid-form";
import { CtaBand } from "@/components/cta-band";
import { FinancingSection } from "@/components/financing-section";
import { PageHero } from "@/components/page-hero";
import { SixReasons } from "@/components/six-reasons";
import { SITE } from "@/data/site";
import { orgJsonLd, routeHead } from "@/lib/seo";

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
        lede="There are many ways you can get in touch with us. Our office is available by phone from 9am to 5pm on weekdays, although your project manager is available via phone or text anytime you need them. You can also contact the office at 770-487-1380 or email at office@pfeiferbuild.com. You may also use the form below to reach out. We are ready to assist."
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl text-ink">Contact Us</h2>
          <p className="mt-4 font-semibold uppercase tracking-wide text-ink">
            1415 senoia road ste b
            <br />
            tyrone ga 30290
          </p>
          <p className="mt-4">
            <a href={SITE.phoneHref} className="font-semibold text-pfeifer no-underline">
              770.487.1380
            </a>
          </p>
          <p className="mt-2">
            <a href={SITE.emailHref} className="font-semibold text-pfeifer no-underline">
              office@pfeiferbuild.com
            </a>
          </p>
          <p className="mt-6">
            <a
              href={SITE.mapsHref}
              className="inline-flex min-h-11 items-center border border-pfeifer px-4 text-sm font-bold uppercase tracking-wide text-pfeifer no-underline"
              target="_blank"
              rel="noreferrer"
            >
              Get Directions
            </a>
          </p>
        </div>
        <BidForm />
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
