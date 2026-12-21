import { createFileRoute } from "@tanstack/react-router";
import { CityPage } from "@/components/city-page";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/brooks-ga/")({
  head: () =>
    routeHead({
      title: "Home Remodeling Contractor in Brooks, GA | Pfeifer Building",
      description:
        "Pfeifer Building Company remodels homes and builds additions, garages, porches and decks in Brooks, GA, in Fayette County. Building in the area since 1997.",
      path: "/brooks-ga/",
    }),
  component: () => (
    <CityPage
      city="Brooks"
      county="Fayette County"
      title="Home Remodeling Contractor in Brooks, GA"
      lede="Pfeifer Building Company remodels homes and builds additions, detached garages, porches and decks for homeowners in Brooks, GA."
      photoSlotId="city-brooks"
      photoLabel="Brooks, GA inline project photo"
      photoReference="2025/02/20161111_125348-1-698x1024.jpg"
      whyHeading="Your General Contractor and Remodeler in Brooks"
      whyParagraphs={[
        "As a licensed general contractor based in Fayette County since 1997, Pfeifer Building Company understands Brooks properties — from acreage lots suited for detached garages and room additions to full kitchen, bathroom, and basement remodels that fit the small-town character of Brooks.",
        "We pull all required permits on your behalf, carry $3 million in liability insurance, and offer both fixed-price and cost-plus contracts with clear communication from consultation to final walk-through.",
      ]}
      localSections={[
        {
          heading: "Home Additions & Detached Garages in Brooks",
          body: "Larger lots in Brooks are ideal for custom detached garages, RV buildings, garages with bonus rooms, and architecturally matched home additions or in-law suites.",
          links: [
            { href: "/home-addition-contractor/", label: "Explore home additions" },
            { href: "/detached-garages/", label: "Explore detached garages" },
          ],
        },
        {
          heading: "Remodeling, Porches & Decks in Brooks",
          body: "Whether you are remodeling a kitchen or bathroom, finishing a basement, or building a covered porch or Trex composite deck, our local crews handle every trade start to finish.",
          links: [
            { href: "/covered-porches-by-pfeifer/", label: "Explore covered porches" },
            { href: "/decks-by-pfeifer/", label: "Explore decks" },
          ],
        },
      ]}
      faqs={[
        {
          q: "Does Pfeifer serve Brooks, GA?",
          a: "Yes. Brooks is in Fayette County, one of the two counties we serve.",
        },
        {
          q: "What remodeling does Pfeifer do in Brooks?",
          a: "Home additions, detached garages, porches, decks, kitchens, bathrooms, and basements.",
        },
        {
          q: "Will Pfeifer pull the permit?",
          a: "Yes. We will pull all required permits on your behalf.",
        },
        {
          q: "Does Pfeifer offer fixed-price or cost-plus contracts?",
          a: "Both. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer’s fee and gives you flexibility to make changes during the build.",
        },
      ]}
    />
  ),
});
