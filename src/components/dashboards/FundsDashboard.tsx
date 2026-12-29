import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CircleHelp,
  Clock3,
  Layers3,
  Users,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { SystematicPlanFlows } from "./SystematicPlanFlows";
import {
  categoryShare,
  fundsChange,
  fundsDashboardQuery,
  fundsPeriodChange,
} from "@/lib/fundsDashboard";
import {
  latestObservation,
  lineDomain,
  type MacroObservation,
} from "@/lib/macroDashboard";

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
const labels: Record<string, string> = {
  mf_aum: "Industry AUM",
  mf_aaum: "Average AUM (AAUM)",
  mf_net_flow: "Net industry flow",
  mf_schemes: "Schemes",
  mf_folios: "Folios",
  mf_equity_aum: "Equity · AUM",
  mf_equity_flow: "Equity · net flow",
  mf_debt_aum: "Debt · AUM",
  mf_debt_flow: "Debt · net flow",
  mf_hybrid_aum: "Hybrid · AUM",
  mf_hybrid_flow: "Hybrid · net flow",
  mf_index_aum: "Index funds · AUM",
  mf_index_flow: "Index funds · net flow",
  mf_etf_aum: "ETFs · AUM",
  mf_etf_flow: "ETFs · net flow",
  sip_contribution: "SIP contribution",
  sip_aum: "SIP AUM",
  sip_accounts: "Outstanding SIP accounts",
  sip_contributing_accounts: "Contributing SIP accounts",
  sip_new: "New SIP registrations",
  sip_discontinued: "SIPs discontinued / tenure completed",
  sif_aum: "SIF AUM",
  sif_net_flow: "SIF net flow",
  sif_schemes: "SIF schemes",
  sif_folios: "SIF folios",
  sif_equity_aum: "Equity strategies · AUM",
  sif_equity_flow: "Equity strategies · net flow",
  sif_equity_schemes: "Equity strategies · schemes",
  sif_hybrid_aum: "Hybrid strategies · AUM",
  sif_hybrid_flow: "Hybrid strategies · net flow",
  sif_hybrid_schemes: "Hybrid strategies · schemes",
  sif_debt_aum: "Debt strategies · AUM",
  sif_debt_flow: "Debt strategies · net flow",
  sif_debt_schemes: "Debt strategies · schemes",
};
const colors = [
  "hsl(var(--primary))",
  "hsl(var(--success))",
  "hsl(var(--sernet-red))",
  "hsl(var(--warning))",
  "hsl(var(--foreground))",
];
const name = (metric: string) => labels[metric] ?? metric;
const number = (value: number, unit = "") =>
  value.toLocaleString("en-IN", {
    maximumFractionDigits: unit === "schemes" ? 0 : 2,
    minimumFractionDigits: unit === "schemes" ? 0 : 2,
  });
const signed = (value: number) => `${value > 0 ? "+" : ""}${number(value)}`;

function formatMetric(row?: MacroObservation) {
  if (!row) return "—";
  if (
    row.unit === "₹ crore" &&
    row.value >= 100000 &&
    !row.metric.endsWith("_flow")
  )
    return `₹${(row.value / 100000).toFixed(2)} lakh cr`;
  if (row.unit === "₹ crore")
    return `${row.value < 0 ? "-" : ""}₹${number(Math.abs(row.value))} crore`;
  return `${number(row.value, row.unit)} ${row.unit}`;
}

