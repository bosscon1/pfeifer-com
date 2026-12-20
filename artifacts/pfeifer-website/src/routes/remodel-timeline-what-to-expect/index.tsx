import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/remodel-timeline-what-to-expect/")!;

export const Route = createFileRoute("/remodel-timeline-what-to-expect/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
