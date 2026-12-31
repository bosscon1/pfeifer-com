import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/peachtree-city-ga/")({
  head: () =>
    routeHead({
      title: "Remodeling & Home Additions in Peachtree City, GA | Pfeifer",
      description:
        "Pfeifer Building Company builds home additions, detached garages, covered porches and decks in Peachtree City, GA. Based nearby in Tyrone and building since 1997.",
      path: "/peachtree-city-ga/",
    }),
  component: () => (
    <CityPage
      city="Peachtree City"
      county="Fayette County"
      title="Remodeling Contractor in Peachtree City, GA"
      lede="Pfeifer Building Company builds home additions, detached garages, covered porches and decks, and remodels kitchens, bathrooms and basements in Peachtree City. Our office is nearby in Tyrone, and we’ve pulled 500+ construction permits in Peachtree City in the last 10 years."
      photoSlotId="city-peachtree-city"
      photoLabel="Peachtree City, GA inline project photo"
      photoReference="2025/08/20250709_165010-1024x768.jpg"
      whyParagraphs={[
        "Because our office is right up the road in Tyrone, our crews and project managers work in Peachtree City neighborhoods every week. From golf-cart-path subdivisions to established ranch and two-story homes, we understand local setbacks, architectural standards, and how to match new construction cleanly to your existing home.",
        "We are a licensed Georgia general contractor carrying $3 million in liability insurance, offering both fixed-price and cost-plus contract options so you can choose the approach that fits your project.",
      ]}
      project={{
        name: "Refuge in Kedron Hills",
        paragraphs: [
          "We removed the client’s existing deck, installed new footings and built a new Trex deck with a screened-in covered porch. The porch has a vaulted ceiling, a roof that matches the house, Fypon trim and Trex Signature Rod Rail.",
          "From the client’s Google review: “Their craftsmanship is excellent. We could not be happier.”",
        ],
        href: "/refuge-in-kedron-hills/",
        photoSlotId: "article-refuge-in-kedron-hills-21",
        photoLabel: "Finished deck and screened porch at Refuge in Kedron Hills",
      }}
      localSections={[
        {
          heading: "Permits and HOA Drawings",
          body: "We pull all required permits on your behalf — backed by 500+ construction permits pulled in Peachtree City in the last 10 years. We also use design software to produce clear renderings for you and for submittal to your HOA, city, or county.",
          links: [
            { href: "/before-and-after/", label: "See Peachtree City before & after work" },
          ],
        },
        {
          heading: "Additions, Garages, Porches & Decks in Peachtree City",
          body: "Peachtree City homeowners call us most often for architecturally matched home additions, detached garages with bonus rooms, screened and covered porches with fireplaces, and wood or composite decks built by a Trex Certified Pro.",
          links: [
            { href: "/home-addition-contractor/", label: "Explore home additions" },
            { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
          ],
        },
      ]}
    />
  ),
});
