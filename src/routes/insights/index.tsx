import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/routeHead";
import Insights from "@/pages/Insights";
import {
  insightsQueryOptions,
  validateInsightsSearch,
  insightsPagePath,
  insightsPageNumber,
} from "@/lib/insightsPosts";
import { typeFromSlug } from "@/lib/insightsTaxonomy";
import { SIF_COLLECTION_SLUG, SIF_PLAYBOOK } from "@/lib/sifPlaybook";
import {
  ContentRouteError,
  ArticleNotFound,
} from "@/components/shared/ContentRouteStates";

export const Route = createFileRoute("/insights/")({
  validateSearch: validateInsightsSearch,
  loaderDeps: ({ search }) => search,
  beforeLoad: ({ search }) => {
    if (search.tag === SIF_PLAYBOOK) {
      throw redirect({
        to: "/insights/collections/$slug",
        params: { slug: SIF_COLLECTION_SLUG },
        replace: true,
      });
    }
  },
  loader: async ({ context, deps }) => {
    if (deps.tab !== "bulletin")
      await context.queryClient.ensureQueryData(insightsQueryOptions(deps));
    return { ready: true };
  },
  head: ({ match, loaderData }) => {
    const search = match.search;
    const page = insightsPageNumber(search.page);
    const type = typeFromSlug(search.tab ?? null);
    const title = `${type === "All" ? "Insights" : `${type} Insights`}${page > 1 ? ` — Page ${page}` : ""}`;
    const path = insightsPagePath(search);
    const head = pageHead({
      title,
      description:
        "Guides, explainers and considered market analysis from SERNET, organised by format, category and subcategory.",
      path,
    });
    return {
      ...head,
      meta: [
        ...head.meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(!loaderData
          ? [{ name: "robots", content: "noindex, follow" }]
          : []),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            url: `https://sernetindia.com${path}`,
          }).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: Insights,
  errorComponent: ContentRouteError,
  notFoundComponent: ArticleNotFound,
});
