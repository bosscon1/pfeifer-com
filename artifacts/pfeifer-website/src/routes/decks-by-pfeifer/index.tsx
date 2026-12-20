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
      lede="Build a new deck or remodel the one you have. Wood rebuilds, composite, KDAT, covered decks, stairs, and rails."
      sections={[
        {
          heading: "Rebuild wood decks",
          body: "Pfeifer often has more decks under construction at one time than many contractors build in a year. Wood decks are a large part of the shop. We have crews dedicated to demolition and rebuilds across Fayette and Coweta.",
        },
        {
          heading: "Composite deck installer",
          body: "Composite is popular because it does not split, splinter, rot, or need the same yearly upkeep as raw wood. As a leading Trex installer in Fayette and Coweta, we also install TimberTech, MoistureShield, and other local boards when they fit the job.",
        },
        {
          heading: "Peachtree City’s deck contractor",
          body: "We install most composite brands and pressure-treated KDAT. Covered decks are routine. If the structure is sound, we salvage it and replace boards, stairs, and handrails instead of tearing the whole thing down.",
        },
      ]}
      photos={album.photos.length ? album.photos : FALLBACK_PHOTOS}
      photoLayout="masonry"
    />
  );
}
