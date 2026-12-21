import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

const DESCRIPTION =
  "Bathroom remodeling by Pfeifer Building Company, a licensed general contractor serving Peachtree City, Tyrone, Newnan and Fayette and Coweta counties since 1997.";

export const Route = createFileRoute("/bathroom-remodels/")({
  head: () =>
    routeHead({
      title: "Bathroom Remodeling in Peachtree City & Tyrone, GA | Pfeifer",
      description: DESCRIPTION,
      path: "/bathroom-remodels/",
      image: "/images/bathroom.jpg",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/bathroom.jpg"
      eyebrow="Bathroom Remodels"
      title="Bathroom Remodeling in Fayette and Coweta County"
      lede="Pfeifer Building Company is a licensed general contractor that designs and builds bathroom remodels across Fayette and Coweta counties."
      breadcrumbName="Bathroom Remodels"
      serviceType="Bathroom remodeling"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Why a Bathroom Remodel Needs an Experienced Contractor",
          body: "Bathroom renovations may happen in a compact footprint, but they bring together plumbing, electrical, waterproofing, tile, cabinetry, and ventilation in tight quarters. Demo is the easy part — moving lighting, updating supply lines properly, and building a watertight shower pan take licensed trades and careful sequencing so the finished room lasts.",
          links: [{ href: "/walk-in-shower-vs-tub/", label: "Walk-in shower vs. tub guide" }],
          photo: {
            slotId: "bathrooms-remodel",
            label: "Bathroom renovation project",
            reference: "Bathroom remodeling project photography",
            fallbackSrc: "/images/bathroom.jpg",
          },
        },
        {
          heading: "Your Bathroom Remodeler in Fayette and Coweta County",
          body: "As a licensed general contractor serving Peachtree City, Tyrone, Newnan, Senoia, Fayetteville, and Brooks since 1997, Pfeifer Building Company handles master bath renovations, custom walk-in showers, vanities, tile, and full bathroom updates with permits pulled on your behalf.",
        },
        {
          heading: "Bathroom Remodeling FAQs",
          faqs: [
            {
              q: "Is Pfeifer a licensed contractor for bathroom remodels?",
              a: "Yes. We are a licensed general contractor capable of designing and building your new bathroom.",
            },
            {
              q: "Does Pfeifer work in my area?",
              a: "We work almost exclusively in Fayette and Coweta counties, including Peachtree City, Tyrone, Newnan, Senoia, Fayetteville, and Brooks.",
            },
            {
              q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
              a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
            },
          ],
        },
      ]}
      photos={[
        { src: "/images/bathroom.jpg", alt: "Walk-in tiled shower and quartz vanity built by Pfeifer" },
        { src: "/images/kitchen.jpg", alt: "Interior remodel cabinetry and stonework" },
        { src: "/images/basement.jpg", alt: "Lower-level bathroom and living space remodel" },
      ]}
      relatedLinks={[
        { href: "/walk-in-shower-vs-tub/", label: "Walk-in shower vs. tub" },
        { href: "/starting-a-bathroom-remodel/", label: "Starting a bathroom remodel" },
      ]}
    />
  );
}
