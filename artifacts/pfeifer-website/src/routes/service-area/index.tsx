import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { CITIES, SITE } from "@/data/site";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/service-area/")({
  head: () =>
    routeHead({
      title: "Current Service Area",
      description:
        "Pfeifer Building Company works in Fayette and Coweta Counties — Peachtree City, Tyrone, Fayetteville, Brooks, Newnan, Senoia, and Grantville.",
      path: "/service-area/",
    }),
  component: Page,
});

function Page() {
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Homes in Fayette and Coweta Counties"
        title="Pfeifer is near you."
        lede="As long as you live in Fayette or Coweta Counties, that is!"
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <p className="text-lg leading-relaxed text-ink">
          As long as you live in Fayette or Coweta Counties, that is! Chances are that we’ve done
          work in your neighborhood. This map is intended to give you an idea of our work area, and
          to show you how many projects we’ve done in your neighborhood or your part of town. PLEASE
          DO NOT stalk them or knock on their door. We value our customer’s privacy and do not want
          our clients to be disturbed. Thank you!
        </p>

        <div className="mt-6">
          <Link
            to="/contact/"
            className="inline-flex min-h-11 items-center bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark"
          >
            Read More
          </Link>
        </div>

        <InlinePhotoPlaceholder
          label="Service Area Project Map (OpenStreetMap embed)"
          reference="Interactive project map — Fayette & Coweta Counties"
          aspect="16/9"
        />

        <h2 className="mt-10 font-display text-2xl text-ink">Cities we serve</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {CITIES.map((c) => (
            <li key={c.href}>
              <Link to={c.href} className="text-pfeifer no-underline hover:underline">
                {c.name}, GA
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-muted">
          Office: {SITE.addressLine}, {SITE.cityLine} · {SITE.phone}
        </p>
      </article>
      <CtaBand title="In Fayette or Coweta?" />
    </main>
  );
}
