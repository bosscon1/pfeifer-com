import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { CityPage } from "@/components/city-page";

export const Route = createFileRoute("/newnan-ga/")({
  head: () =>
    routeHead({
      title: "Newnan, GA",
      description: "Custom renovations, additions, and builds in Newnan and Coweta County by Pfeifer Building Company.",
      path: "/newnan-ga/",
    }),
  component: () => (
    <CityPage
      city="Newnan"
      county="Coweta County"
      title="Remodeling & construction services in Newnan, GA"
      lede="Renovations, additions, and full builds that respect Newnan’s mix of historic charm and new growth."
      why="Newnan is growing fast, which means opportunity and extra review. We know Coweta County’s permitting, neighborhood standards, and local building trends. Licensed, insured, and local — five-star reviews and referrals, not a crew from three counties over."
    />
  ),
});
