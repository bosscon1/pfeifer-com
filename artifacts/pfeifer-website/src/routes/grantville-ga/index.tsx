import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/grantville-ga/")({
  head: () =>
    routeHead({
      title: "Remodeling & Construction in Grantville, GA | Pfeifer Building",
      description:
        "Pfeifer Building Company provides home additions, detached garages, porches, decks, and remodeling in Grantville, GA and Coweta County since 1997.",
      path: "/grantville-ga/",
    }),
  component: () => (
    <CityPage
      city="Grantville"
      county="Coweta County"
      title="Remodeling & Construction Services in Grantville, GA"
      lede="Pfeifer Building Company provides dependable home additions, detached garages, porches, decks, and remodeling across Grantville and Coweta County."
      photoSlotId="city-grantville"
      photoLabel="Grantville, GA inline project photo"
      photoReference="2025/04/Copy-of-20250421_132127-1024x768.jpg"
      whyParagraphs={[
        "As a licensed general contractor serving Coweta County since 1997, Pfeifer Building Company handles residential remodeling, additions, detached garages, and outdoor living projects in Grantville with full permitting and honest communication.",
        "We carry $3 million in liability insurance and offer both fixed-price and cost-plus contracts so you can choose the option that fits your project.",
      ]}
      highlights={[
        {
          lead: "Home Additions & Detached Garages",
          body: "expand your space with designs matched to your property",
        },
        {
          lead: "Covered Porches & Decks",
          body: "outdoor living built by a Trex Certified Pro",
        },
        {
          lead: "Kitchen, Bathroom & Basement Remodels",
          body: "functional interior upgrades handled start to finish",
        },
      ]}
    />
  ),
});
