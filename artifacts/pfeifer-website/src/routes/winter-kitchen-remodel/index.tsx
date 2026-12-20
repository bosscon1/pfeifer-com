import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/winter-kitchen-remodel/")!;

export const Route = createFileRoute("/winter-kitchen-remodel/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
