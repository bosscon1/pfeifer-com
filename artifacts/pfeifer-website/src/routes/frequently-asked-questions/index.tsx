import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { useSiteContact } from "@/components/site-contact-provider";
import { CORE_SERVICES } from "@/data/site";
import { breadcrumbJsonLd, routeHead } from "@/lib/seo";

type FaqItem = {
  q: string;
  a: string;
  link?: { href: string; label: string };
  showServiceLinks?: boolean;
};

const FAQ_GROUPS: ReadonlyArray<{ heading: string; items: ReadonlyArray<FaqItem> }> = [
  {
    heading: "Permits and Scheduling",
    items: [
      {
        q: "How long does an attached or detached garage take to build?",
        a: "First all design documents (and permits, if necessary) need to be completed, and materials ordered. Most of the time, a survey must be done. Once the work commences, most detached garage installs take 6–10 weeks, depending on the scope of the work being done. This would include foundation work, framing, roof, exterior cladding, rough electrical, sheetrock, painting, and doors and windows.",
        link: { href: "/detached-garages/", label: "Explore detached garages" },
      },
      {
        q: "Will Pfeifer pull the permit or do I have to do it myself?",
        a: "We will pull all required permits on your behalf.",
      },
      {
        q: "What time should I expect you at my house?",
        a: "Our crews will arrive at different times, but typically not before 8:30am and not after 4pm.",
      },
    ],
  },
  {
    heading: "Pricing, Deposits and Financing",
    items: [
      {
        q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
        a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build. We’ll walk you through which option fits your project.",
      },
      {
        q: "Does Pfeifer require a deposit?",
        a: "Typically, yes. The deposit kicks off the permitting process and allows us to allocate resources to your project for design, ordering materials, and scheduling.",
      },
      {
        q: "Does Pfeifer Building Company offer financing?",
        a: "Yes, we offer financing options for our clients through third party financing services. Please ask us for more details!",
      },
    ],
  },
  {
    heading: "Design Changes",
    items: [
      {
        q: "Can I make changes to the design during the remodeling process?",
        a: "Absolutely! That’s one of the perks of working with Pfeifer. We are used to making changes on the fly. With a cost-plus contract, changes are easy to handle because you pay the actual project costs plus our fee. With a fixed-price contract, we’ll agree on any change and its cost before the work is done.",
      },
    ],
  },
  {
    heading: "Services and Service Area",
    items: [
      {
        q: "What areas does Pfeifer serve?",
        a: "Pfeifer is based in Tyrone, GA and serves Peachtree City, Tyrone, Newnan, Senoia, Fayetteville, Brooks, and nearby towns in Fayette and Coweta counties.",
        link: { href: "/service-area/", label: "See our full service area" },
      },
      {
        q: "What services does Pfeifer offer?",
        a: "Home additions, detached garages, covered and screened porches, commercial construction, decks, kitchen remodels, bathroom remodels, and basement remodels.",
        showServiceLinks: true,
      },
      {
        q: "How long has Pfeifer been in business?",
        a: "Pfeifer Building Company was founded in 1997.",
      },
      {
        q: "Is Pfeifer licensed and insured?",
        a: "Yes. Pfeifer is a licensed general contractor and carries $3 million in liability insurance, with a certificate available on request.",
      },
      {
        q: "Is Pfeifer a Trex Certified Pro?",
        a: "Yes.",
        link: { href: "/decks-by-pfeifer/", label: "Explore wood and composite decks" },
      },
    ],
  },
];

export const Route = createFileRoute("/frequently-asked-questions/")({
  head: () =>
    routeHead({
      title: "FAQ: Permits, Pricing, Timelines & Financing | Pfeifer Building",
      description:
        "Answers to common questions about working with Pfeifer Building Company: permits, deposits, financing, garage timelines and fixed-price or cost-plus contracts.",
      path: "/frequently-asked-questions/",
    }),
  component: FaqPage,
});

function FaqPage() {
  const contact = useSiteContact();
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Frequently Asked Questions", path: "/frequently-asked-questions/" },
  ]);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbs }} />
      <PageHero
        image="/images/full-home.jpg"
        alt="Remodeled home in Fayette County, Georgia"
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        lede={`Have a question? Contact our office or email ${contact.email} and we’ll get back to you usually within 24 hours.`}
        showCtas
      />
      <section className="border-b border-line bg-pfeifer-light/55 py-6">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-base leading-relaxed text-ink">
            Have a question not listed below?{" "}
            <Link to="/contact/" className="font-semibold text-pfeifer no-underline hover:underline">
              Contact our office
            </Link>{" "}
            or email us at{" "}
            <a
              href={contact.emailHref}
              className="font-semibold text-pfeifer no-underline hover:underline"
            >
              {contact.email}
            </a>{" "}
            and we’ll get back to you usually within 24 hours.
          </p>
        </div>
      </section>

      {FAQ_GROUPS.map((group, groupIdx) => {
        const isCream = groupIdx % 2 === 0;
        return (
          <section
            key={group.heading}
            className={`border-b border-line py-14 sm:py-16 ${
              isCream ? "bg-cream" : "bg-paper"
            }`}
          >
            <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-8 bg-pfeifer" aria-hidden="true" />
                  <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                    Section {String(groupIdx + 1).padStart(2, "0")}
                  </p>
                </div>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink">
                  {group.heading}
                </h2>
              </div>

              <dl className="space-y-4 lg:col-span-8">
                {group.items.map((item, itemIdx) => (
                  <div
                    key={item.q}
                    className={`border border-line border-l-4 border-l-pfeifer p-5 sm:p-6 ${
                      isCream
                        ? "bg-paper shadow-[0_6px_18px_rgba(12,26,46,0.05)]"
                        : "bg-cream/55"
                    }`}
                  >
                    <dt className="flex items-start gap-3.5 font-display text-xl font-semibold text-ink">
                      <span
                        className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center bg-pfeifer-light font-mono text-xs font-bold text-pfeifer"
                        aria-hidden="true"
                      >
                        {String(itemIdx + 1).padStart(2, "0")}
                      </span>
                      <span>{item.q}</span>
                    </dt>
                    <dd className="mt-3 pl-[2.625rem] leading-relaxed text-muted">
                      <p>{item.a}</p>
                      {item.link ? (
                        <p className="mt-3">
                          <Link
                            to={item.link.href}
                            className="text-sm font-semibold text-pfeifer no-underline hover:underline"
                          >
                            {item.link.label} →
                          </Link>
                        </p>
                      ) : null}
                      {item.showServiceLinks ? (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {CORE_SERVICES.map((service) => (
                            <li key={service.href}>
                              <Link
                                to={service.href}
                                className="inline-flex min-h-9 items-center border border-line bg-paper px-3 py-1 text-sm font-semibold text-pfeifer no-underline hover:border-pfeifer hover:bg-pfeifer-light/50"
                              >
                                {service.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      })}
      <CtaBand title="Still have questions?" />
    </main>
  );
}
