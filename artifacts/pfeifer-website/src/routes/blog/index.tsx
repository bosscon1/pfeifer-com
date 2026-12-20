import { createFileRoute } from "@tanstack/react-router";
import { routeHead } from "@/lib/seo";
import { BlogShell } from "@/components/blog-listing";
import { blogArticles, pageSlice } from "@/data/taxonomy";

export const Route = createFileRoute("/blog/")({
  head: () =>
    routeHead({
      title: "Articles, News, and Events | Pfeifer Building Company",
      description: "Notes on decks, porches, kitchens, baths, garages, and remodeling in Fayette and Coweta Counties.",
      path: "/blog/",
    }),
  component: BlogIndex,
});

function BlogIndex() {
  const all = blogArticles();
  return (
    <BlogShell
      title="Articles, News, and Events"
      lede="Practical notes for homeowners in Fayette and Coweta — filter by month or topic."
      articles={pageSlice(1, all)}
      page={1}
      total={all.length}
    />
  );
}
