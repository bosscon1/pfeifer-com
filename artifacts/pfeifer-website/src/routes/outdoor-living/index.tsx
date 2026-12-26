import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/service-page";
import { routeHead } from "@/lib/seo";

const DESCRIPTION =
  "Outdoor kitchens, covered porches, decks, pavilions and fireplaces designed and built by Pfeifer in Peachtree City, Senoia and Fayette and Coweta counties.";
const HERO = "/images/porch.jpg";

export const Route = createFileRoute("/outdoor-living/")({
  head: () =>
    routeHead({
      title: "Outdoor Living Spaces in Peachtree City, GA | Pfeifer",
      description: DESCRIPTION,
      path: "/outdoor-living/",
      image: HERO,
    }),
  component: Page,
});

// The hero and photo gallery come from the "Outdoor Living" gallery once photos are uploaded.
function Page() {
  return (
    <ServicePage
      image={HERO}
      eyebrow="Outdoor living"
      title="Outdoor Living Spaces in Fayette and Coweta County"
      lede="Pfeifer Building Company designs and builds outdoor kitchens, covered porches, decks, pavilions and fireplaces that match the home you already have."
      breadcrumbName="Outdoor Living"
      serviceType="Outdoor living space construction"
      serviceDescription={DESCRIPTION}
      sections={[
        {
          heading: "What Is an Outdoor Living Space?",
          body: "An outdoor living space is a part of your yard built to be used like a room: a place to cook, eat, sit and entertain. It can be a covered or screened porch, a deck, a pavilion, an outdoor kitchen or a combination of them. Pfeifer Building Company, based in Tyrone, GA, has built in Fayette and Coweta counties since 1997.",
          bullets: [
            { lead: "Shelter:", text: "covered porches, screened porches and pavilions" },
            { lead: "Cooking and dining:", text: "outdoor kitchens, bars and dining areas" },
            { lead: "Comfort:", text: "fireplaces, fire pits, ceiling fans and lighting" },
          ],
          photo: { slotId: "outdoor-living-overview", label: "Finished outdoor living space" },
        },
        {
          heading: "Outdoor Kitchens",
          body: "An outdoor kitchen can be as simple as a built-in grill with counter space, or a full cooking station with a refrigerator, sink, pizza oven and beverage center. We build with materials made to stand up to Georgia weather, such as stainless steel, granite and stone, and plan the layout around prep space, seating and the direction of the breeze. Gas, water and electrical work is permitted and built to code.",
          links: [
            { href: "/outdoor-kitchen/", label: "Outdoor kitchens" },
            { href: "/building-an-outdoor-kitchen/", label: "Planning an outdoor kitchen" },
          ],
          photo: { slotId: "outdoor-living-kitchen", label: "Outdoor kitchen project" },
        },
        {
          heading: "Covered Porches, Pavilions and Decks",
          body: "A covered porch extends your house with a matching roof and shade. A screened porch adds protection from insects. A pavilion is a freestanding roofed structure, often with timber framing and a tongue-and-groove ceiling, that creates a destination elsewhere in the yard. A deck gives you level living space where the ground slopes. We help you choose what fits your lot, your house and how you plan to use it.",
          links: [
            { href: "/covered-porches-by-pfeifer/", label: "Covered porches" },
            { href: "/decks-by-pfeifer/", label: "Decks" },
            { href: "/outdoor-pavilions/", label: "Outdoor pavilions" },
          ],
          photo: { slotId: "outdoor-living-structure", label: "Covered porch or pavilion project" },
        },
        {
          heading: "Fireplaces, Lighting and Entertainment",
          body: "A fireplace or fire pit, wood-burning or gas, carries the season into fall and winter. Layered lighting keeps cooking areas, seating and walkways usable after dark. We can also plan wiring for ceiling fans, heaters, speakers and weather-rated televisions before the ceiling is closed up.",
          photo: { slotId: "outdoor-living-fireplace", label: "Outdoor fireplace or evening lighting" },
        },
        {
          heading: "Design, HOA Approval and Permits",
          body: "We use design software to produce renderings you can review and submit to your HOA, city or county. We pull the required permits and take the job through inspection, and we match rooflines and trim so the new space looks like it has always been part of the house.",
        },
      ]}
      photos={[]}
      relatedLinks={[
        { href: "/outdoor-kitchen/", label: "Outdoor kitchens" },
        { href: "/adding-a-pergola/", label: "Adding a pergola" },
        { href: "/outdoor-fireplace-and-porch-ideas/", label: "Fireplace and porch ideas" },
      ]}
    />
  );
}
