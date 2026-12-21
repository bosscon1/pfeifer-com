import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/senoia-ga/")({
  head: () =>
    routeHead({
      title: "Remodeling & Home Additions in Senoia, GA | Pfeifer Building",
      description:
        "Pfeifer Building Company builds home additions, garages, porches and decks and remodels homes in Senoia, GA, in Coweta County. Building in the area since 1997.",
      path: "/senoia-ga/",
    }),
  component: () => (
    <CityPage
      city="Senoia"
      county="Coweta County"
      title="Remodeling and Home Additions in Senoia, GA"
      lede="Pfeifer Building Company builds home additions, detached garages, porches and decks, and remodels kitchens, bathrooms and basements for homeowners in Senoia, GA."
      photoSlotId="city-senoia"
      photoLabel="Senoia, GA inline project photo"
      photoReference="2025/04/20220905_165503-768x1024.jpg"
      whyParagraphs={[
        "From permitting to finish carpentry, we handle your Senoia project from start to finish, and we pull all required permits on your behalf. As a licensed general contractor based nearby in Tyrone since 1997, we work throughout Coweta County with responsive communication and dependable scheduling.",
        "Whether you are expanding your living space with a matched home addition, adding a detached garage or covered porch, or remodeling a kitchen or bath, we offer both fixed-price and cost-plus contracts to fit how you want to plan your build.",
      ]}
      localSections={[
        {
          heading: "Home Additions & Outdoor Living in Senoia",
          body: "We design and build room additions, second stories, in-law suites, sunrooms, covered porches, and wood or composite decks matched to your existing Senoia home.",
          links: [
            { href: "/home-addition-contractor/", label: "Explore home additions" },
            { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
          ],
        },
        {
          heading: "Permits and Project Management",
          body: "We handle design drawings, permit applications, inspections, and finish carpentry under one roof, carrying $3 million in liability insurance with certificates available on request.",
          links: [{ href: "/contact/", label: "Request a quote in Senoia" }],
        },
      ]}
      faqs={[
        {
          q: "Does Pfeifer serve Senoia, GA?",
          a: "Yes. Senoia is in Coweta County, one of the two counties we serve.",
        },
        {
          q: "Can Pfeifer build an addition on my Senoia home?",
          a: "Yes. We design and build room additions, second stories, in-law suites, and sunrooms, matched to your existing home.",
        },
        {
          q: "Will Pfeifer pull the permit?",
          a: "Yes. We will pull all required permits on your behalf.",
        },
        {
          q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
          a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
        },
      ]}
    />
  ),
});
