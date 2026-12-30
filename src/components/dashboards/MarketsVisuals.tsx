import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DashboardExpandTrigger,
  DashboardSeriesLegend,
  DashboardTrendIcon,
} from "./DashboardPrimitives";
import {
  dashboardDirectionClass,
  dashboardDirectionColor,
  dashboardSeriesStyle,
  dashboardDateLabel,
  dashboardFullDate,
  dashboardPeriodLabel,
  dashboardValue,
  dashboardTicks,
} from "@/lib/dashboardPresentation";
import {
  marketChange,
  periodChange,
  crossRateHistory,
  yieldSnapshot,
} from "@/lib/marketsDashboard";
import {
  latestObservation,
  lineDomain,
  type MacroObservation,
} from "@/lib/macroDashboard";
import {
  number,
  signed,
  name,
  colors,
  sectorMetrics,
  crossPairs,
  displayUnit,
  metricOrigin,
  metricOriginDetail,
} from "@/lib/marketsPresentation";
export function Trend({
  rows,
  metric,
}: {
  rows: MacroObservation[];
  metric: string;
}) {
  const change = marketChange(rows, metric);
  return (
    <p
      className={`mt-2 inline-flex items-start gap-1.5 text-xs ${dashboardDirectionClass(change?.value ?? 0)}`}
    >
      {change && <DashboardTrendIcon value={change.value} />}
      <span>
        {change
          ? `${change.direction}${Math.abs(change.value) > 0.000001 ? ` ${dashboardValue(Math.abs(change.value), change.unit)}` : ""} vs ${dashboardPeriodLabel(change.previous)}`
          : "Verified comparison pending"}
      </span>
    </p>
  );
}
function OverviewTrend({
  rows,
  metric,
}: {
  rows: MacroObservation[];
  metric: string;
}) {
  const change = marketChange(rows, metric);
  if (!change)
    return (
      <span
        data-testid="market-overview-trend"
        className="text-[10px] text-muted-foreground"
      >
        Comparison pending
      </span>
    );
  const tone = dashboardDirectionClass(change.value);
  return (
    <span
      data-testid="market-overview-trend"
      className={`mt-1 inline-flex items-start gap-1.5 text-[10px] leading-snug ${tone}`}
    >
      <DashboardTrendIcon value={change.value} />
      <span>
        {change.direction}{" "}
        {Math.abs(change.value) > 0.000001
          ? `${dashboardValue(Math.abs(change.value), change.unit)} `
          : ""}
        vs {dashboardPeriodLabel(change.previous)}
      </span>
    </span>
  );
}

