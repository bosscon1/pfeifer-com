import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/sharpsburg-ga/")({
  head: () =>
    routeHead({
      title: "Home Additions & Remodeling in Sharpsburg, GA | Pfeifer Building",
      description:
        "Pfeifer Building Company builds home and garage additions and remodels homes in the Sharpsburg, GA area of Coweta County. See recent local projects.",
      path: "/sharpsburg-ga/",
    }),
  component: () => (
    <CityPage
      city="Sharpsburg"
      county="Coweta County"
      title="Home Additions and Remodeling in Sharpsburg, GA"
      lede="Pfeifer Building Company builds home and garage additions, porches and decks, and remodels homes for homeowners in the Sharpsburg area."
      whyParagraphs={[
        "Pfeifer Building Company is a licensed general contractor based in Tyrone and has worked in Fayette and Coweta counties since 1997. In Sharpsburg we have added living space, built onto garages and moved a laundry room upstairs.",
        "We pull all required permits on your behalf and offer both fixed-price and cost-plus contracts.",
      ]}
      project={{
        name: "Home addition with a covered front porch",
        paragraphs: [
          "An addition of about 16 × 44 feet on a brick home, with a new primary bedroom and bathroom, two closets, a hall bathroom, a laundry room and an upstairs level under the roof.",
          "We also built a covered front porch with stained wood columns on brick piers, black metal railing, a beadboard ceiling and ceiling fans, and painted the brick. Final Coweta County inspections passed in December 2026.",
        ],
        photoSlotId: "city-sharpsburg-project",
        photoLabel: "Completed home addition and covered front porch in Sharpsburg",
        photoSrc: "/images/sharpsburg-addition-1.jpg",
        morePhotos: [
          { src: "/images/sharpsburg-addition-2.jpg", alt: "Brick home before the addition" },
          { src: "/images/sharpsburg-addition-3.jpg", alt: "Interior opened up with new wall framing" },
          { src: "/images/sharpsburg-addition-4.jpg", alt: "Framing for the new covered front porch" },
          { src: "/images/sharpsburg-addition-5.jpg", alt: "Front porch under construction" },
          { src: "/images/sharpsburg-addition-6.jpg", alt: "Steps up to the finished covered porch" },
          { src: "/images/sharpsburg-addition-7.jpg", alt: "Finished porch with wood columns and black railing" },
          { src: "/images/sharpsburg-addition-8.jpg", alt: "New bathtub with tile surround and niche" },
        ],
      }}
      recentProjects={{
        intro: "A garage addition and an upstairs laundry room.",
        items: [
          {
            neighborhood: "Cannongate Village",
            name: "Attached garage addition",
            body: "A 15 × 30 addition to an existing brick garage, with a hip roof matched to the house, Hardie plank siding, new windows and doors, electrical, plumbing, insulation, drywall and paint. Permitted through Coweta County, with final inspections passed in October 2025.",
            photos: [
              { src: "/images/sharpsburg-garage-1.jpg", alt: "Finished garage addition beside the covered deck" },
              { src: "/images/sharpsburg-garage-2.jpg", alt: "Front of the finished addition with red lap siding" },
              { src: "/images/sharpsburg-garage-3.jpg", alt: "Original brick garage before the addition" },
              { src: "/images/sharpsburg-garage-4.jpg", alt: "Side and rear of the garage before work" },
              { src: "/images/sharpsburg-garage-5.jpg", alt: "Addition framed and sheathed during construction" },
              { src: "/images/sharpsburg-garage-6.jpg", alt: "Inside the addition during framing" },
            ],
          },
          {
            neighborhood: "Persimmon Creek South",
            name: "Upstairs laundry room",
            body: "We built an 11 × 7 laundry room on a new floor above the two-story foyer and moved the door into the house from the garage. Permitted through Coweta County and completed in June 2026. The photos show the foyer before work and the new room during construction.",
            quote: "“Built a new laundry room on the second floor and turned our old laundry room into a walk-in pantry / mudroom. Brian and his crew were absolutely top notch!” — Curtiss Siegel, Google review",
            photos: [
              { src: "/images/sharpsburg-laundry-1.jpg", alt: "Two-story foyer before the laundry room was built" },
              { src: "/images/sharpsburg-laundry-2.jpg", alt: "New upstairs laundry room with drywall, before flooring" },
            ],
          },
        ],
      }}
      localSections={[
        {
          heading: "Additions and Garages in Sharpsburg",
          body: "We design and build room additions, garage additions, detached garages and covered porches matched to your existing home.",
          links: [
            { href: "/home-addition-contractor/", label: "Explore home additions" },
            { href: "/detached-garages/", label: "Explore detached garages" },
          ],
        },
        {
          heading: "Sharpsburg Permits",
          body: "A Sharpsburg mailing address does not always mean a home is inside town limits. The Town of Sharpsburg issues permits inside town, and Coweta County handles unincorporated areas. We confirm which applies to your property and manage the permit.",
          links: [{ href: "/contact/", label: "Request a quote in Sharpsburg" }],
        },
      ]}
    />
  ),
});
