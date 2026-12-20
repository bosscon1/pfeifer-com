import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { CityPage } from "@/components/city-page";

export const Route = createFileRoute("/brooks-ga/")({
  head: () =>
    routeHead({
      title: "Brooks, GA",
      description: "Construction and remodeling in Brooks, Fayette County — additions, repairs, and renovations by Pfeifer Building Company.",
      path: "/brooks-ga/",
    }),
  component: () => (
    <CityPage
      city="Brooks"
      county="Fayette County"
      title="Remodeling & construction services in Brooks, GA"
      lede="Work that fits a smaller Fayette County community — space, privacy, and Southern character."
      why="Brooks is not a subdivision mill. Homes here blend acreage and small-town feel. We focus on thoughtful design, energy, and craftsmanship that belongs on the lot. Personalized service and clear timelines from start to finish."
    />
  ),
});
