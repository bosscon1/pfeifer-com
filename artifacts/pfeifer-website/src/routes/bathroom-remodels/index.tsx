import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

export const Route = createFileRoute("/bathroom-remodels/")({
  head: () =>
    routeHead({
      title: "Bathroom Remodels",
      description: "Bathroom renovations in Fayette and Coweta Counties — walk-in showers, tile, plumbing, and licensed general contracting by Pfeifer.",
      path: "/bathroom-remodels/",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/bathroom.jpg"
      eyebrow="Interiors"
      title="Bathroom Remodels"
      lede="Upgrade and Update your Bathroom with Pfeifer"
      sections={[
        {
          heading: "Bathroom Renovations & Bathroom Remodelers",
          body: "A Bathroom may not be most people’s favorite room to spend time in, but nothing strikes fear into the hearts of your guests than underperforming bathroom fixtures and outdated finishes. Time to update the lime green tile and rolling plastic shower divider with modern fixtures and designer finishes.",
          photo: {
            slotId: "bathrooms-remodel",
            label: "Bathroom renovation project",
            reference: "Bathroom remodeling project photography",
            fallbackSrc: "/images/bathroom.jpg",
          },
        },
        {
          heading: "Important issues to consider with bathroom remodels",
          body: "Bathroom renovations are no joke. The room may be small, but there are many individual trades involved and everything must work in sync for the outcome to be beautiful and long-lasting. Demo is the easy part. It’s when the light fixture needs to be moved and you need to convert the copper stub outs to PEX without the use of sharkbite fittings that things can begin to spiral out of control. Tile looks easy on TV but shower pan installs are as much an art as a science, so I don’t suggest you practice on yourself, or hire your neighbors ‘guy’ unless they are a licensed general contractor..",
        },
        {
          heading: "Pfeifer is your trusted Bathroom Installer in Atlanta",
          body: "We are your licensed general contractor capable of designing and bringing your new bathroom to life. Don’t take our word for it… just check out the hundreds of bathroom photos below. We work almost exclusively in Fayette and Coweta counties, so chances are that Pfeifer Building Company has done work in your neighborhood, and maybe even your neighbor. Give us a call and let us put a quote together for you today.",
        },
      ]}
      photos={[
        { src: "/images/bathroom.jpg", alt: "Walk-in tiled shower and quartz vanity" },
        { src: "/images/kitchen.jpg", alt: "Interior remodel finishes" },
        { src: "/images/basement.jpg", alt: "Lower-level bath and rec space" },
      ]}
    />
  );
}
