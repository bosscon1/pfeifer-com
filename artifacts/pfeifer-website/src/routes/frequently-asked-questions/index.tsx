import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { useSiteContact } from "@/components/site-contact-provider";
import { routeHead } from "@/lib/seo";

const FAQS = [
  {
    q: "How long does a attached/detached garage take to build?",
    a: "First all design documents (and permits, if necessary) need to be completed, and materials ordered. Most of the time, a survey must be done. Once the work commences, most detached garage installs take 6-10 weeks, depending on the scope of the work being done. This would include foundation work, framing, roof, exterior cladding, rough electrical, sheetrock, painting, and doors and windows.",
  },
  {
    q: "Will Pfeifer pull the permit or do I have to do it myself?",
    a: "We will pull all required permits on your behalf.",
  },
  {
    q: "What time should I expect you at my house?",
    a: "Our crews will arrive at different times, but typically not before 830am and not after 4pm.",
  },
  {
    q: "Does Pfeifer require a deposit?",
    a: "Typically, yes. The deposit kicks off the permitting process and allows us to allocate resources to your project for design, ordering materials, and scheduling.",
  },
  {
    q: "Does Pfeifer Building Company offer financing?",
    a: "Yes, we offer financing options for our clients through third party financing services. Please ask us for more details!",
  },
  {
    q: "Can I make changes to the design during the remodeling process?",
    a: "Absolutely! That’s one of the perks of working with Pfeifer. We are used to making changes on the fly. With a cost-plus contract, changes are easy to handle because you pay the actual project costs plus our fee. With a fixed-price contract, we’ll agree on any change and its cost before the work is done.",
  },
  {
    q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
    a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build. We’ll walk you through which option fits your project.",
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
  const contact = useSiteContact();
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Remodeled home in Fayette County, Georgia"
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        lede={`Have a question? Contact us or email ${contact.email} and we’ll get back to you usually within 24 hours.`}
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <p className="leading-relaxed text-muted">
          Have a question?{" "}
          <Link to="/contact/" className="text-pfeifer no-underline hover:underline">
            Click here
          </Link>{" "}
          to ask a question or email us at{" "}
          <a href={contact.emailHref} className="text-pfeifer no-underline hover:underline">
            {contact.email}
          </a>{" "}
          and we’ll get back to you usually within 24 hours.
        </p>

        <dl className="mt-10 divide-y divide-line border-y border-line">
          {FAQS.map((item) => (
            <div key={item.q} className="py-6">
              <dt className="font-display text-xl text-ink">{item.q}</dt>
              <dd className="mt-3 leading-relaxed text-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </article>
      <CtaBand title="Still have questions?" />
    </main>
  );
}
