import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage } from "@/components/article-page";
import { articleHead } from "@/lib/article-head";
import { loadArticle } from "@/lib/load-article";

export const Route = createFileRoute("/opening-up-your-living-space/")({
  loader: () => loadArticle("/opening-up-your-living-space/"),
  head: ({ loaderData }) => (loaderData ? articleHead(loaderData) : {}),
  component: () => <ArticlePage article={Route.useLoaderData()} />,
});
