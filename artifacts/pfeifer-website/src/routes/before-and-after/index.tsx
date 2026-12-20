import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/before-and-after/")!;

export const Route = createFileRoute("/before-and-after/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