function Trend({ rows, metric }: { rows: MacroObservation[]; metric: string }) {
  const change = fundsChange(rows, metric);
  return (
    <p className="text-xs text-muted-foreground mt-2">
      {change
        ? `${change.direction}${Math.abs(change.value) > 0.000001 ? ` ${number(Math.abs(change.value), change.unit)} ${change.unit}` : ""} vs ${change.previous}`
        : "Comparison awaiting verified history"}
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

function History({
  rows,
  metrics,
  title,
  zeroBase = false,
}: {
  rows: MacroObservation[];
  metrics: string[];
  title: string;
  zeroBase?: boolean;
}) {
  const selectedRows = rows.filter((row) => metrics.includes(row.metric));
  const dates = [...new Set(selectedRows.map((row) => row.period_end))].sort();
  if (dates.length < 2) return null;
  const values = selectedRows.map((row) => row.value);
  const domain = lineDomain(zeroBase ? [...values, 0] : values);
  const low =
    !zeroBase && domain.low < 0 && values.every((value) => value >= 0)
      ? 0
      : domain.low;
  const high = domain.high;
  const start = Date.parse(dates[0]!);
  const end = Date.parse(dates[dates.length - 1]!);
  const x = (date: string) =>
    62 + ((Date.parse(date) - start) / (end - start || 1)) * 486;
  const y = (value: number) => 174 - ((value - low) / (high - low)) * 142;
  const axis = (value: number) =>
    Math.abs(value) >= 1000
      ? value.toLocaleString("en-IN", { maximumFractionDigits: 0 })
      : value.toFixed(1);
  return (
    <figure className="mt-5 min-w-0">
      <figcaption className="text-sm font-medium mb-2">{title}</figcaption>
      <p className="text-[11px] text-muted-foreground mb-2">
        {selectedRows[0]?.unit} · observed dates only ·{" "}
        {zeroBase ? "zero included" : "non-zero vertical scale"}
      </p>
      <svg
        viewBox="0 0 580 224"
        role="img"
        aria-label={title}
        className="w-full h-auto"
      >
        <title>{title}</title>
        {[low, (low + high) / 2, high].map((value) => (
          <g key={value}>
            <line
              x1="62"
              x2="548"
              y1={y(value)}
              y2={y(value)}
              stroke="currentColor"
              className="text-border"
            />
            <text
              x="55"
              y={y(value) + 4}
              textAnchor="end"
              fill="currentColor"
              className="text-muted-foreground"
              fontSize="12"
            >
              {axis(value)}
            </text>
          </g>
        ))}
        {metrics.map((metric, index) => {
          const points = selectedRows
            .filter((row) => row.metric === metric)
            .sort((a, b) => a.period_end.localeCompare(b.period_end));
          return (
            <g key={metric}>
              <polyline
                fill="none"
                stroke={colors[index % colors.length]}
                strokeWidth="2.5"
                points={points
                  .map((row) => `${x(row.period_end)},${y(row.value)}`)
                  .join(" ")}
              />
              {points.map((row) => (
                <circle
                  key={row.period_end}
                  cx={x(row.period_end)}
                  cy={y(row.value)}
                  r="3.5"
                  fill={colors[index % colors.length]}
                >
                  <title>{`${name(metric)} · ${row.period_label}: ${formatMetric(row)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
        <text
          x="62"
          y="207"
          fontSize="12"
          fill="currentColor"
          className="text-muted-foreground"
        >
          {dates[0]}
        </text>
        <text
          x="548"
          y="207"
          fontSize="12"
          textAnchor="end"
          fill="currentColor"
          className="text-muted-foreground"
        >
          {dates[dates.length - 1]}
        </text>
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
        {metrics.map((metric, index) => (
          <span key={metric} className="inline-flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: colors[index % colors.length] }}
            />
            {name(metric)}
          </span>
        ))}
      </div>
    </figure>
  );
}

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
    <div className="mt-5">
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
    </div>
  );
}

function Sources({ rows }: { rows: MacroObservation[] }) {
  const selectedRows = [...rows].sort(
    (a, b) =>
      a.metric.localeCompare(b.metric) ||
      b.period_end.localeCompare(a.period_end),
  );
  return (
    <details className="mt-5 border-t border-border pt-3">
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
                "Release",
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
                <td className="p-2">{name(row.metric)}</td>
                <td className="p-2 whitespace-nowrap">{row.period_label}</td>
                <td className="p-2">{formatMetric(row)}</td>
                <td className="p-2 whitespace-nowrap">{row.release_date}</td>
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

function Subsection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-6 border-t border-border pt-5">
      <h4 className="text-sm font-semibold">{title}</h4>
      {description && (
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          {description}
        </p>
      )}
      {children}
    </section>
  );
}

function Panel({
  id,
  title,
  index,
  summary,
  children,
}: {
  id: string;
  title: string;
  index: number;
  summary: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className="scroll-mt-36 min-w-0 border border-border bg-card rounded-lg p-5 md:p-6 shadow-sm"
    >
      <div className="flex gap-3 items-start">
        <span className="text-xs text-primary font-semibold bg-primary/10 rounded-md px-2 py-1">
          0{index}
        </span>
        <h3 className="text-lg font-semibold leading-snug">{title}</h3>
      </div>
      {children}
      <div className="border-t border-border mt-5 pt-4">
        <p className="text-[11px] uppercase tracking-wider text-primary font-semibold">
          In perspective
        </p>
        <p className="text-sm leading-relaxed mt-1">{summary}</p>
      </div>
    </section>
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
                <td className="p-2 tabular-nums">{formatMetric(flow)}</td>
                <td className="p-2 tabular-nums">
                  {share === null ? "—" : `${share.toFixed(2)}%`}
                </td>
                <td className="p-2 tabular-nums">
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
                <td className="p-2 tabular-nums">{formatMetric(flow)}</td>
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

export function FundsDashboard() {
  const { data: rows } = useSuspenseQuery(fundsDashboardQuery);
  const mf = rows.filter((row) => row.metric.startsWith("mf_"));
  const sip = rows.filter((row) => row.metric.startsWith("sip_"));
  const sif = rows.filter((row) => row.metric.startsWith("sif_"));
  const groups = [
    {
      id: "mutual-funds",
      title: "Mutual Funds",
      metric: "mf_aum",
      label: "Industry, categories · SIP, SWP & STP",
      icon: Wallet,
    },
    {
      id: "sif",
      title: "SIF",
      metric: "sif_aum",
      label: "Specialised strategies & growth",
      icon: Layers3,
    },
  ];
  const show = (metric: string) => {
    const row = latestObservation(rows, metric);
    return row ? formatMetric(row) : "awaiting verified data";
  };
  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold text-primary">
            Funds · monthly review
          </p>
          <h2 className="text-2xl font-semibold mt-2">
            Investor participation, in perspective.
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
            AMFI monthly observations through November 2026. Mutual Fund and SIF
            figures are shown separately; no live NAVs, scheme rankings or
            investment recommendations are presented.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 text-xs border border-border rounded-md px-3 py-2">
          <Clock3 className="w-4 h-4" />
          Verified 29 Dec 2026
        </span>
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mb-5">
        {groups.map((group) => {
          const current = latestObservation(rows, group.metric);
          return (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="min-w-0 p-4 rounded-lg border border-border bg-card shadow-sm hover:border-primary/40 transition-colors"
            >
              <group.icon className="w-5 h-5 text-primary" />
              <p className="text-sm font-semibold mt-3">{group.title}</p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {group.label}
              </p>
              <p className="text-xl font-semibold mt-3 tabular-nums break-words">
                {formatMetric(current)}
              </p>
              {current && <Trend rows={rows} metric={group.metric} />}
              <p className="text-[11px] text-muted-foreground mt-2">
                {current?.period_label ?? "Awaiting verified data"}
              </p>
            </a>
          );
        })}
      </div>
      <nav aria-label="Funds sections" className="flex flex-wrap gap-2 mb-5">
        {groups.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="text-xs px-3 py-2 border border-border rounded-md text-muted-foreground hover:text-primary"
          >
            {group.title}
          </a>
        ))}
      </nav>
      <div className="flex gap-3 p-4 bg-primary/5 border border-primary/15 rounded-lg mb-6">
        <CircleHelp className="h-5 w-5 shrink-0 text-primary" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          AUM is a stock of assets; net flow is money moving in or out during
          the month. SIP accounts and folios are participation measures, not
          performance measures. Every chart and table retains its observation
          dates.
        </p>
      </div>
      <div className="grid gap-5">
        <Panel
          id="mutual-funds"
          title="Mutual Funds"
          index={1}
          summary={`Industry AUM: ${show("mf_aum")}; SIP contribution: ${show("sip_contribution")}. SIP, SWP and STP are mutual-fund facilities; SWP/STP industry history remains pending separately verified data.`}
        >
          <p className="text-xs text-muted-foreground mt-3">
            AMFI monthly observations · Dec 2025–Nov 2026 · index/ETF split from
            Aug 2026
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 mt-4">
            {mfMetrics.map((metric) => (
              <Metric key={metric} rows={mf} metric={metric} />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <History
              rows={mf}
              metrics={["mf_aum", "mf_aaum"]}
              title="Industry AUM and AAUM · monthly history"
            />
            <History
              rows={mf}
              metrics={["mf_net_flow"]}
              title="Industry net flow · monthly history"
              zeroBase
            />
          </div>
          <DataTable
            rows={mf}
            title="Mutual fund industry · monthly history"
            metrics={["mf_aum", "mf_aaum", "mf_net_flow", "mf_folios"]}
            unit="AUM/flows in ₹ crore · folios in million"
          />
          <Subsection
            title="Category mix and flows"
            description="Latest category AUM, monthly net flows and same-month share of industry AUM. Index/ETF history is shorter because the older AMFI layout grouped them differently."
          >
            <CategoryBreakdown rows={mf} />
            <div className="grid lg:grid-cols-2 gap-5">
              <History
                rows={mf}
                metrics={mfCategoryMetrics}
                title="Category AUM · comparable monthly observations"
              />
              <History
                rows={mf}
                metrics={mfFlowMetrics}
                title="Category net flows · comparable monthly observations"
                zeroBase
              />
            </div>
          </Subsection>
          <Sources rows={mf} />
          <Pending>
            PMS/AIF and scheme-level returns, rankings or recommendations are
            outside this first Funds phase. AMFI category figures describe the
            industry, not the suitability of any scheme for an investor.
          </Pending>
          <Link
            to="/insights"
            className="inline-flex items-center gap-2 text-sm text-primary mt-5"
          >
            Read Mutual Fund investor education{" "}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Subsection
            title="Systematic plans · SIP, SWP & STP"
            description="Three facilities within Mutual Funds: invest, withdraw or transfer regularly. Verified SIP statistics are shown below; unavailable SWP/STP totals remain pending, not zero."
          >
            <SystematicPlanFlows />
            <div
              id="sip"
              className="scroll-mt-36 mt-6 border-t border-border pt-5"
            >
              <h4 className="text-sm font-semibold">
                SIP · industry participation
              </h4>
              <p className="text-xs text-muted-foreground mt-3">
                AMFI SIP observations · Apr–Nov 2026 · account counts converted
                from lakh to million
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mt-4">
                {sipMetrics.map((metric) => (
                  <Metric key={metric} rows={sip} metric={metric} />
                ))}
              </div>
              <div className="grid lg:grid-cols-2 gap-5">
                <History
                  rows={sip}
                  metrics={["sip_contribution"]}
                  title="SIP contribution · monthly history"
                />
                <History
                  rows={sip}
                  metrics={["sip_aum"]}
                  title="SIP AUM · monthly history"
                />
              </div>
              <History
                rows={sip}
                metrics={["sip_accounts", "sip_contributing_accounts"]}
                title="SIP accounts · outstanding and contributing"
              />
              <DataTable
                rows={sip}
                title="SIP participation · monthly observations"
                metrics={sipMetrics}
                unit="Contribution/AUM in ₹ crore · account measures in million"
              />
              <Sources rows={sip} />
              <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                AMFI treats SIPs as ceased/discontinued after the specified
                consecutive failed instalments; tenure completions are included
                in the reported discontinued/tenure-completed column.
              </p>
            </div>
          </Subsection>
        </Panel>

        <Panel
          id="sif"
          title="SIF"
          index={2}
          summary={`SIF AUM: ${show("sif_aum")}. Equity and hybrid strategy totals are shown separately; debt strategies are reported as zero in the November 2026 AMFI report. These are industry observations, not performance rankings.`}
        >
          <p className="text-xs text-muted-foreground mt-3">
            AMFI SIF monthly observations · Dec 2025–Nov 2026
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-4">
            {sifMetrics.map((metric) => (
              <Metric key={metric} rows={sif} metric={metric} />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <History
              rows={sif}
              metrics={["sif_aum"]}
              title="SIF AUM · monthly history"
            />
            <History
              rows={sif}
              metrics={["sif_net_flow"]}
              title="SIF net flow · monthly history"
              zeroBase
            />
          </div>
          <DataTable
            rows={sif}
            title="SIF industry · monthly history"
            metrics={sifMetrics}
            unit="AUM/flows in ₹ crore · folios in million · schemes as reported"
          />
          <Subsection
            title="Strategy mix"
            description="Equity, hybrid and debt-oriented investment strategies are kept separate. A zero in the debt row is an AMFI-reported value, not a missing observation."
          >
            <SifBreakdown rows={sif} />
            <History
              rows={sif}
              metrics={sifStrategyMetrics}
              title="SIF strategy AUM · monthly observations"
            />
          </Subsection>
          <Sources rows={sif} />
          <Pending>
            Scheme-level performance, risk comparisons and longer strategy
            histories are not shown. Use the relevant scheme documents and
            official disclosures for investment decisions.
          </Pending>
        </Panel>
      </div>
      <div className="flex items-start gap-3 mt-6 text-xs text-muted-foreground">
        <Users className="h-4 w-4 shrink-0 text-primary" />
        <p>
          Funds data is intended to explain participation and industry trends.
          It does not assess an investor’s objectives, risk capacity or tax
          position.
        </p>
      </div>
    </>
  );
}
