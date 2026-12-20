import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/open-concept-kitchen-and-living-room/")!;

export const Route = createFileRoute("/open-concept-kitchen-and-living-room/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
