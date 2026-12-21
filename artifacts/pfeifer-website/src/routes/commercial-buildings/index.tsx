import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

const DESCRIPTION =
  "Commercial buildings, renovations and tenant buildouts by Pfeifer Building Company, a licensed general contractor serving Fayette and Coweta counties since 1997.";

export const Route = createFileRoute("/commercial-buildings/")({
  head: () =>
    routeHead({
      title: "Commercial Contractor & Buildouts | Fayette County, GA",
      description: DESCRIPTION,
      path: "/commercial-buildings/",
      image: "/images/commercial.jpg",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/commercial.jpg"
      eyebrow="Commercial GC"
      title="Commercial Construction and Tenant Buildouts in Fayette and Coweta County"
      lede="Pfeifer Building Company is a licensed general contractor for commercial buildings, renovations and tenant buildouts in Fayette and Coweta counties."
      primaryCtaLabel="Request a Consultation"
      breadcrumbName="Commercial Construction"
      serviceType="Commercial construction"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Commercial Services",
          body: "Whether you are opening a new location, expanding an existing business, or preparing a commercial suite for move-in, Pfeifer Building Company serves as your licensed Georgia general contractor from start to finish.",
          bullets: [
            { text: "New commercial buildings" },
            { text: "Commercial renovations and remodels" },
            { text: "Tenant improvements and tenant buildouts" },
          ],
          links: [{ href: "/jb-autowerks-in-tyrone/", label: "See our JB Autowerks commercial build in Tyrone" }],
          photo: {
            slotId: "commercial-building",
            label: "Commercial construction project",
            reference: "Commercial building project photography",
            fallbackSrc: "/images/commercial.jpg",
          },
        },
        {
          heading: "Permits, Inspections and Code",
          body: "We handle your project from architectural and civil design through certificate of occupancy. We have experience working with county, city, and town building departments, health departments, and the Fire Marshal, and we understand fire codes, ADA compliant construction, and environmental concerns.",
          badge: {
            src: "/images/certificate-of-occupancy-badge.png",
            alt: "Certificate of Occupancy seal",
          },
        },
        {
          heading: "Commercial Construction FAQs",
          faqs: [
            {
              q: "What commercial projects does Pfeifer handle?",
              a: "New commercial buildings, commercial renovations and remodels, and tenant improvements and buildouts.",
            },
            {
              q: "Does Pfeifer handle commercial permits?",
              a: "Yes. We handle projects from architectural and civil design through certificate of occupancy, and we pull required permits.",
            },
            {
              q: "Does Pfeifer work with health departments and the Fire Marshal?",
              a: "Yes. We have experience dealing with county, city, and town building departments, health departments, and the Fire Marshal.",
            },
            {
              q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
              a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
            },
          ],
        },
      ]}
      photos={[
        { src: "/images/commercial.jpg", alt: "Commercial storefront buildout by Pfeifer Building Company" },
        { src: "/images/garage.jpg", alt: "Commercial-scale outbuilding construction in Fayette County, GA" },
        { src: "/images/full-home.jpg", alt: "Exterior construction and finish work by Pfeifer" },
      ]}
      relatedLinks={[
        { href: "/jb-autowerks-in-tyrone/", label: "JB Autowerks in Tyrone" },
        { href: "/tenant-buildouts/", label: "Tenant buildouts guide" },
        { href: "/commercial-projects/", label: "Commercial projects" },
        { href: "/planning-a-commercial-construction/", label: "Planning commercial construction" },
      ]}
    />
  );
}
