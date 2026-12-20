export const SITE = {
  name: "Pfeifer Building Company",
  legal: "Pfeifer Building Company LLC",
  tagline: "Excellence in Construction since 1997",
  founded: 1997,
  phone: "770-487-1380",
  phoneHref: "tel:7704871380",
  email: "office@pfeiferbuild.com",
  emailHref: "mailto:office@pfeiferbuild.com",
  addressLine: "1415 Senoia Road, Suite B",
  cityLine: "Tyrone, GA 30290",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=1415+Senoia+Road+Suite+B+Tyrone+GA+30290",
  hours: "Office 9am–4pm weekdays. Project managers by phone or text as needed.",
  canonicalOrigin: "https://pfeiferbuild.com",
  serviceArea:
    "Fayette and Coweta Counties — Peachtree City, Tyrone, Fayetteville, Brooks, Newnan, and Senoia",
};

export const SERVICES = [
  {
    href: "/decks-by-pfeifer/",
    title: "Decks",
    image: "/images/hero-decks.jpg",
    blurb: "Rebuilds, Trex and composite, KDAT, covered decks, and railings.",
  },
  {
    href: "/kitchens/",
    title: "Kitchens",
    image: "/images/kitchen.jpg",
    blurb: "Cabinets, quartz, tile, and full kitchen remodels from idea to punch list.",
  },
  {
    href: "/bathroom-remodels/",
    title: "Bathrooms",
    image: "/images/bathroom.jpg",
    blurb: "Walk-in showers, tile, vanities, and licensed plumbing coordination.",
  },
  {
    href: "/detached-garages/",
    title: "Garages",
    image: "/images/garage.jpg",
    blurb: "Detached and attached garages, RV buildings, and bonus rooms above.",
  },
  {
    href: "/home-addition-contractor/",
    title: "Additions",
    image: "/images/addition.jpg",
    blurb: "Room additions, second stories, porches, sunrooms, and ADUs.",
  },
  {
    href: "/basement-remodels/",
    title: "Basements",
    image: "/images/basement.jpg",
    blurb: "Finish unused space into family rooms, bars, offices, and suites.",
  },
  {
    href: "/commercial-buildings/",
    title: "Commercial",
    image: "/images/commercial.jpg",
    blurb: "Tenant buildouts and commercial GC work with county and fire review.",
  },
  {
    href: "/full-home-remodels/",
    title: "Full-home remodels",
    image: "/images/full-home.jpg",
    blurb: "Whole-house updates that keep the home you already own.",
  },
  {
    href: "/covered-porches-by-pfeifer/",
    title: "Covered porches",
    image: "/images/hero-porch.jpg",
    blurb: "Covered and screened porches, fireplaces, and outdoor living that matches the house.",
  },
  {
    href: "/pool-houses-by-pfeifer/",
    title: "Pool houses",
    image: "/images/poolhouses/pfeifer-peachtree-city-pool-house-01.jpg",
    blurb: "Cabanas, pool baths, outdoor kitchens, and pool houses that match the house.",
  },
] as const;

export const CITIES = [
  { href: "/peachtree-city-ga/", name: "Peachtree City" },
  { href: "/tyrone-ga/", name: "Tyrone" },
  { href: "/fayetteville-ga/", name: "Fayetteville" },
  { href: "/brooks-ga/", name: "Brooks" },
  { href: "/newnan-ga/", name: "Newnan" },
  { href: "/senoia-ga/", name: "Senoia" },
  { href: "/grantville-ga/", name: "Grantville" },
] as const;

