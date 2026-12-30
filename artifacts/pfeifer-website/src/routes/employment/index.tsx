import { createFileRoute } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { useSiteContact } from "@/components/site-contact-provider";
import { routeHead } from "@/lib/seo";

const APPLICATION_FORM =
  "https://docs.google.com/forms/d/e/1FAIpQLSc2eIJ6_qp8Szx-yaIB3eaHMjEILN69q_rVRiqB0UwOOKkesQ/viewform?embedded=true";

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
        <p className="mb-6 leading-relaxed text-muted">
          Fill out the form below. To include a resume, email it to{" "}
          <a href={contact.emailHref} className="text-pfeifer underline">
            {contact.email}
          </a>
          . If the form is blank,{" "}
          <a
            href={APPLICATION_FORM.replace("?embedded=true", "")}
            target="_blank"
            rel="noreferrer"
            className="text-pfeifer underline"
          >
            open the application in a new tab
          </a>
          .
        </p>
        <iframe
          src={APPLICATION_FORM}
          title="Pfeifer Building Company employment application"
          className="h-[2200px] w-full border border-line"
        >
          Loading…
        </iframe>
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
