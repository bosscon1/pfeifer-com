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
        morePhotos: [
          { src: "/images/jb-autowerks-1.jpg", alt: "Completed JB Autowerks commercial building in Tyrone" },
          { src: "/images/jb-autowerks-2.jpg", alt: "Finished concrete slab for the JB Autowerks building" },
          { src: "/images/jb-autowerks-3.jpg", alt: "Framed office space inside JB Autowerks during construction" },
          { src: "/images/jb-autowerks-4.jpg", alt: "Open steel shop interior at JB Autowerks" },
        ],
      }}
      recentProjects={{
        intro: "Decks and covered porches we have built for Tyrone homeowners, shown finished and in progress.",
        items: [
          {
            neighborhood: "Farr Lake Estates area",
            name: "Screened upper porch and two-level composite deck",
            body: "We replaced an elevated wood deck with a covered upper porch and stairs down to a new lower deck. It has a beadboard ceiling, architectural shingles, James Hardie column wraps, Trex Enhance decking in Cinnamon Cove and Trex steel railing. Screening and a screen door were added during construction. Permitted by the Town of Tyrone, with final inspection in September 2026.",
            photos: [
              { src: "/images/tyrone-farr-lake-1.jpg", alt: "Finished screened porch above a two-level composite deck" },
              { src: "/images/tyrone-farr-lake-2.jpg", alt: "Original wood deck and split stairs before construction" },
              { src: "/images/tyrone-farr-lake-3.jpg", alt: "Original upper deck beside the back doors before construction" },
              { src: "/images/tyrone-farr-lake-4.jpg", alt: "Upper porch roof framing during construction" },
              { src: "/images/tyrone-farr-lake-5.jpg", alt: "Upper porch with roof and columns during construction" },
              { src: "/images/tyrone-farr-lake-6.jpg", alt: "Side view of the porch framing and posts" },
              { src: "/images/tyrone-farr-lake-7.jpg", alt: "Porch with wrapped lower columns above the patio" },
              { src: "/images/tyrone-farr-lake-8.jpg", alt: "New lower deck and stairs up to the porch" },
            ],
          },
          {
            neighborhood: "Cathy Estates",
            name: "Covered patio with vaulted ceiling and stone fireplace",
            body: "A 22 × 39 covered porch built over an existing patio, combining a vaulted gable with a tongue-and-groove pine ceiling and a shed roof. We added a stone fireplace, boxed columns, ceiling fans and lighting. Permitted by the Town of Tyrone and completed in January 2026.",
            photos: [
              { src: "/images/tyrone-cathy-1.jpg", alt: "Finished covered patio with gable and shed roof" },
              { src: "/images/tyrone-cathy-2.jpg", alt: "Stained vaulted wood ceiling and stone fireplace" },
              { src: "/images/tyrone-cathy-3.jpg", alt: "View through the open gable end with seating by the fireplace" },
              { src: "/images/tyrone-cathy-4.jpg", alt: "Shed roof section with wood ceiling and ceiling fan" },
              { src: "/images/tyrone-cathy-5.jpg", alt: "New porch roof and columns during construction" },
              { src: "/images/tyrone-cathy-6.jpg", alt: "Vaulted gable framing during construction" },
              { src: "/images/tyrone-cathy-7.jpg", alt: "Covered porch during finish work" },
              { src: "/images/tyrone-cathy-8.jpg", alt: "Wood plank ceiling and fireplace going in" },
            ],
          },
          {
            neighborhood: "Tullamore",
            name: "Expanded composite deck with built-in bench",
            body: "We replaced a deck with a larger one, using Trex composite decking with a darker picture-frame border, a built-in bench, wood railing and horizontal wood skirting. Closer-spaced joists and extra support carry the grill area. The Town of Tyrone granted a setback variance for the expansion, and the deck passed final inspection in September 2025.",
            photos: [
              { src: "/images/tyrone-tullamore-1.jpg", alt: "Finished expanded deck with wood railing and skirting" },
              { src: "/images/tyrone-tullamore-2.jpg", alt: "Built-in corner bench on the new deck" },
              { src: "/images/tyrone-tullamore-3.jpg", alt: "Deck railing and skirting seen from an angle" },
              { src: "/images/tyrone-tullamore-4.jpg", alt: "Front of the finished deck with stairs" },
              { src: "/images/tyrone-tullamore-5.jpg", alt: "Composite decking with a darker border during construction" },
              { src: "/images/tyrone-tullamore-6.jpg", alt: "New decking and posts before railings and skirting" },
            ],
          },
        ],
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