export const TEAM = [
  {
    name: "Duane (Duey) Pfeifer",
    shortName: "Duey Pfeifer",
    role: "Founder/Design & Estimating Consultant",
    initials: "DP",
    homeSlotId: "home-team-duey" as const,
    aboutSlotId: "about-team-duey" as const,
    photoReference: "2025/02/149026783_10221298170057297_4362922297850853594_n-e1739653028783-1024x904.jpg",
    homePhotoReference: "2025/02/466047163_10229615828073549_2886962570054559265_n-1024x1024.jpg",
    bio: "Originally a Maryland native, Duey moved south to Peachtree City in 1987 to work for Ravin Homes. They built hundreds of new homes in the 80’s & 90’s throughout Fayette & Coweta counties. As the Peachtree City area started to build out, Duey saw a need for improving existing homes. He decided to start Pfeifer Building Company in 1997, focusing on remodeling & renovation work.",
  },
  {
    name: "Brooks Pfeifer",
    shortName: "Brooks Pfeifer",
    role: "Senior Project Manager",
    initials: "BP",
    homeSlotId: "home-team-brooks" as const,
    aboutSlotId: "about-team-brooks" as const,
    photoReference: "2025/02/68670985_10215274325227581_9209729197793083392_n-e1739653703839.jpg",
    homePhotoReference: "2025/02/467243144_10227117843468135_7115367060810748680_n-e1739652407837.jpg",
    bio: "A 2013 Clemson graduate and proud Tiger alum, Brooks majored in Psychology and graduated with honors. After growing up working summers for the family business, Brooks would eventually return to join Pfeifer B.C. full-time in 2014. He found it to be an easy transition, & would end up managing the same personnel he had grown up working beside. Brooks is part owner.",
  },
  {
    name: "Brian Selleck",
    shortName: "Brian Selleck",
    role: "General Manager",
    initials: "BS",
    homeSlotId: "home-team-brian" as const,
    aboutSlotId: "about-team-brian" as const,
    photoReference: "2025/02/20220610_174836-scaled-e1739653353936-922x1024.jpg",
    homePhotoReference: "2025/02/20220606_192316-scaled-e1739652465851-1024x872.jpg",
    bio: "Brian has spent his entire career in the construction industry, pouring concrete, building homes and commercial buildings.",
  },
  {
    name: "Tricia Heard",
    shortName: "Tricia Heard",
    role: "Office Manager",
    initials: "TH",
    homeSlotId: "home-team-tricia" as const,
    aboutSlotId: "about-team-tricia" as const,
    photoReference: "2025/03/IMG_0158-768x1024.jpg",
    homePhotoReference: "2025/03/IMG_0158-768x1024.jpg",
    bio: "Tricia does the hardest job at Pfeifer, she runs the office. Often accompanied by her Heeler dog Darla, she handles incoming calls, emails, insurance certificates, payroll, and all the other things it takes to run an office that we’re not capable of.",
  },
  {
    name: "Project Manager",
    shortName: "Project Manager",
    role: "Project Manager",
    initials: "PM",
    homeSlotId: "home-team-project-manager" as const,
    aboutSlotId: "about-team-project-manager" as const,
    photoReference: "Project Manager portrait — upload via admin",
    homePhotoReference: "Project Manager portrait — upload via admin",
    bio: "Oversees scheduling, quality control, and day-to-day project coordination across Fayette and Coweta Counties. Name and full bio coming soon.",
  },
] as const;

export const REASONS = [
  {
    n: "01",
    title: "Licensed and Insured",
    body: "We are licensed General Contractors, capable of pulling any necessary permits. We carry 3 million dollars of liability insurance, and will provide a certificate on request.",
  },
  {
    n: "02",
    title: "30 Years Experience",
    body: "The fact is, most contractors don’t have the experience Pfeifer does… experience that can avoid costly mistakes. We know how to do what you want to do.",
  },
  {
    n: "03",
    title: "Five Star Reviews",
    body: "Everybody has reviews. Chances are, we have more. Reviews are a great indicator of how a contractor will treat a customer.",
  },
  {
    n: "04",
    title: "Transparent Pricing",
    body: "Pfeifer uses a cost-plus model, which ensures transparency and warranty protection. You’ll have peace of mind that there are no tricks or bait-and-switches.",
  },
  {
    n: "05",
    title: "Local and Trusted",
    body: "Pfeifer Building Company is based in Tyrone, GA and we like to stay in Fayette and Coweta Counties, close to our suppliers and our customer base.",
  },
  {
    n: "06",
    title: "Exceptional Quality",
    body: "We use Master Carpenters and Tradesmen for our installations. We have the industry knowledge and experience you are looking for. Give us a try.",
  },
] as const;

export const PROJECT_TYPES = [
  "Addition",
  "Basement",
  "Bathroom",
  "Commercial",
  "Covered Porch",
  "Deck",
  "Detached Garage",
  "Exterior Repair",
  "Four Seasons Room",
  "Hardscape",
  "Interior Remodel",
  "Interior Repair",
  "Kitchen",
  "Other",
] as const;

export function canonical(path: string) {
  const p = path.endsWith("/") || path === "/" ? path : `${path}/`;
  return `${SITE.canonicalOrigin}${p === "//" ? "/" : p}`;
}

export const jsonLd = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: SITE.name,
  legalName: SITE.legal,
  url: SITE.canonicalOrigin,
  telephone: "+1-770-487-1380",
  email: SITE.email,
  foundingDate: "1997",
  address: {
    "@type": "PostalAddress",
    streetAddress: "1415 Senoia Road, Suite B",
    addressLocality: "Tyrone",
    addressRegion: "GA",
    postalCode: "30290",
    addressCountry: "US",
  },
  areaServed: [
    "Fayette County, GA",
    "Coweta County, GA",
    "Peachtree City, GA",
    "Tyrone, GA",
    "Fayetteville, GA",
    "Brooks, GA",
    "Newnan, GA",
    "Senoia, GA",
  ],
  priceRange: "Cost-plus",
};
