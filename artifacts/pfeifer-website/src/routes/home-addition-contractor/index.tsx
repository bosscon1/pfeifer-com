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
            slotId: "additions-room",
            label: "Home addition project",
            reference: "Home addition project photography",
            fallbackSrc: "/images/addition.jpg",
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
        },
        {
          heading: "Home Addition FAQs",
          faqs: [
            {
              q: "What kinds of home additions does Pfeifer build?",
              a: "Room additions, second-story additions, in-law suites and ADUs, sunrooms and four-season rooms, master suite expansions, great room additions, garage additions with bonus rooms, and kitchen extensions.",
            },
            {
              q: "Does Pfeifer handle design and permits for an addition?",
              a: "Yes. Pfeifer is a one-stop design-build team from concept sketches to final inspection, and we pull all required permits on your behalf.",
            },
            {
              q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
              a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build. We’ll walk you through which option fits your project.",
            },
            {
              q: "Where does Pfeifer build home additions?",
              a: "Pfeifer is based in Tyrone, GA and serves Peachtree City, Tyrone, Newnan, Senoia, Fayetteville, Brooks, and nearby towns in Fayette and Coweta counties.",
            },
            {
              q: "Is Pfeifer licensed and insured?",
              a: "Yes. Pfeifer is a licensed general contractor and carries $3 million in liability insurance, with a certificate available on request.",
            },
            {
              q: "Does Pfeifer offer financing?",
              a: "Yes. We offer financing through third-party financing services. Ask us for details.",
            },
          ],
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
