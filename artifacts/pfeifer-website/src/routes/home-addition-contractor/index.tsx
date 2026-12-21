import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { ServicePage } from "@/components/service-page";

export const Route = createFileRoute("/home-addition-contractor/")({
  head: () =>
    routeHead({
      title: "Home Additions by Pfeifer",
      description: "Room additions, second stories, in-law suites, sunrooms, and porches in Fayette and Coweta Counties.",
      path: "/home-addition-contractor/",
    }),
  component: Page,
});

function Page() {
  return (
    <ServicePage
      image="/images/addition.jpg"
      eyebrow="Expand the house you have"
      title="Home Additions by Pfeifer"
      lede="Build your dream House Addition with Pfeifer"
      sections={[
        {
          heading: "Home Addition Builders & Remodelers",
          body: "Looking for a reliable home addition contractor near you? Look no further than Pfeifer Building Company. We specialize in seamless room additions, second-story additions, mother-in-law suites, sunrooms, and full house expansions. Serving Fayette and Coweta Counties in Georgia since 1997, Pfeifer is a fully licensed and insured Georgia contractor.",
          photo: {
            slotId: "additions-room",
            label: "Home addition project",
            reference: "Home addition project photography",
            fallbackSrc: "/images/addition.jpg",
          },
        },
        {
          heading: "Popular home additions we build:",
          bullets: [
            { text: "Second-Story Additions" },
            { text: "In-Law Suites & ADUs" },
            { text: "Sunrooms & Four-Season Rooms" },
            { text: "Covered Porches & Screened Porches" },
            { text: "Master Suite Expansions" },
            { text: "Family Room / Great Room Additions" },
            { text: "Garage Additions with Bonus Rooms" },
            { text: "Kitchen Extensions & Bump-Outs" },
          ],
        },
        {
          heading: "Why homeowners choose us:",
          bullets: [
            { lead: "One-Stop Design-Build Team", text: "– From concept sketches to final inspection" },
            { lead: "Architecturally Matched", text: "– Your addition blends perfectly with your existing home" },
            { lead: "Fixed-Price or Cost-Plus Options", text: "– Choose the contract that fits your project, with clear timelines and no surprises." },
            { lead: "Fully Licensed & Insured", text: "– Peace of mind on every project" },
            { lead: "Workmanship Warranty", text: "– We stand behind every nail and beam" },
          ],
        },
      ]}
      photos={[
        { src: "/images/addition.jpg", alt: "Room addition matching a brick ranch" },
        { src: "/images/porch.jpg", alt: "Screened porch addition" },
        { src: "/images/full-home.jpg", alt: "Whole-house exterior after addition" },
      ]}
    />
  );
}
