import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/tyrone-ga/")({
  head: () =>
    routeHead({
      title: "Tyrone, GA",
      description:
        "Pfeifer Building Company is based in Tyrone, GA. Remodeling and construction throughout Fayette County.",
      path: "/tyrone-ga/",
    }),
  component: () => (
    <CityPage
      city="Tyrone"
      county="Fayette County"
      title="Remodeling & Construction Services in Tyrone, GA"
      lede="Welcome to Pfeifer Building Company, providing professional remodeling and construction services throughout Tyrone and greater Fayette County since 1997. Whether you’re refreshing your kitchen, expanding your home, or modernizing an older space, our local team delivers precision, craftsmanship, and reliability."
      photoSlotId="city-tyrone"
      photoLabel="Tyrone, GA inline project photo"
      photoReference="2025/05/20250709_120755-1024x768.jpg"
      whyParagraphs={[
        "As a tight-knit community of around 7,000 residents, Tyrone values personalized service and dependable work — and that’s exactly what Pfeifer delivers. We’re familiar with local permitting, neighborhood guidelines, and regional construction trends, ensuring your project runs smoothly from concept to completion.",
        "We serve residential and commercial clients in Tyrone, Peachtree City, Fayetteville, and beyond — with results that speak for themselves through repeat clients and trusted referrals.",
      ]}
      highlights={[
        {
          lead: "Kitchen & Bathroom Remodeling",
          body: "elevate everyday spaces",
        },
        {
          lead: "Home Additions & Custom Builds",
          body: "expand with quality and cohesion",
        },
        {
          lead: "Restoration & Repair Work",
          body: "expert updates that respect your home’s original integrity",
        },
      ]}
    />
  ),
});
