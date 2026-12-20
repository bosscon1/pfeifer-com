import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/service-page";
import { loadGalleryAlbum } from "@/lib/gallery.functions";
import { routeHead } from "@/lib/seo";

const FALLBACK_PHOTOS = [
  { src: "/images/hero-deck.jpg", alt: "Elevated composite deck with white railings" },
  { src: "/images/deck-stairs.jpg", alt: "Rebuilt wood deck stairs and railings" },
  { src: "/images/porch.jpg", alt: "Covered porch connected to a deck" },
];

export const Route = createFileRoute("/decks-by-pfeifer/")({
  head: () => {
    const base = routeHead({
      title: "Decks by Pfeifer",
      description:
        "Deck rebuilds, Trex and composite, KDAT, and covered decks in Peachtree City, Tyrone, and across Fayette and Coweta Counties.",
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
      eyebrow="Outdoor living"
      title="Decks by Pfeifer"
      lede="Build your dream deck or remodel your deck with Pfeifer"
      sections={[
        {
          heading: "Rebuild Wood Decks",
          body: "Pfeifer Building Company has more decks currently under construction at one time than many contractors build in an entire year. Wood decks are a huge part of what we do, and we have several guys dedicated to the demolition and rebuilding of decks across Fayette and Coweta Counties.",
          photo: {
            slotId: "decks-wood-rebuild",
            label: "Wood deck rebuild in Fayette or Coweta County",
            reference: "Deck rebuild project photography",
            fallbackSrc: "/images/deck-stairs.jpg",
          },
        },
        {
          heading: "Composite Deck Installer",
          body: "Composite decking material is the new thing in deck building. But why is composite material so popular and why should you consider it? As one of the leading installer of Trex in Fayette and Coweta counties, we can tell you. Composite deck material, whether you go with Trex, TimberTech, Moisture Shield, or any other local composite material, the benefits are mostly the same: Its maintenance free, it won’t split or splinter, and it won’t rot or decay.",
          photo: {
            slotId: "decks-composite-install",
            label: "Composite deck installation by Pfeifer Building Company",
            reference: "Composite deck project photography",
            fallbackSrc: "/images/hero-deck.jpg",
          },
        },
        {
          heading: "Pfeifer is Peachtree City’s most trusted Deck Contractor",
          body: "We have perfected the art of building decks. We are familiar and have been trained to install most composite brands, and we are well versed in pressure treated KDAT decking board installs. Want a covered deck? We have you covered on that too. Want to rehab your existing deck, without tearing it down and starting from scratch? No problem – a lot of our deck business comes from salvaging the deck structure and installing new boards, stairs, and handrails.",
          photo: {
            slotId: "decks-covered-project",
            label: "Completed covered deck and outdoor living project",
            reference: "Covered deck project photography",
            fallbackSrc: "/images/porch.jpg",
          },
        },
      ]}
      photos={album.photos.length ? album.photos : FALLBACK_PHOTOS}
      photoLayout="masonry"
    />
  );
}
