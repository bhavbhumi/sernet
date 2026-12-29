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
import { macroDashboardQuery } from "@/lib/macroDashboard";
import { marketsDashboardQuery } from "@/lib/marketsDashboard";
import { pageHead } from "@/lib/routeHead";
import { ArrowRight, BarChart3, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/dashboards")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => ({
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
  }),
  loaderDeps: ({ search }) => ({ tab: search.tab }),
  loader: ({ context, deps }) =>
    deps.tab === "funds"
      ? undefined
      : deps.tab === "markets"
        ? context.queryClient.ensureQueryData(marketsDashboardQuery)
        : context.queryClient.ensureQueryData(macroDashboardQuery),
  head: () => {
    const head = pageHead({
      title: "Dashboards — Macro, Markets & Funds",
      description:
        "Dated economic and market indicators with charts, reporting periods and sources. Explore SERNET’s Macro and Markets dashboards.",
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
  const { tab: rawTab } = Route.useSearch();
  const tab = rawTab === "markets" || rawTab === "funds" ? rawTab : "macro";
  return (
    <Layout>
      <SEOHead
        title="Dashboards — Macro, Markets & Funds"
        description="Dated economic and market indicators with charts, reporting periods and sources. Explore SERNET’s Macro and Markets dashboards."
        path="/dashboards"
      />
      <header className="border-b border-border bg-hero">
        <div className="container-sernet py-8 md:py-10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-5">
            <Link to="/">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span>Resources</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">Dashboards</span>
          </div>
          <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-widest">
            <BarChart3 className="h-4 w-4" />
            Data into perspective
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3">
            Dashboards
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl">
            The numbers that matter. The context to understand them.
            <br className="hidden sm:block" /> Explore India’s economy, markets
            and investment funds—dated and sourced.
          </p>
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
              {item.key === "funds" && (
                <span className="text-[10px] rounded bg-muted px-1.5 py-0.5 hidden sm:inline">
                  Next
                </span>
              )}
            </Link>
          ))}
        </div>
      </nav>
      <div className="container-sernet section-padding">
        {tab === "macro" ? (
          <MacroDashboard />
        ) : tab === "markets" ? (
          <MarketsDashboard />
        ) : (
          <section className="rounded-lg border border-border bg-card p-6 md:p-10 max-w-3xl">
            <p className="text-xs uppercase tracking-widest text-primary font-semibold">
              Next phase · not yet active
            </p>
            <h2 className="text-2xl font-semibold mt-3">
              Funds — Mutual Funds & SIF
            </h2>
            <p className="text-muted-foreground mt-3">
              The initial Funds dashboard will focus on industry AUM, net flows,
              SIP contributions, folios and available SIF statistics. PMS and
              AIF are outside the first phase.
            </p>
            <p className="text-sm text-muted-foreground mt-3">
              Macro and Markets are available for review. No sample or
              unverified figures are displayed here.
            </p>
            <Link
              to="/dashboards"
              search={{ tab: "macro" }}
              className="inline-flex items-center gap-2 text-primary mt-6"
            >
              Explore the Macro dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        )}
      </div>
    </Layout>
  );
}
