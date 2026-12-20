import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";
import { loadGalleryAlbum } from "@/lib/gallery.functions";

const FALLBACK = [
  { src: "/images/porch.jpg", alt: "Covered porch in Peachtree City, GA" },
  { src: "/images/hero-porch.jpg", alt: "Porch interior with fireplace and seating" },
  { src: "/images/hero-deck.jpg", alt: "Deck connected to a covered porch" },
];

export const Route = createFileRoute("/covered-porches-by-pfeifer/")({
  head: () =>
    routeHead({
      title: "Covered Porches by Pfeifer",
      description: "Covered and screened porches in Peachtree City, Tyrone, and across Fayette and Coweta Counties. Fireplaces, T&G ceilings, and HOA drawings.",
      path: "/covered-porches-by-pfeifer/",
    }),
  loader: async () => {
    try {
      return await loadGalleryAlbum({ data: { category: "porches" } });
    } catch {
      return {
        featuredUrl: "/images/hero-porch.jpg",
        videoUrl: "/videos/hero-porch.mp4" as string | null,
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
      image={album.featuredUrl || "/images/hero-porch.jpg"}
      video={album.videoUrl || undefined}
      overlay={album.overlay}
      eyebrow="Outdoor living"
      title="Covered Porches by Pfeifer"
      lede="Build your dream covered porch with Pfeifer"
      sections={[
        {
          heading: "Screen Porch Builders & Remodelers",
          body: "We are your trusted experts in crafting beautiful, functional screened porches that elevate your home’s comfort and style. Serving Fayette and Coweta counties, we design and build custom outdoor spaces that let you enjoy the beauty of nature without the hassle of bugs, weather, or debris.",
          photo: {
            slotId: "porches-screened",
            label: "Screened porch project",
            reference: "Covered porch project photography",
            fallbackSrc: "/images/porch.jpg",
          },
        },
        {
          heading: "Covered Porch Contractors",
          body: "A new covered porch offers the following benefits:",
          bullets: [
            {
              lead: "1)",
              text: "Relax in a bug-free, weather-protected space perfect for family gatherings, morning coffee, or quiet evenings.",
            },
            {
              lead: "2) Increased Home Value:",
              text: "A professionally built covered screened porch adds functional square footage and boosts curb appeal.",
            },
            {
              lead: "3) Custom Designs:",
              text: "From modern to rustic, we tailor every covered porch to match your home’s style and your unique vision.",
            },
            {
              lead: "4) Low Maintenance:",
              text: "High-quality materials like KDAT, Cedar, Fypon, and Hardieboard to ensure your porch stays beautiful with minimal upkeep.",
            },
          ],
        },
        {
          heading: "Pfeifer is Peachtree City’s most trusted Screened Porch Contractor",
          body: "We have perfected the art of building screened and covered porches over the years, and we’re ready to assist you in the design and implementation of your next porch project. We utilize the latest software in our design process, allowing us to produce renderings for you to see and for submittal to your HOA, city, or county municipality. We can also build your fireplace, install tongue and groove in the ceiling, wire the porch with electrical for LED lights, heaters, fans, and TV outlets. We know how to trim with the latest materials to leave you with an outdoor screened porch that will last, and you can be proud of.",
        },
        {
          heading: "Before & after",
          beforeAfter: {
            intro: "Use the diamond-shaped slider in the center of the photos, and swipe left and right to see the before and after overlay.",
            before: {
              slotId: "porches-before",
              label: "Covered porch — Before photo",
              reference: "2025/10/20250409_091118-scaled.jpg",
            },
            after: {
              slotId: "porches-after",
              label: "Covered porch — After photo",
              reference: "2025/10/20250731_162901-scaled.jpg",
            },
          },
        },
      ]}
      photos={album.photos.length ? album.photos : FALLBACK}
    />
  );
}
