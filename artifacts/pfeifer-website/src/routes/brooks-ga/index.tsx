import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/brooks-ga/")({
  head: () =>
    routeHead({
      title: "Brooks, GA",
      description:
        "Construction and remodeling in Brooks, Fayette County — additions, repairs, and renovations by Pfeifer Building Company.",
      path: "/brooks-ga/",
    }),
  component: () => (
    <CityPage
      city="Brooks"
      county="Fayette County"
      title="Remodeling & Construction Services in Brooks, GA"
      lede="At PfeiferBuild, we’re proud to bring professional construction and remodeling services to Brooks, one of Fayette County’s most charming communities. With decades of experience, we help homeowners enhance their properties while preserving the small-town feel that makes Brooks special."
      photoSlotId="city-brooks"
      photoLabel="Brooks, GA inline project photo"
      photoReference="2025/02/20161111_125348-1-698x1024.jpg"
      photoCaption="Fayette County, GA"
      largePhoto
      whyParagraphs={[
        "Our team understands the unique character of smaller communities like Brooks — where homes blend space, privacy, and Southern charm. We focus on thoughtful design, energy efficiency, and craftsmanship that complements the surrounding area. Every project receives our full attention, with personalized service, clear communication, and dependable timelines from start to finish.",
      ]}
      highlights={[
        {
          lead: "Renovations & Remodels",
          body: "custom solutions tailored to your home’s needs",
        },
        {
          lead: "Additions & New Construction",
          body: "seamless expansions built to last",
        },
        {
          lead: "Repairs & Restorations",
          body: "skilled craftsmanship to maintain character and value",
        },
      ]}
    />
  ),
});
