import { createFileRoute } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { useSiteContact } from "@/components/site-contact-provider";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/employment/")({
  head: () =>
    routeHead({
      title: "Employment | Pfeifer Building Company",
      description:
        "Join the Pfeifer Building Company team in Tyrone, GA. Apply online or contact our office about current openings for carpenters and construction staff.",
      path: "/employment/",
    }),
  component: Page,
});

function Page() {
  const contact = useSiteContact();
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
          <a href={contact.emailHref} className="text-pfeifer no-underline hover:underline">
            {contact.email}
          </a>{" "}
          or call{" "}
          <a href={contact.phoneHref} className="text-pfeifer no-underline hover:underline">
            {contact.phone}
          </a>
          .
        </p>
        <p className="mt-4 text-sm text-muted">
          Office: {contact.addressLine}, {contact.cityLine}
        </p>
      </article>
      <CtaBand title="Questions about employment?" />
    </main>
  );
}
