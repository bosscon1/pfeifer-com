import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus } from "lucide-react";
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

type FaqGroup = {
  id: string;
  eyebrow: string;
  heading: string;
  intro: string;
  ctaHeading?: string;
  ctaBody?: string;
  items: ReadonlyArray<FaqItem>;
};

const FAQ_GROUPS: ReadonlyArray<FaqGroup> = [
  {
    id: "permits-and-scheduling",
    eyebrow: "Permits & Scheduling",
    heading: "Permits and Scheduling",
    intro:
      "How we handle permits, HOA renderings, inspections, and daily crew arrival times across Fayette and Coweta counties.",
    ctaHeading: "Have a lot, HOA, or permit question?",
    ctaBody:
      "Share your town and project goals — we’ll walk through setbacks, required permits, and realistic timelines.",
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
        q: "Can Pfeifer provide drawings for HOA approval?",
        a: "Yes. We produce design renderings for you and for submittal to an HOA, city, or county.",
        link: { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
      },
      {
        q: "Is an attached garage ever easier to permit?",
        a: "Depending on lot size and setbacks, an attached garage is sometimes easier to permit than a detached one. We’ll help you decide.",
        link: { href: "/detached-garages/", label: "Explore detached garages" },
      },
      {
        q: "Does Pfeifer work with health departments and the Fire Marshal?",
        a: "Yes. We handle commercial projects from architectural and civil design through certificate of occupancy, and we have experience dealing with county, city, and town building departments, health departments, and the Fire Marshal.",
        link: { href: "/commercial-buildings/", label: "Explore commercial construction" },
      },
      {
        q: "What time should I expect you at my house?",
        a: "Our crews will arrive at different times, but typically not before 8:30am and not after 4pm.",
      },
    ],
  },
  {
    id: "pricing-deposits-financing",
    eyebrow: "Contracts & Budget",
    heading: "Pricing, Deposits and Financing",
    intro:
      "Clear answers on fixed-price and cost-plus contracts, project deposits, and third-party financing options.",
    ctaHeading: "Not sure which contract fits your build?",
    ctaBody:
      "We’ll explain fixed-price vs. cost-plus side by side for your scope so you can choose with confidence.",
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
    id: "design-and-changes",
    eyebrow: "Design-Build",
    heading: "Design and Changes",
    intro:
      "How our design-build process matches new work to your existing home and handles changes during construction.",
    items: [
      {
        q: "Can I make changes to the design during the remodeling process?",
        a: "Absolutely! That’s one of the perks of working with Pfeifer. We are used to making changes on the fly. With a cost-plus contract, changes are easy to handle because you pay the actual project costs plus our fee. With a fixed-price contract, we’ll agree on any change and its cost before the work is done.",
      },
      {
        q: "Does Pfeifer offer design-build services?",
        a: "Yes. Pfeifer is a one-stop design-build team from concept sketches to final inspection.",
        link: { href: "/home-addition-contractor/", label: "Explore home additions" },
      },
      {
        q: "Can Pfeifer match an addition to my existing home?",
        a: "Yes. We design additions to be architecturally matched so they blend seamlessly with your existing home.",
        link: { href: "/home-addition-contractor/", label: "Explore home additions" },
      },
    ],
  },
  {
    id: "project-questions",
    eyebrow: "By Project Type",
    heading: "Additions, Garages, Porches, Decks & Remodeling",
    intro:
      "Specific questions about room additions, garage bonus rooms, porch fireplaces, deck repairs, kitchens, basements, and commercial work.",
    ctaHeading: "Planning one of these projects?",
    ctaBody:
      "Send us a quick note about your project type and town — we’ll tell you honestly if it’s a fit and what comes next.",
    items: [
      {
        q: "What kinds of home additions does Pfeifer build?",
        a: "Room additions, second-story additions, in-law suites and ADUs, sunrooms and four-season rooms, master suite expansions, great room additions, garage additions with bonus rooms, and kitchen extensions.",
        link: { href: "/home-addition-contractor/", label: "Explore home additions" },
      },
      {
        q: "Can I add a bonus room above my garage?",
        a: "Yes. We build attached and detached garages with bonus rooms, such as a home office above the parking area.",
        link: { href: "/detached-garages/", label: "Explore detached garages" },
      },
      {
        q: "Does Pfeifer build both covered and screened porches?",
        a: "Yes. We design and build custom covered and screened porches.",
        link: { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
      },
      {
        q: "Can Pfeifer add a fireplace to a porch?",
        a: "Yes. We can build a porch fireplace and add tongue-and-groove ceilings, lighting, heaters, fans, and TV outlets.",
        link: { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
      },
      {
        q: "What materials does Pfeifer use on porches?",
        a: "We use materials such as KDAT lumber, cedar, Fypon, and Hardie board for porches that stay beautiful with minimal upkeep.",
        link: { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
      },
      {
        q: "Can Pfeifer repair my deck without tearing it down?",
        a: "Often, yes. A lot of our deck work involves salvaging the deck structure and installing new boards, stairs, and handrails.",
        link: { href: "/decks-by-pfeifer/", label: "Explore wood and composite decks" },
      },
      {
        q: "Does Pfeifer build covered decks?",
        a: "Yes. We build covered decks as well as open decks.",
        link: { href: "/decks-by-pfeifer/", label: "Explore wood and composite decks" },
      },
      {
        q: "Does Pfeifer handle the whole kitchen remodel, including cabinets and countertops?",
        a: "Yes. We manage every aspect from the initial idea to the final touches, working with leading cabinet manufacturers in the area, local tile suppliers, and quality countertop fabricators.",
        link: { href: "/kitchens/", label: "Explore kitchen remodels" },
      },
      {
        q: "What can Pfeifer do with my basement?",
        a: "We finish and remodel basements into spaces such as family rooms, home theaters, wet bars, home offices, gyms, playrooms, and guest suites.",
        link: { href: "/basement-remodels/", label: "Explore basement remodels" },
      },
      {
        q: "What commercial projects does Pfeifer handle?",
        a: "New commercial buildings, commercial renovations and remodels, and tenant improvements and buildouts.",
        link: { href: "/commercial-buildings/", label: "Explore commercial construction" },
      },
    ],
  },
  {
    id: "services-and-company",
    eyebrow: "About Pfeifer",
    heading: "Services, Service Area and Company",
    intro:
      "Where we work, what we build, our licensing and insurance, and how to reach our Tyrone office.",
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
        a: "Yes. Pfeifer is a Trex Certified Pro and installs most composite decking brands.",
        link: { href: "/decks-by-pfeifer/", label: "Explore wood and composite decks" },
      },
      {
        q: "Where is Pfeifer Building Company located?",
        a: "Our office is at 1415 Senoia Rd suite B, Tyrone, GA 30290.",
        link: { href: "/contact/", label: "Get directions and office info" },
      },
      {
        q: "What are Pfeifer’s office hours?",
        a: "Monday to Friday, 9am to 4pm Eastern, excluding holidays.",
      },
      {
        q: "How do I reach Pfeifer?",
        a: "Call or text 770.487.1380, or email office@pfeiferbuild.com.",
        link: { href: "/contact/", label: "Contact our office" },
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

function FaqCategoryBand({ group, index }: { group: FaqGroup; index: number }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const isCream = index % 2 === 0;

  return (
    <section
      id={group.id}
      className={`relative scroll-mt-24 border-b border-line py-16 sm:py-20 ${
        isCream ? "bg-cream" : "bg-paper"
      }`}
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-pfeifer" aria-hidden="true" />
            <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
              {group.eyebrow}
            </p>
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            {group.heading}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">{group.intro}</p>
          {group.ctaHeading ? (
            <div className="mt-7 border-l-4 border-pfeifer bg-pfeifer-light p-5">
              <p className="font-display text-base font-semibold text-ink">{group.ctaHeading}</p>
              {group.ctaBody ? (
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{group.ctaBody}</p>
              ) : null}
              <Link
                to="/contact/"
                className="mt-4 inline-flex items-center gap-1.5 font-sans text-sm font-bold text-pfeifer no-underline transition-colors hover:text-pfeifer-dark hover:underline"
              >
                <span>Request a free quote</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>

        <div className="space-y-3 lg:col-span-8">
          {group.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`border transition-colors ${
                  isOpen
                    ? "border-pfeifer/50 border-l-4 border-l-pfeifer bg-paper shadow-[0_8px_24px_rgba(0,74,173,0.08)]"
                    : isCream
                      ? "border-line bg-paper hover:border-pfeifer/50"
                      : "border-line bg-cream/45 hover:border-pfeifer/50 hover:bg-paper"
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
                    <span>{item.q}</span>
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
                    <div className="border-t border-line/60 px-5 py-4 pl-[3.75rem] text-base leading-relaxed text-muted sm:px-6 sm:pl-[4.25rem]">
                      <p>{item.a}</p>
                      {item.link ? (
                        <p className="mt-3">
                          <Link
                            to={item.link.href}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-pfeifer no-underline hover:text-pfeifer-dark hover:underline"
                          >
                            <span>{item.link.label}</span>
                            <ArrowRight className="size-3.5" aria-hidden="true" />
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
                    </div>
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
        primaryCtaLabel="Ask a Question"
      />

      <nav
        aria-label="FAQ categories"
        className="border-b border-line bg-pfeifer-light/55 py-5"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2.5 px-5 sm:px-8">
          <span className="mr-2 font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
            Jump to:
          </span>
          {FAQ_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="inline-flex min-h-9 items-center border border-line bg-paper px-3.5 py-1.5 font-sans text-xs font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
            >
              {group.eyebrow}
            </a>
          ))}
        </div>
      </nav>

      {FAQ_GROUPS.map((group, index) => (
        <FaqCategoryBand key={group.id} group={group} index={index} />
      ))}

      <CtaBand title="Still have questions?" />
    </main>
  );
}
