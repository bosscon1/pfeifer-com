import { useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Calendar, Search } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import type { Article } from "@/data/articles";
import {
  articleIso,
  articleTags,
  blogArticles,
  pageCount,
  POSTS_PER_PAGE,
  TAG_LABEL,
  uniqueMonths,
  usedTags,
  type Tag,
} from "@/data/taxonomy";

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: ReactNode;
}) {
  const className = active
    ? "inline-flex min-h-9 items-center border border-pfeifer bg-pfeifer px-3.5 py-1.5 font-sans text-xs font-semibold text-paper no-underline transition-colors"
    : "inline-flex min-h-9 items-center border border-line bg-paper px-3.5 py-1.5 font-sans text-xs font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer";
  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

export function BlogFilters({
  activeMonth,
  activeTag,
}: {
  activeMonth?: string;
  activeTag?: string;
}) {
  const months = uniqueMonths();
  const tags = usedTags();
  return (
    <div className="mb-10 space-y-6">
      <div>
        <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
          By topic
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          <li>
            <FilterChip href="/blog/" active={!activeMonth && !activeTag}>
              All
            </FilterChip>
          </li>
          {tags.map((t) => (
            <li key={t.tag}>
              <FilterChip href={t.href} active={activeTag === t.tag}>
                {t.label} ({t.count})
              </FilterChip>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
          By month
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {months.map((m) => (
            <li key={m.href}>
              <FilterChip href={m.href} active={activeMonth === `${m.year}-${m.month}`}>
                {m.label} ({m.count})
              </FilterChip>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ArticleList({
  articles,
  startIndex = 0,
}: {
  articles: Article[];
  startIndex?: number;
}) {
  if (articles.length === 0) {
    return (
      <div className="border border-line bg-paper p-8 text-center">
        <p className="text-base text-muted">No articles in this list yet.</p>
        <Link
          to="/blog/"
          className="mt-4 inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-pfeifer no-underline hover:underline"
        >
          <span>View all articles</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {articles.map((p, idx) => {
        const iso = articleIso(p);
        const tags = articleTags(p);
        const num = startIndex + idx + 1;
        return (
          <li
            key={p.href}
            className="group border border-line border-l-4 border-l-pfeifer/75 bg-paper p-6 transition-all hover:border-pfeifer/60 hover:border-l-pfeifer hover:shadow-[0_8px_24px_rgba(0,74,173,0.08)] sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex size-7 shrink-0 items-center justify-center bg-pfeifer-light font-mono text-xs font-bold text-pfeifer transition-colors group-hover:bg-pfeifer group-hover:text-paper"
                  aria-hidden="true"
                >
                  {String(num).padStart(2, "0")}
                </span>
                <Link
                  to="/$year/$month/"
                  params={{ year: iso.slice(0, 4), month: iso.slice(5, 7) }}
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-wider text-muted no-underline transition-colors hover:text-pfeifer"
                >
                  <Calendar className="size-3.5 text-pfeifer/80" aria-hidden="true" />
                  <span>{p.date}</span>
                </Link>
              </div>
              {tags.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <li key={t}>
                      <Link
                        to="/blog/topic/$tag/"
                        params={{ tag: t }}
                        className="inline-flex items-center border border-line/80 bg-cream/70 px-2.5 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-wide text-pfeifer no-underline transition-colors hover:border-pfeifer hover:bg-pfeifer-light/60"
                      >
                        {TAG_LABEL[t as Tag] ?? t}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <h2 className="mt-3.5 font-display text-2xl font-semibold leading-snug text-ink">
              <Link
                to={p.href}
                className="text-ink no-underline transition-colors group-hover:text-pfeifer"
              >
                {p.title}
              </Link>
            </h2>

            <p className="mt-2.5 text-base leading-relaxed text-muted">{p.excerpt}</p>

            <div className="mt-4">
              <Link
                to={p.href}
                className="inline-flex items-center gap-1.5 font-sans text-sm font-bold text-pfeifer no-underline transition-colors hover:text-pfeifer-dark hover:underline"
              >
                <span>Read article</span>
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function BlogPagination({ page, total }: { page: number; total: number }) {
  const pages = pageCount(total);
  if (pages <= 1) return null;

  return (
    <nav
      className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6"
      aria-label="Blog pages"
    >
      <div>
        {page > 1 ? (
          page === 2 ? (
            <Link
              to="/blog/"
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-4 font-sans text-xs font-bold uppercase tracking-wide text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Previous</span>
            </Link>
          ) : (
            <Link
              to="/blog/page/$page/"
              params={{ page: String(page - 1) }}
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-4 font-sans text-xs font-bold uppercase tracking-wide text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Previous</span>
            </Link>
          )
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
          n <= 1 ? (
            <Link
              key={n}
              to="/blog/"
              aria-current={n === page ? "page" : undefined}
              className={
                n === page
                  ? "inline-flex size-10 items-center justify-center border border-pfeifer bg-pfeifer font-mono text-sm font-bold text-paper no-underline"
                  : "inline-flex size-10 items-center justify-center border border-line bg-paper font-mono text-sm font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
              }
            >
              {n}
            </Link>
          ) : (
            <Link
              key={n}
              to="/blog/page/$page/"
              params={{ page: String(n) }}
              aria-current={n === page ? "page" : undefined}
              className={
                n === page
                  ? "inline-flex size-10 items-center justify-center border border-pfeifer bg-pfeifer font-mono text-sm font-bold text-paper no-underline"
                  : "inline-flex size-10 items-center justify-center border border-line bg-paper font-mono text-sm font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
              }
            >
              {n}
            </Link>
          ),
        )}
      </div>

      <div>
        {page < pages ? (
          <Link
            to="/blog/page/$page/"
            params={{ page: String(page + 1) }}
            className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-4 font-sans text-xs font-bold uppercase tracking-wide text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
          >
            <span>Next</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

/** Every word must appear in the article's title or one of its categories. */
function searchArticles(query: string): Article[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return blogArticles().filter((a) => {
    const text = [a.title, ...articleTags(a).map((t) => TAG_LABEL[t] ?? t)].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function BlogShell({
  title,
  lede,
  articles,
  activeMonth,
  activeTag,
  page,
  total,
}: {
  title: string;
  lede: string;
  articles: Article[];
  activeMonth?: string;
  activeTag?: string;
  page?: number;
  total?: number;
}) {
  const tags = usedTags();
  const months = uniqueMonths();
  const totalCount = total ?? articles.length;
  const startIndex = page && page > 1 ? (page - 1) * POSTS_PER_PAGE : 0;
  const pathname = useLocation({ select: (l) => l.pathname });
  // Tied to the page it was typed on, so picking a topic or month clears the search.
  const [search, setSearch] = useState({ pathname, query: "" });
  const query = search.pathname === pathname ? search.query : "";
  const searching = query.trim() !== "";
  const results = searching ? searchArticles(query) : [];

  return (
    <main>
      <PageHero
        image="/images/addition.jpg"
        alt="Home addition in Fayette County"
        eyebrow="Blog & Guides"
        title={title}
        lede={lede}
        showCtas
      />

      {/* Soft-blue quick topic bar matching the FAQ jump bar */}
      <nav
        aria-label="Filter articles by topic"
        className="border-b border-line bg-pfeifer-light/55 py-5"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-5 sm:px-8">
          <span className="mr-2 font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
            Topics:
          </span>
          <FilterChip href="/blog/" active={!activeMonth && !activeTag}>
            All ({totalCount})
          </FilterChip>
          {tags.map((t) => (
            <FilterChip key={t.tag} href={t.href} active={activeTag === t.tag}>
              {t.label} ({t.count})
            </FilterChip>
          ))}
        </div>
      </nav>

      {/* Main warm-cream editorial two-column band */}
      <section className="border-b border-line bg-cream py-12 sm:py-16">
        <div role="search" className="mx-auto mb-10 max-w-6xl px-5 sm:px-8">
          <label htmlFor="blog-search" className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
            Search all articles
          </label>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="blog-search"
              type="search"
              value={query}
              onChange={(e) => setSearch({ pathname, query: e.target.value })}
              placeholder="Search by title or category, such as deck or kitchen"
              className="min-h-12 w-full border border-line bg-paper pl-10 pr-3 text-base text-ink focus:border-pfeifer"
            />
          </div>
          <p role="status" className="mt-2 text-sm text-muted">
            {searching
              ? `${results.length} ${results.length === 1 ? "article matches" : "articles match"}`
              : ""}
          </p>
        </div>

        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          {/* On phones the sidebar steps aside so results sit right under the search box. */}
          <aside className={searching ? "hidden lg:col-span-4 lg:block" : "lg:col-span-4"}>
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-pfeifer" aria-hidden="true" />
              <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                {activeTag
                  ? TAG_LABEL[activeTag as Tag] ?? activeTag
                  : activeMonth
                    ? "Monthly Archive"
                    : "Homeowner Guides"}
              </p>
            </div>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {activeTag
                ? `${TAG_LABEL[activeTag as Tag] ?? activeTag} Articles`
                : activeMonth
                  ? title
                  : "Practical Notes Before You Build"}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Showing {articles.length} of {totalCount} articles covering permits, materials, costs,
              and project planning across Fayette and Coweta counties.
            </p>

            {/* Soft-blue quote callout matching the FAQ band */}
            <div className="mt-7 border-l-4 border-pfeifer bg-pfeifer-light p-5">
              <p className="font-display text-base font-semibold text-ink">
                Have a project in mind?
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Tell us your town and what you want to build — we’ll walk through permits, scope,
                and fixed-price or cost-plus options with you.
              </p>
              <Link
                to="/contact/"
                className="mt-4 inline-flex items-center gap-1.5 font-sans text-sm font-bold text-pfeifer no-underline transition-colors hover:text-pfeifer-dark hover:underline"
              >
                <span>Request a free quote</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Archive by month card */}
            <div className="mt-6 border border-line bg-paper p-5">
              <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
                Browse by month
              </p>
              <ul className="mt-3.5 flex flex-wrap gap-2">
                {months.map((m) => (
                  <li key={m.href}>
                    <FilterChip href={m.href} active={activeMonth === `${m.year}-${m.month}`}>
                      {m.label} ({m.count})
                    </FilterChip>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="lg:col-span-8">
            {!searching ? (
              <>
                <ArticleList articles={articles} startIndex={startIndex} />
                {page != null && total != null ? <BlogPagination page={page} total={total} /> : null}
              </>
            ) : results.length > 0 ? (
              <ArticleList articles={results} />
            ) : (
              <p className="border border-line bg-paper p-8 text-center text-base text-muted">
                No article titles or categories match “{query.trim()}”. Try a shorter word.
              </p>
            )}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
