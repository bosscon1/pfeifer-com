import { MORE_ARTICLES } from "@/data/more-articles";
import { CATALOG_ARTICLES } from "@/data/catalog-articles";
import { RECENT_ARTICLES } from "@/data/recent-articles";
import { ARTICLE_META } from "@/data/article-meta";
import { SEARCH_TITLES } from "@/data/search-titles";
import { VERBATIM_BLOG_CONTENT } from "@/data/verbatim-blog-content";
import type { Article } from "@/data/article-types";

export type { Article, ArticleBlock, ArticlePhoto } from "@/data/article-types";

export const ARTICLES: Article[] = [
  {
    href: "/finished-basement/",
    title: "Finished Basement",
    titleTag: "Finished Basement",
    date: "January 31, 2026",
    excerpt:
      "Turn the largest unused room in a Peachtree City, Fayetteville, or Tyrone house into the room everyone actually uses.",
    description:
      "Finish a basement in Peachtree City, Fayetteville, or Tyrone — family rooms, bars, gyms, and guest suites by Pfeifer Building Company.",
    image: "/images/basement.jpg",
    imageAlt: "Finished basement rec room with wet bar in a Fayette County home",
    h1: "Finished Basement",
    lede: "Most houses in Fayette and Coweta already have the square footage. It is just unfinished, damp, and used for boxes.",
    sections: [
      {
        heading: "Transforming the lower level",
        paragraphs: [
          "A professionally finished basement is often the cheapest way to add a real room in Peachtree City, Fayetteville, Tyrone, and the rest of Fayette and Coweta. The foundation and roof are already paid for. What you need is a moisture plan, a layout, and a crew that has done this below grade in Georgia — not a drywall-only bid.",
          "We build home cinemas, gyms, custom bars, secondary kitchens, bathrooms, and guest suites. Those rooms are hard to drop onto a main floor without stealing a bedroom or fighting the noise. The basement is already isolated. Use it.",
        ],
      },
      {
        heading: "Design for how you actually live",
        paragraphs: [
          "Start with water, then air, then the pretty stuff. Slab moisture, exterior drainage, and a vapor plan come before the LVP and the wet bar. Georgia basements that skip that sequence fail in year three.",
          "From there the room should match the house: ceiling height, lighting, and a stair that people will actually use. A theater next to a guest suite needs a door and HVAC that can run at different hours. We design that on purpose.",
        ],
      },
      {
        heading: "Craftsmanship that holds value",
        paragraphs: [
          "A finished basement is not a weekend special. Permits, egress, and a bath that will pass inspection are part of the job. Fixed-price or cost-plus pricing so you see the numbers clearly. Workmanship warranty after punch list.",
          "If you already have a damp, unused lower level in Fayette or Coweta, call the Tyrone office. We will tell you honestly whether it is a finish, a moisture job first, or not a fit.",
        ],
      },
    ],
    related: [
      { href: "/basement-remodels/", label: "Basement remodels" },
      { href: "/bathroom-remodels/", label: "Bathroom remodels" },
    ],
  },
  {
    href: "/second-story-addition/",
    title: "Second Story Addition",
    titleTag: "Second Story Addition",
    date: "February 23, 2026",
    excerpt:
      "Stay in the neighborhood you already like. Add a floor instead of buying a bigger house.",
    description:
      "Second-story additions in Peachtree City and Newnan — foundation checks, stairs, and a matching exterior by Pfeifer Building Company.",
    image: "/images/addition.jpg",
    imageAlt: "Two-story home addition with matching brick and siding",
    h1: "Second Story Addition",
    lede: "Families in Peachtree City and Newnan who like their street are adding a floor instead of selling. The backyard stays. The school district stays.",
    sections: [
      {
        heading: "How to add a second story in Georgia",
        paragraphs: [
          "A vertical addition is not a room addition with extra stairs. The existing house has to carry the new floor, the roof has to come off in a planned sequence, and the first floor has to remain livable enough that you are not camping for six months without a plan.",
          "Pfeifer has been the general contractor on this work in Fayette and Coweta for decades. We start with the structure, not the Pinterest board.",
        ],
      },
      {
        heading: "Foundation, stairs, light, and systems",
        paragraphs: [
          "Check the foundation first. A 1980s Peachtree City slab or crawl that was never meant to take another story needs an engineer, not optimism. If it will not carry the load, we will say so.",
          "The stair is the project. A closet converted into a steep hatch is how additions feel fake. Plan a run that lands where people already walk. Then windows and ceiling height so the new floor is not a dark attic with carpet.",
          "Electrical and HVAC have to grow with the house. Doubling the living area on the same 3-ton unit is how you get a hot second floor in August. We size the systems with the addition, not after.",
        ],
      },
      {
        heading: "Match the exterior",
        paragraphs: [
          "Siding, brick, roof pitch, and trim have to read as one house. A box dropped on a ranch is obvious from the golf-cart path. We match what is there — Hardie, brick, and roofing — so the street view still belongs in the neighborhood.",
          "Building up doubles living area without giving up the yard. Done right, it is a long-term asset, not a scar on the first floor.",
        ],
      },
    ],
    related: [
      { href: "/home-addition-contractor/", label: "Home additions" },
      { href: "/popping-the-top/", label: "Popping the top" },
    ],
  },
  {
    href: "/maximizing-your-square-footage/",
    title: "Maximizing Your Square Footage",
    titleTag: "Maximizing Your Square Footage",
    date: "March 1, 2026",
    excerpt:
      "Attic finishing in Georgia: joists, stairs, and cooling that actually work in August.",
    description:
      "Finish an attic in Peachtree City or Fayetteville — joists, stairs, dormers, and cooling that work in a Georgia summer.",
    image: "/images/addition.jpg",
    imageAlt: "Home with added upper-level living space and matching roof",
    h1: "Maximizing Your Square Footage",
    lede: "Finishing the attic is one of the few ways to add a bedroom or office in Peachtree City or Fayetteville without changing the footprint.",
    sections: [
      {
        heading: "Why finishing the attic is a smart move in Georgia",
        paragraphs: [
          "The roof and walls are already there. That is why attic conversions are cost-effective compared with a ground-level addition — if the joists, stair, and cooling are honest. A lot of 1970s and 1980s Fayette houses have attics that were never meant to be lived in. We check that first.",
        ],
      },
      {
        heading: "Steps that actually matter",
        paragraphs: [
          "Floor structure: ceiling joists are not floor joists. If they will not take a bedroom, we sister or add a real floor system before anyone talks paint colors.",
          "Stairs: code-legal access, not a pull-down ladder with carpet. The run has to land in a hall you already use.",
          "Heat: Georgia attics cook. Insulation, air sealing, and a cooling plan are the difference between a guest suite and a punishment room in August. Dormers or proper windows bring light and a second egress.",
          "Storage: kneewalls and built-ins keep the room from feeling like a leftover.",
        ],
      },
      {
        heading: "When it is the right room",
        paragraphs: [
          "An attic suite works for an office, a teen bedroom, or guests who do not need a full in-law kitchen. If you need a true second living level, read the second-story article — that is a different job.",
          "Call the office if you want us to walk the attic and tell you which it is.",
        ],
      },
    ],
    related: [
      { href: "/home-addition-contractor/", label: "Home additions" },
      { href: "/second-story-addition/", label: "Second story addition" },
    ],
  },
  {
    href: "/peachtree-city-homeowners-guide/",
    title: "Peachtree City Homeowner’s Guide",
    titleTag: "Peachtree City Homeowner’s Guide",
    date: "August 28, 2026",
    excerpt:
      "Permits, golf-cart paths, and what a local GC actually handles in PTC.",
    description:
      "A Peachtree City homeowner’s guide to outdoor living — porches, decks, outdoor kitchens, HOA review, and sequencing. Pfeifer Building Company.",
    image: "/images/porch.jpg",
    imageAlt: "Covered porch addition on a Peachtree City home",
    h1: "Peachtree City Homeowner’s Guide",
    lede: "Outdoor living is how a lot of PTC houses actually get used. The HOA, the cart path, and the humidity all get a vote.",
    sections: [
      {
        heading: "Outdoor living additions in Peachtree City",
        paragraphs: [
          "Pfeifer has pulled more than 500 construction permits in Peachtree City in the last ten years. The pattern is familiar: screened porches, covered porches, decks, outdoor kitchens, and the occasional pool house. The work is not mysterious. The sequencing and the review are.",
          "Talk to your HOA early. Covenants and design review in PTC subdivisions will stall a job that is already framed. We would rather know the roof color and the screen before we order materials.",
        ],
      },
      {
        heading: "Porches, decks, kitchens, and pool houses",
        paragraphs: [
          "Screened porches are the most requested outdoor addition we see in Peachtree City. No-see-um mesh for gnats; pet screen if you have a dog that leans. Covered porches and pavilions without screen still need PT framing, a ceiling that will not sag, and a roof that matches the house.",
          "Decks and patios are the floor of outdoor living. Composite or pavers beat raw wood if you do not want to stain every spring. Pair a deck with cover from the start if you can — adding a roof later is more expensive than building it once.",
          "Outdoor kitchens need gas and water thought through before the slab. Stainless and stone that can take weather, not indoor cabinets parked outside. Pool houses finish a backyard only if setbacks and the HOA allow a real building, not a shed with a mini-fridge.",
        ],
      },
      {
        heading: "Sequence the work",
        paragraphs: [
          "Build the main structure first. Run utilities as one plan even if you phase finishes. Budget for the full backyard you want, then cut the later phase — not the other way around.",
          "When you are ready, the Tyrone office is 15 minutes up Senoia Road. Bring the HOA packet.",
        ],
      },
    ],
    related: [
      { href: "/peachtree-city-ga/", label: "Peachtree City page" },
      { href: "/decks-by-pfeifer/", label: "Decks" },
      { href: "/screened-in-porches/", label: "Screened-in porches" },
    ],
  },
  {
    href: "/coweta-county-homeowners-guide/",
    title: "Coweta County Homeowner’s Guide",
    titleTag: "Coweta County Homeowner’s Guide",
    date: "August 28, 2026",
    excerpt:
      "Newnan growth, county review, and remodeling older Coweta houses.",
    description:
      "Remodeling in Coweta County and Newnan — older houses, county review, additions, and garages by Pfeifer Building Company.",
    image: "/images/full-home.jpg",
    imageAlt: "Remodeled Coweta County home with a matching porch",
    h1: "Coweta County Homeowner’s Guide",
    lede: "Coweta is not a suburb of Fayette with a different zip code. County review, older farmhouses, and Newnan growth all change how a job gets built.",
    sections: [
      {
        heading: "Building in Coweta",
        paragraphs: [
          "Pfeifer works Newnan, Senoia, and the rest of Coweta along with Fayette. We stay this close on purpose — suppliers, inspectors, and the people who call us back in five years.",
          "County review is its own process. Setbacks, septic if you are off sewer, and floodplain on some lots will kill a garage or addition that looked fine on a napkin. We would rather walk the property before you fall in love with a footprint.",
        ],
      },
      {
        heading: "Older houses, Newnan growth",
        paragraphs: [
          "A lot of Coweta houses were never built like a 1990s Peachtree City spec. Framing, wiring, and HVAC in a 1960s or 1970s house will surprise you once walls open. A kitchen remodel in Newnan often becomes a systems job. That is not a bait-and-switch; it is the house.",
          "Newer Newnan subdivisions have HOA and architectural review similar to PTC. Bring that packet. We have done both — county rural lots and HOA streets.",
        ],
      },
      {
        heading: "What we actually take",
        paragraphs: [
          "Decks, kitchens, baths, detached garages, additions, basements where they exist, and the occasional commercial buildout. Fixed-price or cost-plus contracts. Licensed Georgia GC. $3 million liability.",
          "If the job is in Coweta and you want a contractor who already drives that road, call 770-487-1380.",
        ],
      },
    ],
    related: [
      { href: "/newnan-ga/", label: "Newnan page" },
      { href: "/home-addition-contractor/", label: "Home additions" },
    ],
  },
  {
    href: "/tenant-buildouts/",
    title: "Tenant Buildouts",
    titleTag: "Tenant Buildouts",
    date: "August 10, 2026",
    excerpt:
      "Commercial interiors, fire marshall, ADA, and timelines a landlord can live with.",
    description:
      "Commercial tenant buildouts in Fayette and Coweta Counties — fire, ADA, and county review by a licensed Georgia general contractor.",
    image: "/images/commercial.jpg",
    imageAlt: "Commercial interior tenant buildout",
    h1: "Tenant Buildouts",
    lede: "A retail or office suite is not a kitchen with a bigger dumpster. Fire, ADA, and the landlord’s calendar run the job.",
    sections: [
      {
        heading: "What a buildout actually is",
        paragraphs: [
          "Demising walls, ceilings, lighting, HVAC zones, restrooms, and finishes that match a lease exhibit. The pretty millwork is the last 15 percent. The first 85 is review: city or county building department, fire marshall, and sometimes health department if there is food.",
          "Plenty of residential remodelers are not licensed as a Georgia general contractor. Fewer belong on commercial work. We are.",
        ],
      },
      {
        heading: "Timelines a landlord can live with",
        paragraphs: [
          "Leases have commencement dates. We plan the permit path before we promise a move-in. ADA restrooms, egress, and sprinkler work are not change-orders you discover in week six.",
          "Fixed-price and cost-plus contract options keep the numbers clear for the tenant and the owner. Warranty stays with the work.",
        ],
      },
      {
        heading: "Fayette and Coweta only",
        paragraphs: [
          "We stay in the two counties we already know. If your suite is in Peachtree City, Tyrone, Newnan, or the rest of Fayette and Coweta, we already deal with those departments.",
          "Read the commercial page for building work. This page is the interior.",
        ],
      },
    ],
    related: [
      { href: "/commercial-buildings/", label: "Commercial construction" },
      { href: "/contact/", label: "Get in touch" },
    ],
  },
  {
    href: "/popping-the-top/",
    title: "Popping the Top",
    titleTag: "Popping the Top",
    date: "August 3, 2026",
    excerpt: "What it takes to add a second story without wrecking the first.",
    description:
      "Popping the top — adding a second story in Fayette and Coweta without wrecking the first floor. Structure, weather, and matching the house.",
    image: "/images/addition.jpg",
    imageAlt: "Home with a second story added over the original ranch",
    h1: "Popping the Top",
    lede: "Taking the roof off a house people still live in is a sequencing problem first and a carpentry problem second.",
    sections: [
      {
        heading: "What “popping the top” really means",
        paragraphs: [
          "You remove the existing roof, raise walls or set floor trusses, and put a new roof on a house that did not have a second floor last month. Weather windows in Georgia are real. A tarp is not a roof.",
          "This is the same family of work as a second-story addition, described from the construction sequence instead of the lifestyle pitch. If you want the homeowner version, read that article. This one is the job.",
        ],
      },
      {
        heading: "Protect the first floor",
        paragraphs: [
          "Dust, water, and a missing ceiling are how these jobs get hated. We plan temp roof, interior protection, and a path so the family is not living in a jobsite with no ceiling. Some houses should be vacated for a stretch. We will say so.",
          "Structure: engineer, existing walls that will become bearing, and stairs that do not steal the dining room. Exterior: siding and brick that match so it does not look like a hat.",
        ],
      },
      {
        heading: "When not to do it",
        paragraphs: [
          "If the foundation will not take the load, if the lot wants a rear addition more than a second floor, or if the budget only covers a pretty rendering, we will tell you. Fixed-price or cost-plus options with no surprise allowances.",
        ],
      },
    ],
    related: [
      { href: "/second-story-addition/", label: "Second story addition" },
      { href: "/home-addition-contractor/", label: "Home additions" },
    ],
  },
  {
    href: "/building-a-garage/",
    title: "Building a Garage",
    titleTag: "Building a Garage",
    date: "July 26, 2026",
    excerpt: "Detached vs attached, bonus rooms, setbacks, and occupancy.",
    description:
      "Building a garage in Fayette and Coweta Counties — attached vs detached, setbacks, bonus rooms, and permits. Pfeifer Building Company.",
    image: "/images/garage.jpg",
    imageAlt: "Detached two-story garage with bonus room above",
    h1: "Building a Garage",
    lede: "Attached, detached, RV, or a shop with a lift — the building is straightforward. The lot and the occupancy are not.",
    sections: [
      {
        heading: "Attached vs detached",
        paragraphs: [
          "Attached is often cheaper and easier to heat. It also punches a hole in a wall you already own and can complicate fire separation. Detached keeps noise and fumes off the house and is the usual path for a shop or a bonus room you might rent later — with the county’s blessing, not yours.",
          "Lot size and setbacks in Fayette and Coweta sometimes make one legal and the other not. We will look at the plat before we sketch a 24×36.",
        ],
      },
      {
        heading: "What drives cost",
        paragraphs: [
          "Size, foundation (slab, pit, thickened edges for a lift), door count, electrical, and whether there is living space above. A bonus room with a bath is a small house over a garage, not a garage with a loft. Occupancy and insulation change the permit.",
          "HOA design review in Peachtree City will have opinions about doors, roof, and siding. Match the house on purpose.",
        ],
      },
      {
        heading: "Permits and starting",
        paragraphs: [
          "We take the job from permit through certificate of occupancy. Mechanic pits and lifts are work we have already done. Read the detached garages service page for the shop pitch; this article is the decision.",
          "Call the Tyrone office with the lot address and whether you need a shop, parking, or a room above.",
        ],
      },
    ],
    related: [
      { href: "/detached-garages/", label: "Detached garages" },
      { href: "/home-addition-contractor/", label: "Additions" },
    ],
  },
  {
    href: "/screened-in-porches/",
    title: "Screened-In Porches",
    titleTag: "Screened-In Porches",
    date: "July 26, 2026",
    excerpt: "Screen, roof, and how a porch differs from a four-season room.",
    description:
      "Screened-in porches in Fayette and Coweta Counties — screen systems, roofs, permits, and how a porch differs from a four-season room.",
    image: "/images/porch.jpg",
    imageAlt: "Screened porch looking onto a Georgia backyard",
    h1: "Screened-In Porches",
    lede: "A screened porch in Fayette County is how you sit outside without donating blood to the gnats.",
    sections: [
      {
        heading: "What to know before you build",
        paragraphs: [
          "You can screen an existing porch or build a new one with a real roof tied into the house. The second option is the one that still looks right in ten years. Posts, beam, and a roof that matches the existing pitch beat a kit leaned against the siding.",
          "Screen: fiberglass for most jobs, pet screen if a dog will lean, no-see-um if you live near water. Vinyl panels turn it toward a three-season room — a different permit and a different HVAC conversation.",
        ],
      },
      {
        heading: "Materials, permits, HOA",
        paragraphs: [
          "Pressure-treated framing and a floor that will not cup. Composite decking is common. Ceiling: beadboard or composite so it does not look tired after two Georgia summers. Roofing should match the house, not a leftover color.",
          "Most porches need a permit. Peachtree City HOAs will review screen color and roof. We would rather have that paper before we set posts.",
        ],
      },
      {
        heading: "Porch vs four-season room",
        paragraphs: [
          "A screened porch is outdoor living with bugs kept out. A three- or four-season room is conditioned or at least weather-tight. Do not budget for a porch and expect a room you can use in January. We build both. Say which one you want.",
          "Related work lives on the additions page. Decks that want a roof later should be framed for it now.",
        ],
      },
    ],
    related: [
      { href: "/covered-porches-by-pfeifer/", label: "Covered and screened porch builders" },
      { href: "/home-addition-contractor/", label: "Home additions" },
      { href: "/decks-by-pfeifer/", label: "Decks" },
      { href: "/peachtree-city-homeowners-guide/", label: "PTC outdoor living guide" },
    ],
  },
  ...RECENT_ARTICLES,
  ...MORE_ARTICLES,
  ...CATALOG_ARTICLES,
].map((a) => {
  const meta = ARTICLE_META[a.href];
  const verbatim = VERBATIM_BLOG_CONTENT[a.href];
  return {
    ...a,
    ...(verbatim
      ? {
          title: verbatim.title,
          h1: verbatim.title,
          lede: "",
          blocks: verbatim.blocks,
        }
      : {}),
    titleTag: SEARCH_TITLES[a.href] ?? a.titleTag,
    publishedAt: a.publishedAt ?? meta?.publishedAt,
    tags: a.tags ?? meta?.tags,
    inBlog: a.inBlog ?? meta?.inBlog ?? true,
  };
});
