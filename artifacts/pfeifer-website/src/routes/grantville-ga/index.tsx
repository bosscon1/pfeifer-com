import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/grantville-ga/")({
  head: () =>
    routeHead({
      title: "Grantville, GA | Pfeifer Building Company",
      description:
        "Remodeling and construction services in Grantville, GA and Coweta County — kitchens, bathrooms, additions, and restorations by Pfeifer Building Company.",
      path: "/grantville-ga/",
    }),
  component: () => (
    <CityPage
      city="Grantville"
      county="Coweta County"
      title="Remodeling & Construction Services in Grantville, GA"
      lede="At Pfeifer Building Company, we provide dependable remodeling and construction services across Grantville and Coweta County. Whether you’re updating your kitchen, expanding your home, or investing in a full renovation, our experienced team delivers quality, value, and attention to detail."
      photoSlotId="city-grantville"
      photoLabel="Grantville, GA inline project photo"
      photoReference="2025/04/Copy-of-20250421_132127-1024x768.jpg"
      whyParagraphs={[
        "As a smaller community, Grantville deserves a contractor who values personalized service and local expertise. We understand regional building codes, soil conditions, and the importance of projects that complement your neighborhood’s scale and character.",
        "We’re fully licensed, insured, and trusted throughout Coweta County — with a track record built on consistent craftsmanship and honest communication.",
      ]}
      highlights={[
        {
          lead: "Kitchen & Bathroom Upgrades",
          body: "thoughtful, functional designs",
        },
        {
          lead: "Additions & New Construction",
          body: "expand your space with confidence",
        },
        {
          lead: "Remodeling & Restorations",
          body: "enhance curb appeal and livability",
        },
      ]}
    />
  ),
});
