import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";
import { loadGalleryAlbum } from "@/lib/gallery.functions";

const DESCRIPTION =
  "Custom covered and screened porches, including porches with fireplaces, built by Pfeifer Building Company in Peachtree City, Tyrone, Newnan and nearby towns.";

const FALLBACK = [
  { src: "/images/porch.jpg", alt: "Covered porch built by Pfeifer in Peachtree City, GA" },
  { src: "/images/hero-porch.jpg", alt: "Screened porch interior with fireplace and tongue-and-groove ceiling" },
  { src: "/images/hero-deck.jpg", alt: "Deck connected to a covered porch in Fayette County, GA" },
];

export const Route = createFileRoute("/covered-porches-by-pfeifer/")({
  head: () =>
    routeHead({
      title: "Covered & Screened Porch Builders in Peachtree City, GA | Pfeifer",
      description: DESCRIPTION,
      path: "/covered-porches-by-pfeifer/",
      image: "/images/hero-porch.jpg",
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
      eyebrow="Outdoor Living"
      title="Covered and Screened Porch Builders in Fayette and Coweta County"
      lede="Pfeifer Building Company designs and builds custom covered and screened porches across Fayette and Coweta counties, so you can enjoy the outdoors without the bugs, weather or debris."
      breadcrumbName="Covered Porches"
      serviceType="Covered and screened porches"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Porch Options",
          body: "We tailor every covered and screened porch to match your home’s roofline and exterior trim, using durable materials like KDAT lumber, cedar, Fypon, and Hardie board so your porch stays low maintenance.",
          bullets: [
            { text: "Screened porches" },
            { text: "Covered porches" },
            { text: "Porch fireplaces" },
            { text: "Tongue-and-groove ceilings" },
            { text: "Electrical for LED lights, heaters, fans, and TV outlets" },
          ],
          photo: {
            slotId: "porches-screened",
            label: "Screened porch project",
            reference: "Covered porch project photography",
            fallbackSrc: "/images/porch.jpg",
          },
        },
        {
          heading: "Design, Renderings, and HOA Approvals",
          body: "We use design software to produce renderings for you to see and for submittal to your HOA, city, or county municipality. From framing and roofing to fireplaces, tongue-and-groove ceilings, and finish trim, we handle permits and construction start to finish.",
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
        {
          heading: "Covered & Screened Porch FAQs",
          faqs: [
            {
              q: "Does Pfeifer build both covered and screened porches?",
              a: "Yes. We design and build custom covered and screened porches.",
            },
            {
              q: "Can Pfeifer add a fireplace to a porch?",
              a: "Yes. We can build a porch fireplace and add tongue-and-groove ceilings, lighting, heaters, fans, and TV outlets.",
            },
            {
              q: "What materials does Pfeifer use on porches?",
              a: "We use materials such as KDAT lumber, cedar, Fypon, and Hardie board for porches that stay beautiful with minimal upkeep.",
            },
            {
              q: "Can Pfeifer provide porch drawings for my HOA?",
              a: "Yes. We produce design renderings for you and for HOA, city, or county submittal.",
            },
            {
              q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
              a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
            },
          ],
        },
      ]}
      photos={album.photos.length ? album.photos : FALLBACK}
      relatedLinks={[
        { href: "/screened-in-porches/", label: "Screened-in porches guide" },
        { href: "/your-dream-porch/", label: "Planning your porch" },
        { href: "/screened-and-covered-porch/", label: "Screened & covered porch ideas" },
        { href: "/decks-by-pfeifer/", label: "Decks by Pfeifer" },
      ]}
    />
  );
}
