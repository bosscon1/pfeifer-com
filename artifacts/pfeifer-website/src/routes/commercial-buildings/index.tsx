import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

export const Route = createFileRoute("/commercial-buildings/")({
  head: () =>
    routeHead({
      title: "Commercial Construction",
      description: "Commercial buildings and tenant buildouts in Fayette and Coweta Counties. Licensed Georgia GC — fire, ADA, and county review.",
      path: "/commercial-buildings/",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/commercial.jpg"
      eyebrow="Commercial GC"
      title="Commercial Construction"
      lede="Build your next commercial project with Pfeifer"
      sections={[
        {
          heading: "Commercial buildings and structures",
          body: "Any new business can’t operate out of the garage forever. Whether you’re starting a new business, expanding your existing footprint, or building as an investment, let Pfeifer Building Company GC your new commercial build.",
          photo: {
            slotId: "commercial-building",
            label: "Commercial construction project",
            reference: "Commercial building project photography",
            fallbackSrc: "/images/commercial.jpg",
          },
        },
        {
          heading: "Commercial building experience matters.",
          body: "Many building and remodeling companies are not licensed as a General Contractor in the state of Georgia, and even the ones that carry a license are unlikely to be qualified to handle Commercial work, because commercial contracting is a whole different animal. Pfeifer can handle your project from architectural and civil design thru certificate of occupancy.",
        },
        {
          heading: "Commercial renovations and remodels",
          body: "Commercial tenants often need to make adjustments to the space they will be occupying, and we would be happy to assist with your tenant improvements and tenant buildouts. We have experience in dealing with the county, city, and town building departments, health departments, and Fire Marshall. We understand fire codes, ADA compliant construction, and environmental concerns.",
        },
      ]}
      photos={[
        { src: "/images/commercial.jpg", alt: "Commercial storefront buildout" },
        { src: "/images/garage.jpg", alt: "Commercial-scale outbuilding" },
        { src: "/images/full-home.jpg", alt: "Exterior construction quality" },
      ]}
    />
  );
}
