import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

const DESCRIPTION =
  "Basement finishing and remodeling by Pfeifer Building Company in Peachtree City, Tyrone, Newnan and nearby towns, for family rooms, offices and gyms.";

export const Route = createFileRoute("/basement-remodels/")({
  head: () =>
    routeHead({
      title: "Basement Finishing & Remodeling | Fayette & Coweta, GA",
      description: DESCRIPTION,
      path: "/basement-remodels/",
      image: "/images/basement.jpg",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/basement.jpg"
      eyebrow="Basement Remodels"
      title="Basement Finishing and Remodeling in Fayette and Coweta County"
      lede="Pfeifer Building Company finishes and remodels basements across Fayette and Coweta counties, turning unused space into family rooms, home theaters, bars, offices, gyms or guest suites."
      breadcrumbName="Basement Remodels"
      serviceType="Basement finishing and remodeling"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Basement Spaces We Build",
          body: "We turn dark, unfinished lower levels into comfortable, code-compliant living spaces built with moisture-resistant materials and matched to the rest of your home.",
          bullets: [
            { text: "Family rooms and recreation spaces" },
            { text: "Home theaters" },
            { text: "Wet bars and kitchenettes" },
            { text: "Home offices" },
            { text: "Home gyms and playrooms" },
            { text: "Guest suites and full bathrooms" },
          ],
          photo: {
            slotId: "basements-remodel",
            label: "Finished basement project",
            reference: "Basement renovation project photography",
            fallbackSrc: "/images/basement.jpg",
          },
        },
        {
          heading: "Why Choose Pfeifer to Finish Your Basement",
          body: "We handle everything from initial layout and design to permits, framing, mechanicals, and finish carpentry, delivering a straightforward process from start to finish.",
          bullets: [
            {
              lead: "One-Stop Design-Build Team",
              text: "– From concept sketches to final inspection.",
            },
            {
              lead: "Moisture-Resistant Craftsmanship",
              text: "– Built with durable materials suited for below-grade spaces.",
            },
            {
              lead: "Fixed-Price or Cost-Plus Options",
              text: "– Choose the contract that fits your project, with clear timelines and no surprises.",
            },
            {
              lead: "Fully Licensed & Insured",
              text: "– Peace of mind on every project.",
            },
            {
              lead: "Workmanship Warranty",
              text: "– We stand behind every nail and beam.",
            },
          ],
        },
        {
          heading: "Basement Finishing FAQs",
          faqs: [
            {
              q: "What can Pfeifer do with my basement?",
              a: "We finish and remodel basements into spaces such as family rooms, home theaters, wet bars, home offices, gyms, playrooms, and guest suites.",
            },
            {
              q: "Does Pfeifer handle design and permits for a basement?",
              a: "Yes. We handle everything from initial design to final touches, and we pull required permits on your behalf.",
            },
            {
              q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
              a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
            },
          ],
        },
      ]}
      photos={[
        { src: "/images/basement.jpg", alt: "Finished basement recreation room with wet bar built by Pfeifer" },
        { src: "/images/bathroom.jpg", alt: "Lower-level bathroom remodel finishes" },
        { src: "/images/kitchen.jpg", alt: "Custom cabinetry and bar finishes" },
      ]}
      relatedLinks={[
        { href: "/finished-basement/", label: "Finished basement guide" },
        { href: "/basement-finishing-in-peachtree-city/", label: "Basement finishing in Peachtree City" },
      ]}
    />
  );
}
