import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/sunroom/")!;

export const Route = createFileRoute("/sunroom/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
