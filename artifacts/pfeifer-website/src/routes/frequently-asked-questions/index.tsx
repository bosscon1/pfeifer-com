import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/data/site";
import { routeHead } from "@/lib/seo";

const FAQS = [
  {
    q: "How long does an attached or detached garage take to build?",
    a: "First, all design documents (and permits, if necessary) need to be completed and materials ordered. Most of the time, a survey must be done. Once construction commences, most detached garage builds take 6 to 10 weeks, depending on the scope of work. This includes foundation work, framing, roofing, exterior cladding, rough electrical, sheetrock, painting, and doors and windows.",
  },
  {
    q: "Will Pfeifer pull the permit or do I have to do it myself?",
    a: "We will pull all required permits on your behalf.",
  },
  {
    q: "What time should I expect you at my house?",
    a: "Our crews arrive at different times depending on the phase of work, but typically not before 8:30 a.m. and not after 4:00 p.m.",
  },
  {
    q: "Does Pfeifer require a deposit?",
    a: "Typically, yes. The deposit kicks off the permitting process and allows us to allocate resources to your project for design, ordering materials, and scheduling.",
  },
  {
    q: "Does Pfeifer Building Company offer financing?",
    a: "Yes, we offer financing options for our clients through third-party financing services. Please ask us for more details when we meet to discuss your project.",
  },
  {
    q: "Can I make changes to the design during the remodeling process?",
    a: "Absolutely. That is one of the perks of working with Pfeifer — no rigid change-order markups or unnecessary delays when you want to adjust something along the way. We are used to making thoughtful adjustments on the fly, and our open cost-plus model allows for full flexibility on your project.",
  },
] as const;

export const Route = createFileRoute("/frequently-asked-questions/")({
  head: () =>
    routeHead({
      title: "Frequently Asked Questions | Pfeifer Building Company",
      description:
        "Answers to common questions about permits, deposits, timelines, financing, work hours, and design changes with Pfeifer Building Company.",
      path: "/frequently-asked-questions/",
    }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Remodeled home in Fayette County, Georgia"
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        lede="Straight answers on permits, schedules, deposits, financing, and how we handle changes during construction."
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <p className="leading-relaxed text-muted">
          Have a question that is not listed below?{" "}
          <Link to="/contact/" className="text-pfeifer no-underline hover:underline">
            Contact our office
          </Link>{" "}
          or email us at{" "}
          <a href={SITE.emailHref} className="text-pfeifer no-underline hover:underline">
            {SITE.email}
          </a>{" "}
          and we will usually get back to you within 24 hours.
        </p>

        <dl className="mt-10 divide-y divide-line border-y border-line">
          {FAQS.map((item) => (
            <div key={item.q} className="py-6">
              <dt className="font-display text-xl text-ink">{item.q}</dt>
              <dd className="mt-3 leading-relaxed text-muted">{item.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 text-sm text-muted">
          Ready to talk through a specific project?{" "}
          <Link to="/get-started/" className="text-pfeifer no-underline hover:underline">
            Request an estimate
          </Link>{" "}
          or call{" "}
          <a href={SITE.phoneHref} className="text-pfeifer no-underline hover:underline">
            {SITE.phone}
          </a>
          .
        </p>
      </article>
      <CtaBand title="Still have questions?" />
    </main>
  );
}
