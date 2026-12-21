import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

const DESCRIPTION =
  "Kitchen remodeling by Pfeifer Building Company in Peachtree City, Tyrone, Newnan and nearby Fayette and Coweta County towns, from cabinets to countertops.";

export const Route = createFileRoute("/kitchens/")({
  head: () =>
    routeHead({
      title: "Kitchen Remodeling in Peachtree City & Tyrone, GA | Pfeifer",
      description: DESCRIPTION,
      path: "/kitchens/",
      image: "/images/kitchen.jpg",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/kitchen.jpg"
      eyebrow="Kitchen Remodels"
      title="Kitchen Remodeling in Fayette and Coweta County"
      lede="Pfeifer Building Company remodels kitchens across Fayette and Coweta counties, managing every step from the initial idea to the final touches."
      breadcrumbName="Kitchen Remodels"
      serviceType="Kitchen remodeling"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Countertops, Cabinets, Tile, Appliances and Finishes",
          body: "We work with leading cabinet manufacturers in the area, local tile suppliers, and quality countertop fabricators so you have a wide selection of finishes and layouts. Whether you are updating worn surfaces or opening a wall for a better work triangle, our team coordinates every trade from demolition through final punch list.",
          links: [
            {
              href: "/some-recent-kitchen-projects-by-pfeifer-building-company/",
              label: "See recent kitchen projects",
            },
          ],
          photo: {
            slotId: "kitchens-remodel",
            label: "Kitchen renovation project",
            reference: "Kitchen remodeling project photography",
            fallbackSrc: "/images/kitchen.jpg",
          },
        },
        {
          heading: "Your Kitchen Remodeler in Fayette and Coweta County",
          body: "From modern layouts to classic farmhouse styles, Pfeifer Building Company designs and builds kitchens that match how your family uses the room every day. We pull required permits, manage licensed electrical and plumbing trades, and stand behind our workmanship.",
        },
        {
          heading: "Kitchen Remodeling FAQs",
          faqs: [
            {
              q: "Does Pfeifer handle the whole kitchen remodel?",
              a: "Yes. We manage every aspect from the initial idea to the final touches.",
            },
            {
              q: "Can Pfeifer help me choose cabinets and countertops?",
              a: "Yes. We work with leading cabinet manufacturers in the area, local tile suppliers, and quality countertop fabricators.",
            },
            {
              q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
              a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
            },
          ],
        },
      ]}
      photos={[
        { src: "/images/kitchen.jpg", alt: "White shaker kitchen remodel with quartz island by Pfeifer" },
        { src: "/images/full-home.jpg", alt: "Remodeled Georgia home exterior in Fayette County" },
        { src: "/images/bathroom.jpg", alt: "Related interior tile and finish carpentry work" },
      ]}
      relatedLinks={[
        { href: "/some-recent-kitchen-projects-by-pfeifer-building-company/", label: "Recent kitchen projects" },
        { href: "/kitchen-design/", label: "Kitchen design guide" },
        { href: "/open-concept-kitchen/", label: "Open-concept kitchens" },
      ]}
    />
  );
}
