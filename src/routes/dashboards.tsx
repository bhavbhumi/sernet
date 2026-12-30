import {
  createFileRoute,
  Link,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/shared/SEOHead";
import { MacroDashboard } from "@/components/dashboards/MacroDashboard";
import { MarketsDashboard } from "@/components/dashboards/MarketsDashboard";
import { FundsDashboard } from "@/components/dashboards/FundsDashboard";
import { DashboardTrendIcon } from "@/components/dashboards/DashboardPrimitives";
import { macroDashboardQuery } from "@/lib/macroDashboard";
import { marketAsset } from "@/lib/marketsWorkspace";
import { macroDimension } from "@/lib/macroWorkspace";
import { upcomingEconomicReleasesQuery } from "@/lib/economicReleases";
import { marketsDashboardQuery } from "@/lib/marketsDashboard";
import { fundsDashboardQuery } from "@/lib/fundsDashboard";
import { fundPortfolioQuery } from "@/lib/fundPortfolios";
import { pageHead } from "@/lib/routeHead";
import { BarChart3, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/dashboards")({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    tab?: string;
    dimension?: string;
    view?: string;
    chart?: string;
    period?: string;
    month?: string;
  } => ({
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
    ...(typeof search["dimension"] === "string"
      ? { dimension: search["dimension"] }
      : {}),
    ...(typeof search["view"] === "string" ? { view: search["view"] } : {}),
    ...(typeof search["chart"] === "string" ? { chart: search["chart"] } : {}),
    ...(typeof search["period"] === "string"
      ? { period: search["period"] }
      : {}),
    ...(typeof search["month"] === "string" ? { month: search["month"] } : {}),
  }),
  loaderDeps: ({ search }) => ({
    tab: search.tab,
    view: search.view,
    chart: search.chart,
  }),
  loader: ({ context, deps }) => {
    if (deps.tab === "funds")
      return Promise.all([
        context.queryClient.ensureQueryData(fundsDashboardQuery),
        ...(deps.view === "Portfolio Changes & Sectors"
          ? [
              context.queryClient.ensureQueryData(
                fundPortfolioQuery(deps.chart),
              ),
            ]
          : []),
      ]);
    if (deps.tab === "markets")
      return context.queryClient.ensureQueryData(marketsDashboardQuery);
    return Promise.all([
      context.queryClient.ensureQueryData(macroDashboardQuery),
      context.queryClient.ensureQueryData(upcomingEconomicReleasesQuery),
    ]);
  },
  head: () => {
    const head = pageHead({
      title: "Dashboards — Macro, Markets & Funds",
      description:
        "Dated economic and market indicators with charts, reporting periods and sources. Explore SERNET’s Macro, Markets and Funds dashboards.",
      path: "/dashboards",
    });
    return {
      ...head,
      meta: [
        ...head.meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: DashboardsPage,
  errorComponent: DashboardError,
  notFoundComponent: () => (
    <Layout>
      <div className="container-sernet py-16">
        <h1 className="text-2xl">Dashboard not found</h1>
        <Link to="/dashboards" className="text-primary underline">
          Back to Dashboards
        </Link>
      </div>
    </Layout>
  ),
});
function DashboardError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Layout>
      <div className="container-sernet py-20 text-center">
        <h1 className="text-2xl font-semibold">
          Dashboard figures temporarily unavailable
        </h1>
        <p className="text-muted-foreground mt-3">
          No missing figures have been replaced with zero. Please try again.
        </p>
        <button
          className="btn-primary mt-5"
          onClick={async () => {
            await router.options.context.queryClient.invalidateQueries({
              queryKey: macroDashboardQuery.queryKey,
            });
            await router.options.context.queryClient.invalidateQueries({
              queryKey: marketsDashboardQuery.queryKey,
            });
            await router.options.context.queryClient.invalidateQueries({
              queryKey: fundsDashboardQuery.queryKey,
            });
            await router.invalidate();
            reset();
          }}
        >
          Try again
        </button>
      </div>
    </Layout>
  );
}
function DashboardsPage() {
  const { tab: rawTab, dimension } = Route.useSearch();
  const tab = rawTab === "markets" || rawTab === "funds" ? rawTab : "macro";
  const macroWorkspace =
    (tab === "macro" && Boolean(macroDimension(dimension))) ||
    (tab === "markets" &&
      Boolean(
        marketAsset(dimension) ||
        dimension === "comparison" ||
        dimension === "developments",
      ));
  const analyticalWorkspace =
    macroWorkspace || (tab === "funds" && Boolean(dimension));
  const compact = true;
  return (
    <Layout>
      <SEOHead
        title="Dashboards — Macro, Markets & Funds"
        description="Dated economic and market indicators with charts, reporting periods and sources. Explore SERNET’s Macro, Markets and Funds dashboards."
        path="/dashboards"
      />
      <header className="border-b border-border bg-hero">
        <div
          className={
            compact
              ? `container-sernet ${analyticalWorkspace ? "py-3" : "py-4 md:py-5"}`
              : "container-sernet py-8 md:py-10"
          }
        >
          <div
            className={`flex items-center gap-2 text-xs text-muted-foreground ${compact ? (analyticalWorkspace ? "mb-2" : "mb-3") : "mb-5"}`}
          >
            <Link to="/">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span>Resources</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">Dashboards</span>
          </div>
          {!analyticalWorkspace && (
            <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-widest">
              <BarChart3 className="h-4 w-4" />
              Data into perspective
            </div>
          )}
          <h1
            className={
              compact
                ? analyticalWorkspace
                  ? "text-xl md:text-2xl font-semibold tracking-tight"
                  : "text-2xl md:text-3xl font-semibold tracking-tight mt-2"
                : "text-4xl md:text-5xl font-semibold tracking-tight mt-3"
            }
          >
            {tab === "macro"
              ? "India Macro"
              : tab === "markets"
                ? "India Markets"
                : "India Funds"}
          </h1>
          {!analyticalWorkspace && (
            <p
              className={
                compact
                  ? "text-sm text-muted-foreground mt-2 max-w-2xl"
                  : "text-muted-foreground mt-3 max-w-2xl"
              }
            >
              {tab === "funds"
                ? "Capital flows, industry growth and investor participation."
                : "The numbers that matter. The context to understand them. Explore India’s economy and markets—dated and sourced."}
            </p>
          )}
        </div>
      </header>
      <nav
        aria-label="Dashboard sections"
        className="sticky top-16 z-20 bg-background/95 backdrop-blur-sm border-b border-border"
      >
        <div className="container-sernet flex gap-6 md:gap-10">
          {[
            { key: "macro", label: "Macro" },
            { key: "markets", label: "Markets" },
            { key: "funds", label: "Funds" },
          ].map((item) => (
            <Link
              key={item.key}
              to="/dashboards"
              search={{ tab: item.key }}
              aria-current={tab === item.key ? "page" : undefined}
              className={`min-h-14 flex items-center gap-2 text-sm border-b-2 ${tab === item.key ? "border-primary text-primary font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <div className="container-sernet py-5 md:py-6">
        <p className="mb-4 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-muted-foreground">
          <span>Direction key:</span>
          <span className="inline-flex items-center gap-1 text-dashboard-positive">
            <DashboardTrendIcon value={1} className="h-2.5 w-2.5" />
            increase
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-dashboard-negative">
            <DashboardTrendIcon value={-1} className="h-2.5 w-2.5" />
            decrease
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <DashboardTrendIcon value={0} className="h-2.5 w-2.5" />
            unchanged
          </span>
          <span>
            (grey). Colours indicate numerical direction, not favourable or
            unfavourable outcomes.
          </span>
        </p>
        {tab === "macro" ? (
          <MacroDashboard />
        ) : tab === "markets" ? (
          <MarketsDashboard />
        ) : (
          <FundsDashboard />
        )}
      </div>
    </Layout>
  );
}
