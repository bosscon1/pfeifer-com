import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog-listing";
import { blogArticles, pageCount, pageSlice } from "@/data/taxonomy";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/blog/page/$page/")({
  beforeLoad: async ({ params }) => {
    const n = Number(params.page);
    if (!Number.isInteger(n) || n < 1) throw notFound();
    if (n === 1) throw redirect({ to: "/blog/" });
    // Loaded here so that other pages do not download every article.
    const { blogArticles, pageCount } = await import("@/data/taxonomy");
    const total = blogArticles().length;
    if (n > pageCount(total)) throw notFound();
  },
  head: ({ params }) =>
    routeHead({
      title: `Articles, page ${params.page} | Pfeifer Building Company`,
      description: `Blog page ${params.page} — remodeling notes from Pfeifer Building Company in Fayette and Coweta Counties.`,
      path: `/blog/page/${params.page}/`,
    }),
  component: BlogPaged,
});

function BlogPaged() {
  const { page } = Route.useParams();
  const n = Number(page);
  const all = blogArticles();
  return (
    <BlogShell
      title="Articles, News, and Events"
      lede={`Page ${n} of notes for homeowners in Fayette and Coweta.`}
      articles={pageSlice(n, all)}
      page={n}
      total={all.length}
    />
  );
}
