import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { routeHead } from "@/lib/seo";

const PILLARS = [
  {
    title: "Licensing & Industry Experience",
    body: "We are a company of tradesmen and licensed Georgia general contractors with nearly 30 years of residential and commercial building experience across Fayette and Coweta Counties.",
  },
  {
    title: "Master Carpenters on the Job",
    body: "We use master carpenters to frame and trim out our projects, so structural work, doors, trim, and custom finishes hold up long after the final walkthrough.",
  },
  {
    title: "Personalized Approach",
    body: "Every home and every client is different. We take a personalized approach to scope, design, and open cost-plus budgeting so you receive clear guidance from day one.",
  },
  {
    title: "Superior Customer Service",
    body: "Clear communication, realistic schedules, proper subcontractor management, and standing behind our work are how we earn repeat clients and neighbor referrals.",
  },
] as const;

export const Route = createFileRoute("/what-sets-pfeifer-apart/")({
  head: () =>
    routeHead({
      title: "What Sets Pfeifer Apart | Pfeifer Building Company",
      description:
        "Learn why Fayette and Coweta homeowners trust Pfeifer Building Company — 30 years of licensed craftsmanship, master carpenters, and clear communication.",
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
        title="What Sets Pfeifer Apart"
        lede="Our company, our people, and our method — built to earn your confidence before, during, and after the build."
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <p className="text-lg leading-relaxed text-ink">
          How confident were you with the last general contractor you hired? Common complaints about
          general contractors include poor communication, project delays, poor workmanship, cost
          overruns, inadequate documentation, lack of responsiveness, not adhering to the contract
          scope, difficulty reaching them, and not properly managing subcontractors.
        </p>
        <p className="mt-5 leading-relaxed text-muted">
          If you have experienced any of those industry issues, you probably do a little homework
          before calling someone back. It is true that general contracting can have a rough
          reputation, and it takes care to find a contractor you are genuinely comfortable inviting
          into your home.
        </p>
        <h2 className="mt-10 font-display text-2xl text-ink">
          Our Company, Our People, and Our Method
        </h2>
        <p className="mt-4 leading-relaxed text-muted">
          We know the reputation the industry has, and for the last 30 years we have been working
          hard to change that. We are a company of tradesmen and licensed builders who use master
          carpenters to frame and trim out our projects.
        </p>
        <p className="mt-4 leading-relaxed text-muted">
          With decades of experience in Fayette and Coweta Counties, our company has built a
          reputation for reliability, honest communication, and craftsmanship that lasts. Learn more{" "}
          <Link to="/about/" className="text-pfeifer no-underline hover:underline">
            about our team
          </Link>{" "}
          or browse{" "}
          <Link to="/portfolio/" className="text-pfeifer no-underline hover:underline">
            completed projects
          </Link>
          .
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {PILLARS.map((item) => (
            <section key={item.title} className="border border-line bg-cream/60 p-6">
              <h3 className="font-display text-xl text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </section>
          ))}
        </div>
      </article>
      <CtaBand title="Work with a local crew you can reach" />
    </main>
  );
}
