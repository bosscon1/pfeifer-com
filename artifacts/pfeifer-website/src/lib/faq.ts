import seed from "@/data/faqs-seed.json";

/** Every FAQ belongs to "company" or to one service. Keep in sync with faqs.php. */
export const FAQ_GROUPS = [
  { key: "company", label: "Company", href: "" },
  { key: "home-additions", label: "Home Additions", href: "/home-addition-contractor/" },
  { key: "detached-garages", label: "Detached Garages", href: "/detached-garages/" },
  { key: "covered-porches", label: "Covered Porches", href: "/covered-porches-by-pfeifer/" },
  { key: "commercial", label: "Commercial Construction", href: "/commercial-buildings/" },
  { key: "decks", label: "Decks", href: "/decks-by-pfeifer/" },
  { key: "kitchens", label: "Kitchen Remodels", href: "/kitchens/" },
  { key: "bathrooms", label: "Bathroom Remodels", href: "/bathroom-remodels/" },
  { key: "basements", label: "Basement Remodels", href: "/basement-remodels/" },
  { key: "full-home", label: "Full-Home Remodels", href: "/full-home-remodels/" },
  { key: "pool-houses", label: "Pool Houses", href: "/pool-houses-by-pfeifer/" },
] as const;

export type FaqGroupKey = (typeof FAQ_GROUPS)[number]["key"];

export const FAQ_TOWNS = [
  { key: "peachtree-city", label: "Peachtree City" },
  { key: "tyrone", label: "Tyrone" },
  { key: "newnan", label: "Newnan" },
  { key: "senoia", label: "Senoia" },
  { key: "fayetteville", label: "Fayetteville" },
  { key: "brooks", label: "Brooks" },
  { key: "grantville", label: "Grantville" },
] as const;

export type Faq = {
  id: number;
  group: string;
  question: string;
  answer: string;
  linkHref: string;
  linkLabel: string;
  towns: string[];
  onHome: boolean;
  /** Also shown on every service page and About Us. */
  showAll: boolean;
  published: boolean;
  sortOrder: number;
};

export type FaqInput = Omit<Faq, "id" | "sortOrder"> & { id?: number };

export type FaqAction =
  | { action: "save"; faq: FaqInput }
  | { action: "delete"; id: number }
  | { action: "reorder"; ids: number[] };

/** The list built into the pages; the live list replaces it once loaded. */
export const BUILT_IN_FAQS: Faq[] = (seed as Faq[]).filter((f) => f.published);

export function faqGroupForPath(pathname: string): FaqGroupKey | null {
  const path = `${pathname.replace(/\/+$/, "")}/`;
  return FAQ_GROUPS.find((g) => g.href !== "" && path.endsWith(g.href))?.key ?? null;
}

export function faqsInGroup(faqs: readonly Faq[], group: string): Faq[] {
  return faqs
    .filter((f) => f.group === group)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

/** A category's own FAQs, then the ones marked to show in every category. */
export function faqsForCategory(faqs: readonly Faq[], group: string): Faq[] {
  return [
    ...faqsInGroup(faqs, group),
    ...orderedFaqs(faqs).filter((f) => f.showAll && f.group !== group),
  ];
}

/** All FAQs in page order: Company first, then each service. */
export function orderedFaqs(faqs: readonly Faq[]): Faq[] {
  return FAQ_GROUPS.flatMap((g) => faqsInGroup(faqs, g.key));
}

/** Town-specific questions lead, then the ones shared between several towns. */
export function faqsForTown(faqs: readonly Faq[], town: string): Faq[] {
  return orderedFaqs(faqs)
    .filter((f) => f.towns.includes(town))
    .sort((a, b) => a.towns.length - b.towns.length);
}
