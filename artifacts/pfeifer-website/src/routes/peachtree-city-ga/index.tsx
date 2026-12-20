import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/peachtree-city-ga/")({
  head: () =>
    routeHead({
      title: "Peachtree City, GA",
      description:
        "Remodeling and construction in Peachtree City, Fayette County. Kitchens, additions, decks, and repairs by Pfeifer Building Company.",
      path: "/peachtree-city-ga/",
    }),
  component: () => (
    <CityPage
      city="Peachtree City"
      county="Fayette County"
      title="Remodeling & Construction Services in Peachtree City, GA"
      lede="Welcome to PfeiferBuild — your trusted remodeling and construction company serving Peachtree City (Fayette County). Whether you’re looking to renovate a kitchen, add an extension, or repair structural damage, our local team brings over 25 years of experience to every project."
      photoSlotId="city-peachtree-city"
      photoLabel="Peachtree City, GA inline project photo"
      photoReference="2025/08/20250709_165010-1024x768.jpg"
      whyParagraphs={[
        "At PfeiferBuild, we combine local knowledge, craftsmanship, and strong community ties. Because we’re rooted in Fayette County, we know the ins and outs of Peachtree City’s building codes, climate challenges, and distinct neighborhood styles. That means fewer surprises, smoother permitting, and a project that fits both your vision and local standards.",
        "We’re licensed and insured for both residential and commercial work, and have deep experience serving Fayette, Brooks, Tyrone, and the surrounding towns. Our reputation is built on five-star reviews, referrals from neighbors, and responsive local support long after project completion.",
      ]}
      highlights={[
        {
          lead: "Kitchen & Bathroom renovations",
          body: "modern upgrades that match your style",
        },
        {
          lead: "Full-Build & Additions",
          body: "bring your vision to life with thoughtful design",
        },
        {
          lead: "Remodeling & Restorations",
          body: "updating older homes while preserving character",
        },
      ]}
    />
  ),
});
