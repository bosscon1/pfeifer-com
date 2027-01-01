import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/peachtree-city-ga/")({
  head: () =>
    routeHead({
      title: "Remodeling & Home Additions in Peachtree City, GA | Pfeifer",
      description:
        "Pfeifer Building Company builds home additions, detached garages, covered porches and decks in Peachtree City, GA. Based nearby in Tyrone and building since 1997.",
      path: "/peachtree-city-ga/",
    }),
  component: () => (
    <CityPage
      city="Peachtree City"
      county="Fayette County"
      title="Remodeling Contractor in Peachtree City, GA"
      lede="Pfeifer Building Company builds home additions, detached garages, covered porches and decks, and remodels kitchens, bathrooms and basements in Peachtree City. Our office is nearby in Tyrone, and we’ve pulled 500+ construction permits in Fayette and Coweta Counties in the last 10 years."
      photoSlotId="city-peachtree-city"
      photoLabel="Peachtree City, GA inline project photo"
      photoReference="2025/08/20250709_165010-1024x768.jpg"
      whyParagraphs={[
        "Because our office is right up the road in Tyrone, our crews and project managers work in Peachtree City neighborhoods every week. From golf-cart-path subdivisions to established ranch and two-story homes, we understand local setbacks, architectural standards, and how to match new construction cleanly to your existing home.",
        "We are a licensed Georgia general contractor carrying $3 million in liability insurance, offering both fixed-price and cost-plus contract options so you can choose the approach that fits your project.",
      ]}
      project={{
        name: "Refuge in Kedron Hills",
        paragraphs: [
          "We removed the client’s existing deck, installed new footings and built a new Trex deck with a screened-in covered porch. The porch has a vaulted ceiling, a roof that matches the house, Fypon trim and Trex Signature Rod Rail.",
          "From the client’s Google review: “Their craftsmanship is excellent. We could not be happier.”",
        ],
        href: "/refuge-in-kedron-hills/",
        photoSlotId: "article-refuge-in-kedron-hills-21",
        photoLabel: "Finished deck and screened porch at Refuge in Kedron Hills",
      }}
      recentProjects={{
        intro:
          "Our Peachtree City work includes projects in The Preserve, Smokerise Corners, Kedron Estates, Kedron Hills, Oakdale, Waterford Green, Camp Creek Estates, Interlochen and Cresswind.",
        items: [
          {
            neighborhood: "Smokerise Corners",
            name: "Poolside pavilion with fireplace",
            body: "A dual-gable covered pavilion tied into the house roof, with a stucco-finished masonry wood-burning fireplace, cedar mantel and a vaulted beadboard ceiling with exposed cedar beams to match the living room. We coordinated our work with the pool builder.",
            photos: [
              { src: "/images/ptc-pavilion-1.jpg", alt: "Completed dual-gable poolside pavilion with fireplace and hanging swings" },
              { src: "/images/ptc-pavilion-2.jpg", alt: "Hanging swings and cedar posts looking toward the pool" },
              { src: "/images/ptc-pavilion-3.jpg", alt: "Rear of the pavilion with the fireplace chimney" },
              { src: "/images/ptc-pavilion-4.jpg", alt: "Vaulted ceiling with exposed cedar beams inside the pavilion" },
              { src: "/images/ptc-pavilion-5.jpg", alt: "The house and backyard before the pavilion was built" },
              { src: "/images/ptc-pavilion-6.jpg", alt: "Pavilion roof framed and tied into the house during construction" },
            ],
          },
          {
            neighborhood: "The Preserve",
            name: "Detached office and golf simulator garage",
            body: "A 20 × 20 conditioned garage with a ductless mini-split, epoxy floor and shingles matched to the main house. It sat close to a setback line, so a foundation survey was approved before framing continued.",
            photos: [
              { src: "/images/ptc-garage-1.jpg", alt: "Finished detached garage with white carriage-style door" },
              { src: "/images/ptc-garage-2.jpg", alt: "Concrete slab formed and ready to pour at the end of the driveway" },
              { src: "/images/ptc-garage-3.jpg", alt: "Wall framing on the new garage slab" },
              { src: "/images/ptc-garage-4.jpg", alt: "Garage dried in with housewrap, roofing and windows" },
              { src: "/images/ptc-garage-5.jpg", alt: "Garage with white lap siding and side entry door" },
              { src: "/images/ptc-garage-6.jpg", alt: "Front of the garage showing the finished interior walls and floor" },
              { src: "/images/ptc-garage-7.jpg", alt: "Finished garage seen from the front corner" },
            ],
          },
          {
            neighborhood: "Kedron Estates",
            name: "Composite deck and covered patio",
            body: "A 534 sq. ft. Trex Enhance deck with black Fortress steel railing and stairs moved to reach the pool deck. Underneath, a drainage ceiling with lights and fans keeps a new paver patio dry.",
            quote: "“Brian and Brooks and their team did a fantastic job on the deck.” — Thomas Boyle, Google review",
            photos: [
              { src: "/images/ptc-deck-1.jpg", alt: "Two-level composite deck with stairs down to the pool deck" },
              { src: "/images/ptc-deck-2.jpg", alt: "Elevated deck with a paver patio underneath" },
              { src: "/images/ptc-deck-3.jpg", alt: "Composite deck boards and black steel railing overlooking the woods" },
              { src: "/images/ptc-deck-4.jpg", alt: "Seating area on the finished composite deck" },
              { src: "/images/ptc-deck-5.jpg", alt: "Deck walkway with picture-frame border and grill area" },
              { src: "/images/ptc-deck-6.jpg", alt: "Covered paver patio beneath the deck with ceiling fans" },
            ],
          },
        ],
      }}
      localSections={[
        {
          heading: "Permits and HOA Drawings",
          body: "We pull all required permits on your behalf — backed by 500+ construction permits pulled in Fayette and Coweta Counties in the last 10 years. We also use design software to produce clear renderings for you and for submittal to your HOA, city, or county. HOA approval is the homeowner’s responsibility. On some Peachtree City projects, building close to a setback line has required a foundation survey, approved by the city before work continues, which can add about 2 to 4 weeks to permitting.",
          links: [
            { href: "/before-and-after/", label: "See Peachtree City before & after work" },
          ],
        },
        {
          heading: "Additions, Garages, Porches & Decks in Peachtree City",
          body: "Peachtree City homeowners call us for architecturally matched home additions, detached garages with bonus rooms, screened and covered porches with fireplaces, and wood or composite decks built by a Trex Certified Pro.",
          links: [
            { href: "/home-addition-contractor/", label: "Explore home additions" },
            { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
          ],
        },
      ]}
    />
  ),
});
