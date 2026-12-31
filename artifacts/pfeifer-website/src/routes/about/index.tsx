import { createFileRoute } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { ServiceFaqSection } from "@/components/service-page";
import { TEAM } from "@/data/site";
import { faqsForCategory } from "@/lib/faq";
import { useFaqs } from "@/lib/faq-store";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/about/")({
  head: () =>
    routeHead({
      title: "About Pfeifer Building Company",
      description:
        "Pfeifer Building Company has renovated kitchens, bathrooms, garages, additions, and decks in Fayette and Coweta Counties since 1997.",
      path: "/about/",
    }),
  component: About,
});

function About() {
  // The first six Company questions, plus every "all categories" question.
  const companyFaqs = faqsForCategory(useFaqs(), "company")
    .filter((f, index) => index < 6 || f.showAll)
    .map((f) => ({ q: f.question, a: f.answer }));
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Georgia home remodeled by Pfeifer Building Company"
        eyebrow="Company"
        title="About Pfeifer Building Company"
        lede="Exceptional Craftsmanship Since 1997."
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <p className="text-lg leading-relaxed text-ink">
          Pfeifer Building Company has been renovating kitchens, bathrooms, garages, additions,
          decks, and homes since 1997, and is known throughout Fayette and Coweta counties for
          craftsmanship and customer satisfaction.
        </p>
        <p className="mt-5 leading-relaxed text-muted">
          Founded In 1997, Pfeifer Building Company began as a small team dedicated to
          craftsmanship. As the decades passed, Pfeifer grew into the top name in home
          improvement-remodeling throughout the south Metro Atlanta area, primarily Fayette &amp;
          Coweta Counties.
        </p>

        <div className="my-8 grid gap-4 sm:grid-cols-2">
          <InlinePhotoPlaceholder
            slotId="about-top-500"
            label="About Pfeifer — Newspaper / Top 500 recognition photo"
            reference="2025/02/IMG_2152025112250-1024x797.png"
            className="my-0"
          />
          <InlinePhotoPlaceholder
            slotId="about-project"
            label="About Pfeifer — Company project photo"
            reference="2025/01/2019-08-27-12.55.46-1024x576.jpg"
            className="my-0"
          />
        </div>

        <p className="mt-5 leading-relaxed text-muted">
          Pfeifer Building Company has served a diverse range of clients, including residential
          clients, commercial and industrial customers, and government municipalities.
        </p>
        <p className="mt-5 leading-relaxed text-muted">
          Pfeifer Building Company was listed in Qualified Remodeler magazine’s Top 500 for eight
          consecutive years through 2013, and has received multiple awards for excellence in
          construction and customer service.
        </p>
      </article>
      <section className="bg-cream py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-4xl font-bold text-ink sm:text-5xl">
            Meet the Team
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {TEAM.map((m) => (
              <article key={m.name} className="border border-line bg-paper p-6">
                <InlinePhotoPlaceholder
                  slotId={m.aboutSlotId}
                  label={`${m.name} portrait`}
                  reference={m.photoReference}
                  aspect="1/1"
                  className="mx-auto !my-0 w-full max-w-xs"
                />
                <h3 className="mt-4 text-center font-display text-2xl text-ink">{m.name}</h3>
                <p className="mt-1 text-center text-xs font-semibold uppercase tracking-wide text-pfeifer">
                  {m.role}
                </p>
                <p className="mt-3 leading-relaxed text-muted">{m.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      {companyFaqs.length > 0 ? (
        <ServiceFaqSection
          band={{
            eyebrow: "Company FAQs",
            heading: "Questions About Pfeifer",
            intro: "Straight answers about who we are and how we work.",
            secondaryLink: {
              href: "/frequently-asked-questions/",
              label: "See all frequently asked questions",
            },
            faqs: companyFaqs,
          }}
        />
      ) : null}
      <CtaBand title="Contact us today for an estimate!" />
    </main>
  );
}
