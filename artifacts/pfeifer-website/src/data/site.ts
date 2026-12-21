export const SITE = {
  name: "Pfeifer Building Company",
  legal: "Pfeifer Building Company LLC",
  tagline: "Excellence in Construction since 1997",
  founded: 1997,
  phone: "770.487.1380",
  phoneHref: "tel:7704871380",
  email: "office@pfeiferbuild.com",
  emailHref: "mailto:office@pfeiferbuild.com",
  addressLine: "1415 Senoia Rd suite B",
  cityLine: "Tyrone GA 30290",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Pfeifer+Building+Company+LLC+1415+Senoia+Rd+suite+B+Tyrone+GA+30290",
  hours: "Mon-Fri 9am-4pm ET",
  canonicalOrigin: "https://pfeiferbuild.com",
  serviceArea:
    "Serving Peachtree City, Tyrone, Newnan, Senoia, Fayetteville, Brooks, and nearby towns in Fayette and Coweta counties.",
};

export const SERVICES = [
  {
    href: "/home-addition-contractor/",
    title: "Home Additions",
    image: "/images/addition.jpg",
    blurb: "Room additions, second stories, in-law suites, and sunrooms designed to match your home.",
  },
  {
    href: "/detached-garages/",
    title: "Detached Garages",
    image: "/images/garage.jpg",
    blurb: "Custom detached garages, RV garages, and garages with bonus rooms.",
  },
  {
    href: "/covered-porches-by-pfeifer/",
    title: "Covered Porches",
    image: "/images/hero-porch.jpg",
    blurb: "Covered and screened porches, including porches with fireplaces.",
  },
  {
    href: "/commercial-buildings/",
    title: "Commercial Construction",
    image: "/images/commercial.jpg",
    blurb: "Commercial buildings, renovations, and tenant buildouts.",
  },
  {
    href: "/decks-by-pfeifer/",
    title: "Decks",
    image: "/images/hero-decks.jpg",
    blurb: "Wood and composite decks, deck rebuilds, and deck repairs, built by a Trex Certified Pro.",
  },
  {
    href: "/kitchens/",
    title: "Kitchen Remodels",
    image: "/images/kitchen.jpg",
    blurb: "Cabinets, countertops, layouts, and full kitchen renovations.",
  },
  {
    href: "/bathroom-remodels/",
    title: "Bathroom Remodels",
    image: "/images/bathroom.jpg",
    blurb: "Master baths, walk-in showers, and full bathroom updates.",
  },
  {
    href: "/basement-remodels/",
    title: "Basement Remodels",
    image: "/images/basement.jpg",
    blurb: "Basement finishing for family rooms, offices, home gyms, and guest suites.",
  },
  {
    href: "/full-home-remodels/",
    title: "Full-home remodels",
    image: "/images/full-home.jpg",
    blurb: "Whole-house updates that keep the home you already own.",
  },
  {
    href: "/pool-houses-by-pfeifer/",
    title: "Pool houses",
    image: "/images/poolhouses/pfeifer-peachtree-city-pool-house-01.jpg",
    blurb: "Cabanas, pool baths, outdoor kitchens, and pool houses that match the house.",
  },
] as const;

export const CORE_SERVICES = SERVICES.slice(0, 8);

export const CITIES = [
  { href: "/peachtree-city-ga/", name: "Peachtree City" },
  { href: "/tyrone-ga/", name: "Tyrone" },
  { href: "/newnan-ga/", name: "Newnan" },
  { href: "/senoia-ga/", name: "Senoia" },
  { href: "/fayetteville-ga/", name: "Fayetteville" },
  { href: "/brooks-ga/", name: "Brooks" },
  { href: "/grantville-ga/", name: "Grantville" },
] as const;

export const PRIORITY_CITIES = CITIES.slice(0, 6);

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
    title: "Building Since 1997",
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
    body: "Pfeifer offers both fixed-price and cost-plus contracts. With a fixed price, you know the full cost before work begins. With cost-plus, you see the actual project costs plus our fee, which keeps pricing transparent and makes design changes easier along the way. We’ll help you choose the option that fits your project.",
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

export const SITE_SAME_AS = [
  "https://www.facebook.com/pfeiferbuild",
  "https://www.instagram.com/pfeiferbuild",
  "https://www.google.com/maps/place?q=place_id:ChIJXyXbrgTp9IgRJTihogS5dHQ",
] as const;

export const jsonLd = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  "@id": `${SITE.canonicalOrigin}/#business`,
  name: SITE.legal,
  url: `${SITE.canonicalOrigin}/`,
  telephone: "+1-770-487-1380",
  email: SITE.email,
  foundingDate: "1997",
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.addressLine,
    addressLocality: "Tyrone",
    addressRegion: "GA",
    postalCode: "30290",
    addressCountry: "US",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "16:00",
    },
  ],
  areaServed: [
    { "@type": "City", name: "Peachtree City, GA" },
    { "@type": "City", name: "Tyrone, GA" },
    { "@type": "City", name: "Newnan, GA" },
    { "@type": "City", name: "Senoia, GA" },
    { "@type": "City", name: "Fayetteville, GA" },
    { "@type": "City", name: "Brooks, GA" },
    { "@type": "AdministrativeArea", name: "Fayette County, GA" },
    { "@type": "AdministrativeArea", name: "Coweta County, GA" },
  ],
  sameAs: [...SITE_SAME_AS],
};
