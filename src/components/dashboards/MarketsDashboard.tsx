import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  ChartNoAxesCombined,
  CircleHelp,
  Clock3,
  Coins,
  Globe2,
  Landmark,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  crossRateHistory,
  currencies,
  currencyHistory,
  marketChange,
  marketsDashboardQuery,
  periodChange,
  rebaseSeries,
  recentHistory,
  yieldSnapshot,
  type MarketCurrency,
} from "@/lib/marketsDashboard";
import {
  latestObservation,
  lineDomain,
  type MacroObservation,
} from "@/lib/macroDashboard";

const sectorMetrics = [
  "market_sector_bank",
  "market_sector_it",
  "market_sector_auto",
  "market_sector_fmcg",
  "market_sector_pharma",
  "market_sector_realty",
  "market_sector_metal",
  "market_sector_energy",
] as const;
const cashMetrics = ["market_nifty50", "market_sensex", "market_nifty500"];
const foMetrics = [
  "market_nifty_futures",
  "market_fo_index_futures_volume",
  "market_fo_stock_futures_volume",
  "market_fo_index_options_volume",
  "market_fo_stock_options_volume",
  "market_fo_index_futures_oi",
  "market_fo_stock_futures_oi",
  "market_fo_index_options_oi",
  "market_fo_stock_options_oi",
];
const debtMetrics = [
  "market_tbill91",
  "market_tbill182",
  "market_tbill364",
  "market_gsec10",
  "market_call",
];
const oisMetrics = ["market_ois_3m", "market_ois_1y", "market_ois_5y"];
const commodityMetrics = [
  "market_agriculture_index",
  "market_energy_index",
  "market_metals_index",
  "market_brent_weekly",
  "market_crude",
  "market_gold",
  "market_silver",
];
const crossPairs: { base: MarketCurrency; quote: MarketCurrency }[] = [
  { base: "EUR", quote: "USD" },
  { base: "GBP", quote: "USD" },
  { base: "EUR", quote: "GBP" },
  { base: "USD", quote: "JPY" },
  { base: "EUR", quote: "JPY" },
  { base: "GBP", quote: "JPY" },
];
const groups = [
  {
    id: "equity-markets",
    title: "Equity",
    short: "Equity",
    icon: BarChart3,
    metric: "market_nifty50",
    label: "Cash, F&O, flows & sector rotation",
  },
  {
    id: "debt-rates",
    title: "Debt",
    short: "Debt",
    icon: Landmark,
    metric: "market_gsec10",
    label: "Rates, yield curve & OIS swaps",
  },
  {
    id: "commodity-markets",
    title: "Commodity",
    short: "Commodity",
    icon: Coins,
    metric: "market_agriculture_index",
    label: "Agri, energy, metals & weather",
  },
  {
    id: "currency-markets",
    title: "Currency",
    short: "Currency",
    icon: Globe2,
    metric: "fx_weekly_USD",
    label: "Five INR references & cross pairs",
  },
  {
    id: "real-estate",
    title: "Real Estate",
    short: "Real Estate",
    icon: Building2,
    metric: "market_re_hpi",
    label: "HPI & commercial-real-estate credit",
  },
];
const labels: Record<string, string> = {
  market_tbill91: "91-day T-bill",
  market_tbill182: "182-day T-bill",
  market_tbill364: "364-day T-bill",
  market_gsec10: "10-year G-Sec par yield",
  market_call: "Weighted-average call rate",
  market_crude: "Crude oil · composite",
  market_brent_weekly: "Brent crude · weekly spot",
  market_gold: "Gold",
  market_silver: "Silver",
  fx_USD: "US dollar",
  fx_EUR: "Euro",
  fx_GBP: "Pound sterling",
  fx_JPY: "Japanese yen",
  fx_CHF: "Swiss franc",
  fx_weekly_USD: "USD / INR",
  fx_weekly_EUR: "EUR / INR",
  fx_weekly_GBP: "GBP / INR",
  fx_weekly_JPY: "JPY / INR · per 100 yen",
  fx_weekly_CHF: "CHF / INR",
  market_nifty50: "Nifty 50",
  market_nifty500: "Nifty 500",
  market_sensex: "BSE SENSEX",
  market_nifty_futures: "Nifty Dec-2026 futures",
  market_fo_index_futures_volume: "Index futures · volume",
  market_fo_index_futures_oi: "Index futures · open interest",
  market_fo_stock_futures_volume: "Stock futures · volume",
  market_fo_stock_futures_oi: "Stock futures · open interest",
  market_fo_index_options_volume: "Index options · volume",
  market_fo_index_options_oi: "Index options · open interest",
  market_fo_stock_options_volume: "Stock options · volume",
  market_fo_stock_options_oi: "Stock options · open interest",
  market_fii_net: "FII/FPI · net cash flow",
  market_dii_net: "DII · net cash flow",
  market_sector_bank: "Nifty Bank",
  market_sector_it: "Nifty IT",
  market_sector_auto: "Nifty Auto",
  market_sector_fmcg: "Nifty FMCG",
  market_sector_pharma: "Nifty Pharma",
  market_sector_realty: "Nifty Realty",
  market_sector_metal: "Nifty Metal",
  market_sector_energy: "Nifty Energy",
  market_ois_3m: "3-month MIBOR-OIS",
  market_ois_1y: "1-year MIBOR-OIS",
  market_ois_5y: "5-year MIBOR-OIS",
  market_agriculture_index: "Agriculture index",
  market_energy_index: "Energy index",
  market_metals_index: "Metals & minerals index",
  market_re_hpi: "All-India House Price Index",
  market_re_hpi_yoy: "HPI · year-on-year",
  market_re_nbfc_credit_yoy: "Commercial real-estate credit · YoY",
};
const colors = [
  "hsl(var(--primary))",
  "hsl(var(--success))",
  "hsl(var(--sernet-red))",
  "hsl(var(--warning))",
  "hsl(var(--foreground))",
];
const name = (metric: string) => {
  if (metric.startsWith("fx_cross_")) {
    const [, , base, quote] = metric.split("_");
    return `${base} / ${quote}`;
  }
  return (
    labels[metric] ??
    metric
      .replace("market_ecb_weekly_", "ECB weekly units / EUR · ")
      .replace("market_ecb_", "ECB units / EUR · ")
      .toUpperCase()
  );
};
const number = (value: number) =>
  value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
