import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/fayetteville-ga/")({
  head: () =>
    routeHead({
      title: "Remodeling, Garages & Additions in Fayetteville, GA | Pfeifer",
      description:
        "Pfeifer Building Company builds detached garages, home additions, porches and decks and remodels homes and businesses in Fayetteville, GA, in Fayette County.",
      path: "/fayetteville-ga/",
    }),
  component: () => (
    <CityPage
      city="Fayetteville"
      county="Fayette County"
      title="Remodeling, Garage and Home Addition Contractor in Fayetteville, GA"
      lede="Pfeifer Building Company is a licensed general contractor serving Fayetteville homeowners and businesses with detached garages, home additions, porches, decks and remodeling."
      photoSlotId="city-fayetteville"
      photoLabel="Fayetteville, GA inline project photo"
      photoReference="2025/04/20250421_143253-1024x768.jpg"
      whyParagraphs={[
        "Based just minutes away in Tyrone, Pfeifer Building Company has served Fayetteville homeowners and commercial property owners across Fayette County since 1997. We know local city and county building codes, setback requirements, and permitting steps so your project moves smoothly from design through final inspection.",
        "We carry $3 million in liability insurance, pull all required permits on your behalf, and offer both fixed-price and cost-plus contract options.",
      ]}
      localSections={[
        {
          heading: "Detached Garages in Fayetteville",
          body: "Fayetteville properties often have the lot space for custom detached garages, RV buildings, hobby workshops, or garages with finished bonus rooms above. We handle the entire process from survey and permitting to foundation, framing, exterior matching, and certificate of occupancy.",
          links: [{ href: "/detached-garages/", label: "Explore detached garages" }],
        },
        {
          heading: "Commercial Construction in Fayetteville",
          body: "We handle commercial buildings, renovations, and tenant buildouts, and we work with city and county building departments, health departments, and the Fire Marshal.",
          links: [{ href: "/commercial-buildings/", label: "Explore commercial construction" }],
        },
      ]}
      faqs={[
        {
          q: "Does Pfeifer serve Fayetteville, GA?",
          a: "Yes. Fayetteville is in Fayette County, one of the two counties we serve.",
        },
        {
          q: "Does Pfeifer build detached garages in Fayetteville?",
          a: "Yes. We design, permit, and build custom detached garages, RV garages, and garages with bonus rooms.",
        },
        {
          q: "Does Pfeifer do commercial projects in Fayetteville?",
          a: "Yes. We handle commercial buildings, renovations, and tenant buildouts.",
        },
        {
          q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
          a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
        },
      ]}
    />
  ),
});
