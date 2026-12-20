import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/full-home-remodels/")!;
const paragraphs = (article.blocks ?? [])
  .filter((b): b is Extract<typeof b, { type: "paragraph" }> => b.type === "paragraph")
  .map((b) => b.text);
const firstPhoto = (article.blocks ?? []).find(
  (b): b is Extract<typeof b, { type: "photo" }> => b.type === "photo",
);
const firstHeading = (article.blocks ?? []).find(
  (b): b is Extract<typeof b, { type: "heading" }> => b.type === "heading",
);

export const Route = createFileRoute("/full-home-remodels/")({
  head: () =>
    routeHead({
      title: "Full Home Remodels",
      description:
        "Whole-house remodels in Peachtree City, Senoia, and Fayette County — kitchens, baths, systems, and exteriors under one GC.",
      path: "/full-home-remodels/",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/full-home.jpg"
      eyebrow="Whole house"
      title={article.h1}
      lede=""
      sections={[
        {
          heading: firstHeading?.text ?? "Full Home Remodels: Transforming Your Living Space",
          photo: firstPhoto
            ? {
                slotId: "full-home-project",
                label: "Full Home Remodels — Project photo",
                reference: firstPhoto.reference,
                fallbackSrc: "/images/full-home.jpg",
              }
            : undefined,
          paragraphs,
        },
      ]}
      photos={[
        { src: "/images/full-home.jpg", alt: "Remodeled Georgia home exterior" },
        { src: "/images/kitchen.jpg", alt: "Kitchen as part of a full-home remodel" },
        { src: "/images/addition.jpg", alt: "Addition tied into a full remodel" },
      ]}
    />
  );
}
