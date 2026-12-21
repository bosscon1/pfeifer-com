import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/service-page";
import { loadGalleryAlbum } from "@/lib/gallery.functions";
import { routeHead } from "@/lib/seo";

const DESCRIPTION =
  "Wood and composite decks, deck rebuilds and repairs by Pfeifer Building Company, a Trex Certified Pro serving Peachtree City, Tyrone, Newnan and nearby towns.";

const FALLBACK_PHOTOS = [
  { src: "/images/hero-deck.jpg", alt: "Elevated composite deck with white railings built by Pfeifer" },
  { src: "/images/deck-stairs.jpg", alt: "Rebuilt wood deck stairs and railings in Fayette County, GA" },
  { src: "/images/porch.jpg", alt: "Covered porch connected to a custom deck" },
];

export const Route = createFileRoute("/decks-by-pfeifer/")({
  head: () => {
    const base = routeHead({
      title: "Deck Builder & Trex Certified Pro in Peachtree City, GA | Pfeifer",
      description: DESCRIPTION,
      path: "/decks-by-pfeifer/",
      image: "/images/hero-decks.jpg",
    });
    return {
      ...base,
      links: [
        ...base.links,
        { rel: "preload", as: "image", href: "/images/hero-decks.jpg" },
      ],
    };
  },
  loader: async () => {
    try {
      return await loadGalleryAlbum({ data: { category: "decks" } });
    } catch {
      return {
        featuredUrl: "/images/hero-decks.jpg",
        videoUrl: "/videos/hero-decks.mp4",
        overlay: 55,
        photos: [] as { src: string; fullSrc: string; alt: string; name: string }[],
      };
    }
  },
  component: Page,
});

function Page() {
  const album = Route.useLoaderData();
  return (
    <ServicePage
      image={album.featuredUrl || "/images/hero-decks.jpg"}
      video={album.videoUrl || undefined}
      overlay={album.overlay}
      eyebrow="Trex Certified Pro"
      title="Deck Builders in Peachtree City and Fayette and Coweta County"
      lede="Pfeifer Building Company builds, rebuilds and repairs wood and composite decks across Fayette and Coweta counties. We are a Trex Certified Pro."
      breadcrumbName="Decks"
      serviceType="Deck construction"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Deck Services",
          body: "Whether you need a brand-new composite deck, a pressure-treated wood build, or a structural refresh on an existing frame, our dedicated deck crews work across Fayette and Coweta counties year-round.",
          bullets: [
            { text: "New wood decks" },
            { text: "Composite decks (Trex, TimberTech, MoistureShield, and other brands)" },
            { text: "Deck rebuilds and resurfacing: salvaging the deck structure and installing new boards, stairs, and handrails" },
            { text: "Covered decks" },
            { text: "Pressure-treated KDAT decking" },
          ],
          photo: {
            slotId: "decks-wood-rebuild",
            label: "Wood deck rebuild in Fayette or Coweta County",
            reference: "Deck rebuild project photography",
            fallbackSrc: "/images/deck-stairs.jpg",
          },
        },
        {
          heading: "Choosing Wood or Composite Decking",
          body: "Composite decking is low maintenance, won’t split or splinter, and won’t rot or decay. As a Trex Certified Pro familiar with Trex, TimberTech, MoistureShield, and pressure-treated KDAT decking, we’ll help you compare options for your deck and budget.",
          links: [
            { href: "/decking-options/", label: "Compare decking options" },
            { href: "/best-deck-materials/", label: "Read our deck materials guide" },
          ],
          photo: {
            slotId: "decks-composite-install",
            label: "Composite deck installation by Pfeifer Building Company",
            reference: "Composite deck project photography",
            fallbackSrc: "/images/hero-deck.jpg",
          },
        },
        {
          heading: "Covered Decks and Deck Rebuilds",
          body: "Want a covered deck or want to rehab your existing deck without tearing down sound framing? A large part of our deck business comes from salvaging the existing structure when it is safe to do so and installing new decking boards, stairs, and handrails.",
          photo: {
            slotId: "decks-covered-project",
            label: "Completed covered deck and outdoor living project",
            reference: "Covered deck project photography",
            fallbackSrc: "/images/porch.jpg",
          },
        },
        {
          heading: "Deck Builder FAQs",
          faqs: [
            {
              q: "Is Pfeifer a Trex Certified Pro?",
              a: "Yes. Pfeifer is a Trex Certified Pro and installs most composite decking brands.",
            },
            {
              q: "Can Pfeifer repair my deck without tearing it down?",
              a: "Often, yes. A lot of our deck work involves salvaging the deck structure and installing new boards, stairs, and handrails.",
            },
            {
              q: "Does Pfeifer build covered decks?",
              a: "Yes. We build covered decks as well as open decks.",
            },
            {
              q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
              a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
            },
          ],
        },
      ]}
      photos={album.photos.length ? album.photos : FALLBACK_PHOTOS}
      photoLayout="masonry"
      relatedLinks={[
        { href: "/decking-options/", label: "Decking options" },
        { href: "/best-deck-materials/", label: "Best deck materials" },
        { href: "/deck-or-patio/", label: "Deck vs. patio" },
        { href: "/covered-porches-by-pfeifer/", label: "Covered porches" },
      ]}
    />
  );
}
