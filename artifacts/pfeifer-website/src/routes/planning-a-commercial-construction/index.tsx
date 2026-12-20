import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/planning-a-commercial-construction/")!;

export const Route = createFileRoute("/planning-a-commercial-construction/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
