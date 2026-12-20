import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { BidForm } from "@/components/bid-form";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/data/site";

export const Route = createFileRoute("/get-started/")({
  head: () =>
    routeHead({
      title: "Get Started | Pfeifer Building Company",
      description: "Request a bid from Pfeifer Building Company. Tell us the project type and your Fayette or Coweta neighborhood.",
      path: "/get-started/",
    }),
  component: GetStarted,
});

function GetStarted() {
  return (
    <main>
      <PageHero
        image="/images/kitchen.jpg"
        alt="Kitchen remodel in Fayette County"
        title="Get started"
        lede="Name, phone, city, and what you want built. We will follow up from the Tyrone office."
      />
      <section className="mx-auto max-w-3xl px-4 py-14">
        <p className="mb-8 text-muted">
          Prefer to talk now? Call{" "}
          <a href={SITE.phoneHref} className="font-semibold text-pfeifer">
            {SITE.phone}
          </a>
          .
        </p>
        <BidForm />
      </section>
    </main>
  );
}
