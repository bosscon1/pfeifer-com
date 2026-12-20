import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

export const Route = createFileRoute("/kitchens/")({
  head: () =>
    routeHead({
      title: "Kitchen Remodels",
      description: "Kitchen renovations in Peachtree City and Fayette County — cabinets, quartz, tile, and full remodels by Pfeifer Building Company.",
      path: "/kitchens/",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/kitchen.jpg"
      eyebrow="Interiors"
      title="Kitchen Remodels"
      lede="Upgrade and Update your Kitchen with Pfeifer"
      sections={[
        {
          heading: "Kitchen Renovations & Kitchen Remodelers",
          body: "Pfeifer understands that your kitchen is the most used room in the house. Kitchen remodeling is a truly great way to beautify one of the most important rooms in your house and create a new, beautiful space in your home that you’re bound to appreciate.",
          photo: {
            slotId: "kitchens-remodel",
            label: "Kitchen renovation project",
            reference: "Kitchen remodeling project photography",
            fallbackSrc: "/images/kitchen.jpg",
          },
        },
        {
          heading: "Countertops, Cabinets, Tile, Appliances, and Finishes",
          body: "Most likely you want your kitchen redone because the space isn’t optimal, and part of that is because the finishes are outdated. Pfeifer has the answer to your kitchen problem. We work with the leading cabinet manufacturers in the area, to offer the greatest choice in finishes and functionality. We work with local tile suppliers and the best quality countertop fabricators in Atlanta so that we can offer our clients the greatest selection.",
        },
        {
          heading: "Pfeifer is your trusted Kitchen Installer in Atlanta",
          body: "Ready to transform your kitchen in Peachtree City, GA? Pfeifer Building Company is your go-to for a stunning kitchen renovation! We specialize in creating spaces that match your personal style, whether you dream of a modern, minimalist kitchen, a charming farmhouse vibe, or a completely unique design. Our team manages every aspect from the initial idea to the final touches, ensuring a kitchen that’s both beautiful and practical.",
        },
      ]}
      photos={[
        { src: "/images/kitchen.jpg", alt: "White shaker kitchen with quartz island" },
        { src: "/images/full-home.jpg", alt: "Home exterior after remodel" },
        { src: "/images/bathroom.jpg", alt: "Related interior finish work" },
      ]}
    />
  );
}
