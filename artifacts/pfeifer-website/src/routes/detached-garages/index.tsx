import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";
import { loadGalleryAlbum } from "@/lib/gallery.functions";

const DESCRIPTION =
  "Custom detached garages, RV garages and garages with bonus rooms built by Pfeifer Building Company in Peachtree City, Tyrone, Newnan and nearby towns.";

export const Route = createFileRoute("/detached-garages/")({
  head: () =>
    routeHead({
      title: "Detached Garage Builders in Fayette & Coweta County, GA | Pfeifer",
      description: DESCRIPTION,
      path: "/detached-garages/",
      image: "/images/garage.jpg",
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
      eyebrow="Detached Garages"
      title="Detached Garage Builders in Fayette and Coweta County"
      lede="Pfeifer Building Company designs, permits and builds custom detached garages, RV garages, and garages with bonus rooms across Fayette and Coweta counties."
      breadcrumbName="Detached Garages"
      serviceType="Detached garage construction"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Garages We Build",
          body: "We maximize your lot space and build custom garages that match your home and handle how you actually use the space — from extra vehicle storage and hobby workshops to RV bays and finished rooms above.",
          bullets: [
            { text: "New detached garages" },
            { text: "RV garages" },
            { text: "Garages for hobbyists and contractors" },
            { text: "Single-story and attached garages" },
            { text: "Garages with bonus rooms" },
            { text: "Mechanic pits and lifts" },
          ],
          photo: {
            slotId: "garages-new-detached",
            label: "New Detached Garages inline photo",
            reference: "2025/02/20160914_141330-1024x768.jpg",
            fallbackSrc: "/images/garage.jpg",
          },
        },
        {
          heading: "Single-Story and Attached Garages",
          photo: {
            slotId: "garages-single-story",
            label: "New Single-Story Garages inline photo",
            reference: "2025/02/20130712_150253-1024x768.jpg",
            fallbackSrc: "/images/garage.jpg",
          },
          body: "From classic attached garages to versatile detached buildings, we design and build structures that fit your lot and style. Depending on your lot size and setbacks, an attached single-car or two-car garage is sometimes easier to permit than a detached garage — we will walk your property and help you choose the right fit.",
        },
        {
          heading: "Build a Garage with Bonus Room",
          photo: {
            slotId: "garages-bonus-room",
            label: "Garage with Bonus Room inline photo",
            reference: "2025/02/20250123_085812-1024x768.jpg",
            fallbackSrc: "/images/garage.jpg",
          },
          body: "One of the best ways to solve space issues is to build an attached or detached garage with a finished bonus room above — giving you covered parking below and a dedicated home office, studio, or guest room upstairs, separated from the main house.",
        },
        {
          heading: "From Design to Certificate of Occupancy",
          body: "We handle the entire construction process from permit application to certificate of occupancy. Design documents and permits come first, and most of the time a survey must be done. Once work begins, most detached garage builds take 6 to 10 weeks, depending on scope — covering foundation work, framing, roof, exterior cladding, rough electrical, sheetrock, painting, and doors and windows.",
          badge: {
            src: "/images/certificate-of-occupancy-badge.png",
            alt: "Certificate of Occupancy seal",
          },
        },
      ]}
      faqBand={{
        eyebrow: "Detached Garage FAQs",
        heading: "Answers Before You Build",
        intro:
          "Straight answers on timelines, permits, bonus rooms, setbacks, and contract options across Fayette and Coweta counties.",
        ctaHeading: "Not sure what your lot allows?",
        ctaBody:
          "Send us your address and garage goals — we’ll help you weigh attached vs. detached options, setbacks, and permitting.",
        faqs: [
          {
            q: "How long does a detached garage take to build?",
            a: "Most detached garage builds take 6 to 10 weeks once work begins, depending on scope. Design, permits, and a survey usually come first.",
          },
          {
            q: "Does Pfeifer handle garage permits?",
            a: "Yes. We handle the process from permit application to certificate of occupancy and pull all required permits on your behalf.",
          },
          {
            q: "Can I add a bonus room above my garage?",
            a: "Yes. We build attached and detached garages with bonus rooms, such as a home office above the parking area.",
          },
          {
            q: "Is an attached garage ever easier to permit?",
            a: "Depending on lot size and setbacks, an attached garage is sometimes easier to permit than a detached one. We’ll help you decide.",
          },
          {
            q: "Does Pfeifer require a deposit?",
            a: "Typically, yes. The deposit starts the permitting process and lets us plan design, materials, and scheduling.",
          },
          {
            q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
            a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
          },
        ],
      }}
      photos={album.photos}
      photoLayout="masonry"
      relatedLinks={[
        { href: "/building-a-detached-garage/", label: "Building a detached garage" },
        { href: "/building-a-garage/", label: "Garage planning guide" },
        { href: "/garage-with-room/", label: "Garage with bonus room" },
        { href: "/attached-vs-detached/", label: "Attached vs. detached garages" },
      ]}
    />
  );
}
