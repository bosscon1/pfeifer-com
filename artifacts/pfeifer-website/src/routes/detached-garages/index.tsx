import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";
import { loadGalleryAlbum } from "@/lib/gallery.functions";

export const Route = createFileRoute("/detached-garages/")({
  head: () =>
    routeHead({
      title: "Detached Garages by Pfeifer",
      description: "New detached and attached garages, RV buildings, and bonus rooms above in Fayette and Coweta Counties.",
      path: "/detached-garages/",
    }),
  loader: async () => {
    try {
      return await loadGalleryAlbum({ data: { category: "garages" } });
    } catch {
      return {
        featuredUrl: "/images/garage.jpg",
        videoUrl: null as string | null,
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
      image={album.featuredUrl || "/images/garage.jpg"}
      video={album.videoUrl || undefined}
      overlay={album.overlay}
      eyebrow="Outbuildings"
      title="Detached Garages by Pfeifer"
      lede="Tired of feeling cramped in your home? Pfeifer Building Company specializes in creating beautiful and functional spaces that enhance your property and lifestyle. Whether you need more storage, a dedicated workspace, or extra room for your growing family, we have the perfect solution for you."
      sections={[
        {
          heading: "New Detached Garages",
          photo: {
            slotId: "garages-new-detached",
            label: "New Detached Garages inline photo",
            reference: "2025/02/20160914_141330-1024x768.jpg",
            fallbackSrc: "/images/garage.jpg",
          },
          body: "We can maximize your lot space and give you the room you need to expand and relax. We’ve built new RV garages, garages for hobbyists, garages for contractors, the film industry and more. Pfeifer Building Company can handle the entire construction Process from permit application to Certificate of Occupancy. We’ve installed mechanic pits into concrete slabs for auto enthusiasts, and even lifts for our customers. When it comes to detached garages, you will need a company who understands the permit process from start to finish.",
        },
        {
          heading: "New Single-Story Garages",
          photo: {
            slotId: "garages-single-story",
            label: "New Single-Story Garages inline photo",
            reference: "2025/02/20130712_150253-1024x768.jpg",
            fallbackSrc: "/images/garage.jpg",
          },
          body: "From classic attached garages to versatile pole barns, we design and build structures that perfectly match your needs and style. Choose from a variety of sizes, materials, and features to create the ultimate storage and workspace. A popular option is building a single car garage that attaches to your home. Depending on your lot size and setbacks, sometimes an attached garage is more beneficial and easier to permit than a detached garage.",
        },
        {
          heading: "Build a Garage with Bonus Room",
          photo: {
            slotId: "garages-bonus-room",
            label: "Garage with Bonus Room inline photo",
            reference: "2025/02/20250123_085812-1024x768.jpg",
            fallbackSrc: "/images/garage.jpg",
          },
          body: "One of the best budget friendly options to solve your space issues is to build a new attached or detached garage with a bonus room. In this photo, the homeowner will be parking below and using the upstairs as a much needed home office space, isolated from the rest of the house. The best part is that Pfeifer constructed this garage to attach to the home via the existing wood deck.",
        },
        {
          heading: "Frequently asked questions",
          faqs: [
            {
              q: "How long does a attached/detached garage take to build?",
              a: "First all design documents (and permits, if necessary) need to be completed, and materials ordered. Most of the time, a survey must be done. Once the work commences, most detached garage installs take 6-10 weeks, depending on the scope of the work being done. This would include foundation work, framing, roof, exterior cladding, rough electrical, sheetrock, painting, and doors and windows.",
            },
            {
              q: "Will Pfeifer pull the permit or do I have to do it myself?",
              a: "We will pull all required permits on your behalf.",
            },
            {
              q: "What time should I expect you at my house?",
              a: "Our crews will arrive at different times, but typically not before 830am and not after 4pm.",
            },
            {
              q: "Does Pfeifer require a deposit?",
              a: "Typically, yes. The deposit kicks off the permitting process and allows us to allocate resources to your project for design, ordering materials, and scheduling.",
            },
            {
              q: "Can I make changes along the way in the construction process?",
              a: "Absolutely! We want you to be completely satisfied with your new garage project, so we welcome any changes or adjustments you’d like to make along the way.",
            },
          ],
        },
      ]}
      photos={album.photos}
      photoLayout="masonry"
    />
  );
}
