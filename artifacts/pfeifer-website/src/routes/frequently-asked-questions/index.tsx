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
      <article className="mx-auto max-w-3xl px-4 py-14">
        <p className="leading-relaxed text-muted">
          Have a question?{" "}
          <Link to="/contact/" className="font-semibold text-pfeifer no-underline hover:underline">
            Contact our office
          </Link>{" "}
          or email us at{" "}
          <a href={contact.emailHref} className="font-semibold text-pfeifer no-underline hover:underline">
            {contact.email}
          </a>{" "}
          and we’ll get back to you usually within 24 hours.
        </p>

        <div className="mt-10 space-y-12">
          {FAQ_GROUPS.map((group) => (
            <section key={group.heading}>
              <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                {group.heading}
              </h2>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {group.items.map((item) => (
                  <div key={item.q} className="py-6">
                    <dt className="font-display text-xl text-ink">{item.q}</dt>
                    <dd className="mt-3 leading-relaxed text-muted">
                      <p>{item.a}</p>
                      {item.link ? (
                        <p className="mt-2">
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
                                className="inline-flex min-h-9 items-center border border-line bg-cream/60 px-3 py-1 text-sm font-semibold text-pfeifer no-underline hover:border-pfeifer hover:bg-paper"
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
            </section>
          ))}
        </div>
      </article>
      <CtaBand title="Still have questions?" />
    </main>
  );
}
