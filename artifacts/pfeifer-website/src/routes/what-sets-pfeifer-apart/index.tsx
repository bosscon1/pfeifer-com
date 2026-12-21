import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { routeHead } from "@/lib/seo";

const PILLARS = [
  {
    title: "Licensing & Industry Experience",
    body: "Our innovative solutions are designed to address the unique needs of our clients and drive success.",
  },
  {
    title: "Personalized Approach",
    body: "We take a personalized approach to ensure that every individual receives tailored support and guidance.",
  },
  {
    title: "Superior Customer Service",
    body: "Our team is dedicated to providing superior customer service and ensuring complete satisfaction.",
  },
] as const;

export const Route = createFileRoute("/what-sets-pfeifer-apart/")({
  head: () =>
    routeHead({
      title: "What sets Pfeifer Apart | Pfeifer Building Company",
      description:
        "Learn what sets Pfeifer Building Company apart — licensed general contracting, master carpenters, and customer service in Fayette and Coweta counties since 1997.",
      path: "/what-sets-pfeifer-apart/",
    }),
  component: WhatSetsPfeiferApart,
});

function WhatSetsPfeiferApart() {
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Custom residential craftsmanship by Pfeifer Building Company"
        eyebrow="Why Pfeifer"
        title="What sets Pfeifer Apart"
        lede="Our Company, Our People, and Our Method"
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <p className="text-lg leading-relaxed text-ink">
          How confident were you with the last <strong>General Contractor</strong> you hired? Some
          common complaints about general contractors include: poor communication, project delays,
          poor workmanship, cost overruns, inadequate documentation, lack of responsiveness, not
          adhering to the contract scope, difficulty reaching them, and not properly managing
          subcontractors. If you experienced any of those industry issues you might shop around a
          little before you call them back. Its true that the business of General Contracting has a
          bad reputation in general, and it can take a little homework to find a contractor you’re
          comfortable with.
        </p>

        <h2 className="mt-10 font-display text-2xl text-ink">
          Our Company, Our People, and Our Method
        </h2>
        <p className="mt-4 leading-relaxed text-muted">
          We know the reputation the industry has, and since 1997 we’ve been working hard
          to change that.
        </p>
        <p className="mt-4 leading-relaxed text-muted">
          We are a company of Tradesmen and Licensed Builders. We use Master Carpenters to frame and
          trim out our projects.
        </p>
        <p className="mt-4 leading-relaxed text-muted">
          With years of experience in the industry, our company has established a strong reputation
          for excellence and reliability. We have a proven track record of delivering outstanding
          results and have helped countless individuals achieve their dreams. Our commitment to
          continuous learning and innovation ensures that we stay ahead of the curve and provide the
          best solutions for our clients. Choose our company and let us be your partner in success.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {PILLARS.map((item) => (
            <section key={item.title} className="border border-line bg-cream/60 p-6">
              <h3 className="font-display text-xl text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-8 text-sm text-muted">
          Learn more{" "}
          <Link to="/about/" className="text-pfeifer no-underline hover:underline">
            about our company
          </Link>{" "}
          or view our{" "}
          <Link to="/portfolio/" className="text-pfeifer no-underline hover:underline">
            portfolio of work
          </Link>
          .
        </p>
      </article>
      <CtaBand title="Work with a local crew you can reach" />
    </main>
  );
}
