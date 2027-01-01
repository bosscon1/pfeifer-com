import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/fayetteville-ga/")({
  head: () =>
    routeHead({
      title: "Remodeling, Garages & Additions in Fayetteville, GA | Pfeifer",
      description:
        "Pfeifer Building Company builds detached garages, home additions, porches and decks and remodels homes and businesses in Fayetteville, GA, in Fayette County.",
      path: "/fayetteville-ga/",
    }),
  component: () => (
    <CityPage
      city="Fayetteville"
      county="Fayette County"
      title="Remodeling, Garage and Home Addition Contractor in Fayetteville, GA"
      lede="Pfeifer Building Company is a licensed general contractor serving Fayetteville homeowners and businesses with detached garages, home additions, porches, decks and remodeling."
      photoSlotId="city-fayetteville"
      photoLabel="Fayetteville, GA inline project photo"
      photoReference="2025/04/20250421_143253-1024x768.jpg"
      whyParagraphs={[
        "Based just minutes away in Tyrone, Pfeifer Building Company has served Fayetteville homeowners and commercial property owners across Fayette County since 1997. We know local city and county building codes, setback requirements, and permitting steps so your project moves smoothly from design through final inspection.",
        "We carry $3 million in liability insurance, pull all required permits on your behalf, and offer both fixed-price and cost-plus contract options.",
      ]}
      project={{
        name: "Two-story detached garage in Laurel Ridge",
        paragraphs: [
          "A 21 × 21 detached garage built on an existing slab, with an 18-foot overhead door, an interior turn staircase to second-floor storage, white siding, architectural shingles and seamless gutters.",
          "We prepared the drawings, pulled the Fayette County permit and ran power underground from the house to a new 100-amp subpanel. The certificate of occupancy was issued in August 2026.",
        ],
        photoSlotId: "city-fayetteville-project",
        photoLabel: "Completed two-story detached garage in Laurel Ridge, Fayetteville",
        photoSrc: "/images/fayetteville-garage.jpg",
        morePhotos: [
          { src: "/images/fayetteville-garage-1.jpg", alt: "Garage siding and roof finished, before the overhead door was installed" },
          { src: "/images/fayetteville-garage-2.jpg", alt: "Garage with new concrete apron and walk door pad during finishing" },
          { src: "/images/fayetteville-garage-3.jpg", alt: "Finished two-story garage with white overhead door" },
          { src: "/images/fayetteville-garage-4.jpg", alt: "Garage interior with turn staircase to the storage level" },
          { src: "/images/fayetteville-garage-5.jpg", alt: "Back of the finished garage on a wooded lot" },
        ],
      }}
      recentProjects={{
        intro: "A new screened porch and a remodeled basement, each shown finished and in progress.",
        items: [
          {
            neighborhood: "Millpond Manor",
            name: "Vaulted screened porch with Trex decking",
            body: "We removed the old deck and stairs and built a 20 × 22 vaulted screened porch on new footings, tied into the roofline of the stucco home. It has Trex decking with hidden fasteners, Fortress black metal railing, a beadboard ceiling and painted columns to match the house. Permitted through Fayette County and completed in February 2026.",
            photos: [
              { src: "/images/fayetteville-porch-1.jpg", alt: "Finished vaulted screened porch with black metal railing" },
              { src: "/images/fayetteville-porch-2.jpg", alt: "Screened bay with beadboard ceiling and ceiling fan" },
              { src: "/images/fayetteville-porch-3.jpg", alt: "Vaulted porch framing and new roof during construction" },
              { src: "/images/fayetteville-porch-4.jpg", alt: "Porch roof tied into the home during construction" },
              { src: "/images/fayetteville-porch-5.jpg", alt: "Porch rafters and posts beside the chimney during construction" },
            ],
          },
          {
            neighborhood: "Whitewater Creek",
            name: "Open basement and walk-in shower",
            body: "We opened up a dark, divided basement into one space for media, dining and entertaining, with new recessed lighting, trim, paint and waterproof vinyl plank flooring. The bathroom got a tiled walk-in shower with a niche and brass fixtures. Completed in December 2025. The photos show the finished space first, then before and during the work.",
            quote: "“Pfeifer was a breeze to work with! They were on time and were great communicators. Their workers were top notch. We love our new basement!” — Laura Benefield, Google review",
            photos: [
              { src: "/images/fayetteville-basement-1.jpg", alt: "Finished basement lounge with wood-look flooring and wall-mounted TVs" },
              { src: "/images/fayetteville-basement-2.jpg", alt: "Finished open basement with lounge, dining and kitchen areas" },
              { src: "/images/fayetteville-basement-3.jpg", alt: "Tiled walk-in shower with niche and brass fixtures" },
              { src: "/images/fayetteville-basement-4.jpg", alt: "Bathroom before the remodel" },
              { src: "/images/fayetteville-basement-5.jpg", alt: "Basement bar area before the remodel" },
              { src: "/images/fayetteville-basement-6.jpg", alt: "Narrow basement hallway before the remodel" },
              { src: "/images/fayetteville-basement-7.jpg", alt: "Opened-up basement with new drywall and lighting during work" },
              { src: "/images/fayetteville-basement-8.jpg", alt: "Main basement wall during drywall finishing" },
            ],
          },
        ],
      }}
      localSections={[
        {
          heading: "Detached Garages in Fayetteville",
          body: "Fayetteville properties often have the lot space for custom detached garages, RV buildings, hobby workshops, or garages with finished bonus rooms above. We handle the entire process from survey and permitting to foundation, framing, exterior matching, and certificate of occupancy.",
          links: [{ href: "/detached-garages/", label: "Explore detached garages" }],
        },
        {
          heading: "Commercial Construction in Fayetteville",
          body: "We handle commercial buildings, renovations, and tenant buildouts, and we work with city and county building departments, health departments, and the Fire Marshal.",
          links: [{ href: "/commercial-buildings/", label: "Explore commercial construction" }],
        },
      ]}
    />
  ),
});
