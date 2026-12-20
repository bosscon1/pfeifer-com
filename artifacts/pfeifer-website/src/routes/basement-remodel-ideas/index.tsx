import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/basement-remodel-ideas/")!;

export const Route = createFileRoute("/basement-remodel-ideas/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
