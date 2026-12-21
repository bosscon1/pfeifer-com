import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/senoia-ga/")({
  head: () =>
    routeHead({
      title: "Senoia, GA",
      description:
        "Remodeling and construction in Senoia, GA — historic homes, kitchens, additions, and new work by Pfeifer Building Company.",
      path: "/senoia-ga/",
    }),
  component: () => (
    <CityPage
      city="Senoia"
      county="Coweta County"
      title="Remodeling & Construction Services in Senoia, GA"
      lede="Welcome to Pfeifer Building Company, your go-to remodeling and construction company in Senoia, a growing Coweta County city known for its Southern charm and cinematic history. Whether you’re restoring a historic home or adding modern flair, our experienced team delivers results that last."
      photoSlotId="city-senoia"
      photoLabel="Senoia, GA inline project photo"
      photoReference="2025/04/20220905_165503-768x1024.jpg"
      whyParagraphs={[
        "Senoia’s mix of heritage architecture and new development calls for a contractor who understands both. Pfeifer brings a blend of technical skill and design sensibility that fits Senoia’s distinctive character.",
        "From permitting to finish carpentry, we handle projects with professionalism and care — and our clients appreciate our local reliability and responsive communication.",
      ]}
      highlights={[
        {
          lead: "Kitchen & Bath Remodeling",
          body: "designed around your lifestyle",
        },
        {
          lead: "Additions & Custom Homes",
          body: "built with precision and pride",
        },
        {
          lead: "Historic Renovations",
          body: "respect the past while enhancing your space",
        },
      ]}
    />
  ),
});
