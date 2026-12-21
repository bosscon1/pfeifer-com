import { canonical, SITE } from "@/data/site";

export function routeHead(opts: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: string;
}) {
  const url = canonical(opts.path);
  const imagePath = opts.image ?? "/images/full-home.jpg";
  const imageUrl = imagePath.startsWith("http")
    ? imagePath
    : `${SITE.canonicalOrigin}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
  return {
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:site_name", content: SITE.name },
      { property: "og:type", content: opts.type ?? "website" },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      { property: "og:url", content: url },
      { property: "og:image", content: imageUrl },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: opts.title },
      { name: "twitter:description", content: opts.description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function pageHead(opts: {
  title: string;
  description: string;
  path: string;
}) {
  const url = canonical(opts.path);
  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: opts.title },
      { name: "description", content: opts.description },
      { name: "theme-color", content: "#3A4048" },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: opts.title },
      { name: "twitter:description", content: opts.description },
    ],
    links: [
      { rel: "canonical", href: url },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap" },
    ],
  };
}

const BUSINESS_ID = `${SITE.canonicalOrigin}/#business`;

const DEFAULT_AREA_SERVED = [
  { "@type": "City", name: "Peachtree City, GA" },
  { "@type": "City", name: "Tyrone, GA" },
  { "@type": "City", name: "Newnan, GA" },
  { "@type": "City", name: "Senoia, GA" },
  { "@type": "City", name: "Fayetteville, GA" },
  { "@type": "City", name: "Brooks, GA" },
  { "@type": "AdministrativeArea", name: "Fayette County, GA" },
  { "@type": "AdministrativeArea", name: "Coweta County, GA" },
] as const;

export function orgJsonLd() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": BUSINESS_ID,
    name: SITE.legal,
    url: `${SITE.canonicalOrigin}/`,
    logo: `${SITE.canonicalOrigin}/favicon.svg`,
    image: `${SITE.canonicalOrigin}/images/hero-porch.jpg`,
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
    areaServed: DEFAULT_AREA_SERVED,
    sameAs: [
      "https://www.facebook.com/pfeiferbuild",
      "https://www.instagram.com/pfeiferbuild",
    ],
  });
}

export function serviceJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  serviceType?: string;
  areaServed?: ReadonlyArray<{ "@type": string; name: string }>;
}) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    serviceType: opts.serviceType ?? opts.name,
    description: opts.description,
    url: canonical(opts.path),
    provider: { "@id": BUSINESS_ID },
    areaServed: opts.areaServed ?? DEFAULT_AREA_SERVED,
  });
}

export function breadcrumbJsonLd(items: ReadonlyArray<{ name: string; path: string }>) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: canonical(item.path),
    })),
  });
}
