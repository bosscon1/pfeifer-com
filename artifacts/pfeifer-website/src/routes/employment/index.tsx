import { createFileRoute } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/data/site";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/employment/")({
  head: () =>
    routeHead({
      title: "Employment",
      description:
        "Employment opportunities at Pfeifer Building Company in Tyrone, GA — carpenters, tradesmen, and project staff.",
      path: "/employment/",
    }),
  component: Page,
});

function Page() {
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Pfeifer jobsite in Fayette County"
        title="Employment"
        lede="Interested in joining Pfeifer Building Company? Apply below or contact our office."
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <InlinePhotoPlaceholder
          label="Embedded Google Forms Employment Application"
          reference="Google Forms embed from pfeiferbuild.com/employment/"
          aspect="16/9"
        />
        <p className="mt-6 leading-relaxed text-muted">
          You can also send a resume or note to{" "}
          <a href={SITE.emailHref} className="text-pfeifer no-underline hover:underline">
            {SITE.email}
          </a>{" "}
          or call{" "}
          <a href={SITE.phoneHref} className="text-pfeifer no-underline hover:underline">
            {SITE.phone}
          </a>
          .
        </p>
        <p className="mt-4 text-sm text-muted">
          Office: {SITE.addressLine}, {SITE.cityLine}
        </p>
      </article>
      <CtaBand title="Questions about employment?" />
    </main>
  );
}
