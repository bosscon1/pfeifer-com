import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage } from "@/components/article-page";
import { articleHead } from "@/lib/article-head";
import { loadArticle } from "@/lib/load-article";

export const Route = createFileRoute("/building-a-garage/")({
  loader: () => loadArticle("/building-a-garage/"),
  head: ({ loaderData }) => (loaderData ? articleHead(loaderData) : {}),
  component: () => <ArticlePage article={Route.useLoaderData()} />,
});
