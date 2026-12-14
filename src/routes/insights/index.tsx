import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/routeHead";
import Insights from "@/pages/Insights";
import { insightsQueryOptions, validateInsightsSearch, insightsPagePath, insightsPageNumber } from '@/lib/insightsPosts';
import { typeFromSlug } from '@/lib/insightsTaxonomy';
import { ContentRouteError, ArticleNotFound } from '@/components/shared/ContentRouteStates';

export const Route = createFileRoute("/insights/")({
  validateSearch: validateInsightsSearch,
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    if (deps.tab !== 'bulletin') await context.queryClient.ensureQueryData(insightsQueryOptions(deps));
    return { ready: true };
  },
  head: ({ match, loaderData }) => {
    const search = match.search;
    const page = insightsPageNumber(search.page);
    const type = typeFromSlug(search.tab ?? null);
    const title = `${type === 'All' ? 'Insights' : `${type} Insights`}${page > 1 ? ` — Page ${page}` : ''}`;
    const path = insightsPagePath(search);
    const head = pageHead({
      title,
      description:
        "Articles and market updates on macro & markets, investment, insurance, trading, credit and personal finance from SERNET Financial Services.",
      path,
    });
    return { ...head, meta: [...head.meta, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, ...(!loaderData ? [{ name: 'robots', content: 'noindex, follow' }] : [])],
      scripts: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: `https://sernetindia.com${path}` }).replace(/</g, '\\u003c') }] };
  },
  component: Insights,
  errorComponent: ContentRouteError,
  notFoundComponent: ArticleNotFound,
});
