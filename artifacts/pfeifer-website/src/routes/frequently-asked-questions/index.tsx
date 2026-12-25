import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { useSiteContact } from "@/components/site-contact-provider";
import { FAQ_GROUPS, faqsInGroup, type Faq } from "@/lib/faq";
import { useFaqs } from "@/lib/faq-store";
import { breadcrumbJsonLd, routeHead } from "@/lib/seo";

export const Route = createFileRoute("/frequently-asked-questions/")({
  head: () =>
    routeHead({
      title: "FAQ: Permits, Pricing, Timelines & Financing | Pfeifer Building",
      description:
        "Answers to common questions about working with Pfeifer Building Company: permits, deposits, financing, garage timelines and fixed-price or cost-plus contracts.",
      path: "/frequently-asked-questions/",
    }),
  component: FaqPage,
});

function FaqCategoryBand({
  group,
  items,
  index,
}: {
  group: (typeof FAQ_GROUPS)[number];
  items: Faq[];
  index: number;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const isCream = index % 2 === 0;

  return (
    <section
      id={group.key}
      className={`relative scroll-mt-24 border-b border-line py-16 sm:py-20 ${
        isCream ? "bg-cream" : "bg-paper"
      }`}
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-pfeifer" aria-hidden="true" />
            <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
              {group.href ? "By service" : "About Pfeifer"}
            </p>
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            {group.label}
          </h2>
          {group.href ? (
            <Link
              to={group.href}
              className="mt-4 inline-flex items-center gap-1.5 font-sans text-sm font-bold text-pfeifer no-underline hover:text-pfeifer-dark hover:underline"
            >
              <span>Explore {group.label.toLowerCase()}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="space-y-3 lg:col-span-8">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.id}
                className={`border transition-colors ${
                  isOpen
                    ? "border-pfeifer/50 border-l-4 border-l-pfeifer bg-paper shadow-[0_8px_24px_rgba(0,74,173,0.08)]"
                    : isCream
                      ? "border-line bg-paper hover:border-pfeifer/50"
                      : "border-line bg-cream/45 hover:border-pfeifer/50 hover:bg-paper"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-sans text-base font-semibold transition-colors sm:px-6 ${
                    isOpen ? "bg-pfeifer-light/55 text-pfeifer-dark" : "text-ink hover:text-pfeifer"
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={`inline-flex size-7 shrink-0 items-center justify-center font-mono text-xs font-bold transition-colors ${
                        isOpen ? "bg-pfeifer text-paper" : "bg-pfeifer-light text-pfeifer"
                      }`}
                      aria-hidden="true"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{item.question}</span>
                  </span>
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center border transition-colors ${
                      isOpen
                        ? "border-pfeifer bg-pfeifer text-paper"
                        : "border-line bg-cream/70 text-pfeifer"
                    }`}
                    aria-hidden="true"
                  >
                    {isOpen ? <Minus className="size-4" /> : <Plus className="size-4" />}
                  </span>
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-200 ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-line/60 px-5 py-4 pl-[3.75rem] text-base leading-relaxed text-muted sm:px-6 sm:pl-[4.25rem]">
                      <p className="whitespace-pre-line">{item.answer}</p>
                      {item.linkHref ? (
                        <p className="mt-3">
                          <Link
                            to={item.linkHref}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-pfeifer no-underline hover:text-pfeifer-dark hover:underline"
                          >
                            <span>{item.linkLabel || "Learn more"}</span>
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Link>
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FaqPage() {
  const faqs = useFaqs();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matching = needle
    ? faqs.filter((f) => `${f.question} ${f.answer}`.toLowerCase().includes(needle))
    : faqs;
  const groups = FAQ_GROUPS.map((group) => ({
    group,
    items: faqsInGroup(matching, group.key),
  })).filter((g) => g.items.length > 0);
  const contact = useSiteContact();
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Frequently Asked Questions", path: "/frequently-asked-questions/" },
  ]);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbs }} />
      <PageHero
        image="/images/full-home.jpg"
        alt="Remodeled home in Fayette County, Georgia"
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        lede={`Have a question? Contact our office or email ${contact.email} and we’ll get back to you usually within 24 hours.`}
        showCtas
        primaryCtaLabel="Ask a Question"
      />

      <nav
        aria-label="FAQ categories"
        className="border-b border-line bg-pfeifer-light/55 py-5"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2.5 px-5 sm:px-8">
          <span className="mr-2 font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
            Jump to:
          </span>
          {groups.map(({ group }) => (
            <a
              key={group.key}
              href={`#${group.key}`}
              className="inline-flex min-h-9 items-center border border-line bg-paper px-3.5 py-1.5 font-sans text-xs font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
            >
              {group.label}
            </a>
          ))}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions"
            aria-label="Search questions"
            className="mt-2 min-h-11 w-full border border-line bg-paper px-3 text-sm text-ink"
          />
        </div>
      </nav>

      {groups.map(({ group, items }, index) => (
        <FaqCategoryBand key={group.key} group={group} items={items} index={index} />
      ))}
      {groups.length === 0 ? (
        <p className="mx-auto max-w-6xl px-5 py-16 text-muted sm:px-8">
          {needle ? "No questions match that search." : "No questions yet."}
        </p>
      ) : null}

      <CtaBand title="Still have questions?" />
    </main>
  );
}
