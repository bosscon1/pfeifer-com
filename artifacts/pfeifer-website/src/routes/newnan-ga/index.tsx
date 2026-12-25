import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/newnan-ga/")({
  head: () =>
    routeHead({
      title: "Design Build, Remodeling & Home Additions in Newnan, GA | Pfeifer",
      description:
        "Pfeifer Building Company provides design-build remodeling, home additions, decks and porches in Newnan and Coweta County, GA. Building in the area since 1997.",
      path: "/newnan-ga/",
    }),
  component: () => (
    <CityPage
      city="Newnan"
      county="Coweta County"
      title="Design Build, Remodeling and Home Additions in Newnan, GA"
      lede="Pfeifer Building Company is a design-build remodeling contractor serving Newnan and Coweta County. We design, permit and build home additions, decks, porches and garages, and remodel kitchens, bathrooms and basements."
      photoSlotId="city-newnan"
      photoLabel="Newnan, GA inline project photo"
      photoReference="2025/04/JM-RICH.jpg"
      whyHeading="Design-Build Remodeling in Newnan"
      whyParagraphs={[
        "As a one-stop design-build team, we take your Newnan project from concept sketches to final inspection, so you work with one licensed general contractor from start to finish rather than juggling separate designers and builders.",
        "We work across Newnan and Coweta County — from established neighborhoods to larger county lots — handling Coweta County permitting, HOA drawings, and both fixed-price and cost-plus contracts.",
      ]}
      localSections={[
        {
          heading: "Home Additions in Newnan",
          body: "From room additions and second stories to in-law suites and sunrooms, we design your addition to match your existing home and handle permits through final inspection.",
          links: [{ href: "/home-addition-contractor/", label: "Explore home additions" }],
        },
        {
          heading: "Decks and Porches in Newnan",
          body: "We build and rebuild wood and composite decks and custom covered and screened porches across Newnan and Coweta County. Pfeifer is a Trex Certified Pro.",
          links: [
            { href: "/decks-by-pfeifer/", label: "Explore decks" },
            { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
          ],
        },
      ]}
    />
  ),
});
