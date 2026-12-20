import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/your-deck-in-the-winter/")!;

export const Route = createFileRoute("/your-deck-in-the-winter/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
