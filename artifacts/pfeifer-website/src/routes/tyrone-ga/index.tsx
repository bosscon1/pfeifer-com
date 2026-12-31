import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/tyrone-ga/")({
  head: () =>
    routeHead({
      title: "General Contractor & Remodeling in Tyrone, GA | Pfeifer Building",
      description:
        "Pfeifer Building Company is a Tyrone, GA general contractor building additions, garages, porches and decks and remodeling kitchens, baths and basements.",
      path: "/tyrone-ga/",
    }),
  component: () => (
    <CityPage
      city="Tyrone"
      county="Fayette County"
      title="General Contractor and Remodeling in Tyrone, GA"
      lede="Pfeifer Building Company is a licensed general contractor with our office at 1415 Senoia Road, Suite B in Tyrone, GA. Since 1997 we’ve built additions, garages, porches and decks and remodeled homes for Tyrone homeowners and businesses."
      photoSlotId="city-tyrone"
      photoLabel="Tyrone, GA inline project photo"
      photoReference="2025/05/20250709_120755-1024x768.jpg"
      whyHeading="Why Tyrone homeowners choose Pfeifer"
      whyParagraphs={[
        "We’re based right here in Tyrone, close to our suppliers and our customers in Fayette and Coweta counties. That local base keeps project managers accessible and makes site visits, permitting, and post-project support straightforward.",
        "We pull all required permits on your behalf and offer both fixed-price and cost-plus contracts, so whether you are planning a home addition, a detached garage, or a kitchen remodel, you know how the numbers work from day one.",
      ]}
      project={{
        name: "JB Autowerks",
        paragraphs: [
          "A steel building of almost 11,000 sq. ft. for a growing automotive business, with about 2,200 sq. ft. set aside for offices, lobby, breakroom and bathrooms.",
          "Building design, planning, zoning and the land disturbance permit took about 9 months. The building permit came three months later.",
        ],
        href: "/jb-autowerks-in-tyrone/",
        photoSlotId: "article-jb-autowerks-in-tyrone-18",
        photoLabel: "Steel erection at JB Autowerks in Tyrone",
      }}
      localSections={[
        {
          heading: "Residential & Commercial Work in Tyrone",
          body: "In addition to home additions, detached garages, porches, decks, and interior remodels across Tyrone neighborhoods, Pfeifer Building Company handles commercial buildings, renovations, and tenant buildouts — including our JB Autowerks commercial automotive facility right here in Tyrone.",
          links: [
            { href: "/commercial-buildings/", label: "Explore commercial construction" },
          ],
        },
        {
          heading: "Our Tyrone Office",
          body: "Visit or call our Tyrone office at 1415 Senoia Road, Suite B, Tyrone, GA 30290. Our office hours are Monday to Friday, 9am to 4pm Eastern, excluding holidays, and project managers are reachable by phone or text throughout your build.",
          links: [{ href: "/contact/", label: "Schedule a consultation" }],
        },
      ]}
    />
  ),
});
