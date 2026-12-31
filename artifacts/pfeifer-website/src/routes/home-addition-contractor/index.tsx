import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

const DESCRIPTION =
  "Room additions, second stories, in-law suites and sunrooms by Pfeifer Building Company, serving Peachtree City, Tyrone, Newnan and nearby towns.";

export const Route = createFileRoute("/home-addition-contractor/")({
  head: () =>
    routeHead({
      title: "Home Addition Contractor in Peachtree City, GA | Pfeifer",
      description: DESCRIPTION,
      path: "/home-addition-contractor/",
      image: "/images/addition.jpg",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/addition.jpg"
      eyebrow="Home Additions"
      title="Home Additions in Peachtree City, Tyrone and Newnan, GA"
      lede="Pfeifer Building Company designs, permits and builds home additions across Fayette and Coweta counties, from room additions and second stories to in-law suites and sunrooms. We’ve been building since 1997."
      breadcrumbName="Home Additions"
      serviceType="Home additions"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "Types of Home Additions We Build",
          body: "Whether you need more space for a growing family, a private in-law suite, or a sunlit room overlooking the yard, our design-build team plans and constructs additions that look like they have always been part of your home.",
          bullets: [
            { text: "Second-story additions" },
            { text: "In-law suites and ADUs" },
            { text: "Sunrooms and four-season rooms" },
            { text: "Master suite expansions" },
            { text: "Family room and great room additions" },
            { text: "Garage additions with bonus rooms" },
            { text: "Kitchen extensions and bump-outs" },
          ],
          photo: {
            slotId: "additions-types-construction",
            label: "Two-story home addition framed and sheathed during construction",
            reference: "Addition construction photography",
          },
        },
        {
          heading: "How Your Addition Gets Built",
          bullets: [
            {
              lead: "Consultation:",
              text: "We visit your home, talk through how you want to use the space, and look at the site.",
            },
            {
              lead: "Design and permits:",
              text: "We prepare the design and pull the required permits on your behalf.",
            },
            {
              lead: "Construction:",
              text: "Our crews build the addition to match your existing home.",
            },
            {
              lead: "Final inspection:",
              text: "We complete inspections and walk through the finished space with you.",
            },
          ],
          photo: {
            slotId: "additions-process-construction",
            label: "Home addition with roof framing under way and lumber staged on site",
            reference: "Addition construction photography",
          },
        },
        {
          heading: "Why Homeowners Choose Pfeifer",
          bullets: [
            {
              lead: "One-Stop Design-Build Team",
              text: "– From concept sketches to final inspection.",
            },
            {
              lead: "Architecturally Matched",
              text: "– Your addition blends with your existing home.",
            },
            {
              lead: "Fixed-Price or Cost-Plus Options",
              text: "– Choose the contract that fits your project, with clear timelines and no surprises.",
            },
            {
              lead: "Fully Licensed & Insured",
              text: "– Licensed general contractor carrying $3 million in liability insurance.",
            },
            {
              lead: "Workmanship Warranty",
              text: "– We stand behind every nail and beam.",
            },
          ],
          photo: {
            slotId: "additions-why-construction",
            label: "Garage addition under construction, tied into the existing roofline of a home",
            reference: "Addition construction photography",
          },
        },
      ]}
      photos={[
        { src: "/images/addition.jpg", alt: "Room addition built by Pfeifer matching an existing Georgia home" },
        { src: "/images/porch.jpg", alt: "Screened porch addition built by Pfeifer Building Company" },
        { src: "/images/full-home.jpg", alt: "Whole-house exterior renovation and addition in Fayette County, GA" },
      ]}
      relatedLinks={[
        { href: "/in-law-additions/", label: "In-law suite additions" },
        { href: "/second-story-addition/", label: "Second-story additions" },
        { href: "/sunroom/", label: "Sunrooms & four-season rooms" },
      ]}
    />
  );
}
