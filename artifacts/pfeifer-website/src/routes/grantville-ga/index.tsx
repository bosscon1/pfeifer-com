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
      title="Remodeling & construction services in Grantville, GA"
      lede="Dependable remodeling and construction services across Grantville and Coweta County — whether you are updating your kitchen, expanding your home, or investing in a full renovation."
      why="As a smaller community, Grantville deserves a contractor who values personalized service and local expertise. We understand Coweta County building codes, soil conditions, and projects that complement your neighborhood’s scale and character. Licensed, insured, and trusted for kitchen and bathroom upgrades, additions and new construction, and full remodeling and restorations."
    />
  ),
});
