import type { Article } from "@/data/article-types";
import { routeHead } from "@/lib/seo";

export function articleHead(article: Article) {
  return routeHead({
    title: article.titleTag,
    description: article.description,
    path: article.href,
    type: "article",
    image: article.image,
  });
}
