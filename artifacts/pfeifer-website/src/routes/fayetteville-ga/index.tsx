import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/fayetteville-ga/")({
  head: () =>
    routeHead({
      title: "Fayetteville, GA",
      description:
        "Remodeling and construction in Fayetteville, GA — kitchens, baths, additions, and restorations by Pfeifer Building Company.",
      path: "/fayetteville-ga/",
    }),
  component: () => (
    <CityPage
      city="Fayetteville"
      county="Fayette County"
      title="Remodeling & Construction Services in Fayetteville, GA"
      lede="Welcome to Pfeifer Building Company — your trusted remodeling and construction company serving Fayetteville, the heart of Fayette County. From kitchen and bathroom renovations to full-scale additions and restorations, our team has brought craftsmanship and local expertise to every project since 1997."
      photoSlotId="city-fayetteville"
      photoLabel="Fayetteville, GA inline project photo"
      photoReference="2025/04/20250421_143253-1024x768.jpg"
      whyParagraphs={[
        "We know Fayetteville — from its historic downtown charm to the newer neighborhoods expanding across the county seat. Our local knowledge means we understand city building codes, zoning requirements, and design styles that complement Fayetteville’s unique blend of old and new.",
        "Fully licensed and insured, Pfeifer proudly serves homeowners and businesses across Fayette County, including Peachtree City, Tyrone, and Brooks. Our work is backed by strong community referrals, five-star reviews, and long-term client relationships built on trust.",
      ]}
      highlights={[
        {
          lead: "Kitchen & Bathroom Renovations",
          body: "functional, stylish updates for modern living",
        },
        {
          lead: "Additions & New Builds",
          body: "seamless expansion that fits your property",
        },
        {
          lead: "Remodeling & Restorations",
          body: "preserve character while improving comfort",
        },
      ]}
    />
  ),
});
