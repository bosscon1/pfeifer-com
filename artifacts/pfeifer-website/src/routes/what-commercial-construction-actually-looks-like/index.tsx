import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage } from "@/components/article-page";
import { articleHead } from "@/lib/article-head";
import { loadArticle } from "@/lib/load-article";

export const Route = createFileRoute("/what-commercial-construction-actually-looks-like/")({
  loader: () => loadArticle("/what-commercial-construction-actually-looks-like/"),
  head: ({ loaderData }) => (loaderData ? articleHead(loaderData) : {}),
  component: () => <ArticlePage article={Route.useLoaderData()} />,
});
