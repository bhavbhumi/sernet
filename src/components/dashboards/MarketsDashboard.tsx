import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, getRouteApi, useHydrated } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowUpRight, Clock3, ChevronDown } from "lucide-react";
import {
  DashboardTileContent,
  DashboardChangeNote,
} from "./DashboardPrimitives";
import { dashboardTileClass } from "@/lib/dashboardPresentation";
import {
  marketAsset,
  marketView,
  marketViews,
  marketContext,
  marketComparison,
  comparisonGroups,
  type MarketAsset,
} from "@/lib/marketsWorkspace";
import {
  currencyHistory,
  currencies,
  recentHistory,
  rebaseSeries,
  crossRateHistory,
  marketsDashboardQuery,
  marketChange,
  periodChange,
} from "@/lib/marketsDashboard";
import { latestObservation, type MacroObservation } from "@/lib/macroDashboard";
import {
  sectorMetrics,
  cashMetrics,
  foMetrics,
  debtMetrics,
  oisMetrics,
  commodityMetrics,
  crossPairs,
  groups,
  name,
  number,
  assetKeys,
  representative,
  frequency,
  tableGroups,
  viewMetrics,
  overviewMetrics,
  displayUnit,
  signed,
} from "@/lib/marketsPresentation";
import {
  Metric,
  QuarterValues,
  Sources,
  YieldCurve,
  SectorHeatmap,
  CrossPairs,
  Pending,
  Chart,
  FlowBars,
  MarketOverviewValues,
} from "./MarketsVisuals";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
const route = getRouteApi("/dashboards");
function changeNote(
  rows: MacroObservation[],
  metric: string,
  asset: MarketAsset,
) {
  const change = marketChange(rows, metric);
  const latest = latestObservation(rows, metric);
  if (!change || !latest)
    return "Two comparable stored periods are needed before describing a change. Missing history is not treated as unchanged.";
  const word =
    change.value > 0
      ? "increased"
      : change.value < 0
        ? "decreased"
        : "was unchanged";
  const context =
    asset === "currency"
      ? `The INR-per-currency quote ${change.value > 0 ? "indicates a weaker rupee" : change.value < 0 ? "indicates a stronger rupee" : "shows no change in the reference quote"} over these dates, not an investment return.`
      : metric.includes("_net")
        ? "This compares sampled daily net flows, not weekly cumulative buying."
        : asset === "debt"
          ? "This is an observed rate comparison; it does not imply the same change in borrowing costs."
          : asset === "property"
            ? "Housing prices and financing growth have different reporting frequencies; no market-wide return is inferred."
            : asset === "commodity"
              ? "Read this reference in its stated units and frequency, separately from futures-contract performance."
              : "The selected series does not by itself establish participation, capital flows or future performance.";
  return `${name(metric)} ${word} between ${change.previous} and ${latest.period_label}. ${context}`;
}
function ComparisonChanges({
  rows,
  metrics,
}: {
  rows: MacroObservation[];
  metrics: string[];
}) {
  const items = metrics.flatMap((metric) => {
    const change = periodChange(rows, metric);
    return change ? [{ metric, change }] : [];
  });
  if (!items.length) return null;
  return (
    <section
      className="mt-4 rounded-md border border-border bg-muted/20 p-3"
      aria-label="Start-to-end comparison changes"
      data-testid="market-comparison-summary"
    >
      <h3 className="text-xs font-semibold">Start-to-end change</h3>
      <p className="mt-1 text-[11px] text-muted-foreground">
        First and last matched observations in the selected period; rebased
        index changes are not total returns.
      </p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {items.map(({ metric, change }) => (
          <div
            key={metric}
            className="rounded-md border border-border bg-card p-2"
          >
            <dt className="text-[11px] text-muted-foreground">
              {name(metric)}
            </dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums">
              {signed(change.value)}%
            </dd>
            <dd className="mt-1 text-[10px] text-muted-foreground">
              {change.from} → {change.to}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function MarketsDashboard() {
  const { data: stored } = useSuspenseQuery(marketsDashboardQuery);
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const hydrated = useHydrated();
  const asset = marketAsset(search.dimension);
  const view = asset ? marketView(asset, search.view) : "Overview";
  useEffect(() => {
    const legacy = marketAsset(window.location.hash.slice(1));
    if (!search.dimension && legacy)
      void navigate({
        search: (prev) => ({
          ...prev,
          tab: "markets",
          dimension: legacy,
          view: "Overview",
        }),
        replace: true,
      });
  }, [search.dimension, navigate]);
  const fx = currencies.flatMap((c) =>
    currencyHistory(stored, c, "market_ecb_weekly", "fx_weekly"),
  );
  const rows = [...stored, ...fx];
  const all: Record<MarketAsset, MacroObservation[]> = {
    equity: recentHistory(
      rows.filter((r) =>
        [
          ...cashMetrics,
          ...foMetrics,
          ...sectorMetrics,
          "market_fii_net",
          "market_dii_net",
        ].includes(r.metric),
      ),
      13,
    ),
    debt: recentHistory(
      rows.filter((r) => [...debtMetrics, ...oisMetrics].includes(r.metric)),
      13,
    ),
    commodity: rows.filter((r) => commodityMetrics.includes(r.metric)),
    currency: recentHistory(fx, 13),
    property: recentHistory(
      rows.filter((r) => r.metric.startsWith("market_re_")),
      13,
    ),
  };
  const mode = search.view === "currency" ? "currency" : "equity";
  const compareMetrics = search.chart
    ?.split(",")
    .filter((m) =>
      (comparisonGroups[mode] as readonly string[]).includes(m),
    ) ?? [...comparisonGroups[mode]];
  const since = search.period === "month" ? "2026-12-01" : "";
  const compared = marketComparison(rows, mode, compareMetrics, since);
  const link = (dimension: string, view = "Overview", chart?: string) => ({
    tab: "markets",
    dimension,
    view,
    ...(chart ? { chart } : {}),
  });
  const tile = (key: MarketAsset) => {
    const group = groups[assetKeys.indexOf(key)]!;
    const metrics = overviewMetrics[key];
    const current = latestObservation(rows, representative[key]);
    const label =
      key === "equity"
        ? "NSE NIFTY 50 & BSE SENSEX · official closing values"
        : key === "commodity"
          ? "World Bank groups (no exchange) · EIA Brent · World Bank monthly references"
          : key === "currency"
            ? "Five ECB-derived INR references · JPY per 100 yen"
            : group.label;
    const period =
      key === "commodity"
        ? "Mixed frequencies · dates and sources inside"
        : current
          ? `${current.period_label} · ${frequency(representative[key])}`
          : "Awaiting verified source";
    return (
      <Link
        key={key}
        to="/dashboards"
        search={link(key)}
        className={`${dashboardTileClass} mb-4 block w-full break-inside-avoid`}
      >
        <DashboardTileContent
          icon={group.icon}
          title={group.title}
          value={
            <MarketOverviewValues
              rows={rows}
              metrics={metrics}
              showOrigins={key === "equity"}
              referenceStart={key === "commodity" ? "market_brent_weekly" : ""}
            />
          }
          valueClassName="text-base"
          label={label}
          period={period}
          change={
            key === "currency"
              ? "INR per foreign currency · a rising quote means rupee depreciation"
              : null
          }
        />
      </Link>
    );
  };
  const title = asset
    ? groups[assetKeys.indexOf(asset)]!.title
    : search.dimension === "comparison"
      ? "Market Comparison"
      : search.dimension === "developments"
        ? "Market Developments"
        : null;
  const metrics = asset ? viewMetrics(asset, view) : [];
  const selected = metrics.includes(search.chart ?? "")
    ? search.chart!
    : (metrics[0] ?? "");
  const available = asset ? all[asset] : [];
  const isOverview = !title;
  return (
    <div
      data-testid="markets-dashboard"
      aria-busy={!hydrated}
      className="min-w-0"
    >
      {isOverview ? (
        <>
          <div className="flex flex-wrap gap-3 items-start justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold">Markets at a glance</h2>
              <p className="text-xs text-muted-foreground mt-2 max-w-2xl">
                Five asset classes, dated reference observations. Different
                periods and units are not comparable investment returns.
              </p>
            </div>
            <span className="text-xs inline-flex items-center gap-2">
              <Clock3 className="w-4 h-4" />
              Verified observations · not live
            </span>
          </div>
          <div
            className="columns-1 gap-4 sm:columns-2 xl:columns-3"
            role="group"
            aria-label="Markets overview"
          >
            {assetKeys.map(tile)}
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mt-5">
            {[
              {
                key: "comparison",
                title: "Market Comparison",
                note: "Explore matched-date price indices or currency references; no cross-asset performance ranking.",
              },
              {
                key: "developments",
                title: "Market Developments",
                note: "Dated changes and educational connections across the five asset classes.",
              },
            ].map((item) => (
              <Link
                key={item.key}
                to="/dashboards"
                search={link(item.key)}
                className={dashboardTileClass}
              >
                <h3 className="text-sm font-semibold flex justify-between">
                  {item.title}
                  <ArrowUpRight className="w-4 h-4 text-primary" />
                </h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  {item.note}
                </p>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <div className="grid lg:grid-cols-[11rem_minmax(0,1fr)] gap-5">
          <aside className="min-w-0">
            <Link
              to="/dashboards"
              search={{ tab: "markets" }}
              className="inline-flex min-h-11 items-center text-xs text-primary"
            >
              ← Back to overview
            </Link>
            <div className="lg:hidden mt-2">
              <DropdownMenu>
                <DropdownMenuTrigger className="min-h-11 w-full flex justify-between items-center rounded-md border border-border px-3 text-xs">
                  Switch asset class
                  <ChevronDown className="w-4 h-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {assetKeys.map((key) => (
                    <DropdownMenuItem key={key} asChild>
                      <Link
                        to="/dashboards"
                        search={link(key)}
                        className="min-h-11"
                      >
                        {groups[assetKeys.indexOf(key)]!.title}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                  {["comparison", "developments"].map((key) => (
                    <DropdownMenuItem key={key} asChild>
                      <Link
                        to="/dashboards"
                        search={link(key)}
                        className="min-h-11"
                      >
                        {key === "comparison"
                          ? "Market Comparison"
                          : "Market Developments"}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <nav
              aria-label="Market asset classes"
              className="hidden lg:flex lg:sticky lg:top-36 lg:flex-col gap-2"
            >
              {assetKeys.map((key) => (
                <Link
                  key={key}
                  to="/dashboards"
                  search={link(key)}
                  aria-current={asset === key ? "page" : undefined}
                  className={`min-h-11 px-3 py-2 text-xs rounded-md border flex items-center ${asset === key ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary"}`}
                >
                  {groups[assetKeys.indexOf(key)]!.title}
                </Link>
              ))}
              {["comparison", "developments"].map((key) => (
                <Link
                  key={key}
                  to="/dashboards"
                  search={link(key)}
                  className="min-h-11 px-3 py-2 text-xs text-primary"
                >
                  {key === "comparison"
                    ? "Market Comparison"
                    : "Market Developments"}
                </Link>
              ))}
            </nav>
          </aside>
          <section
            aria-label="Market analytical workspace"
            className="min-w-0 rounded-lg border border-border bg-card p-3 sm:p-5"
          >
            <h2 className="text-xl font-semibold">{title}</h2>
            {asset ? (
              <>
                <nav
                  aria-label="Asset analytical views"
                  className="flex flex-wrap gap-1 mt-4 border-b border-border pb-3"
                >
                  {marketViews[asset].map((v) => (
                    <Link
                      key={v}
                      to="/dashboards"
                      search={link(asset, v)}
                      aria-current={view === v ? "page" : undefined}
                      className={`min-h-11 px-3 py-2 text-xs rounded-md flex items-center ${view === v ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-muted-foreground"}`}
                    >
                      {v}
                    </Link>
                  ))}
                </nav>
                {view === "Context" ? (
                  <>
                    <DashboardChangeNote>
                      {changeNote(available, representative[asset], asset)}
                    </DashboardChangeNote>
                    <h3 className="mt-5 text-sm font-semibold">
                      Connected markets
                    </h3>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Educational relationships, not a predictive model or
                      evidence of causation.
                    </p>
                    <div className="flex flex-wrap gap-3 mt-4">
                      <Link
                        to="/dashboards"
                        search={{
                          tab: "macro",
                          dimension: marketContext[asset].dimension,
                          view: "Overview",
                        }}
                        className="text-xs text-primary underline min-h-11"
                      >
                        Macro · {marketContext[asset].title}
                      </Link>
                      {(asset === "equity" || asset === "debt") && (
                        <Link
                          to="/dashboards"
                          search={{ tab: "funds" }}
                          className="text-xs text-primary underline min-h-11"
                        >
                          Funds · industry flows and participation
                        </Link>
                      )}
                      <Link
                        to="/insights/collections/$slug"
                        params={{
                          slug:
                            asset === "debt"
                              ? "rbi-monetary-policy-and-mpc-minutes"
                              : asset === "commodity"
                                ? "india-inflation-monitor"
                                : asset === "currency"
                                  ? "india-trade-and-external-balance"
                                  : "india-growth-monitor",
                        }}
                        className="text-xs text-primary underline min-h-11"
                      >
                        Related SERNET Insights
                      </Link>
                    </div>
                    <p className="text-xs text-muted-foreground mt-3">
                      Fund-industry subscriptions and redemptions differ from
                      exchange institutional cash-market net flows.
                    </p>
                    {asset === "property" && (
                      <Link
                        to="/dashboards"
                        search={{
                          tab: "macro",
                          dimension: "policy",
                          view: "Overview",
                        }}
                        className="inline-flex mt-4 text-xs text-primary underline"
                      >
                        Monetary conditions
                      </Link>
                    )}
                  </>
                ) : view === "Data & Sources" ? (
                  <>
                    <p className="mt-4 text-xs text-muted-foreground">
                      Every dated history and original source remains accessible
                      here. Expand a table to inspect the reporting periods,
                      units and evidence.
                    </p>
                    {tableGroups[asset].map((table) => (
                      <details
                        key={table.title}
                        className="border-b border-border py-3"
                      >
                        <summary className="cursor-pointer min-h-11 flex items-center text-sm font-medium">
                          {table.title}
                        </summary>
                        <QuarterValues
                          rows={available}
                          title={table.title}
                          metrics={table.metrics}
                        />
                      </details>
                    ))}
                    {asset === "currency" && <CrossPairs rows={stored} />}
                    <Sources
                      rows={available}
                      title={
                        asset === "currency"
                          ? "Derived weekly quotes & sources"
                          : "Data & sources"
                      }
                    />
                    {asset === "currency" && (
                      <Sources
                        rows={stored.filter((r) =>
                          r.metric.startsWith("market_ecb_weekly_"),
                        )}
                        title="Original weekly ECB observations"
                      />
                    )}
                    {asset === "currency" && (
                      <Sources
                        rows={stored.filter(
                          (r) =>
                            r.metric.startsWith("market_ecb_") &&
                            !r.metric.startsWith("market_ecb_weekly_"),
                        )}
                        title="Original monthly ECB observations"
                      />
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                      {marketContext[asset].note}
                    </p>
                    {asset === "equity" && view === "Derivatives" && (
                      <p className="mt-3 text-xs text-muted-foreground">
                        NIFTY futures use the December 2026 expiry throughout.
                        Volume is in million contracts; open interest is in
                        million underlying units. These are end-of-day
                        snapshots, not weekly aggregates. Contract and
                        methodology evidence is retained under Data & Sources.
                      </p>
                    )}
                    {view === "Overview" ? (
                      <>
                        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-4">
                          {metrics.map((metric) => (
                            <Metric
                              key={metric}
                              rows={available}
                              metric={metric}
                              compact={
                                asset === "commodity" || asset === "property"
                              }
                            />
                          ))}
                        </div>
                        <Chart
                          rows={available}
                          metrics={[representative[asset]]}
                          title={`${name(representative[asset])} · dated history`}
                        />
                      </>
                    ) : asset === "debt" && view === "Yield Structure" ? (
                      <YieldCurve rows={available} />
                    ) : asset === "equity" && view === "Institutional Flows" ? (
                      <>
                        <FlowBars
                          rows={available.filter((r) =>
                            metrics.includes(r.metric),
                          )}
                        />
                        <Chart
                          rows={available}
                          metrics={metrics}
                          title="FII/FPI and DII net flows · quarter weekly observations"
                          zeroBase
                        />
                      </>
                    ) : asset === "currency" && view === "Cross Pairs" ? (
                      <>
                        <CrossPairs rows={stored} />
                        <div className="flex flex-wrap gap-2 mt-4">
                          {crossPairs.map((pair) => (
                            <Link
                              key={`${pair.base}_${pair.quote}`}
                              to="/dashboards"
                              search={link(
                                asset,
                                view,
                                `fx_cross_${pair.base}_${pair.quote}`,
                              )}
                              className="min-h-11 border rounded-md px-3 py-2 text-xs"
                            >
                              {pair.base} / {pair.quote}
                            </Link>
                          ))}
                        </div>
                        {(() => {
                          const pair =
                            crossPairs.find(
                              (p) =>
                                `fx_cross_${p.base}_${p.quote}` ===
                                search.chart,
                            ) ?? crossPairs[0]!;
                          return (
                            <Chart
                              rows={crossRateHistory(
                                stored,
                                pair.base,
                                pair.quote,
                              )}
                              title={`${pair.base} / ${pair.quote} · derived reference history`}
                            />
                          );
                        })()}
                      </>
                    ) : asset === "currency" && view === "Comparison" ? (
                      <>
                        <Chart
                          rows={marketComparison(rows, "currency", [
                            ...comparisonGroups.currency,
                          ])}
                          title="Currency comparison · matched dates, common base 100"
                        />
                        <p className="text-xs text-muted-foreground mt-3">
                          Relative quote movements, not currency investment
                          returns. All series begin on their first common
                          observed date.
                        </p>
                      </>
                    ) : (
                      <>
                        {asset === "equity" &&
                          view === "Sector Performance" && (
                            <SectorHeatmap
                              rows={(() => {
                                const dates = [
                                  ...new Set(
                                    available
                                      .filter(
                                        (r) => r.metric === sectorMetrics[0],
                                      )
                                      .map((r) => r.period_end),
                                  ),
                                ].filter((date) =>
                                  sectorMetrics.every((m) =>
                                    available.some(
                                      (r) =>
                                        r.metric === m && r.period_end === date,
                                    ),
                                  ),
                                );
                                return available.filter(
                                  (r) =>
                                    sectorMetrics.includes(
                                      r.metric as (typeof sectorMetrics)[number],
                                    ) && dates.includes(r.period_end),
                                );
                              })()}
                            />
                          )}
                        {asset === "currency" && (
                          <div className="grid sm:grid-cols-2 gap-2 mt-4">
                            {currencies.map((c, i) => (
                              <Link
                                key={c}
                                to="/dashboards"
                                search={link(asset, view, `fx_weekly_${c}`)}
                                className="min-h-11 border border-border rounded-md p-3 hover:border-primary"
                              >
                                <span className="text-sm">
                                  {["🇺🇸", "🇪🇺", "🇬🇧", "🇯🇵", "🇨🇭"][i]} {c}
                                  {c === "JPY" ? " · 100 yen" : ""}
                                </span>
                                <Metric
                                  rows={available}
                                  metric={`fx_weekly_${c}`}
                                />
                              </Link>
                            ))}
                          </div>
                        )}
                        <div
                          aria-label="Chart indicators"
                          className="flex flex-wrap gap-2 mt-4"
                        >
                          {metrics.map((metric) => (
                            <Link
                              key={metric}
                              to="/dashboards"
                              search={link(asset, view, metric)}
                              aria-current={
                                selected === metric ? "true" : undefined
                              }
                              className={`min-h-11 px-3 py-2 rounded-md border text-xs flex items-center ${selected === metric ? "border-primary bg-primary/5 text-primary" : "border-border"}`}
                            >
                              {name(metric)}
                            </Link>
                          ))}
                        </div>
                        <Chart
                          rows={available}
                          metrics={[selected]}
                          title={`${name(selected)} · dated history`}
                        />
                        {asset === "equity" && view === "Indices" && (
                          <Chart
                            rows={marketComparison(rows, "equity", cashMetrics)}
                            title="Cash indices · matched-date price indices, base 100"
                          />
                        )}
                        {asset === "equity" &&
                          view === "Sector Performance" && (
                            <Chart
                              rows={rebaseSeries(
                                sectorMetrics.map((m) =>
                                  available.filter((r) => r.metric === m),
                                ),
                              )}
                              title="Sector performance · common observation base = 100"
                            />
                          )}
                        {asset === "debt" && view === "Interest Rates" && (
                          <Chart
                            rows={available}
                            metrics={["market_gsec10", "market_tbill91"]}
                            title="Short and long rates · quarter weekly observations"
                          />
                        )}
                        {asset === "debt" && view === "OIS Swaps" && (
                          <Chart
                            rows={available}
                            metrics={oisMetrics}
                            title="MIBOR-OIS · monthly average history"
                          />
                        )}
                        <details className="mt-4">
                          <summary className="cursor-pointer min-h-11 text-xs text-primary flex items-center">
                            Selected history & source evidence
                          </summary>
                          <QuarterValues
                            rows={available}
                            metrics={[selected]}
                            title={`${name(selected)} · observations`}
                          />
                          <Sources rows={available} metrics={[selected]} />
                        </details>
                      </>
                    )}
                    <DashboardChangeNote>
                      {changeNote(
                        available,
                        selected || representative[asset],
                        asset,
                      )}
                    </DashboardChangeNote>
                  </>
                )}
                <div className="border-t border-border mt-5 pt-4">
                  <h3 className="text-xs font-semibold">In perspective</h3>
                  <p className="text-xs leading-relaxed mt-2 text-muted-foreground">
                    {marketContext[asset].note}
                  </p>
                </div>
                <Pending>{marketContext[asset].pending}</Pending>
              </>
            ) : search.dimension === "comparison" ? (
              <>
                <p className="mt-3 text-xs text-muted-foreground">
                  Compare like-for-like series on matched observation dates.
                  Equity price indices exclude dividends; currency quotes are
                  references, not total investment returns. Rates and
                  mixed-frequency assets are not ranked together.
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {["equity", "currency"].map((m) => (
                    <Link
                      key={m}
                      to="/dashboards"
                      search={{
                        ...link("comparison", m),
                        period: search.period,
                      }}
                      className={`min-h-11 px-3 py-2 border rounded-md text-xs ${mode === m ? "border-primary text-primary" : "border-border"}`}
                    >
                      {m === "equity"
                        ? "Equity price indices"
                        : "INR currency quotes"}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {["quarter", "month"].map((period) => (
                    <Link
                      key={period}
                      to="/dashboards"
                      search={{
                        ...link("comparison", mode, compareMetrics.join(",")),
                        period,
                      }}
                      className="min-h-11 border rounded-md px-3 py-2 text-xs"
                    >
                      {period === "quarter"
                        ? "Full displayed quarter"
                        : "December observations"}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {comparisonGroups[mode].map((m) => (
                    <Link
                      key={m}
                      to="/dashboards"
                      search={{
                        ...link(
                          "comparison",
                          mode,
                          (compareMetrics.includes(m)
                            ? compareMetrics.filter((x) => x !== m)
                            : [...compareMetrics, m]
                          ).join(","),
                        ),
                        period: search.period,
                      }}
                      aria-current={
                        compareMetrics.includes(m) ? "true" : undefined
                      }
                      className={`min-h-11 border rounded-md px-3 py-2 text-xs ${compareMetrics.includes(m) ? "border-primary text-primary" : "border-border"}`}
                    >
                      {name(m)}
                    </Link>
                  ))}
                </div>
                {compared.length ? (
                  <>
                    <Chart
                      rows={compared}
                      title="Matched-date comparison · common base 100"
                    />
                    <ComparisonChanges
                      rows={compared}
                      metrics={compareMetrics}
                    />
                    <details className="mt-4">
                      <summary className="cursor-pointer min-h-11 text-xs text-primary flex items-center">
                        View comparison data
                      </summary>
                      <QuarterValues
                        rows={compared}
                        title="Comparison · common base 100"
                      />
                    </details>
                  </>
                ) : (
                  <Pending>
                    Select at least two compatible indicators with two common
                    dates. No missing values are interpolated.
                  </Pending>
                )}
                <p className="mt-4 text-xs text-muted-foreground">
                  Base: {compared[0]?.period_end ?? "pending"}. Latest common
                  date:{" "}
                  {[...new Set(compared.map((r) => r.period_end))]
                    .sort()
                    .pop() ?? "pending"}
                  . Source evidence remains in each asset’s Data & Sources view.
                </p>
              </>
            ) : (
              <>
                <p className="text-xs text-muted-foreground mt-3">
                  Individual market references at their actual frequencies—not a
                  common-period ranking or asset-allocation signal.
                </p>
                {assetKeys.map((key) => (
                  <section
                    key={key}
                    className="mt-5 border-t border-border pt-4"
                  >
                    <h3 className="text-sm font-semibold">
                      {groups[assetKeys.indexOf(key)]!.title}
                    </h3>
                    <Metric
                      rows={all[key]}
                      metric={representative[key]}
                      compact={key === "commodity" || key === "property"}
                    />
                    <DashboardChangeNote>
                      {changeNote(all[key], representative[key], key)}
                    </DashboardChangeNote>
                    <Link
                      to="/dashboards"
                      search={link(key, "Context")}
                      className="inline-flex min-h-11 items-center text-xs text-primary"
                    >
                      Explore context →
                    </Link>
                  </section>
                ))}
              </>
            )}
          </section>
        </div>
      )}
      <details className="mt-6 border-t border-border pt-4">
        <summary className="cursor-pointer text-xs min-h-11 flex items-center font-medium">
          Coverage & update policy
        </summary>
        <p className="text-xs text-muted-foreground leading-relaxed mt-3">
          Q4 2026 weekly observations through 24 December where available; debt,
          monthly and quarterly datasets keep their original dates. A weekly
          educational refresh is the preferred target, not an automated promise.
          Collection policy and one coordinated task remain deferred. Missing
          data is never zero-filled. For investor education, not investment
          advice. Routine articles remain unchanged.
        </p>
      </details>
    </div>
  );
}
