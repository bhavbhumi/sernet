import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link, useHydrated } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Layers3,
  Wallet,
} from "lucide-react";
import { lazy, Suspense, type ReactNode } from "react";
import {
  name,
  formatMetric,
  colors,
  number,
  signed,
  formatSignedMetric,
  fundSubcategories,
} from "@/lib/fundsPresentation";
import { DashboardChangeNote, DashboardTrendIcon } from "./DashboardPrimitives";
import {
  dashboardTileClass,
  dashboardDirectionClass,
  dashboardDirectionColor,
  dashboardFullDate,
  dashboardPeriodLabel,
} from "@/lib/dashboardPresentation";
import { SystematicPlanFlows } from "./SystematicPlanFlows";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  categoryShare,
  fundComposition,
  fundMonthlyInsight,
  equityFlowInsight,
  sipParticipation,
  fundViews,
  fundsChange,
  fundsDashboardQuery,
  fundsPeriodChange,
} from "@/lib/fundsDashboard";
import { latestObservation, type MacroObservation } from "@/lib/macroDashboard";

const mfMetrics = [
  "mf_aum",
  "mf_aaum",
  "mf_net_flow",
  "mf_schemes",
  "mf_folios",
];
const mfCategoryMetrics = [
  "mf_equity_aum",
  "mf_debt_aum",
  "mf_hybrid_aum",
  "mf_index_aum",
  "mf_etf_aum",
];
const mfFlowMetrics = [
  "mf_equity_flow",
  "mf_debt_flow",
  "mf_hybrid_flow",
  "mf_index_flow",
  "mf_etf_flow",
];
const mfSubcategoryMetrics = fundSubcategories.flatMap(({ prefix }) => [
  `${prefix}_aum`,
  `${prefix}_flow`,
  `${prefix}_folios`,
]);
const mfSubcategoryFlowMetrics = [
  "mf_eq_large_cap_flow",
  "mf_eq_large_mid_cap_flow",
  "mf_eq_mid_cap_flow",
  "mf_eq_small_cap_flow",
  "mf_eq_flexi_cap_flow",
  "mf_eq_multi_cap_flow",
];
const sipMetrics = [
  "sip_contribution",
  "sip_aum",
  "sip_accounts",
  "sip_contributing_accounts",
  "sip_new",
  "sip_discontinued",
];
const sifMetrics = ["sif_aum", "sif_net_flow", "sif_schemes", "sif_folios"];
const sifStrategyMetrics = ["sif_equity_aum", "sif_hybrid_aum", "sif_debt_aum"];
function Trend({ rows, metric }: { rows: MacroObservation[]; metric: string }) {
  const change = fundsChange(rows, metric);
  return (
    <p
      className={`mt-2 inline-flex items-start gap-1.5 text-xs ${dashboardDirectionClass(change?.value ?? 0)}`}
    >
      {change && <DashboardTrendIcon value={change.value} />}
      <span>
        {change
          ? `${change.direction}${Math.abs(change.value) > 0.000001 ? ` ${number(Math.abs(change.value), change.unit)} ${change.unit}` : ""} vs ${change.previous}`
          : "Comparison awaiting verified history"}
      </span>
    </p>
  );
}

function Metric({
  rows,
  metric,
}: {
  rows: MacroObservation[];
  metric: string;
}) {
  const current = latestObservation(rows, metric);
  return (
    <div className="min-w-0 border border-border rounded-md p-3 bg-background/60">
      <p className="text-xs text-muted-foreground">{name(metric)}</p>
      <p className="text-xl font-semibold mt-2 tabular-nums break-words">
        {formatMetric(current)}
      </p>
      <Trend rows={rows} metric={metric} />
      <p className="text-[11px] text-muted-foreground mt-2">
        {current?.period_label ?? "Awaiting verified data"}
      </p>
    </div>
  );
}

const History = lazy(() => import("./FundsHistory"));
const Portfolios = lazy(() => import("./FundPortfolioWorkspace"));

