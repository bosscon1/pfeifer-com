import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/colder-months-bathroom-issues/")!;

export const Route = createFileRoute("/colder-months-bathroom-issues/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
