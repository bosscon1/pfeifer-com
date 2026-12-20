import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage, articleHead } from "@/components/article-page";
import { ARTICLES } from "@/data/articles";

const article = ARTICLES.find((a) => a.href === "/selecting-residential-contractor/")!;

export const Route = createFileRoute("/selecting-residential-contractor/")({
  head: () => articleHead(article),
  component: () => <ArticlePage article={article} />,
});
