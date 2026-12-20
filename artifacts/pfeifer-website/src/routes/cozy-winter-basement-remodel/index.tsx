import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/cozy-winter-basement-remodel/")!;

export const Route = createFileRoute("/cozy-winter-basement-remodel/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
