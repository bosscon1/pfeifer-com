import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/newnan-ga/")({
  head: () =>
    routeHead({
      title: "Newnan, GA",
      description:
        "Custom renovations, additions, and builds in Newnan and Coweta County by Pfeifer Building Company.",
      path: "/newnan-ga/",
    }),
  component: () => (
    <CityPage
      city="Newnan"
      county="Coweta County"
      title="Remodeling & Construction Services in Newnan, GA"
      lede="Welcome to Pfeifer Building Company — your trusted construction and remodeling partner in Newnan, the thriving hub of Coweta County. Building across Fayette and Coweta counties since 1997, we specialize in custom renovations, additions, and full builds that reflect the growing city’s blend of historic charm and modern design."
      photoSlotId="city-newnan"
      photoLabel="Newnan, GA inline project photo"
      photoReference="2025/04/JM-RICH.jpg"
      whyParagraphs={[
        "Newnan’s rapid growth means new opportunities — and unique challenges. Our team is well-versed in Coweta County’s permitting process, neighborhood design standards, and local building trends, ensuring your project meets both code and aesthetic expectations.",
        "We’re proud to serve Newnan and surrounding communities with licensed, insured, and locally backed construction services that consistently earn five-star reviews and referrals.",
      ]}
      highlights={[
        {
          lead: "Kitchen & Bathroom Renovations",
          body: "blend style, comfort, and function",
        },
        {
          lead: "Additions & New Builds",
          body: "expand your home with seamless integration",
        },
        {
          lead: "Remodeling & Restoration",
          body: "elevate your space while preserving history",
        },
      ]}
    />
  ),
});
