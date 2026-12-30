import type { Article } from "@/data/article-types";

/**
 * The article text is large, so it is fetched only on article pages. Importing
 * "@/data/articles" at the top of a route file would send it to every visitor.
 */
export async function loadArticle(href: string): Promise<Article> {
  const { ARTICLES } = await import("@/data/articles");
  return ARTICLES.find((a) => a.href === href)!;
}