const signed = (value: number) => `${value > 0 ? "+" : ""}${number(value)}`;

function Trend({ rows, metric }: { rows: MacroObservation[]; metric: string }) {
  const change = marketChange(rows, metric);
  return (
    <p className="text-xs text-muted-foreground mt-2">
      {change
        ? `${change.direction}${Math.abs(change.value) > 0.000001 ? ` ${number(Math.abs(change.value))} ${change.unit}` : ""} vs ${change.previous}`
        : "Verified comparison pending"}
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
      <p className="text-xl font-semibold mt-2 tabular-nums">
        {current ? number(current.value) : "Not available"}
      </p>
      <p className="text-xs text-muted-foreground mt-1">{current?.unit}</p>
      <Trend rows={rows} metric={metric} />
      <p className="text-[11px] text-muted-foreground mt-2">
        {current?.period_label}
      </p>
    </div>
  );
}
function QuarterValues({
  rows,
  title,
  metrics: metricFilter,
  columns = "Date",
  unit,
}: {
  rows: MacroObservation[];
  title: string;
  metrics?: string[];
  columns?: string;
  unit?: string;
}) {
  const selectedRows = metricFilter
    ? rows.filter((row) => metricFilter.includes(row.metric))
    : rows;
  const dates = [...new Set(selectedRows.map((row) => row.period_end))].sort();
  const metrics = metricFilter ?? [
    ...new Set(selectedRows.map((row) => row.metric)),
  ];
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
                        {observation ? number(observation.value) : "—"}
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
                {columns}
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
                      {observation ? number(observation.value) : "—"}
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
function Sources({
  rows,
  title = "Data & sources",
  metrics,
}: {
  rows: MacroObservation[];
  title?: string;
  metrics?: string[];
}) {
  const selectedRows = (
    metrics ? rows.filter((row) => metrics.includes(row.metric)) : rows
  ).sort(
    (a, b) =>
      a.metric.localeCompare(b.metric) ||
      b.period_end.localeCompare(a.period_end),
  );
  return (
    <details className="mt-4 border-t border-border pt-3">
      <summary className="text-xs font-medium cursor-pointer min-h-8">
        {title}
      </summary>
      <div className="overflow-x-auto mt-3">
        <table className="w-full text-xs">
          <caption className="text-left text-muted-foreground mb-3">
            Dated observations · published units retained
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
                <td className="p-2">
                  {number(row.value)} {row.unit}
                </td>
                <td className="p-2 whitespace-nowrap">{row.release_date}</td>
                <td className="p-2">
                  <a
                    href={row.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    {row.source_name}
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
/** Time uses actual observation dates; multiple series share a labelled scale. */
function History({
  rows,
  title,
  metrics: metricFilter,
  zeroBase = false,
}: {
  rows: MacroObservation[];
  title?: string;
  metrics?: string[];
  zeroBase?: boolean;
}) {
  const selectedRows = metricFilter
    ? rows.filter((row) => metricFilter.includes(row.metric))
    : rows;
  const metrics = metricFilter ?? [
    ...new Set(selectedRows.map((row) => row.metric)),
  ];
  const dates = [...new Set(selectedRows.map((row) => row.period_end))].sort();
  const chartTitle = title ?? metrics.map(name).join(" / ");
  if (dates.length < 2)
    return (
      <p className="text-xs text-muted-foreground p-4 border border-dashed rounded-md mt-4">
        History awaiting at least two verified observations.
      </p>
    );
  const values = selectedRows.map((row) => row.value);
  const { low, high } = lineDomain(zeroBase ? [...values, 0] : values);
  const start = Date.parse(dates[0]!);
  const end = Date.parse(dates[dates.length - 1]!);
  const x = (date: string) =>
    62 + ((Date.parse(date) - start) / (end - start || 1)) * 486;
  const y = (value: number) => 174 - ((value - low) / (high - low)) * 142;
  return (
    <figure className="mt-5 min-w-0">
      <figcaption className="text-sm font-medium mb-2">{chartTitle}</figcaption>
      <p className="text-[11px] text-muted-foreground mb-2">
        {selectedRows[0]?.unit} · observed dates only ·{" "}
        {zeroBase ? "zero included" : "non-zero vertical scale"}
      </p>
      <svg
        viewBox="0 0 580 224"
        role="img"
        aria-label={chartTitle}
        className="w-full h-auto"
      >
        <title>{chartTitle}</title>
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
              {value.toFixed(1)}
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
                  <title>{`${name(metric)} · ${row.period_label}: ${number(row.value)} ${row.unit}`}</title>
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
function YieldCurve({ rows }: { rows: MacroObservation[] }) {
  const points = yieldSnapshot(rows);
  const dates = [
    ...new Set(
      rows
        .filter((row) => row.metric === "market_gsec10")
        .map((row) => row.period_end),
    ),
  ]
    .sort()
    .reverse()
    .slice(0, 2);
  const previous = yieldSnapshot(
    rows.filter((row) => row.period_end === dates[1]),
  );
  const { low, high } = lineDomain(
    [...points, ...previous].map((row) => row.value),
  );
  const x = (tenor: number) => 62 + (tenor / 10) * 486;
  const y = (value: number) => 174 - ((value - low) / (high - low)) * 142;
  return (
    <figure className="mt-5">
      <figcaption className="text-sm font-medium">
        Yield term structure · selected benchmarks
      </figcaption>
      <p className="text-[11px] text-muted-foreground mt-2">
        Yield (%) · maturity in years · T-bill primary yields plus 10-year par
        yield
      </p>
      <svg
        viewBox="0 0 580 224"
        role="img"
        aria-label="Yield term structure comparison"
        className="w-full h-auto"
      >
        <title>Yield term structure comparison</title>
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
              fontSize="12"
              fill="currentColor"
            >
              {value.toFixed(2)}
            </text>
          </g>
        ))}
        {[points, previous].map((list, index) => (
          <g key={index}>
            <polyline
              fill="none"
              stroke={colors[index]}
              strokeWidth="2.5"
              strokeDasharray={index === 1 ? "5 4" : undefined}
              points={list
                .map((point) => `${x(point.tenor)},${y(point.value)}`)
                .join(" ")}
            />
            {list.map((point) => (
              <circle
                key={point.metric}
                cx={x(point.tenor)}
                cy={y(point.value)}
                r="3.5"
                fill={colors[index]}
              >
                <title>{`${point.label} · ${point.period_label}: ${point.value}%`}</title>
              </circle>
            ))}
          </g>
        ))}
        {[0, 1, 5, 10].map((tenor) => (
          <text
            key={tenor}
            x={x(tenor)}
            y="207"
            textAnchor={tenor === 0 ? "start" : tenor === 10 ? "end" : "middle"}
            fontSize="12"
            fill="currentColor"
          >
            {tenor}Y
          </text>
        ))}
      </svg>
      <div className="flex flex-wrap gap-4 text-xs">
        <span>Solid: {dates[0]}</span>
        <span>Dashed: {dates[1]}</span>
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        Selected instruments, not a fitted zero-coupon curve. The gap from one
        to ten years contains no verified intermediate tenors.
      </p>
    </figure>
  );
}
function SectorHeatmap({ rows }: { rows: MacroObservation[] }) {
  return (
    <div className="mt-4">
      <div className="flex flex-wrap justify-between gap-2">
        <h4 className="text-sm font-medium">
          Sector rotation · quarter heat map
        </h4>
        <span className="text-[11px] text-muted-foreground">
          01 Oct → 24 Dec 2026
        </span>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
        {sectorMetrics.map((metric) => {
          const history = rows
            .filter((row) => row.metric === metric)
            .sort((a, b) => a.period_end.localeCompare(b.period_end));
          const latest = history[history.length - 1];
          const quarter = periodChange(rows, metric);
          const week = marketChange(rows, metric);
          const tone = quarter
            ? quarter.value > 0
              ? "bg-success/10 border-success/20"
              : quarter.value < 0
                ? "bg-destructive/10 border-destructive/20"
                : "bg-muted/30"
            : "bg-muted/30";
          return (
            <div key={metric} className={`rounded-md border p-3 ${tone}`}>
              <p className="text-xs font-medium">{name(metric)}</p>
              <p className="text-2xl font-semibold mt-2 tabular-nums">
                {quarter ? `${signed(quarter.value)}%` : "—"}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Quarter change
              </p>
              <p className="text-sm font-semibold mt-3 tabular-nums">
                {latest ? number(latest.value) : "—"}
              </p>
              <p className="text-[10px] text-muted-foreground">Latest close</p>
              <p className="text-[11px] text-muted-foreground mt-2">
                {week
                  ? `Week: ${signed(week.value)}%`
                  : "Weekly comparison pending"}
              </p>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        Colour indicates the direction of each NSE sector index’s quarter
        change; it is not a recommendation or a measure of future performance.
      </p>
    </div>
  );
}
function CrossPairs({ rows }: { rows: MacroObservation[] }) {
  const pairs = crossPairs.map((pair) => {
    const history = crossRateHistory(rows, pair.base, pair.quote);
    const metric = `fx_cross_${pair.base}_${pair.quote}`;
    return {
      pair,
      metric,
      history,
      latest: history[history.length - 1],
      week: marketChange(history, metric),
      quarter: periodChange(history, metric),
    };
  });
  return (
    <div className="mt-5">
      <h4 className="text-sm font-medium">
        Cross pairs · derived from the same ECB dates
      </h4>
      <p className="text-xs text-muted-foreground mt-1">
        Latest reference, latest weekly change and quarter change. No separate
        market quotes are mixed into these calculations.
      </p>
      <div className="md:hidden grid gap-3 mt-3">
        {pairs.map(({ pair, latest, week, quarter }) => (
          <div
            key={`${pair.base}-${pair.quote}`}
            className="border border-border rounded-md p-3"
          >
            <p className="text-sm font-medium">
              {pair.base} / {pair.quote}
            </p>
            <p className="text-xl font-semibold mt-2 tabular-nums">
              {latest ? number(latest.value) : "—"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {latest?.unit} · {latest?.period_end}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Week: {week ? `${signed(week.value)}%` : "—"} · Quarter:{" "}
              {quarter ? `${signed(quarter.value)}%` : "—"}
            </p>
          </div>
        ))}
      </div>
      <div className="hidden md:block overflow-x-auto border border-border rounded-md mt-3">
        <table className="w-full min-w-[640px] text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {["Pair", "Latest", "Date", "Week", "Quarter"].map((heading) => (
                <th key={heading} className="text-left p-2 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pairs.map(({ pair, latest, week, quarter }) => (
              <tr
                key={`${pair.base}-${pair.quote}`}
                className="border-b border-border/60 last:border-0"
              >
                <th className="text-left p-2 font-medium">
                  {pair.base} / {pair.quote}
                </th>
                <td className="p-2 tabular-nums">
                  {latest ? `${number(latest.value)} ${latest.unit}` : "—"}
                </td>
                <td className="p-2 whitespace-nowrap">
                  {latest?.period_end ?? "—"}
                </td>
                <td className="p-2 tabular-nums">
                  {week ? `${signed(week.value)}%` : "—"}
                </td>
                <td className="p-2 tabular-nums">
                  {quarter ? `${signed(quarter.value)}%` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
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

export function MarketsDashboard() {
  const { data: rows } = useSuspenseQuery(marketsDashboardQuery);
  const fxWeekly = currencies.map((currency) =>
    currencyHistory(rows, currency, "market_ecb_weekly", "fx_weekly"),
  );
  const combined = [...rows, ...fxWeekly.flat()];
  const equity = recentHistory(
    combined.filter((row) =>
      [
        ...cashMetrics,
        ...foMetrics,
        "market_fii_net",
        "market_dii_net",
        ...sectorMetrics,
      ].includes(row.metric),
    ),
    13,
  );
  const equityCash = equity.filter((row) => cashMetrics.includes(row.metric));
  const equityFo = equity.filter((row) => foMetrics.includes(row.metric));
  const flows = equity.filter((row) =>
    ["market_fii_net", "market_dii_net"].includes(row.metric),
  );
  const sectors = equity.filter((row) =>
    sectorMetrics.includes(row.metric as (typeof sectorMetrics)[number]),
  );
  const debt = recentHistory(
    rows.filter((row) => debtMetrics.includes(row.metric)),
    13,
  );
  const ois = recentHistory(
    rows.filter((row) => oisMetrics.includes(row.metric)),
    13,
  );
  const commodities = rows.filter((row) =>
    commodityMetrics.includes(row.metric),
  );
  const brentWeekly = recentHistory(
    commodities.filter((row) => row.metric === "market_brent_weekly"),
    13,
  );
  const commodityGroups = commodities.filter((row) =>
    [
      "market_agriculture_index",
      "market_energy_index",
      "market_metals_index",
    ].includes(row.metric),
  );
  const monthlyCommodities = commodities.filter((row) =>
    ["market_crude", "market_gold", "market_silver"].includes(row.metric),
  );
  const currencyRows = recentHistory(fxWeekly.flat(), 13);
  const realEstate = recentHistory(
    rows.filter((row) => row.metric.startsWith("market_re_")),
    13,
  );
  const show = (metric: string) => {
    const row = latestObservation(combined, metric);
    return row ? `${number(row.value)} ${row.unit}` : "awaiting verified data";
  };
  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold text-primary">
            Markets · quarter review
          </p>
          <h2 className="text-2xl font-semibold mt-2">
            Five markets, one educational reference.
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
            Q4 2026 observations through 24 December where weekly sources are
            available. Monthly, quarterly and slower-release series retain their
            own dates and frequencies; nothing is presented as a live price.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 text-xs border border-border rounded-md px-3 py-2">
          <Clock3 className="w-4 h-4" />
          Verified 29 Dec 2026
        </span>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {groups.map((group) => {
          const current = latestObservation(combined, group.metric);
          return (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="min-w-0 p-4 rounded-lg border border-border bg-card shadow-sm hover:border-primary/40 transition-colors"
            >
              <group.icon className="w-5 h-5 text-primary" />
              <p className="text-sm font-semibold mt-3">{group.short}</p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {group.label}
              </p>
              <p className="text-xl font-semibold mt-3 tabular-nums">
                {current ? number(current.value) : "Pending"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {current?.unit ?? "Verified display source needed"}
              </p>
              {current && (
                <>
                  <Trend rows={combined} metric={group.metric} />
                  <p className="text-[11px] text-muted-foreground mt-2">
                    {current.period_label}
                  </p>
                </>
              )}
            </a>
          );
        })}
      </div>
      <nav aria-label="Markets sections" className="flex flex-wrap gap-2 mb-5">
        {groups.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="text-xs px-3 py-2 border border-border rounded-md text-muted-foreground hover:text-primary"
          >
            {group.short}
          </a>
        ))}
      </nav>
      <div className="flex gap-3 p-4 bg-primary/5 border border-primary/15 rounded-lg mb-6">
        <CircleHelp className="h-5 w-5 shrink-0 text-primary" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Built for investor education, not live trading. Direction is not an
          investment signal: yields change in basis points, prices in percent,
          and a higher foreign-currency/INR quote means the rupee weakened.
          Every chart and table retains its observation dates.
        </p>
      </div>
      <div className="grid gap-5">
        <Panel
          id="equity-markets"
          title="Equity"
          index={1}
          summary="Cash indices, F&O activity, FII/DII flows and sector rotation now share one quarter view. Flows are daily net figures, while sector colours describe past index performance—not a trading signal."
        >
          <p className="text-xs text-muted-foreground mt-3">
            NSE/BSE week-end observations · 01 Oct–24 Dec 2026
          </p>
          <div className="grid gap-3 sm:grid-cols-3 mt-4">
            {cashMetrics.map((metric) => (
              <Metric key={metric} rows={equityCash} metric={metric} />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <History rows={equityCash} metrics={["market_nifty50"]} />
            <History rows={equityCash} metrics={["market_sensex"]} />
          </div>
          <History rows={equityCash} metrics={["market_nifty500"]} />
          <QuarterValues
            rows={equityCash}
            title="Cash market · quarter closing values"
            metrics={cashMetrics}
            unit="index points · last available trading day of each week"
          />
          <Subsection
            title="Cash market · FII & DII flows"
            description="NSE provisional cash-market net buy less sell, shown alongside the cash indices. One daily observation per week, not a weekly sum; the historical compilation is credited in the source table."
          >
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <Metric rows={flows} metric="market_fii_net" />
              <Metric rows={flows} metric="market_dii_net" />
            </div>
            <History
              rows={flows}
              title="FII/FPI and DII net flows · quarter weekly observations"
              zeroBase
            />
            <QuarterValues
              rows={flows}
              title="FII/DII net flows · quarter observations"
              unit="₹ crore"
            />
          </Subsection>
          <Subsection
            title="Futures & Options"
            description="The same NIFTY December expiry is used on every date. Volume is in million contracts; open interest is in million underlying units. These are daily snapshots, not weekly totals."
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 mt-4">
              {foMetrics.slice(0, 5).map((metric) => (
                <Metric key={metric} rows={equityFo} metric={metric} />
              ))}
            </div>
            <History rows={equityFo} metrics={["market_nifty_futures"]} />
            <div className="grid lg:grid-cols-2 gap-5">
              {foMetrics.slice(1, 5).map((metric) => (
                <History key={metric} rows={equityFo} metrics={[metric]} />
              ))}
            </div>
            <QuarterValues
              rows={equityFo}
              title="F&O volume · quarter daily snapshots"
              metrics={foMetrics.slice(1, 5)}
              unit="million contracts"
            />
            <QuarterValues
              rows={equityFo}
              title="F&O open interest · quarter end-of-day snapshots"
              metrics={foMetrics.slice(5)}
              unit="million underlying units"
            />
          </Subsection>
          <Subsection
            title="Industry & sector rotation"
            description="Eight NSE sector indices compared from the same 01 October base. The heat map uses quarter change; the rebased chart preserves the underlying dated observations."
          >
            <SectorHeatmap rows={sectors} />
            <History
              rows={rebaseSeries(
                sectorMetrics.map((metric) =>
                  sectors.filter((row) => row.metric === metric),
                ),
              )}
              title="Sector rotation · common 01 October base = 100"
            />
          </Subsection>
          <Sources rows={equity} />
          <Pending>
            Turnover, market breadth and participant-wise positioning remain
            pending verified, reusable series. Volume and open interest describe
            activity and outstanding positions; they do not by themselves
            indicate bullish or bearish sentiment.
          </Pending>
        </Panel>

        <Panel
          id="debt-rates"
          title="Debt"
          index={2}
          summary={`10-year par yield: ${show("market_gsec10")}. RBI weekly rates, selected yield-curve points and FBIL OIS monthly averages are shown separately so different instruments are not treated as identical.`}
        >
          <p className="text-xs text-muted-foreground mt-3">
            RBI weekly observations through 18 Dec 2026 · OIS monthly averages
            through Nov 2026
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
            {debtMetrics.map((metric) => (
              <Metric key={metric} rows={debt} metric={metric} />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <YieldCurve rows={debt} />
            <History
              rows={debt}
              metrics={["market_gsec10", "market_tbill91"]}
              title="Short and long rates · quarter weekly observations"
            />
          </div>
          <QuarterValues
            rows={debt}
            title="Debt rates · quarter weekly observations"
            metrics={debtMetrics}
            unit="%"
          />
          <Subsection
            title="Swaps · MIBOR-OIS"
            description="FBIL monthly averages for 3-month, 1-year and 5-year OIS. Swap rates are not loan rates and are not merged into the government-bond yield curve."
          >
            <div className="grid sm:grid-cols-3 gap-3 mt-4">
              {oisMetrics.map((metric) => (
                <Metric key={metric} rows={ois} metric={metric} />
              ))}
            </div>
            <History rows={ois} title="MIBOR-OIS · monthly average history" />
            <QuarterValues
              rows={ois}
              title="OIS swap rates · monthly observations"
              metrics={oisMetrics}
              unit="%"
            />
          </Subsection>
          <Pending>
            Intermediate sovereign tenors, corporate-debt spreads and
            interest-rate futures volume/open interest remain to be verified.
            RBI policy rates stay in Macro, avoiding duplicate coverage.
          </Pending>
          <Sources rows={[...debt, ...ois]} />
        </Panel>

        <Panel
          id="commodity-markets"
          title="Commodity"
          index={3}
          summary={`Brent weekly reference: ${show("market_brent_weekly")}. Agriculture, energy and metals group indices use World Bank monthly data; gold, silver and the crude composite retain their separate monthly references.`}
        >
          <p className="text-xs text-muted-foreground mt-3">
            World Bank monthly indices through Nov 2026 · weekly Brent and
            monthly price references remain distinct
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            {[
              "market_agriculture_index",
              "market_energy_index",
              "market_metals_index",
              "market_brent_weekly",
            ].map((metric) => (
              <Metric key={metric} rows={commodities} metric={metric} />
            ))}
          </div>
          <Subsection
            title="Agriculture"
            description="World Bank agriculture group index, 2010=100. Monthly observations are not converted into weekly values."
          >
            <History
              rows={commodityGroups}
              metrics={["market_agriculture_index"]}
            />
            <QuarterValues
              rows={commodityGroups}
              title="Agriculture index · monthly observations"
              metrics={["market_agriculture_index"]}
              unit="index (2010=100)"
            />
          </Subsection>
          <Subsection
            title="Energy"
            description="Energy group index and crude references. Brent weekly observations and the crude composite monthly average answer different questions."
          >
            <div className="grid lg:grid-cols-2 gap-5">
              <History
                rows={commodityGroups}
                metrics={["market_energy_index"]}
              />
              <History
                rows={brentWeekly}
                title="Brent crude · quarter weekly observations"
              />
            </div>
            <QuarterValues
              rows={commodityGroups}
              title="Energy index · monthly observations"
              metrics={["market_energy_index"]}
              unit="index (2010=100)"
            />
            <QuarterValues
              rows={brentWeekly}
              title="Brent crude · weekly observations"
              unit="US$ / barrel"
            />
          </Subsection>
          <Subsection
            title="Metals"
            description="Metals & minerals group index alongside gold and silver monthly reference prices. Precious-metal prices are not treated as base-metal futures."
          >
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {["market_metals_index", "market_gold", "market_silver"].map(
                (metric) => (
                  <History
                    key={metric}
                    rows={[...commodityGroups, ...monthlyCommodities]}
                    metrics={[metric]}
                  />
                ),
              )}
            </div>
            <QuarterValues
              rows={[...commodityGroups, ...monthlyCommodities]}
              title="Metals · monthly group and reference observations"
              metrics={["market_metals_index", "market_gold", "market_silver"]}
            />
          </Subsection>
          <Pending>
            Weather derivatives, MCX/NCDEX contract-specific futures/options
            activity and Indian reference prices remain pending. Futures charts
            must name the contract month and handle contract rolls; no weather
            or contract values have been estimated.
          </Pending>
          <Sources rows={commodities} />
        </Panel>

        <Panel
          id="currency-markets"
          title="Currency"
          index={4}
          summary={`USD / INR weekly reference: ${show("fx_weekly_USD")}. Five INR references and six cross pairs use same-date ECB observations. A higher INR quote means rupee depreciation; these are not executable prices or FBIL benchmarks.`}
        >
          <p className="text-xs text-muted-foreground mt-3">
            USD · EUR · GBP · JPY · CHF against INR · 13 week-end observations
            through 24 Dec 2026
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
            {currencies.map((currency) => (
              <Metric
                key={currency}
                rows={currencyRows}
                metric={`fx_weekly_${currency}`}
              />
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {fxWeekly.map((history, index) => (
              <History
                key={currencies[index]}
                rows={history}
                title={`${currencies[index]} / INR · quarter weekly observations`}
              />
            ))}
          </div>
          <QuarterValues
            rows={currencyRows}
            title="Currency references · quarter observations"
            unit="INR per currency · JPY per 100 yen"
          />
          <History
            rows={rebaseSeries(fxWeekly)}
            title="Currency comparison · common 02 October base = 100"
          />
          <CrossPairs rows={rows} />
          <p className="text-xs text-muted-foreground mt-4">
            Source: ECB statistics. SERNET calculates INR per currency as INR
            per EUR ÷ currency per EUR, using the same source date. EUR is
            direct; JPY is per 100 yen. The week ending 25 Dec uses 24 Dec, the
            last ECB publication day that week. These are dated reference
            observations, not live or transaction rates.
          </p>
          <Sources
            rows={currencyRows}
            title="Derived weekly quotes & sources"
          />
          <Sources
            rows={rows.filter((row) =>
              row.metric.startsWith("market_ecb_weekly_"),
            )}
            title="Original weekly ECB observations"
          />
          <Pending>
            Currency futures/options activity remains pending a verified,
            reusable exchange history. Cross pairs are calculations from the
            published ECB observations, not independently sourced market quotes.
          </Pending>
        </Panel>

        <Panel
          id="real-estate"
          title="Real Estate"
          index={5}
          summary={`All-India HPI: ${show("market_re_hpi")}. The quarterly housing-price index is shown separately from monthly commercial-real-estate credit growth; neither is a live property valuation.`}
        >
          <p className="text-xs text-muted-foreground mt-3">
            RBI HPI through Q2 FY2026–27 · commercial-real-estate credit through
            Oct 2026
          </p>
          <div className="grid sm:grid-cols-3 gap-3 mt-4">
            {[
              "market_re_hpi",
              "market_re_hpi_yoy",
              "market_re_nbfc_credit_yoy",
            ].map((metric) => (
              <Metric key={metric} rows={realEstate} metric={metric} />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <History
              rows={realEstate}
              metrics={["market_re_hpi"]}
              title="All-India HPI · quarterly history"
            />
            <History
              rows={realEstate}
              metrics={["market_re_hpi_yoy"]}
              title="HPI growth · year-on-year"
            />
          </div>
          <QuarterValues
            rows={realEstate}
            title="Housing prices · quarterly observations"
            metrics={["market_re_hpi", "market_re_hpi_yoy"]}
          />
          <Subsection
            title="Commercial real-estate credit"
            description="RBI sectoral NBFC/HFC credit growth is a financing indicator, not a property-price index."
          >
            <History
              rows={realEstate}
              metrics={["market_re_nbfc_credit_yoy"]}
            />
            <QuarterValues
              rows={realEstate}
              title="Commercial real-estate credit · monthly YoY observations"
              metrics={["market_re_nbfc_credit_yoy"]}
              unit="% year-on-year"
            />
          </Subsection>
          <Pending>
            City-level HPI, housing launches/inventory, REIT metrics and RERA
            project indicators remain pending. These could be added later from
            RBI city tables, stock-exchange filings and state RERA publications
            after display rights and comparable definitions are confirmed.
          </Pending>
          <Sources rows={realEstate} />
        </Panel>
      </div>
      <div className="grid sm:grid-cols-2 gap-5 mt-7">
        <section className="rounded-lg border border-border p-5">
          <h3 className="font-semibold text-sm">
            From numbers to understanding
          </h3>
          <p className="text-xs text-muted-foreground mt-2">
            Keep analysis and education alongside the data. Routine reports will
            be considered for archiving only once their replacements are
            complete.
          </p>
          <Link
            to="/insights"
            className="inline-flex items-center gap-2 text-xs text-primary mt-4"
          >
            Explore Insights <ArrowUpRight className="h-3 w-3" />
          </Link>
        </section>
        <section className="rounded-lg border border-border p-5">
          <h3 className="font-semibold text-sm">
            One coordinated update policy
          </h3>
          <p className="text-xs text-muted-foreground mt-2">
            A weekly educational refresh is the preferred target. Collection
            policy and scheduling remain deferred until Macro, Markets and Funds
            coverage is agreed; no automatic collection or scheduled task has
            been enabled.
          </p>
        </section>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mt-7 border-t border-border pt-5">
        Quarter review: weekly market series show 01 Oct–24 Dec observations
        where published; debt and commodity monthly series, OIS and real-estate
        indicators retain their actual release frequencies. Histories are
        limited to verified observations—not complete long-term trends. Missing
        data is never replaced with zero. For investor education only, not
        investment advice.
      </p>
    </>
  );
}