export function MarketOverviewValues({
  rows,
  metrics,
  showOrigins = false,
  referenceStart = "",
}: {
  rows: MacroObservation[];
  metrics: string[];
  showOrigins?: boolean;
  referenceStart?: string;
}) {
  const split = referenceStart ? metrics.indexOf(referenceStart) : -1;
  const primaryMetrics = split >= 0 ? metrics.slice(0, split) : metrics;
  const referenceMetrics = split >= 0 ? metrics.slice(split) : [];
  const renderValues = (items: string[]) => (
    <dl className="space-y-2">
      {items.map((metric, index) => {
        const current = latestObservation(rows, metric);
        const origin = metricOrigin(metric);
        return (
          <div
            key={metric}
            className="min-w-0 border-b border-border/60 pb-2 last:border-b-0 last:pb-0"
          >
            {/* The value column is capped so a long quoted unit can never
                squeeze the metric name down to one letter per line. */}
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,58%)] gap-x-3">
              <dt className="min-w-0">
                <span className="block text-xs font-medium leading-tight">
                  {name(metric)}
                </span>
                {showOrigins && origin && (
                  <span className="mt-1 block text-[10px] leading-snug text-muted-foreground">
                    {origin}
                  </span>
                )}
              </dt>
              <dd className="min-w-0 text-right">
                <span
                  className={`block font-semibold tabular-nums ${index === 0 && items === primaryMetrics ? "text-2xl" : "text-sm"}`}
                >
                  {current ? (
                    <MarketValue
                      value={dashboardValue(current.value, current.unit)}
                    />
                  ) : (
                    "Pending"
                  )}
                </span>
                <OverviewTrend rows={rows} metric={metric} />
              </dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
  return (
    <div className="space-y-4">
      {renderValues(primaryMetrics)}
      {referenceMetrics.length > 0 && (
        <div>
          <p className="mb-3 border-t border-border pt-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Reference rates
          </p>
          {renderValues(referenceMetrics)}
        </div>
      )}
    </div>
  );
}

/** Keep index bases readable without giving the unit the headline's size. */
function MarketValue({ value }: { value: string }) {
  const [amount, ...unit] = value.split(" · ");
  return (
    <>
      {amount}
      {unit.length > 0 && (
        <span className="mt-1 block text-xs font-normal leading-snug text-muted-foreground">
          {unit.join(" · ")}
        </span>
      )}
    </>
  );
}

export function Metric({
  rows,
  metric,
  compact = false,
}: {
  rows: MacroObservation[];
  metric: string;
  compact?: boolean;
}) {
  const current = latestObservation(rows, metric);
  const origin = metricOriginDetail(metric);
  return (
    <div className="min-w-0 border border-border rounded-md p-3 bg-background/60">
      <p className="text-xs text-muted-foreground">{name(metric)}</p>
      <p
        className={`${compact ? "text-lg" : "text-xl"} font-semibold mt-2 tabular-nums`}
      >
        {current ? (
          <MarketValue value={dashboardValue(current.value, current.unit)} />
        ) : (
          "Not available"
        )}
      </p>
      {origin && (
        <p className="mt-2 text-[10px] leading-snug text-muted-foreground">
          {origin}
        </p>
      )}
      <Trend rows={rows} metric={metric} />
      <p className="text-[11px] text-muted-foreground mt-2">
        {current?.period_label}
      </p>
    </div>
  );
}
export function QuarterValues({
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
        {unit && (
          <p className="text-[11px] text-muted-foreground">
            {displayUnit(unit)}
          </p>
        )}
        {metrics.map((metric) => {
          const history = selectedRows
            .filter((row) => row.metric === metric)
            .sort((a, b) => a.period_end.localeCompare(b.period_end));
          const latest = history[history.length - 1];
          return (
            <div key={metric} className="border border-border rounded-md">
              <div className="p-3 border-b border-border bg-muted/30">
                <p className="text-xs font-medium">{name(metric)}</p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {latest ? displayUnit(latest.unit) : "Unit pending"}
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
                {displayUnit(unit)}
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
                      {latest ? displayUnit(latest.unit) : "Unit pending"}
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
export function Sources({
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
                "Release / verification",
                "Source / methodology",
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
                key={`${row.metric}-${dashboardFullDate(row.period_end)}`}
                className="border-b border-border/60"
              >
                <td className="p-2">{name(row.metric)}</td>
                <td className="p-2 whitespace-nowrap">{row.period_label}</td>
                <td className="p-2">{dashboardValue(row.value, row.unit)}</td>
                <td className="p-2 whitespace-nowrap">
                  {dashboardFullDate(row.release_date)}
                  <span className="block">
                    Verified {dashboardFullDate(row.verified_on)}
                  </span>
                </td>
                <td className="p-2">
                  <a
                    href={row.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    {row.source_name}
                  </a>
                  <p className="mt-2 min-w-48">{row.note}</p>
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
export function History({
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
  const [inspected, setInspected] = useState<MacroObservation | null>(null);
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
    <figure className="mt-5 min-w-0 pt-2">
      <figcaption className="text-sm font-medium mb-2">{chartTitle}</figcaption>
      <p className="text-[11px] text-muted-foreground mb-2">
        {selectedRows[0] ? displayUnit(selectedRows[0].unit) : "Unit pending"} ·
        observed dates only ·{" "}
        {zeroBase ? "zero included" : "non-zero vertical scale"}
      </p>
      <svg
        viewBox="0 0 580 224"
        role="img"
        aria-label={chartTitle}
        className="w-full h-auto"
      >
        <title>{chartTitle}</title>
        {dashboardTicks(low, high).map((value) => (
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
              {value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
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
                strokeDasharray={dashboardSeriesStyle(index).dash}
                points={points
                  .map((row) => `${x(row.period_end)},${y(row.value)}`)
                  .join(" ")}
              />
              {points.map((row) => (
                <g
                  key={dashboardFullDate(row.period_end)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${name(metric)} · ${row.period_label}: ${number(row.value)} ${displayUnit(row.unit)}`}
                  onClick={() => setInspected(row)}
                  onFocus={() => setInspected(row)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setInspected(row);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-primary"
                >
                  <circle
                    cx={x(row.period_end)}
                    cy={y(row.value)}
                    r="14"
                    fill="transparent"
                  />
                  <circle
                    cx={x(row.period_end)}
                    cy={y(row.value)}
                    r="3.5"
                    fill={colors[index % colors.length]}
                  />
                </g>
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
          {dashboardDateLabel(
            dates[0]!,
            selectedRows.find((row) => row.period_end === dates[0])
              ?.period_label,
          )}
        </text>
        <text
          x="548"
          y="207"
          fontSize="12"
          textAnchor="end"
          fill="currentColor"
          className="text-muted-foreground"
        >
          {dashboardDateLabel(
            dates[dates.length - 1]!,
            selectedRows.find(
              (row) => row.period_end === dates[dates.length - 1],
            )?.period_label,
          )}
        </text>
      </svg>
      <p
        aria-live="polite"
        className="min-h-8 text-xs text-muted-foreground mb-3"
      >
        {(() => {
          const point =
            selectedRows.find(
              (row) =>
                row.metric === inspected?.metric &&
                row.period_end === inspected.period_end,
            ) ??
            selectedRows.find(
              (row) =>
                row.metric === metrics[0] && row.period_end === dates.at(-1),
            ) ??
            selectedRows.at(-1);
          return point
            ? `${name(point.metric)} · ${dashboardPeriodLabel(point.period_label)}: ${dashboardValue(point.value, point.unit)}`
            : "No verified observation is available.";
        })()}
      </p>
      <DashboardSeriesLegend
        items={metrics.map((metric) => ({ key: metric, label: name(metric) }))}
      />
    </figure>
  );
}
export function YieldCurve({ rows }: { rows: MacroObservation[] }) {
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
        {dashboardTicks(low, high).map((value) => (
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {["91D", "182D", "364D", "10Y"].map((label) => {
          const current = points.find((p) => p.label === label);
          const prior = previous.find((p) => p.label === label);
          return (
            <div
              key={label}
              className="border border-border rounded-md p-2 text-xs"
            >
              <p className="font-medium">{label}</p>
              <p className="mt-1">
                {current ? `${number(current.value)}%` : "Pending"}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {current?.period_end
                  ? dashboardFullDate(current.period_end)
                  : "No same-date observation"}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Previous: {prior ? `${number(prior.value)}%` : "Pending"}
              </p>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs">
        <span style={{ color: colors[0] }}>
          Latest points: {dates[0] ?? "Pending"}
        </span>
        <span style={{ color: colors[1] }}>
          Previous points: {dates[1] ?? "Pending"}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        Selected instruments, not a fitted zero-coupon curve. The gap from one
        to ten years contains no verified intermediate tenors.
      </p>
    </figure>
  );
}
export function SectorHeatmap({ rows }: { rows: MacroObservation[] }) {
  const dates = rows
    .filter((row) => sectorMetrics.some((metric) => metric === row.metric))
    .map((row) => row.period_end)
    .sort();
  const first = dates[0];
  const last = dates.at(-1);
  return (
    <div className="mt-4">
      <div className="flex flex-wrap justify-between gap-2">
        <h4 className="text-sm font-medium">
          Sector performance · quarter heat map
        </h4>
        <span className="text-[11px] text-muted-foreground">
          {first && last
            ? `${dashboardFullDate(first)} → ${dashboardFullDate(last)}`
            : "Verified history pending"}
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
              ? "bg-dashboard-positive/10 border-dashboard-positive/20"
              : quarter.value < 0
                ? "bg-dashboard-negative/10 border-dashboard-negative/20"
                : "bg-muted/30"
            : "bg-muted/30";
          return (
            <Link
              to="/dashboards"
              search={{
                tab: "markets",
                dimension: "equity",
                view: "Sector Performance",
                chart: metric,
              }}
              key={metric}
              className={`rounded-md border p-3 hover:border-primary focus-visible:outline-primary ${tone}`}
            >
              <p className="text-xs font-medium">{name(metric)}</p>
              <p
                className={`text-2xl font-semibold mt-2 tabular-nums ${dashboardDirectionClass(quarter?.value ?? 0)}`}
              >
                {quarter ? `${signed(quarter.value)}%` : "—"}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Quarter change
              </p>
              <p className="text-sm font-semibold mt-3 tabular-nums">
                {latest ? number(latest.value) : "—"}
              </p>
              <p className="text-[10px] text-muted-foreground">Latest close</p>
              <p
                className={`text-[11px] mt-2 ${dashboardDirectionClass(week?.value ?? 0)}`}
              >
                {week
                  ? `Week: ${signed(week.value)}%`
                  : "Weekly comparison pending"}
              </p>
            </Link>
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
export function CrossPairs({ rows }: { rows: MacroObservation[] }) {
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
              {latest ? displayUnit(latest.unit) : "—"} · {latest?.period_end}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              <span className={dashboardDirectionClass(week?.value ?? 0)}>
                Week: {week ? `${signed(week.value)}%` : "—"}
              </span>{" "}
              ·{" "}
              <span className={dashboardDirectionClass(quarter?.value ?? 0)}>
                Quarter: {quarter ? `${signed(quarter.value)}%` : "—"}
              </span>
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
                  {latest
                    ? `${number(latest.value)} ${displayUnit(latest.unit)}`
                    : "—"}
                </td>
                <td className="p-2 whitespace-nowrap">
                  {latest?.period_end
                    ? dashboardFullDate(latest.period_end)
                    : "—"}
                </td>
                <td
                  className={`p-2 tabular-nums ${dashboardDirectionClass(week?.value ?? 0)}`}
                >
                  {week ? `${signed(week.value)}%` : "—"}
                </td>
                <td
                  className={`p-2 tabular-nums ${dashboardDirectionClass(quarter?.value ?? 0)}`}
                >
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
export function Pending({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border p-4 mt-4 text-xs leading-relaxed text-muted-foreground">
      <span className="font-semibold text-foreground">Coverage pending. </span>
      {children}
    </div>
  );
}

export function Chart({
  rows,
  metrics,
  title,
  zeroBase = false,
}: {
  rows: MacroObservation[];
  metrics?: string[];
  title: string;
  zeroBase?: boolean;
}) {
  return (
    <div className="min-w-0 border border-border rounded-lg p-3 sm:p-4">
      <History
        key={title}
        rows={rows}
        {...(metrics ? { metrics } : {})}
        title={title}
        zeroBase={zeroBase}
      />
      <Dialog>
        <div className="mt-3 flex justify-end">
          <DashboardExpandTrigger title={title} />
        </div>
        <DialogContent className="max-w-5xl w-[calc(100%_-_2rem)] max-h-[90vh] overflow-y-auto">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Dated observations only. Select a point to inspect its value.
          </DialogDescription>
          <History
            key={title}
            rows={rows}
            {...(metrics ? { metrics } : {})}
            title={title}
            zeroBase={zeroBase}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function FlowBars({ rows }: { rows: MacroObservation[] }) {
  const dates = [...new Set(rows.map((r) => r.period_end))].sort();
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <figure className="mt-4">
      <figcaption className="text-sm font-medium">
        Institutional cash-market participation
      </figcaption>
      <p className="text-xs text-muted-foreground mt-2">
        ₹ crore · net buy less sell · daily snapshots, not weekly totals
      </p>
      <div className="mt-4 space-y-3">
        {dates.map((date) => (
          <div key={date}>
            <p className="text-[11px] mb-1">{date}</p>
            {["market_fii_net", "market_dii_net"].map((metric, i) => {
              const r = rows.find(
                (r) => r.period_end === date && r.metric === metric,
              );
              return (
                <div
                  key={metric}
                  className="grid grid-cols-[5rem_minmax(0,1fr)_5rem] gap-2 items-center text-[10px] min-h-8"
                >
                  <span>{i === 0 ? "FII/FPI" : "DII"}</span>
                  <div className="relative h-4 bg-muted/30">
                    <span className="absolute inset-y-0 left-1/2 border-l border-foreground/40" />
                    {r && (
                      <span
                        className="absolute inset-y-1"
                        style={{
                          background: dashboardDirectionColor(r.value),
                          left:
                            r.value >= 0
                              ? "50%"
                              : `${50 - (Math.abs(r.value) / max) * 50}%`,
                          width: `${(Math.abs(r.value) / max) * 50}%`,
                        }}
                      />
                    )}
                  </div>
                  <span
                    className={`text-right tabular-nums ${dashboardDirectionClass(r?.value ?? 0)}`}
                  >
                    {r ? signed(r.value) : "Pending"}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        <span className="text-dashboard-positive">Green: net buying</span> ·{" "}
        <span className="text-dashboard-negative">Red: net selling</span>.
        Colour indicates direction, not investment merit.
      </p>
    </figure>
  );
}