function DataTable({
  rows,
  metrics,
  title,
  unit,
}: {
  rows: MacroObservation[];
  metrics: string[];
  title: string;
  unit?: string;
}) {
  const selectedRows = rows.filter((row) => metrics.includes(row.metric));
  const dates = [...new Set(selectedRows.map((row) => row.period_end))].sort();
  if (!dates.length) return null;
  return (
    <details className="mt-5">
      <summary className="text-xs cursor-pointer py-2">
        View data · {title}
      </summary>
      <section aria-label={title} className="md:hidden space-y-3">
        <h4 className="text-sm font-medium">{title}</h4>
        {unit && <p className="text-[11px] text-muted-foreground">{unit}</p>}
        {metrics.map((metric) => {
          const history = selectedRows
            .filter((row) => row.metric === metric)
            .sort((a, b) => a.period_end.localeCompare(b.period_end));
          return (
            <div key={metric} className="border border-border rounded-md">
              <div className="p-3 border-b border-border bg-muted/30">
                <p className="text-xs font-medium">{name(metric)}</p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {history[history.length - 1]?.unit}
                </p>
              </div>
              <dl className="p-3">
                {dates.map((date) => {
                  const observation = history.find(
                    (row) => row.period_end === date,
                  );
                  return (
                    <div
                      key={date}
                      className="flex justify-between gap-3 py-2 border-b border-border/50 last:border-0"
                    >
                      <dt className="text-[11px] text-muted-foreground">
                        {date}
                      </dt>
                      <dd className="text-sm font-semibold tabular-nums">
                        {observation
                          ? number(observation.value, observation.unit)
                          : "—"}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          );
        })}
      </section>
      <div className="hidden md:block overflow-x-auto border border-border rounded-md">
        <table className="w-full min-w-[720px] text-xs">
          <caption className="text-left text-sm font-medium p-3 pb-2">
            {title}
            {unit && (
              <span className="block text-[11px] font-normal text-muted-foreground mt-1">
                {unit}
              </span>
            )}
          </caption>
          <thead>
            <tr className="border-y border-border bg-muted/30">
              <th className="text-left p-2 font-medium whitespace-nowrap">
                Month
              </th>
              {metrics.map((metric) => {
                const latest = selectedRows
                  .filter((row) => row.metric === metric)
                  .sort((a, b) => b.period_end.localeCompare(a.period_end))[0];
                return (
                  <th key={metric} className="text-right p-2 font-medium">
                    {name(metric)}
                    <span className="block text-[10px] font-normal text-muted-foreground mt-1">
                      {latest?.unit}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {dates.map((date) => (
              <tr
                key={date}
                className="border-b border-border/60 last:border-0"
              >
                <th className="text-left p-2 font-medium whitespace-nowrap">
                  {date}
                </th>
                {metrics.map((metric) => {
                  const observation = selectedRows.find(
                    (row) => row.metric === metric && row.period_end === date,
                  );
                  return (
                    <td
                      key={metric}
                      className="text-right p-2 tabular-nums whitespace-nowrap"
                    >
                      {observation
                        ? number(observation.value, observation.unit)
                        : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Sources({
  rows,
  open = false,
}: {
  rows: MacroObservation[];
  open?: boolean;
}) {
  const selectedRows = [...rows].sort(
    (a, b) =>
      a.metric.localeCompare(b.metric) ||
      b.period_end.localeCompare(a.period_end),
  );
  return (
    <details open={open} className="mt-5 border-t border-border pt-3">
      <summary className="text-xs font-medium cursor-pointer min-h-8">
        Data & sources
      </summary>
      <div className="overflow-x-auto mt-3">
        <table className="w-full text-xs">
          <caption className="text-left text-muted-foreground mb-3">
            Dated AMFI observations · published units retained
          </caption>
          <thead>
            <tr className="border-b border-border">
              {[
                "Indicator",
                "Observation",
                "Value / unit",
                "Release / verified",
                "Source",
              ].map((heading) => (
                <th key={heading} className="text-left p-2 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {selectedRows.map((row) => (
              <tr
                key={`${row.metric}-${row.period_end}`}
                className="border-b border-border/60"
              >
                <td className="p-2">
                  {name(row.metric)}
                  <p className="text-muted-foreground mt-1">{row.note}</p>
                </td>
                <td className="p-2 whitespace-nowrap">
                  {dashboardPeriodLabel(row.period_label)}
                </td>
                <td className="p-2">
                  {number(row.value, row.unit)} {row.unit}
                </td>
                <td className="p-2 whitespace-nowrap">
                  {dashboardFullDate(row.release_date)}
                  <br />
                  Verified {dashboardFullDate(row.verified_on)}
                </td>
                <td className="p-2">
                  <a
                    href={row.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline inline-flex items-center gap-1"
                  >
                    {row.source_name}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Pending({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border p-4 mt-4 text-xs leading-relaxed text-muted-foreground">
      <span className="font-semibold text-foreground">Coverage pending. </span>
      {children}
    </div>
  );
}

function CategoryBreakdown({ rows }: { rows: MacroObservation[] }) {
  const categories = [
    { label: "Equity", aum: "mf_equity_aum", flow: "mf_equity_flow" },
    { label: "Debt", aum: "mf_debt_aum", flow: "mf_debt_flow" },
    { label: "Hybrid", aum: "mf_hybrid_aum", flow: "mf_hybrid_flow" },
    { label: "Index funds", aum: "mf_index_aum", flow: "mf_index_flow" },
    { label: "ETFs", aum: "mf_etf_aum", flow: "mf_etf_flow" },
  ];
  return (
    <div className="overflow-x-auto border border-border rounded-md mt-4">
      <table className="w-full min-w-[720px] text-xs">
        <caption className="text-left text-muted-foreground p-3">
          Latest month · selected open-ended categories; these rows are not a
          complete allocation of industry AUM.
        </caption>
        <thead>
          <tr className="border-y border-border bg-muted/30">
            {[
              "Category",
              "AUM",
              "Net flow",
              "Share of industry AUM",
              "History change",
            ].map((heading) => (
              <th key={heading} className="text-left p-2 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => {
            const aum = latestObservation(rows, category.aum);
            const flow = latestObservation(rows, category.flow);
            const share = categoryShare(rows, category.aum);
            const period = fundsPeriodChange(rows, category.aum);
            return (
              <tr
                key={category.label}
                className="border-b border-border/60 last:border-0"
              >
                <th className="text-left p-2 font-medium">{category.label}</th>
                <td className="p-2 tabular-nums">{formatMetric(aum)}</td>
                <td
                  className={`p-2 tabular-nums ${dashboardDirectionClass(flow?.value ?? 0)}`}
                >
                  {formatMetric(flow)}
                </td>
                <td className="p-2 tabular-nums">
                  {share === null ? "—" : `${share.toFixed(2)}%`}
                </td>
                <td
                  className={`p-2 tabular-nums ${dashboardDirectionClass(period?.value ?? 0)}`}
                >
                  {period ? `${signed(period.value)}%` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SubcategoryBreakdown({ rows }: { rows: MacroObservation[] }) {
  const categories = fundSubcategories
    .map((category) => {
      const aumMetric = `${category.prefix}_aum`;
      const aum = latestObservation(rows, aumMetric);
      const flow = latestObservation(rows, `${category.prefix}_flow`);
      const folios = latestObservation(rows, `${category.prefix}_folios`);
      const change = fundsChange(rows, aumMetric);
      return { category, aum, flow, folios, change };
    })
    .filter(({ aum, flow, folios }) => aum || flow || folios);
  const description =
    "Latest available AMFI month · subcategory AUM, net flows and folios. Value/Contra, Sectoral/Thematic and Equity/Silver ETF histories begin Aug 2026; older combined classifications are not spliced.";
  return (
    <div className="mt-4">
      <p className="text-xs text-muted-foreground mb-3">{description}</p>
      <div className="grid gap-3 md:hidden">
        {categories.map(({ category, aum, flow, folios, change }) => (
          <article
            key={category.prefix}
            className="rounded-md border border-border p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-sm font-medium">{category.label}</h4>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {aum?.period_label ?? flow?.period_label ?? "—"}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
              <div>
                <dt className="text-muted-foreground">AUM</dt>
                <dd className="mt-1 tabular-nums">{formatMetric(aum)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Net flow</dt>
                <dd
                  className={`mt-1 tabular-nums ${dashboardDirectionClass(flow?.value ?? 0)}`}
                >
                  {formatSignedMetric(flow)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Folios</dt>
                <dd className="mt-1 tabular-nums">{formatMetric(folios)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">AUM vs previous</dt>
                <dd
                  className={`mt-1 tabular-nums ${dashboardDirectionClass(change?.value ?? 0)}`}
                >
                  {change ? `${signed(change.value)}%` : "—"}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <div className="hidden md:block overflow-x-auto border border-border rounded-md">
        <table className="w-full min-w-[860px] text-xs">
          <caption className="sr-only">{description}</caption>
          <thead>
            <tr className="border-y border-border bg-muted/30">
              {[
                "Category",
                "Month",
                "AUM",
                "Net flow",
                "Folios",
                "AUM vs previous",
              ].map((heading) => (
                <th key={heading} className="text-left p-2 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map(({ category, aum, flow, folios, change }) => (
              <tr
                key={category.prefix}
                className="border-b border-border/60 last:border-0"
              >
                <th className="text-left p-2 font-medium">{category.label}</th>
                <td className="p-2 whitespace-nowrap">
                  {aum?.period_label ?? flow?.period_label ?? "—"}
                </td>
                <td className="p-2 tabular-nums">{formatMetric(aum)}</td>
                <td
                  className={`p-2 tabular-nums ${dashboardDirectionClass(flow?.value ?? 0)}`}
                >
                  {formatSignedMetric(flow)}
                </td>
                <td className="p-2 tabular-nums">{formatMetric(folios)}</td>
                <td
                  className={`p-2 tabular-nums ${dashboardDirectionClass(change?.value ?? 0)}`}
                >
                  {change ? `${signed(change.value)}%` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SifBreakdown({ rows }: { rows: MacroObservation[] }) {
  const strategies = [
    { label: "Equity long-short", prefix: "sif_equity" },
    { label: "Hybrid long-short", prefix: "sif_hybrid" },
    { label: "Debt strategies", prefix: "sif_debt" },
  ];
  return (
    <div className="overflow-x-auto border border-border rounded-md mt-4">
      <table className="w-full min-w-[640px] text-xs">
        <caption className="text-left text-muted-foreground p-3">
          Latest AMFI SIF monthly report · strategy totals, not scheme rankings.
        </caption>
        <thead>
          <tr className="border-y border-border bg-muted/30">
            {["Strategy", "Schemes", "AUM", "Net flow", "Share of SIF AUM"].map(
              (heading) => (
                <th key={heading} className="text-left p-2 font-medium">
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {strategies.map((strategy) => {
            const aum = latestObservation(rows, `${strategy.prefix}_aum`);
            const flow = latestObservation(rows, `${strategy.prefix}_flow`);
            const schemes = latestObservation(
              rows,
              `${strategy.prefix}_schemes`,
            );
            const share = categoryShare(
              rows,
              `${strategy.prefix}_aum`,
              "sif_aum",
            );
            return (
              <tr
                key={strategy.label}
                className="border-b border-border/60 last:border-0"
              >
                <th className="text-left p-2 font-medium">{strategy.label}</th>
                <td className="p-2 tabular-nums">{formatMetric(schemes)}</td>
                <td className="p-2 tabular-nums">{formatMetric(aum)}</td>
                <td
                  className={`p-2 tabular-nums ${dashboardDirectionClass(flow?.value ?? 0)}`}
                >
                  {formatMetric(flow)}
                </td>
                <td className="p-2 tabular-nums">
                  {share === null ? "—" : `${share.toFixed(2)}%`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Composition({
  rows,
  metrics,
  totalMetric,
  title,
}: {
  rows: MacroObservation[];
  metrics: string[];
  totalMetric: string;
  title: string;
}) {
  const composition = fundComposition(rows, metrics, totalMetric);
  if (!composition)
    return (
      <Pending>
        Same-month composition awaits complete, non-overlapping components and a
        compatible industry total.
      </Pending>
    );
  const items = [
    ...composition.items,
    ...(composition.remainder > 0
      ? [
          {
            metric: "Other / not shown",
            value: composition.remainder,
            share: (composition.remainder / composition.total.value) * 100,
          },
        ]
      : []),
  ];
  return (
    <section className="mt-5" aria-label={title}>
      <h4 className="text-sm font-semibold">{title}</h4>
      <p className="text-xs text-muted-foreground mt-1">
        {composition.total.period_label} · share of{" "}
        {formatMetric(composition.total)}
      </p>
      <div
        className="flex h-5 overflow-hidden rounded-md mt-4"
        role="img"
        aria-label={items
          .map((item) => `${name(item.metric)} ${item.share.toFixed(2)}%`)
          .join("; ")}
      >
        {items.map((item, index) => (
          <div
            key={item.metric}
            style={{
              width: `${item.share}%`,
              background: colors[index % colors.length],
            }}
          >
            <span className="sr-only">
              {name(item.metric)}: {item.share.toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
      <dl className="mt-3 space-y-2">
        {items.map((item, index) => (
          <div key={item.metric} className="flex justify-between gap-3 text-xs">
            <dt className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ background: colors[index % colors.length] }}
              />
              {name(item.metric)}
            </dt>
            <dd className="tabular-nums">{item.share.toFixed(2)}%</dd>
          </div>
        ))}
      </dl>
      <p className="text-[11px] text-muted-foreground mt-3">
        Other / not shown is the arithmetic remainder of the stored total after
        the displayed categories, not an independently reported category. No
        MF/SIF aggregation.
      </p>
    </section>
  );
}
function FlowRadar({ rows }: { rows: MacroObservation[] }) {
  const search = route.useSearch();
  const periods = [
    ...new Set(
      rows
        .filter((row) => row.metric === "mf_net_flow")
        .map((row) => row.period_end),
    ),
  ]
    .sort()
    .reverse();
  const selectedPeriod = periods.includes(search.month ?? "")
    ? search.month!
    : periods[0];
  const total = rows.find(
    (row) => row.metric === "mf_net_flow" && row.period_end === selectedPeriod,
  );
  const selected = mfFlowMetrics.map((metric) =>
    rows.find(
      (row) =>
        row.metric === metric &&
        row.period_end === total?.period_end &&
        row.unit === total?.unit,
    ),
  );
  const max = Math.max(1, ...selected.map((row) => Math.abs(row?.value ?? 0)));
  return (
    <section aria-label="Capital Flow Radar" className="mt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold">Capital Flow Radar</h4>
          <p className="text-xs text-muted-foreground mt-1">
            {total?.period_label ?? "Pending"} · selected categories · ₹ crore
          </p>
        </div>
        {periods.length > 1 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-xs"
              aria-label="Select capital flow observation month"
            >
              {total?.period_label ?? "Select month"}
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {periods.map((period) => {
                const row = rows.find(
                  (item) =>
                    item.metric === "mf_net_flow" && item.period_end === period,
                );
                return (
                  <DropdownMenuItem key={period} asChild>
                    <Link
                      to="/dashboards"
                      search={{
                        tab: "funds",
                        dimension: "mutual-funds",
                        view: "Category Intelligence",
                        month: period,
                        ...(search.period ? { period: search.period } : {}),
                      }}
                    >
                      {row?.period_label ?? period}
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <div className="flex justify-between text-[11px] text-muted-foreground mt-4">
        <span>← Net outflow</span>
        <span>Net inflow →</span>
      </div>
      <div className="space-y-3 mt-3">
        {mfFlowMetrics.map((metric, index) => {
          const row = selected[index];
          return (
            <div key={metric}>
              <div className="flex justify-between gap-3 text-xs">
                <span>{name(metric)}</span>
                <span
                  className={`tabular-nums text-right ${dashboardDirectionClass(row?.value ?? 0)}`}
                >
                  {formatSignedMetric(row)}
                </span>
              </div>
              <div className="relative mt-1 h-4 bg-muted/40 rounded-sm">
                <span className="absolute inset-y-0 left-1/2 border-l border-foreground/40" />
                {row && row.value !== 0 && (
                  <span
                    className="absolute inset-y-0 rounded-sm"
                    style={{
                      backgroundColor: dashboardDirectionColor(row.value),
                      width: `${(Math.abs(row.value) / max) * 50}%`,
                      left:
                        row.value >= 0
                          ? "50%"
                          : `${50 - (Math.abs(row.value) / max) * 50}%`,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-foreground mt-3">
        Signed, zero-centred monthly flows. Green is inflow and red is outflow;
        reported zero is shown explicitly. Selected categories need not sum to
        industry net flows. Flows do not establish future returns.
      </p>
    </section>
  );
}

function SipParticipation({ rows }: { rows: MacroObservation[] }) {
  const outstanding = latestObservation(rows, "sip_accounts");
  const contributing = latestObservation(rows, "sip_contributing_accounts");
  const ratio = sipParticipation(rows);
  if (!outstanding || !contributing) return null;
  return (
    <section
      className="mt-5 rounded-md border border-border bg-muted/20 p-4"
      aria-label="SIP participation"
      data-testid="sip-participation"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-sm font-semibold">SIP participation</h4>
        <p className="text-[11px] text-muted-foreground">
          {outstanding.period_label}
        </p>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Contributing / outstanding accounts
        </p>
        <p className="text-2xl font-semibold tabular-nums">
          {ratio === null ? "Pending" : `${ratio.toFixed(1)}%`}
        </p>
      </div>
      <div
        className="mt-2 h-3 overflow-hidden rounded-sm bg-muted"
        role="meter"
        aria-label="Contributing SIP accounts as a share of outstanding SIP accounts"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ratio === null ? undefined : Number(ratio.toFixed(1))}
      >
        {ratio !== null && (
          <div
            className="h-full bg-primary"
            style={{ width: `${Math.max(0, Math.min(100, ratio))}%` }}
          />
        )}
      </div>
      <dl className="mt-4 grid gap-2 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] text-muted-foreground">
            Outstanding SIP accounts
          </dt>
          <dd className="mt-1 text-sm font-semibold tabular-nums">
            {formatMetric(outstanding)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">
            Contributing SIP accounts
          </dt>
          <dd className="mt-1 text-sm font-semibold tabular-nums">
            {formatMetric(contributing)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        Account counts are not unique investor counts. Completed plans are not
        necessarily investor withdrawals.
      </p>
    </section>
  );
}

function DevelopmentCard({
  title,
  children,
  search,
}: {
  title: string;
  children: ReactNode;
  search: { tab: string; dimension?: string; view?: string; chart?: string };
}) {
  return (
    <article className="editorial-card rounded-md p-4">
      <h3 className="editorial-card-title text-sm font-semibold">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {children}
      </p>
      <Link
        to="/dashboards"
        search={search}
        className="mt-3 inline-flex items-center gap-1 text-xs text-primary"
      >
        View related data{" "}
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      </Link>
    </article>
  );
}

const route = getRouteApi("/dashboards");
export function FundsDashboard() {
  const { data: rows } = useSuspenseQuery(fundsDashboardQuery);
  const search = route.useSearch();
  const hydrated = useHydrated();
  const family =
    search.dimension === "sif"
      ? "sif"
      : search.dimension === "mutual-funds"
        ? "mutual-funds"
        : null;
  const developments = search.dimension === "developments";
  const views: readonly string[] = family ? fundViews[family] : [];
  const view = views.includes(search.view ?? "") ? search.view! : "Overview";
  const plan = ["SIP", "SWP", "STP"].includes(search.chart ?? "")
    ? search.chart!
    : "SIP";
  const mf = rows.filter((row) => row.metric.startsWith("mf_"));
  const sip = rows.filter((row) => row.metric.startsWith("sip_"));
  const sif = rows.filter((row) => row.metric.startsWith("sif_"));
  const data = family === "sif" ? sif : [...mf, ...sip];
  const prefix = family === "sif" ? "sif" : "mf";
  const latest = latestObservation(rows, `${prefix}_aum`);
  const lastDate = latest?.period_end ?? "";
  const dates = [...new Set(data.map((row) => row.period_end))].sort();
  const cutoff =
    search.period === "3m"
      ? (dates.at(-3) ?? "")
      : search.period === "6m"
        ? (dates.at(-6) ?? "")
        : "";
  const history = data.filter((row) => row.period_end >= cutoff);
  const link = (
    dimension?: string,
    selectedView = "Overview",
    chart?: string,
  ) => ({
    tab: "funds",
    ...(dimension ? { dimension, view: selectedView } : {}),
    ...(chart ? { chart } : {}),
  });
  const familyTitle =
    family === "sif" ? "Specialised Investment Funds (SIF)" : "Mutual Funds";
  const summaries = [
    { id: "mutual-funds", title: "Mutual Funds", prefix: "mf", icon: Wallet },
    {
      id: "sif",
      title: "Specialised Investment Funds (SIF)",
      prefix: "sif",
      icon: Layers3,
    },
  ];
  const metricStrip = (metrics: string[], selectedRows = data) => (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 mt-4">
      {metrics.map((metric) => (
        <Metric key={metric} rows={selectedRows} metric={metric} />
      ))}
    </div>
  );
  const evidence = (metrics: string[], title: string) => (
    <DataTable rows={history} metrics={metrics} title={title} />
  );
  return (
    <div data-testid="funds-dashboard" aria-busy={!hydrated}>
      <Suspense fallback={<p className="text-xs p-4">Loading analysis…</p>}>
        {!family && !developments ? (
          <>
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Industry overview</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Dated AMFI monthly observations · MF and SIF reporting
                boundaries remain separate.
              </p>
            </div>
            <div
              className="grid gap-4 md:grid-cols-2"
              aria-label="Funds overview"
            >
              {summaries.map((group) => {
                const current = latestObservation(rows, `${group.prefix}_aum`);
                return (
                  <Link
                    key={group.id}
                    to="/dashboards"
                    search={link(group.id)}
                    className={dashboardTileClass}
                    aria-label={`Explore ${group.title}`}
                  >
                    <div className="flex justify-between gap-3">
                      <h3 className="editorial-card-title text-sm font-semibold">
                        {group.title}
                      </h3>
                      <group.icon className="h-5 w-5 text-primary shrink-0" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">
                      Closing assets under management
                    </p>
                    <p className="text-2xl sm:text-3xl font-semibold tabular-nums mt-1">
                      {formatMetric(current)}
                    </p>
                    <Trend rows={rows} metric={`${group.prefix}_aum`} />
                    <dl className="mt-4 space-y-2 border-t border-border pt-3">
                      {[
                        ...(group.prefix === "mf" ? ["mf_equity_flow"] : []),
                        `${group.prefix}_net_flow`,
                        `${group.prefix}_folios`,
                        `${group.prefix}_schemes`,
                      ].map((metric) => {
                        const row = rows.find(
                          (row) =>
                            row.metric === metric &&
                            row.period_end === current?.period_end,
                        );
                        return (
                          <div
                            key={metric}
                            className="grid grid-cols-[minmax(0,1fr)_minmax(0,48%)] gap-3 text-xs"
                          >
                            <dt className="min-w-0 text-muted-foreground">
                              {name(metric)}
                            </dt>
                            <dd
                              className={`min-w-0 text-right font-medium tabular-nums ${metric.endsWith("_flow") ? dashboardDirectionClass(row?.value ?? 0) : ""}`}
                            >
                              {formatMetric(row)}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                    <div className="flex justify-between gap-3 text-xs mt-4 text-primary">
                      <span>
                        {current?.period_label ?? "Awaiting verified data"}
                      </span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
            <Link
              to="/dashboards"
              search={link("mutual-funds", "Systematic Plans", "SIP")}
              className={`${dashboardTileClass} mt-4 block`}
              aria-label="Explore SIP, SWP & STP"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="editorial-card-title text-sm font-semibold">
                  Systematic investing · within Mutual Funds
                </h3>
                <ChevronRight className="h-4 w-4 text-primary" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 mt-3">
                {["sip_contribution", "sip_accounts"].map((metric) => (
                  <div key={metric}>
                    <p className="text-xs text-muted-foreground">
                      {name(metric)}
                    </p>
                    <p className="text-xl font-semibold tabular-nums mt-1">
                      {formatMetric(latestObservation(rows, metric))}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                {latestObservation(rows, "sip_contribution")?.period_label} ·
                Explore SIP, SWP & STP
              </p>
            </Link>
            <DashboardChangeNote>
              {fundMonthlyInsight(rows, "mf")}
            </DashboardChangeNote>
            <Link
              to="/dashboards"
              search={link("mutual-funds", "Portfolio Changes & Sectors")}
              className={`${dashboardTileClass} mt-4 block`}
            >
              <h3 className="editorial-card-title text-sm font-semibold">
                AMC portfolio insights
              </h3>
              <p className="mt-2 text-xs text-muted-foreground">
                Fund-house summaries, monthly holding changes and sector stock
                counts from official disclosures. Covered samples only—not
                complete AMC portfolios or industry-wide buying and selling.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs text-primary">
                Explore AMC summaries <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
            <Link
              to="/dashboards"
              search={link("developments")}
              className="inline-flex items-center gap-2 text-sm text-primary mt-5"
            >
              Fund Industry Developments <ArrowUpRight className="h-4 w-4" />
            </Link>
          </>
        ) : (
          <div className="grid lg:grid-cols-[210px_minmax(0,1fr)] gap-5">
            <aside className="min-w-0">
              <details className="lg:hidden border border-border rounded-md mb-3">
                <summary className="p-3 text-sm cursor-pointer">
                  Funds navigation
                </summary>
                <nav
                  aria-label="Mobile Funds families"
                  className="p-3 space-y-2"
                >
                  {summaries.map((group) => (
                    <Link
                      key={group.id}
                      to="/dashboards"
                      search={link(group.id)}
                      className="block text-sm py-2 text-primary"
                    >
                      {group.title}
                    </Link>
                  ))}
                  <Link
                    to="/dashboards"
                    search={link("developments")}
                    className="block text-sm py-2 text-primary"
                  >
                    Fund Industry Developments
                  </Link>
                </nav>
              </details>
              <nav
                aria-label="Funds families"
                className="hidden lg:block space-y-2 sticky top-36"
              >
                {summaries.map((group) => (
                  <Link
                    key={group.id}
                    to="/dashboards"
                    search={link(group.id)}
                    aria-current={family === group.id ? "page" : undefined}
                    className={`block rounded-md p-3 text-sm ${family === group.id ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted"}`}
                  >
                    {group.title}
                  </Link>
                ))}
                <Link
                  to="/dashboards"
                  search={link("developments")}
                  className="block p-3 text-sm text-primary"
                >
                  Fund Industry Developments
                </Link>
                <Link
                  to="/dashboards"
                  search={link()}
                  className="block p-3 text-xs text-primary"
                >
                  ← Back to overview
                </Link>
              </nav>
            </aside>
            <section
              className="min-w-0 rounded-lg border border-border bg-card p-4 sm:p-5"
              aria-label="Funds analytical workspace"
            >
              <Link
                to="/dashboards"
                search={link()}
                className="text-xs text-primary lg:hidden"
              >
                ← Back to overview
              </Link>
              <h2 className="text-xl font-semibold mt-2">
                {developments ? "Fund Industry Developments" : familyTitle}
              </h2>
              {developments ? (
                <>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <DevelopmentCard
                      title="Mutual Fund Industry"
                      search={link("mutual-funds", "Overview")}
                    >
                      {fundMonthlyInsight(rows, "mf")}
                    </DevelopmentCard>
                    <DevelopmentCard
                      title="Capital Flow Developments"
                      search={link("mutual-funds", "Category Intelligence")}
                    >
                      {equityFlowInsight(rows)}{" "}
                      {latestObservation(rows, "mf_net_flow")
                        ? `${latestObservation(rows, "mf_net_flow")!.period_label}: reported net industry flow ${formatSignedMetric(latestObservation(rows, "mf_net_flow"))}. Category flows are shown separately and do not represent the whole industry by themselves.`
                        : "A verified monthly industry flow observation is pending."}
                    </DevelopmentCard>
                    <DevelopmentCard
                      title="Systematic Investing"
                      search={link("mutual-funds", "Systematic Plans", "SIP")}
                    >
                      {latestObservation(rows, "sip_contribution")
                        ? `${latestObservation(rows, "sip_contribution")!.period_label}: SIP gross contributions were ${formatMetric(latestObservation(rows, "sip_contribution"))}. Contributing accounts represent ${sipParticipation(sip)?.toFixed(1) ?? "a pending share"}% of outstanding accounts; accounts are not unique investors.`
                        : "Verified SIP contribution observations are pending."}
                    </DevelopmentCard>
                    <DevelopmentCard
                      title="SIF Industry Expansion"
                      search={link("sif", "Strategy Intelligence")}
                    >
                      {fundMonthlyInsight(rows, "sif")} Strategy composition is
                      reported separately; no MF/SIF aggregation is implied.
                    </DevelopmentCard>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    Monthly observations, not a regulatory news feed. Index
                    Funds and ETF classification is separately comparable from
                    August 2026.
                  </p>
                  <Link
                    to="/insights"
                    className="inline-flex items-center gap-2 text-sm text-primary mt-5"
                  >
                    Explore SERNET Insights <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground mt-2">
                    {latest?.period_label ?? "Awaiting data"} · monthly ·
                    observation date{" "}
                    {lastDate ? dashboardFullDate(lastDate) : "pending"} ·
                    verified{" "}
                    {latest?.verified_on
                      ? dashboardFullDate(latest.verified_on)
                      : "pending"}
                  </p>
                  <nav
                    aria-label="Funds analytical views"
                    className="flex flex-wrap gap-2 border-b border-border my-4 pb-2"
                  >
                    {views.map((item) => (
                      <Link
                        key={item}
                        to="/dashboards"
                        search={link(family!, item)}
                        aria-current={view === item ? "page" : undefined}
                        className={`min-h-11 inline-flex items-center px-3 py-2 text-xs rounded-md ${view === item ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted"}`}
                      >
                        {item}
                      </Link>
                    ))}
                  </nav>
                  <h3 className="text-sm font-semibold">{view}</h3>
                  {view !== "Overview" &&
                    view !== "Data & Sources" &&
                    view !== "Portfolio Changes & Sectors" &&
                    !(view === "Systematic Plans" && plan !== "SIP") && (
                      <nav
                        aria-label="Funds history period"
                        className="flex flex-wrap gap-2 mt-3"
                      >
                        {[
                          { id: "all", title: "Available history" },
                          { id: "6m", title: "Last 6 observations" },
                          { id: "3m", title: "Last 3 observations" },
                        ].map((item) => (
                          <Link
                            key={item.id}
                            to="/dashboards"
                            search={{
                              ...link(family!, view, search.chart),
                              period: item.id,
                            }}
                            aria-current={
                              (search.period ?? "all") === item.id
                                ? "page"
                                : undefined
                            }
                            className={`text-[11px] border rounded-md px-3 py-2 min-h-11 ${(search.period ?? "all") === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"}`}
                          >
                            {item.title}
                          </Link>
                        ))}
                      </nav>
                    )}
                  {view === "Overview" && (
                    <>
                      {metricStrip(family === "sif" ? sifMetrics : mfMetrics)}
                      <DashboardChangeNote>
                        {fundMonthlyInsight(rows, prefix)}
                      </DashboardChangeNote>
                      <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                        Closing AUM is a stock of assets; AAUM is an average.
                        Net flow measures money entering or leaving during the
                        month. Folios and SIP accounts are not unique investors.
                        No scheme rankings or recommendations.
                      </p>
                      <Link
                        to="/dashboards"
                        search={link(family!, "AUM & Capital Flows")}
                        className="inline-flex items-center gap-2 text-xs text-primary mt-4"
                      >
                        Explore AUM and capital flows{" "}
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </>
                  )}
                  {view === "AUM & Capital Flows" && (
                    <>
                      {metricStrip(
                        family === "sif"
                          ? ["sif_aum", "sif_net_flow"]
                          : ["mf_aum", "mf_aaum", "mf_net_flow"],
                      )}
                      <div className="grid xl:grid-cols-2 gap-5">
                        <History
                          rows={history}
                          metrics={
                            family === "sif"
                              ? ["sif_aum"]
                              : ["mf_aum", "mf_aaum"]
                          }
                          title={
                            family === "sif"
                              ? "SIF Growth Monitor · AUM"
                              : "Closing AUM vs average AUM"
                          }
                        />
                        <History
                          rows={history}
                          metrics={[`${prefix}_net_flow`]}
                          title="Monthly net flow · separate from asset growth"
                          zeroBase
                        />
                      </div>
                      {evidence(
                        family === "sif" ? sifMetrics : mfMetrics,
                        "Industry monthly history",
                      )}
                      <DashboardChangeNote>
                        {fundMonthlyInsight(rows, prefix)}
                      </DashboardChangeNote>
                    </>
                  )}
                  {view === "Category Intelligence" && (
                    <>
                      <FlowRadar rows={mf} />
                      <Composition
                        rows={mf}
                        metrics={mfCategoryMetrics}
                        totalMetric="mf_aum"
                        title="Fund Industry Composition"
                      />
                      <details className="mt-5">
                        <summary className="text-xs cursor-pointer py-2">
                          View category data
                        </summary>
                        <CategoryBreakdown rows={mf} />
                      </details>
                      <details className="mt-3">
                        <summary className="text-xs cursor-pointer py-2">
                          View equity & ETF subcategory data
                        </summary>
                        <SubcategoryBreakdown rows={mf} />
                      </details>
                      <div className="grid xl:grid-cols-2 gap-5">
                        <History
                          rows={history}
                          metrics={mfCategoryMetrics}
                          title="Category AUM · comparable monthly observations"
                        />
                        <History
                          rows={history}
                          metrics={mfFlowMetrics}
                          title="Category net flows · monthly observations"
                          zeroBase
                        />
                      </div>
                      <History
                        rows={history}
                        metrics={mfSubcategoryFlowMetrics}
                        title="Equity subcategory net flows · monthly observations"
                        zeroBase
                      />
                      <p className="text-xs text-muted-foreground mt-4">
                        Index/ETF separation is comparable from August 2026
                        only. Separated value/contra, sectoral/thematic and
                        equity/silver ETF histories also begin in August 2026;
                        older combined AMFI classifications are not spliced.
                      </p>
                      {evidence(
                        [
                          ...mfCategoryMetrics,
                          ...mfFlowMetrics,
                          ...mfSubcategoryMetrics,
                        ],
                        "Category and subcategory monthly history",
                      )}
                    </>
                  )}
                  {view === "Portfolio Changes & Sectors" && <Portfolios />}
                  {view === "Strategy Intelligence" && (
                    <>
                      <Composition
                        rows={sif}
                        metrics={sifStrategyMetrics}
                        totalMetric="sif_aum"
                        title="SIF Strategy Composition"
                      />
                      <details className="mt-5">
                        <summary className="text-xs cursor-pointer py-2">
                          View strategy data
                        </summary>
                        <SifBreakdown rows={sif} />
                      </details>
                      <History
                        rows={history}
                        metrics={sifStrategyMetrics}
                        title="SIF strategy AUM · monthly history"
                      />
                      <p className="text-xs text-muted-foreground mt-4">
                        Reported debt-strategy zero is distinct from unavailable
                        observations. Industry asset growth is not investment
                        performance.
                      </p>
                      {evidence(
                        [
                          ...sifStrategyMetrics,
                          "sif_equity_flow",
                          "sif_hybrid_flow",
                          "sif_debt_flow",
                          "sif_equity_schemes",
                          "sif_hybrid_schemes",
                          "sif_debt_schemes",
                        ],
                        "Strategy monthly history",
                      )}
                    </>
                  )}
                  {view === "Investor Participation" && (
                    <>
                      {metricStrip([`${prefix}_folios`, `${prefix}_schemes`])}
                      <History
                        rows={history}
                        metrics={[`${prefix}_folios`]}
                        title="Investor Participation Monitor · folios"
                      />
                      <History
                        rows={history}
                        metrics={[`${prefix}_schemes`]}
                        title="Scheme count · monthly history"
                      />
                      {evidence(
                        [`${prefix}_folios`, `${prefix}_schemes`],
                        "Participation monthly history",
                      )}
                      <p className="text-xs text-muted-foreground mt-4">
                        Folios are accounts, not unique investors. Scheme counts
                        measure industry availability, not product suitability.
                      </p>
                    </>
                  )}
                  {view === "Systematic Plans" && (
                    <>
                      <nav
                        aria-label="Systematic plan types"
                        className="flex gap-2 mt-4"
                      >
                        {["SIP", "SWP", "STP"].map((item) => (
                          <Link
                            key={item}
                            to="/dashboards"
                            search={link("mutual-funds", view, item)}
                            aria-current={plan === item ? "page" : undefined}
                            className={`text-sm px-4 py-2 border rounded-md ${plan === item ? "border-primary bg-primary/10 text-primary" : "border-border"}`}
                          >
                            {item}
                          </Link>
                        ))}
                      </nav>
                      <SystematicPlanFlows selected={plan} />
                      {plan === "SIP" && (
                        <>
                          <SipParticipation rows={sip} />
                          {metricStrip(sipMetrics, sip)}
                          <div className="grid xl:grid-cols-2 gap-5">
                            <History
                              rows={history}
                              metrics={["sip_contribution"]}
                              title="Monthly SIP gross contributions"
                            />
                            <History
                              rows={history}
                              metrics={["sip_aum"]}
                              title="SIP AUM · industry assets"
                            />
                          </div>
                          <History
                            rows={history}
                            metrics={[
                              "sip_accounts",
                              "sip_contributing_accounts",
                            ]}
                            title="Outstanding vs contributing SIP accounts"
                          />
                          {evidence(
                            sipMetrics,
                            "SIP participation monthly observations",
                          )}
                          <p className="text-xs text-muted-foreground mt-4">
                            Discontinued / tenure-completed SIPs are not
                            necessarily investor attrition. Consecutive failed
                            instalments and completed plans are included in the
                            reported category.
                          </p>
                        </>
                      )}
                    </>
                  )}
                  {view === "Data & Sources" ? (
                    <>
                      <p className="text-xs text-muted-foreground mt-3">
                        Observation, release and verification dates are
                        distinct. Units and original source links are retained;
                        revisions/base and classification notes come from each
                        stored observation.
                      </p>
                      <Sources rows={data} open />
                      {evidence(
                        data
                          .map((row) => row.metric)
                          .filter(
                            (metric, index, all) =>
                              all.indexOf(metric) === index,
                          ),
                        "Complete family monthly observations",
                      )}
                    </>
                  ) : (
                    <Sources rows={data} />
                  )}
                  <p className="mt-5 text-xs text-muted-foreground">
                    Available histories are not full long-term records. Missing
                    values are not zero; no interpolation is used.
                  </p>
                  <nav
                    aria-label="Funds related context"
                    className="mt-5 border-t border-border pt-4"
                  >
                    <h3 className="text-xs font-semibold">Related context</h3>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Associations for exploration, not demonstrated causation
                      or investment signals.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        to="/dashboards"
                        search={{
                          tab: "markets",
                          dimension: family === "sif" ? "debt" : "equity",
                          view: "Overview",
                        }}
                        className="text-xs text-primary underline"
                      >
                        Markets · {family === "sif" ? "Debt" : "Equity"}
                      </Link>
                      <Link
                        to="/insights"
                        className="inline-flex items-center gap-1 text-xs text-primary underline"
                      >
                        SERNET Insights <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </nav>
                </>
              )}
            </section>
          </div>
        )}
        <p className="mt-6 text-xs text-muted-foreground">
          Educational industry intelligence · no live NAVs, investment
          recommendations or transaction prices.
        </p>
      </Suspense>
    </div>
  );
}
