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
      project={{
        name: "Screened porch and gable extension in Fox Hall",
        paragraphs: [
          "The home had a small covered porch on one side of the back patio and open concrete under a rear gable on the other. We extended the gable about 12 feet over the patio and screened both areas as one porch.",
          "New footings, posts and structural beams carry the roof. A 24-inch James Hardie kneewall, architectural shingles, bronze gutters and matching paint tie it to the house. It was permitted through Coweta County, passed final inspection and was completed in summer 2026. The first photo below shows the patio before we started.",
        ],
        photoSlotId: "city-senoia-project",
        photoLabel: "Completed screened porch with extended gable in Fox Hall, Senoia",
        photoSrc: "/images/senoia-fox-hall-porch.jpg",
        morePhotos: [
          { src: "/images/senoia-fox-hall-porch-before.jpg", alt: "Back of the home before construction, with a small covered porch and an open patio" },
          { src: "/images/senoia-fox-hall-porch-right.jpg", alt: "Finished screened porch and new gable seen from the right" },
          { src: "/images/senoia-fox-hall-porch-left.jpg", alt: "Finished screened porch with bronze gutters seen from the left" },
        ],
      }}
      recentProjects={{
        intro: "Not every porch needs a new roof. Here we screened in a patio that was already covered.",
        items: [
          {
            neighborhood: "Saddlebrook area",
            name: "Screened patio with shake kneewall and pet door",
            body: "We built a 24-inch James Hardie shake kneewall on the existing slab, screened the open sides with an EZ Screen system, added a decorative screen door, and replaced the back door with a half-lite door that has a built-in blind and pet door. Completed in July 2026.",
            photos: [
              { src: "/images/senoia-saddlebrook-porch-1.jpg", alt: "Finished screened patio with white shake kneewall" },
              { src: "/images/senoia-saddlebrook-porch-2.jpg", alt: "White screen door with a geometric lower panel" },
              { src: "/images/senoia-saddlebrook-porch-3.jpg", alt: "Inside the screened porch looking out to the wooded backyard" },
              { src: "/images/senoia-saddlebrook-porch-4.jpg", alt: "View through the new screen door from inside the porch" },
              { src: "/images/senoia-saddlebrook-porch-5.jpg", alt: "Covered patio on the first day, before screening" },
              { src: "/images/senoia-saddlebrook-porch-6.jpg", alt: "Kneewall and new back door in place before the screens went in" },
            ],
          },
        ],
      }}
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
    />
  ),
});
