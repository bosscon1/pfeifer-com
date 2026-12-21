import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

export const Route = createFileRoute("/basement-remodels/")({
  head: () =>
    routeHead({
      title: "Basement Remodels by Pfeifer",
      description: "Finish a basement in Peachtree City, Tyrone, or Fayetteville — family rooms, theaters, bars, offices, and guest suites.",
      path: "/basement-remodels/",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/basement.jpg"
      eyebrow="Below grade"
      title="Basement Remodels by Pfeifer"
      lede="Transform your Basement with Pfeifer"
      sections={[
        {
          heading: "Expert Basement Finishing Contractors Specializing in Basement Remodeling, Renovations, and Additions.",
          body: "Are you tired of your dark, unfinished basement collecting dust? Imagine turning that wasted space into a beautiful family room, home theater, luxury bar, home office, or even a guest suite. As leading basement remodelers and basement contractors, Pfeifer Building Company specializes in high-quality basement renovation projects that add value, comfort, and functionality to your home.",
          photo: {
            slotId: "basements-remodel",
            label: "Finished basement project",
            reference: "Basement renovation project photography",
            fallbackSrc: "/images/basement.jpg",
          },
        },
        {
          heading: "Why Choose Us as Your Contractors to Finish a Basement?",
          body: "With years of experience as dedicated remodel basement contractors and basement addition contractors, we deliver exceptional results tailored to your vision and budget. We handle everything from initial design to final touches, ensuring a stress-free basement reno process.",
          bullets: [
            {
              lead: "Expert Craftsmanship:",
              text: "Our team of skilled basement finishing contractors uses premium, moisture-resistant materials to create durable, mold-free spaces perfect for any basement environment.",
            },
            {
              lead: "Custom Designs:",
              text: "Whether it’s a full basement renovation, simple finishing, or an expansive addition, we create spaces you’ll love – home gyms, playrooms, wet bars, theaters, and more.",
            },
            {
              lead: "On-Time & On-Budget:",
              text: "We pride ourselves on transparent pricing, timely completion, and no hidden surprises.",
            },
            {
              lead: "Increased Home Value:",
              text: "A professionally finished basement is one of the best investments, often recouping 70%+ of costs while adding usable square footage.",
            },
          ],
        },
        {
          heading: "Our Services Include:",
          bullets: [
            { lead: "One-Stop Design-Build Team", text: "– From concept sketches to final inspection." },
            { lead: "Architecturally Matched", text: "– Your addition blends perfectly with your existing home." },
            { lead: "Fixed-Price or Cost-Plus Options", text: "– Choose the contract that fits your project, with clear timelines and no surprises." },
            { lead: "Fully Licensed & Insured", text: "– Peace of mind on every project." },
            { lead: "Workmanship Warranty", text: "– We stand behind every nail and beam." },
          ],
        },
      ]}
      photos={[
        { src: "/images/basement.jpg", alt: "Finished basement rec room with wet bar" },
        { src: "/images/bathroom.jpg", alt: "Lower-level bathroom finishes" },
        { src: "/images/kitchen.jpg", alt: "Secondary kitchen or bar-quality cabinets" },
      ]}
    />
  );
}
