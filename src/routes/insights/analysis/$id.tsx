import { createFileRoute } from "@tanstack/react-router";
import ArticleDetail from "@/pages/ArticleDetail";
import { articleHead, loadArticleForRoute } from "@/lib/articleRoute";
import {
  ArticleNotFound,
  ContentRouteError,
} from "@/components/shared/ContentRouteStates";

export const Route = createFileRoute("/insights/analysis/$id")({
  loader: ({ context, params }) =>
    loadArticleForRoute(context.queryClient, params.id),
  head: ({ loaderData }) => articleHead(loaderData),
  component: ArticleDetail,
  notFoundComponent: ArticleNotFound,
  errorComponent: ContentRouteError,
});
