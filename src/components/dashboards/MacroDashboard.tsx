import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link, useLocation } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Landmark,
  Wallet,
  Layers3,
  Factory,
  Globe2,
  TrendingUp,
  ArrowLeft,
  CalendarDays,
} from "lucide-react";
import {
  macroDashboardQuery,
  latestObservation,
  changeLabel,
  fiscalProgress,
  usPolicyRange,
  materialChange,
  policyCorridor,
  barScale,
  lineDomain,
  formatMacroValue,
  tradeBalanceBridge,
  type MacroObservation,
} from "@/lib/macroDashboard";

import { useEffect, useState } from "react";
import {
  upcomingEconomicReleasesQuery,
  type EconomicRelease,
} from "@/lib/economicReleases";
import {
  macroDimensions,
  macroDimension,
  chartIndex,
  type MacroDimension,
} from "@/lib/macroWorkspace";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DashboardChangeNote,
  DashboardExpandTrigger,
  DashboardSeriesLegend,
  DashboardTileContent,
  DashboardTrendIcon,
} from "@/components/dashboards/DashboardPrimitives";
import {
  dashboardSeriesStyle,
  dashboardTileClass,
  dashboardDirectionClass,
  dashboardDirectionColor,
  dashboardDateLabel,
  dashboardFullDate,
  dashboardPeriodLabel,
  dashboardTicks,
} from "@/lib/dashboardPresentation";

const sections = [
  {
    id: "policy",
    title: "Monetary Policy",
    metric: "repo",
    label: "Policy repo rate",
    cadence: "RBI decisions",
    icon: Landmark,
  },
  {
    id: "finances",
    title: "Government Finances",
    metric: "fiscal_deficit",
    label: "Fiscal deficit · annual budget used",
    cadence: "Monthly · fiscal year to date",
    icon: Wallet,
  },
  {
    id: "inflation",
    title: "Inflation",
    metric: "cpi",
    label: "Headline CPI inflation",
    cadence: "Monthly · year on year",
    icon: Layers3,
  },
  {
    id: "activity",
    title: "Economic Activity",
    metric: "iip",
    label: "IIP & core-industry growth",
    cadence: "Monthly · year on year",
    icon: Factory,
  },
  {
    id: "external",
    title: "External Position",
    metric: "trade_balance",
    label: "Goods + services trade balance",
    cadence: "Monthly · US$ billion",
    icon: ArrowUpRight,
  },
  {
    id: "growth",
    title: "Growth Monitor",
    metric: "gdp",
    label: "Real GDP growth",
    cadence: "Quarterly · year on year",
    icon: TrendingUp,
  },
  {
    id: "global",
    title: "Global Context",
    metric: "us_upper",
    label: "US federal funds target range",
    cadence: "FOMC decisions",
    icon: Globe2,
  },
];
// Keep overview headlines compact; full constituent coverage stays in each workspace.
const overviewMetrics: Record<string, string[]> = {
  policy: ["repo", "sdf", "msf", "crr", "slr"],
  finances: [
    "fiscal_deficit",
    "fiscal_target",
    "revenue_receipts",
    "revenue_expenditure",
    "capital_expenditure",
  ],
  inflation: ["cpi", "wpi", "food"],
  activity: ["iip", "core", "manufacturing_iip"],
  external: ["trade_balance", "forex", "current_account"],
  growth: ["gdp", "nominal_gdp", "real_gva", "nominal_gva"],
  global: ["us_lower", "us_upper"],
};
const labels: Record<string, string> = {
  repo: "Repo",
  sdf: "SDF",
  msf: "MSF",
  crr: "CRR",
  slr: "SLR",
  fiscal_deficit: "Fiscal deficit · FYTD",
  fiscal_target: "Annual budget estimate",
  revenue_receipts: "Revenue receipts",
  tax_receipts: "Net tax receipts",
  nontax_receipts: "Non-tax receipts",
  nondebt_receipts: "Non-debt capital receipts",
  revenue_expenditure: "Revenue expenditure",
  capital_expenditure: "Capital expenditure",
  interest_payments: "Interest payments (within revenue expenditure)",
  cpi: "CPI",
  food: "Food inflation (CFPI)",
  rural_cpi: "Rural CPI",
  urban_cpi: "Urban CPI",
  wpi: "WPI",
  wpi_primary: "Primary articles",
  wpi_fuel: "Fuel & power",
  wpi_manufactured: "Manufactured products",
  iip: "IIP",
  manufacturing_iip: "Manufacturing",
  mining_iip: "Mining",
  electricity_iip: "Electricity & gas",
  water_iip: "Water & waste",
  core: "Core industries",
  core_electricity: "Electricity",
  core_iron: "Iron ore",
  core_coal: "Coal",
  core_refinery: "Refinery products",
  core_steel: "Steel",
  core_gas: "Natural gas",
  core_crude: "Crude oil",
  core_fertilizers: "Fertilizers",
  core_cement: "Cement",
  goods_exports: "Goods exports",
  goods_imports: "Goods imports",
  services_exports: "Services exports*",
  services_imports: "Services imports*",
  trade_balance: "Total trade balance*",
  gdp: "Real GDP",
  nominal_gdp: "Nominal GDP",
  real_gva: "Real GVA",
  nominal_gva: "Nominal GVA",
  primary_gva: "Primary GVA",
  secondary_gva: "Secondary GVA",
  tertiary_gva: "Services GVA",
  forex: "Forex reserves",
  current_account: "Current-account balance",
  current_account_gdp: "Current account · % of GDP",
  bop_reserve_change: "Reserve accretion · BoP basis",
  cpi_food_beverages: "Food & beverages",
  cpi_tobacco: "Paan, tobacco & intoxicants",
  cpi_clothing: "Clothing & footwear",
  cpi_housing: "Housing & utilities",
  cpi_furnishings: "Household furnishings",
  cpi_health: "Health",
  cpi_transport: "Transport",
  cpi_information: "Information & communication",
  cpi_recreation: "Recreation & culture",
  cpi_education: "Education",
  cpi_restaurants: "Restaurants & accommodation",
  cpi_personal: "Personal care & other services",
  us_lower: "US target · lower bound",
  us_upper: "US target · upper bound",
};
function format(row?: MacroObservation) {
  return row ? formatMacroValue(row.value, row.unit) : "—";
}
function formatSigned(value: number, unit: string) {
  return `${value > 0 ? "+" : ""}${formatMacroValue(value, unit)}`;
}
function MacroOverviewValues({
  rows,
  metrics,
}: {
  rows: MacroObservation[];
  metrics: string[];
}) {
  const periods = [
    ...new Set(
      metrics
        .map((metric) => latestObservation(rows, metric)?.period_label)
        .filter(Boolean),
    ),
  ];
  const fiscal = fiscalProgress(rows);
  const range = usPolicyRange(rows);
  const visibleMetrics = range
    ? metrics.filter((metric) => metric !== "us_upper")
    : metrics;
  return (
    <dl className="space-y-1.5">
      {visibleMetrics.map((metric, index) => {
        const row = latestObservation(rows, metric);
        const change = changeLabel(rows, metric);
        const direction = change.startsWith("Up")
          ? 1
          : change.startsWith("Down")
            ? -1
            : 0;
        const tone = dashboardDirectionClass(direction);
        return (
          <div
            key={metric}
            className="min-w-0 border-b border-border/60 pb-1.5 last:border-b-0 last:pb-0"
            data-testid="macro-overview-value"
          >
            <dt className="text-xs font-medium leading-tight">
              {metric === "us_lower" && range
                ? "US federal funds target range"
                : (labels[metric] ?? metric)}
            </dt>
            <dd className="mt-1">
              <span
                className={`block font-semibold tabular-nums ${index === 0 ? "text-2xl" : "text-sm"}`}
              >
                {metric === "fiscal_deficit" && fiscal
                  ? `${fiscal.percent.toFixed(1)}% of annual budget used`
                  : metric === "us_lower" && range
                    ? `${range.lower.value.toFixed(2)}–${range.upper.value.toFixed(2)}%`
                    : row
                      ? format(row)
                      : "Pending"}
              </span>
              {metric === "fiscal_deficit" && fiscal && (
                <span className="block text-xs font-normal mt-1">
                  {format(fiscal.actual)}
                </span>
              )}
              {periods.length > 1 && (
                <span className="block text-[10px] font-normal text-muted-foreground mt-1">
                  {row?.period_label ?? "Awaiting verified source"}
                </span>
              )}
              <span
                data-testid="macro-overview-trend"
                className={`mt-0.5 inline-flex items-start gap-1.5 text-[10px] font-normal leading-snug ${tone}`}
              >
                {change.startsWith("Unchanged") ||
                change.startsWith("Up") ||
                change.startsWith("Down") ? (
                  <DashboardTrendIcon value={direction} />
                ) : null}
                <span>{change}</span>
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
function formatReleaseDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
function Source({ row }: { row: MacroObservation }) {
  return (
    <a
      href={row.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-primary underline underline-offset-4"
    >
      {row.source_name}
      <ArrowUpRight className="h-3 w-3 shrink-0" />
      <span className="sr-only"> official source (opens in new tab)</span>
    </a>
  );
}
function DataTable({
  rows,
  open = false,
}: {
  rows: MacroObservation[];
  open?: boolean;
}) {
  if (!rows.length) return null;
  return (
    <details open={open} className="mt-5 border-t border-border pt-3">
      <summary className="cursor-pointer text-xs font-medium text-primary min-h-8">
        View figures & source notes
      </summary>
      <div className="overflow-x-auto mt-3">
        <table className="w-full text-xs text-left">
          <caption className="sr-only">
            Verified figures, reporting periods and official sources
          </caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2 pr-3">Indicator / period</th>
              <th className="py-2 pr-3">Value</th>
              <th className="py-2">Source & release</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={`${row.metric}-${row.period_end}`}
                className="border-b border-border/60 align-top"
              >
                <td className="py-3 pr-3">
                  <span className="font-medium">
                    {labels[row.metric] ?? row.metric}
                  </span>
                  <div className="text-muted-foreground">
                    {row.period_label}
                  </div>
                  <p className="mt-1 text-muted-foreground max-w-xs">
                    {row.note}
                  </p>
                </td>
                <td className="py-3 pr-3 tabular-nums whitespace-nowrap">
                  {format(row)}
                </td>
                <td className="py-3">
                  <Source row={row} />
                  <div className="mt-1 text-muted-foreground">
                    Released {dashboardFullDate(row.release_date)}
                    <br />
                    Verified {row.verified_on}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
function Metric({
  rows,
  metric,
  title,
}: {
  rows: MacroObservation[];
  metric: string;
  title?: string;
}) {
  const row = latestObservation(rows, metric);
  const change = changeLabel(rows, metric);
  const direction = change.startsWith("Up")
    ? 1
    : change.startsWith("Down")
      ? -1
      : 0;
  return (
    <div className="min-w-0 rounded-md border border-border bg-muted/25 p-3">
      <p className="text-xs text-muted-foreground">{title ?? labels[metric]}</p>
      <p className="text-xl font-semibold tabular-nums mt-2 break-words">
        {format(row)}
      </p>
      <p className="text-[11px] text-muted-foreground mt-1">
        {row?.period_label ?? "Awaiting verified source"}
      </p>
      <p
        className={`mt-2 inline-flex items-start gap-1.5 text-[11px] ${dashboardDirectionClass(direction)}`}
      >
        <DashboardTrendIcon value={direction} />
        <span>{change}</span>
      </p>
    </div>
  );
}
function PairedComparison({
  rows,
  metrics,
  title,
}: {
  rows: MacroObservation[];
  metrics: string[];
  title: string;
}) {
  const history = rows.filter((row) => metrics.includes(row.metric));
  const dates = [...new Set(history.map((row) => row.period_end))].sort();
  const label = (date: string) =>
    dashboardDateLabel(
      date,
      history.find((row) => row.period_end === date)?.period_label,
    );
  return (
    <figure
      className="mt-5 min-w-0 rounded-md border border-border bg-muted/10 p-3"
      data-testid="macro-paired-comparison"
    >
      <figcaption className="text-xs font-semibold">{title}</figcaption>
      <p className="mt-1 text-[11px] text-muted-foreground">
        Two stored periods · direct comparison, not a continuous trend
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[420px] text-xs">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2 pr-3 text-left font-medium">Indicator</th>
              {dates.map((date) => (
                <th key={date} className="py-2 px-2 text-right font-medium">
                  {label(date)}
                </th>
              ))}
              <th className="py-2 pl-2 text-right font-medium">Change</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric) => {
              const points = history.filter((row) => row.metric === metric);
              return (
                <tr
                  key={metric}
                  className="border-b border-border/60 last:border-0"
                >
                  <th className="py-3 pr-3 text-left font-medium">
                    {labels[metric] ?? metric}
                  </th>
                  {dates.map((date) => {
                    const row = points.find(
                      (point) => point.period_end === date,
                    );
                    return (
                      <td
                        key={date}
                        className="py-3 px-2 text-right tabular-nums"
                      >
                        {format(row)}
                      </td>
                    );
                  })}
                  <td
                    className={`py-3 pl-2 text-right ${dashboardDirectionClass(changeLabel(rows, metric).startsWith("Up") ? 1 : changeLabel(rows, metric).startsWith("Down") ? -1 : 0)}`}
                  >
                    {changeLabel(rows, metric)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/** Native SVG renders identically on the server. Only real dated points are plotted. */
function HistoryChart({
  rows,
  metrics,
  title,
  stepped = false,
}: {
  rows: MacroObservation[];
  metrics: string[];
  title: string;
  stepped?: boolean;
}) {
  const [active, setActive] = useState<MacroObservation | null>(null);
  const history = rows
    .filter((row) => metrics.includes(row.metric))
    .sort((a, b) => a.period_end.localeCompare(b.period_end));
  const units = new Set(history.map((row) => row.unit));
  const dates = [...new Set(history.map((row) => row.period_end))];
  if (dates.length < 2 || units.size !== 1)
    return (
      <div className="mt-4 rounded-md border border-dashed border-border p-4 text-xs text-muted-foreground">
        {title}: more comparable, verified observations are needed. No history
        has been inferred.
      </div>
    );
  if (dates.length === 2)
    return <PairedComparison rows={rows} metrics={metrics} title={title} />;
  const unit = history[0]?.unit ?? "%";
  const values = history.map((row) =>
    unit === "₹ crore" ? row.value / 100000 : row.value,
  );
  const { low, high } = lineDomain(values);
  const span = high - low;
  const start = Date.parse(dates[0] ?? ""),
    end = Date.parse(dates.at(-1) ?? "");
  const x = (date: string) =>
    82 + ((Date.parse(date) - start) / (end - start || 1)) * 464;
  const y = (value: number) =>
    142 - (((unit === "₹ crore" ? value / 100000 : value) - low) / span) * 112;
  const dateLabel = (date: string) =>
    dashboardDateLabel(
      date,
      history.find((row) => row.period_end === date)?.period_label,
    );
  return (
    <figure className="mt-5 min-w-0">
      <figcaption className="text-xs font-semibold mb-2">{title}</figcaption>
      <svg
        viewBox="0 0 600 185"
        className="w-full text-primary"
        role="img"
        aria-label={`${title}. ${history.map((row) => `${labels[row.metric]} ${row.period_label}: ${format(row)}`).join("; ")}`}
      >
        {dashboardTicks(low, high).map((value) => (
          <g key={value}>
            <line
              x1="82"
              x2="546"
              y1={142 - ((value - low) / span) * 112}
              y2={142 - ((value - low) / span) * 112}
              stroke="currentColor"
              opacity="0.12"
            />
            <text
              x="76"
              y={146 - ((value - low) / span) * 112}
              textAnchor="end"
              fill="currentColor"
              className="text-[26px] sm:text-[14px]"
            >
              {value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
            </text>
          </g>
        ))}
        {metrics.map((metric, index) => {
          const style = dashboardSeriesStyle(index);
          const points = history.filter((row) => row.metric === metric);
          const first = points[0];
          if (!first) return null;
          const path =
            `M ${x(first.period_end)} ${y(first.value)} ` +
            points
              .slice(1)
              .map((row) =>
                stepped
                  ? `H ${x(row.period_end)} V ${y(row.value)}`
                  : `L ${x(row.period_end)} ${y(row.value)}`,
              )
              .join(" ");
          return (
            <g key={metric}>
              {points.length > 1 && (
                <path
                  d={path}
                  fill="none"
                  stroke={style.color}
                  strokeWidth="2.5"
                  strokeDasharray={style.dash}
                />
              )}
              {points.map((row) => (
                <circle
                  key={row.period_end}
                  cx={x(row.period_end)}
                  cy={y(row.value)}
                  r="5"
                  fill={style.color}
                  tabIndex={0}
                  role="button"
                  aria-label={`${labels[metric]} · ${row.period_label}: ${format(row)}`}
                  onFocus={() => setActive(row)}
                  onMouseEnter={() => setActive(row)}
                  onClick={() => setActive(row)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setActive(row);
                    }
                  }}
                  className="cursor-pointer focus:outline-primary focus:outline-2"
                >
                  <title>{`${labels[metric]} · ${row.period_label}: ${format(row)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
        <text
          x="82"
          y="166"
          fill="currentColor"
          className="text-[26px] sm:text-[14px]"
        >
          {dateLabel(dates[0] ?? "")}
        </text>
        <text
          x="546"
          y="166"
          textAnchor="end"
          fill="currentColor"
          className="text-[26px] sm:text-[14px]"
        >
          {dateLabel(dates.at(-1) ?? "")}
        </text>
      </svg>
      <p
        aria-live="polite"
        className="min-h-10 text-xs text-foreground bg-muted/40 rounded-md p-2 mb-3"
      >
        {(() => {
          const selectedPoint =
            history.find(
              (row) =>
                row.metric === active?.metric &&
                row.period_end === active.period_end,
            ) ??
            history.find(
              (row) =>
                row.metric === metrics[0] && row.period_end === dates.at(-1),
            ) ??
            history.at(-1);
          return selectedPoint
            ? `${labels[selectedPoint.metric]} · ${dashboardPeriodLabel(selectedPoint.period_label)}: ${format(selectedPoint)} · released ${dashboardFullDate(selectedPoint.release_date)}`
            : "No verified observation is available.";
        })()}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <DashboardSeriesLegend
          items={metrics.map((metric) => ({
            key: metric,
            label: labels[metric] ?? metric,
          }))}
        />
        <span className="text-[11px] text-muted-foreground">
          {unit === "₹ crore" ? "₹ lakh crore · FYTD" : unit} · dated
          observations only
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground mt-2">
        Labelled line axis is narrowed to show changes; it does not start at
        zero. {dates.length} verified periods ·{" "}
        {dates.length === 2
          ? "two-point comparison, not a complete long-term trend"
          : "history within the available verified window"}
        . Full values are in the source table.
      </p>
    </figure>
  );
}
function ComparisonBars({
  rows,
  metrics,
  title,
}: {
  rows: MacroObservation[];
  metrics: string[];
  title: string;
}) {
  const items = metrics.flatMap((metric) => {
    const row = latestObservation(rows, metric);
    return row ? [row] : [];
  });
  if (!items.length) return null;
  const unit = items[0]?.unit;
  // Never plot amounts and percentage rates on one common scale.
  const comparable = items.filter(
    (row) => row.unit === unit && row.period_end === items[0]?.period_end,
  );
  const scale = barScale(comparable.map((row) => row.value));
  return (
    <figure className="mt-5">
      <figcaption className="text-xs font-semibold mb-4">
        {title} · {comparable[0]?.period_label}
      </figcaption>
      <div
        className="space-y-3"
        role="img"
        aria-label={`${title}. ${comparable.map((row) => `${labels[row.metric]}: ${format(row)}`).join("; ")}`}
      >
        {comparable.map((row) => (
          <div
            key={row.metric}
            className="grid grid-cols-[minmax(0,105px)_minmax(0,1fr)_minmax(0,110px)] gap-2 items-center text-[11px]"
          >
            <span className="text-muted-foreground">{labels[row.metric]}</span>
            <div className="relative h-6 bg-muted/50 rounded-sm">
              <span
                className="absolute inset-y-0 border-l border-muted-foreground/40"
                style={{ left: `${scale.zero}%` }}
              />
              <span
                className="absolute top-1 bottom-1 rounded-sm"
                style={{
                  backgroundColor: dashboardDirectionColor(row.value),
                  left: `${Math.min(scale.zero, scale.position(row.value))}%`,
                  width: `${Math.abs(scale.position(row.value) - scale.zero)}%`,
                }}
              />
            </div>
            <span className="font-semibold tabular-nums text-right">
              {format(row)}
            </span>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground mt-3">
        Common zero baseline · {unit === "₹ crore" ? "₹ lakh crore" : unit}.
        Component rates are not contributions.
      </p>
    </figure>
  );
}

type Visual = {
  title: string;
  metrics: string[];
  bars?: boolean;
  stepped?: boolean;
};
type DimensionContent = {
  cadence: string;
  notes: string[];
  visuals: Visual[];
  highlights: string[];
  connected: MacroDimension[];
  insight: { slug: string; title: string };
};
const content: Record<MacroDimension, DimensionContent> = {
  policy: {
    cadence:
      "RBI decisions · normally every two months; reserve ratios on notification",
    highlights: ["repo", "sdf", "msf", "crr", "slr"],
    connected: ["inflation", "growth", "global"],
    insight: {
      slug: "rbi-monetary-policy-and-mpc-minutes",
      title: "RBI Monetary Policy & MPC Minutes",
    },
    notes: [
      "SDF is the corridor floor; MSF is the ceiling. Effective decision dates are not assumed monthly observations.",
      "CRR is the cash reserve ratio; SLR is the statutory liquidity ratio. These are reserve requirements, not policy rates. Observed reserve-ratio dates do not necessarily indicate a new notification.",
    ],
    visuals: [
      {
        title: "Policy-rate decision history",
        metrics: ["repo", "sdf", "msf"],
        stepped: true,
      },
      {
        title: "Reserve requirements · observed history",
        metrics: ["crr", "slr"],
        stepped: true,
      },
    ],
  },
  finances: {
    cadence: "CGA monthly · financial-year-to-date; annual Union Budget target",
    highlights: [
      "revenue_receipts",
      "capital_expenditure",
      "interest_payments",
    ],
    connected: ["growth", "policy"],
    insight: {
      slug: "india-fiscal-position-monitor",
      title: "India Fiscal Position Monitor",
    },
    notes: [
      "Fiscal utilisation compares actual cumulative deficit with the annual budget amount. Uneven cash flows mean this is not a year-end forecast.",
      "Interest payments are included within revenue expenditure—not an additional total. Compare prior-year constituents over the same elapsed April–October period; receipt and expenditure categories are not interchangeable.",
    ],
    visuals: [
      {
        title: "Fiscal deficit · cumulative comparison",
        metrics: ["fiscal_deficit"],
      },
      {
        title: "Non-debt receipt constituents",
        metrics: ["tax_receipts", "nontax_receipts", "nondebt_receipts"],
        bars: true,
      },
      {
        title: "Expenditure constituents",
        metrics: ["revenue_expenditure", "capital_expenditure"],
        bars: true,
      },
      {
        title: "Revenue receipts & expenditure · annual comparison",
        metrics: ["revenue_receipts", "revenue_expenditure"],
      },
      {
        title: "Capital expenditure · annual comparison",
        metrics: ["capital_expenditure"],
      },
    ],
  },
  inflation: {
    cadence:
      "CPI: MoSPI monthly · WPI: OEA monthly; provisional figures may be revised",
    highlights: ["cpi", "wpi", "food"],
    connected: ["policy", "activity"],
    insight: {
      slug: "india-inflation-monitor",
      title: "India Inflation Monitor",
    },
    notes: [
      "Retail and wholesale indices measure different price baskets. Rates shown are year-on-year inflation; movements compare explicitly labelled stored periods.",
      "Division inflation rates are not weighted contributions. Food & beverages is broader than CFPI; rural/urban are population lenses, not additive divisions. Division history remains to be verified.",
    ],
    visuals: [
      {
        title: "Headline CPI inflation history",
        metrics: ["cpi"],
      },
      { title: "Wholesale inflation history", metrics: ["wpi"] },
      { title: "CPI & food inflation history", metrics: ["cpi", "food"] },
      {
        title: "Retail price lenses",
        metrics: ["food", "rural_cpi", "urban_cpi"],
        bars: true,
      },
      {
        title: "Wholesale price constituents",
        metrics: ["wpi_primary", "wpi_fuel", "wpi_manufactured"],
        bars: true,
      },
      {
        title: "CPI basket · division inflation rates",
        metrics: [...macroDimensions.inflation].filter((m) =>
          m.startsWith("cpi_"),
        ),
        bars: true,
      },
    ],
  },
  activity: {
    cadence: "IIP: MoSPI monthly · Core industries: OEA monthly",
    highlights: ["iip", "core", "manufacturing_iip"],
    connected: ["growth", "inflation"],
    insight: {
      slug: "india-industrial-activity-monitor",
      title: "India Industrial Activity Monitor",
    },
    notes: [
      "Monthly industrial output differs from quarterly services GVA. A freely redistributable monthly services series and longer manufacturing component history remain pending.",
      "The current base-2022–23 release includes iron ore as a ninth constituent. Do not splice it into an older eight-industry series. Component growth rates are not contributions; quarterly services GVA appears in Growth Monitor, not as monthly output.",
    ],
    visuals: [
      { title: "Industrial production history", metrics: ["iip"] },
      { title: "Core-industry growth history", metrics: ["core"] },
      {
        title: "Core-industry component comparison",
        metrics: [...macroDimensions.activity].filter((m) =>
          m.startsWith("core_"),
        ),
        bars: true,
      },
      {
        title: "Industrial production components",
        metrics: [
          "manufacturing_iip",
          "mining_iip",
          "electricity_iip",
          "water_iip",
        ],
        bars: true,
      },
    ],
  },
  external: {
    cadence:
      "Trade: monthly · BoP/current account: quarterly · forex reserves: weekly source",
    highlights: ["trade_balance", "current_account", "forex"],
    connected: ["growth", "global"],
    insight: {
      slug: "india-trade-and-external-balance",
      title: "India Trade & External Balance",
    },
    notes: [
      "A trade deficit is not the current-account deficit. Goods means all merchandise, not only manufacturing. November 2026 services figures are Department of Commerce estimates; RBI services data was available through October in that release.",
      "Current account includes goods, services, income and transfers; BoP is the wider framework. Quarterly reserve accretion on a BoP transaction basis is not weekly reserve-stock change, which also includes valuation effects.",
      "Longer monthly trade history and a fuller BoP breakdown remain pending. October and November 2026 now provide consecutive monthly observations; monthly, quarterly and weekly balances are plotted separately, and the dashboard refresh target remains monthly, including reserves.",
    ],
    visuals: [
      {
        title: "Trade balance · same-month annual comparison",
        metrics: ["trade_balance"],
      },
      {
        title: "Merchandise trade",
        metrics: ["goods_exports", "goods_imports"],
        bars: true,
      },
      {
        title: "Services trade · estimates",
        metrics: ["services_exports", "services_imports"],
        bars: true,
      },
      {
        title: "Current account · same-quarter annual comparison",
        metrics: ["current_account"],
      },
      { title: "Forex reserves · weekly stock history", metrics: ["forex"] },
    ],
  },
  growth: {
    cadence:
      "MoSPI quarterly GDP/GVA · annual and advance estimates on official release",
    highlights: ["gdp", "nominal_gdp", "real_gva", "nominal_gva"],
    connected: ["activity", "finances"],
    insight: { slug: "india-growth-monitor", title: "India Growth Monitor" },
    notes: [
      "Current-price growth includes price changes, not only output. GDP and GVA measure related but distinct aggregates.",
      "Longer GDP/GVA and sector histories remain pending. Q1 and Q2 FY2026–27 are now available; every growth rate is year-on-year, so adjacent quarters do not represent quarter-on-quarter output growth. Sectoral real GVA rates are not weighted contributions.",
    ],
    visuals: [
      {
        title: "GDP growth · same-quarter annual comparison",
        metrics: ["gdp", "nominal_gdp"],
      },
      {
        title: "Real GVA by broad sector",
        metrics: ["primary_gva", "secondary_gva", "tertiary_gva"],
        bars: true,
      },
    ],
  },
  global: {
    cadence:
      "US Federal Reserve · eight scheduled FOMC meetings a year; effective decision dates",
    highlights: ["us_lower", "us_upper"],
    connected: ["policy", "external"],
    insight: {
      slug: "us-federal-reserve-policy-and-minutes",
      title: "US Federal Reserve — Policy & Minutes",
    },
    notes: [
      "The federal funds target range is a policy target, not the traded overnight rate. Both boundaries are shown; no midpoint is presented as an official policy rate.",
      "Longer decision history and additional comparable country indicators remain to be verified. No country comparisons or predictions are inferred from missing observations.",
    ],
    visuals: [
      {
        title: "US policy-rate range history",
        metrics: ["us_upper", "us_lower"],
        stepped: true,
      },
    ],
  },
};
const route = getRouteApi("/dashboards");
const perspectives: Record<MacroDimension, string> = {
  policy:
    "The policy corridor frames overnight liquidity. CRR and SLR are separate reserve requirements.",
  finances:
    "Budget utilisation tracks cumulative fiscal discipline; uneven cash flows prevent treating it as a year-end forecast.",
  inflation:
    "CPI and WPI track different price baskets. Component rates are not weighted contributions.",
  activity:
    "Monthly industrial output and quarterly services GVA describe different activity windows.",
  external:
    "Trade balance is only part of the current account. Reserve stocks also reflect valuation effects.",
  growth:
    "Real growth measures output; nominal growth also includes price changes. Sector rates are not contributions.",
  global:
    "The US target range is policy guidance, not the traded overnight rate or an investment signal.",
};
const control =
  "min-h-11 inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors";
function PolicyCorridor({ rows }: { rows: MacroObservation[] }) {
  const corridor = policyCorridor(rows);
  if (!corridor) return null;
  const items = [
    { key: "sdf", label: "SDF · floor", row: corridor.floor },
    { key: "repo", label: "Repo · policy", row: corridor.centre },
    { key: "msf", label: "MSF · ceiling", row: corridor.ceiling },
  ];
  const low = corridor.floor.value;
  const high = corridor.ceiling.value;
  const span = high - low || 1;
  const position = (value: number) => ((value - low) / span) * 100;
  return (
    <figure className="mt-5 rounded-md border border-border bg-muted/20 p-4">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-xs font-semibold">
        <span>Current policy-rate corridor</span>
        <span className="font-normal text-muted-foreground">
          {corridor.centre.period_label}
        </span>
      </figcaption>
      <p className="mt-1 text-[11px] text-muted-foreground">
        SDF floor · Repo policy rate · MSF ceiling · same effective date
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {items.map((item, index) => {
          const style = dashboardSeriesStyle(index);
          return (
            <div key={item.key} className="min-w-0">
              <p
                className="text-[10px] font-semibold leading-tight"
                style={{ color: style.color }}
              >
                {item.label}
              </p>
              <p className="mt-1 text-xs tabular-nums">{format(item.row)}</p>
            </div>
          );
        })}
      </div>
      <div
        className="relative mx-3 mt-3 h-5"
        role="img"
        aria-label={`Policy corridor on ${corridor.centre.period_label}: SDF ${format(corridor.floor)}, Repo ${format(corridor.centre)}, MSF ${format(corridor.ceiling)}`}
      >
        <div className="absolute inset-x-0 top-1 h-3 rounded-full bg-muted" />
        <div
          className="absolute top-1 h-3 rounded-full bg-primary/25"
          style={{
            left: `${position(corridor.floor.value)}%`,
            width: `${position(corridor.ceiling.value) - position(corridor.floor.value)}%`,
          }}
        />
        {items.map((item, index) => {
          const style = dashboardSeriesStyle(index);
          return (
            <span
              key={item.key}
              className="absolute top-0 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-card"
              style={{
                left: `${position(item.row.value)}%`,
                backgroundColor: style.color,
              }}
            />
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        CRR and SLR are reserve requirements, not part of this rate corridor.
      </p>
    </figure>
  );
}
function EconomicReleasesTile({ releases }: { releases: EconomicRelease[] }) {
  return (
    <Link
      to="/calendars"
      search={{ tab: "economic" }}
      aria-label="Open economic releases calendar"
      className={`${dashboardTileClass} mb-4 flex w-full break-inside-avoid flex-col`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="editorial-card-title text-xs font-semibold">
            Economic releases
          </h3>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Next published dates
          </p>
        </div>
        <CalendarDays className="h-5 w-5 shrink-0 text-primary" />
      </div>
      {releases.length ? (
        <ul className="mt-3 space-y-2">
          {releases.map((release) => (
            <li
              key={release.id}
              className="border-l-2 border-primary/40 pl-2 text-left"
            >
              <p className="text-[11px] font-medium leading-snug">
                {release.event_name}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {formatReleaseDate(release.event_date)}
                {release.event_time ? ` · ${release.event_time} IST` : ""}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[11px] text-muted-foreground">
          No future published release dates are currently listed.
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-primary">
        <span>Open calendar</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </div>
    </Link>
  );
}
function VisualChart({
  visual,
  rows,
}: {
  visual: Visual;
  rows: MacroObservation[];
}) {
  return visual.bars ? (
    <ComparisonBars rows={rows} metrics={visual.metrics} title={visual.title} />
  ) : (
    <HistoryChart
      rows={rows}
      metrics={visual.metrics}
      title={visual.title}
      stepped={visual.stepped ?? false}
    />
  );
}
function TradeBalanceBridge({ rows }: { rows: MacroObservation[] }) {
  const bridge = tradeBalanceBridge(rows);
  if (!bridge) return null;
  const unit = bridge.period.unit;
  const cells = [
    {
      title: "Merchandise trade",
      exports: bridge.goodsExports,
      imports: bridge.goodsImports,
      balance: bridge.goodsBalance,
      note: "Goods exports less goods imports",
    },
    {
      title: "Services trade*",
      exports: bridge.servicesExports,
      imports: bridge.servicesImports,
      balance: bridge.servicesBalance,
      note: "Services exports less services imports",
    },
  ];
  return (
    <figure
      className="mt-5 rounded-md border border-border bg-muted/20 p-4"
      aria-label="Goods and services trade-balance bridge"
      data-testid="trade-balance-bridge"
    >
      <figcaption className="text-xs font-semibold">
        India’s external trade position
      </figcaption>
      <p className="mt-1 text-[11px] text-muted-foreground">
        {bridge.period.period_label} · {unit} · same-period arithmetic from
        stored observations
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {cells.map((cell) => (
          <div
            key={cell.title}
            className="rounded-md border border-border bg-card p-3"
          >
            <h4 className="text-xs font-semibold">{cell.title}</h4>
            <dl className="mt-2 space-y-1 text-[11px]">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Exports</dt>
                <dd className="tabular-nums">{format(cell.exports)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Imports</dt>
                <dd className="tabular-nums">{format(cell.imports)}</dd>
              </div>
            </dl>
            <p className="mt-3 border-t border-border pt-2 text-sm font-semibold tabular-nums">
              {formatSigned(cell.balance, unit)}
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              {cell.note}
            </p>
          </div>
        ))}
        <div className="rounded-md border border-primary/30 bg-primary/5 p-3">
          <h4 className="text-xs font-semibold">Combined goods + services*</h4>
          <p className="mt-3 text-lg font-semibold tabular-nums">
            {formatSigned(bridge.combined, unit)}
          </p>
          <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
            Merchandise balance plus services balance. This is not the
            current-account balance.
          </p>
        </div>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        *Services figures are estimates where identified in the source notes.
        The bridge explains trade components; it does not infer causation or
        replace the quarterly current-account measure.
      </p>
    </figure>
  );
}

function Budget({ rows }: { rows: MacroObservation[] }) {
  const fiscal = fiscalProgress(rows);
  if (!fiscal)
    return (
      <p className="text-xs text-muted-foreground">
        Annual budget comparison awaiting matching verified figures.
      </p>
    );
  return (
    <div className="rounded-md bg-muted/30 p-4">
      <p className="text-3xl font-semibold tabular-nums">
        {fiscal.percent.toFixed(1)}%{" "}
        <span className="text-xs text-muted-foreground font-normal">
          of annual budget
        </span>
      </p>
      <div
        className="h-3 rounded-sm bg-muted mt-3 overflow-hidden"
        role="meter"
        aria-label="Fiscal deficit as share of annual budget estimate"
        aria-valuenow={Number(fiscal.percent.toFixed(1))}
        aria-valuemin={0}
        aria-valuemax={Math.max(100, fiscal.percent)}
      >
        <div
          className="h-full bg-primary"
          style={{ width: `${Math.max(0, Math.min(100, fiscal.percent))}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        {fiscal.actual.period_label} · actual {format(fiscal.actual)} / annual
        estimate {format(fiscal.target)}
      </p>
    </div>
  );
}
function Workspace({
  dimension,
  rows,
}: {
  dimension: MacroDimension;
  rows: MacroObservation[];
}) {
  const search = route.useSearch();
  const section = sections.find((s) => s.id === dimension);
  const config = content[dimension];
  const histories = config.visuals.filter((v) => !v.bars);
  const breakdowns = config.visuals.filter((v) => v.bars);
  const comparisons = histories.filter(
    (visual) =>
      new Set(
        rows
          .filter((row) => visual.metrics.includes(row.metric))
          .map((row) => row.period_end),
      ).size === 2,
  );
  const views = [
    "Overview",
    ...(histories.length ? ["Trend"] : []),
    ...(breakdowns.length ? ["Breakdown"] : []),
    ...(comparisons.length ? ["Comparison"] : []),
    "Context",
    "Data & Sources",
  ];
  const view = views.find((v) => v === search.view) ?? "Overview";
  const candidates =
    view === "Breakdown"
      ? breakdowns
      : view === "Comparison"
        ? comparisons
        : histories;
  const visual = candidates[chartIndex(search.chart, candidates.length)];
  const sectionRows = rows.filter((r) =>
    (macroDimensions[dimension] as readonly string[]).includes(r.metric),
  );
  if (!section) return null;
  return (
    <div
      className="grid lg:grid-cols-[190px_minmax(0,1fr)] gap-5"
      aria-label="Macro analytical workspace"
    >
      <aside className="hidden lg:block">
        <nav
          aria-label="Economic dimensions"
          className="sticky top-36 space-y-1"
        >
          <Link
            to="/dashboards"
            search={{ tab: "macro" }}
            className={`${control} w-full justify-start border-transparent text-muted-foreground`}
          >
            <ArrowLeft className="h-4 w-4" />
            Overview
          </Link>
          {sections.map((s) => (
            <Link
              key={s.id}
              to="/dashboards"
              search={{ tab: "macro", dimension: s.id }}
              aria-current={s.id === dimension ? "page" : undefined}
              className={`${control} w-full justify-start ${s.id === dimension ? "bg-primary/10 border-primary/20 text-primary" : "border-transparent text-muted-foreground hover:bg-muted"}`}
            >
              <s.icon className="h-4 w-4 shrink-0" />
              {s.title}
            </Link>
          ))}
        </nav>
      </aside>
      <section
        className="min-w-0 rounded-lg border border-border bg-card p-4 sm:p-6"
        aria-label={section.title}
      >
        <Link
          to="/dashboards"
          search={{ tab: "macro" }}
          className={`${control} lg:hidden border-border mb-4`}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to overview
        </Link>
        <div className="flex gap-3 items-start">
          <section.icon className="h-5 w-5 text-primary mt-1 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-semibold">
              {section.title}
            </h2>
            <p className="text-xs text-muted-foreground mt-2 flex gap-2">
              <Clock3 className="h-3.5 w-3.5 shrink-0" />
              {config.cadence}
            </p>
          </div>
        </div>
        <nav
          aria-label="Analytical views"
          className="flex flex-wrap gap-2 border-b border-border py-4 mb-5"
        >
          {views.map((v) => (
            <Link
              key={v}
              to="/dashboards"
              search={{ tab: "macro", dimension, view: v }}
              aria-current={view === v ? "page" : undefined}
              className={`${control} ${view === v ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-primary"}`}
            >
              {v}
            </Link>
          ))}
        </nav>
        {view === "Overview" && (
          <>
            {dimension === "finances" && <Budget rows={rows} />}
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {config.highlights.map((metric) => (
                <Metric key={metric} rows={rows} metric={metric} />
              ))}
            </div>
            {dimension === "policy" && <PolicyCorridor rows={rows} />}
            {dimension === "external" && <TradeBalanceBridge rows={rows} />}
            {visual && <VisualChart visual={visual} rows={rows} />}
            <DashboardChangeNote>
              {materialChange(rows, dimension, section.metric)}
            </DashboardChangeNote>
          </>
        )}
        {(view === "Trend" || view === "Breakdown" || view === "Comparison") &&
          visual && (
            <>
              <nav
                aria-label="Chart selection"
                className="flex flex-wrap gap-2"
              >
                {candidates.map((v, i) => (
                  <Link
                    key={v.title}
                    to="/dashboards"
                    search={{ tab: "macro", dimension, view, chart: String(i) }}
                    aria-current={v === visual ? "page" : undefined}
                    className={`${control} ${v === visual ? "border-primary text-primary bg-primary/5" : "border-border text-muted-foreground"}`}
                  >
                    {v.title}
                  </Link>
                ))}
              </nav>
              <VisualChart key={visual.title} visual={visual} rows={rows} />
              <Dialog>
                <div className="mt-4 flex justify-end">
                  <DashboardExpandTrigger title={visual.title} />
                </div>
                <DialogContent className="max-w-5xl max-h-[90dvh] overflow-y-auto w-[calc(100%-2rem)]">
                  <DialogTitle>{visual.title}</DialogTitle>
                  <DialogDescription>
                    Verified dated observations. Focus or tap a point to inspect
                    values; full evidence remains available under Data &
                    Sources.
                  </DialogDescription>
                  <VisualChart visual={visual} rows={rows} />
                </DialogContent>
              </Dialog>
            </>
          )}
        {view === "Context" && (
          <div className="space-y-4">
            {config.notes.map((note) => (
              <p
                key={note}
                className="text-sm leading-relaxed text-muted-foreground"
              >
                {note}
              </p>
            ))}
            <p className="text-xs text-muted-foreground">
              These connected indicators provide complementary context, not
              proof of causation or investment signals.
            </p>
            <div className="flex flex-wrap gap-2">
              {config.connected.map((id) => (
                <Link
                  key={id}
                  to="/dashboards"
                  search={{ tab: "macro", dimension: id }}
                  className={`${control} border-border text-primary`}
                >
                  {sections.find((s) => s.id === id)?.title}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
            {dimension === "policy" && (
              <>
                <Link
                  to="/dashboards"
                  search={{
                    tab: "markets",
                    dimension: "debt",
                    view: "Overview",
                  }}
                  className={`${control} border-border text-primary`}
                >
                  Markets · Debt & G-Sec yields
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  to="/dashboards"
                  search={{
                    tab: "funds",
                    dimension: "mutual-funds",
                    view: "AUM & Capital Flows",
                  }}
                  className={`${control} border-border text-primary`}
                >
                  Funds · Debt fund capital flows
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </>
            )}
            {dimension === "external" && (
              <>
                <Link
                  to="/dashboards"
                  search={{
                    tab: "markets",
                    dimension: "currency",
                    view: "Overview",
                  }}
                  className={`${control} border-border text-primary`}
                >
                  Markets · INR currency references
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  to="/dashboards"
                  search={{
                    tab: "markets",
                    dimension: "commodity",
                    view: "Overview",
                  }}
                  className={`${control} border-border text-primary`}
                >
                  Markets · Commodity references
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </>
            )}
            <Link
              to="/insights/collections/$slug"
              params={{ slug: config.insight.slug }}
              className={`${control} border-border text-primary`}
            >
              {config.insight.title}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}
        {view === "Data & Sources" && (
          <>
            <p className="text-xs text-muted-foreground">
              {sectionRows.length} stored observations ·{" "}
              {macroDimensions[dimension].length} indicators accessible. Source
              notes identify definitions, provisional estimates and base
              changes. Missing histories are not inferred.
            </p>
            <div className="mt-4 space-y-2">
              {config.notes.map((note) => (
                <p key={note} className="text-xs text-muted-foreground">
                  {note}
                </p>
              ))}
            </div>
            <DataTable rows={sectionRows} open />
          </>
        )}
        <div className="mt-6 border-t border-border pt-4">
          <h3 className="text-xs font-semibold text-primary">In Perspective</h3>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {perspectives[dimension]}
          </p>
        </div>
      </section>
    </div>
  );
}
export function MacroDashboard() {
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const { data: rows } = useSuspenseQuery(macroDashboardQuery);
  const { data: releases } = useSuspenseQuery(upcomingEconomicReleasesQuery);
  const { dimension: rawDimension } = route.useSearch();
  const legacyHash = useLocation({ select: (location) => location.hash });
  // Hash fragments never reach SSR; apply legacy links only after hydration.
  const dimension = macroDimension(
    rawDimension ?? (interactive ? legacyHash.replace(/^#/, "") : undefined),
  );
  const fiscal = fiscalProgress(rows);
  const verified = rows
    .map((row) => row.verified_on)
    .sort()
    .at(-1);
  if (!rows.length)
    return (
      <div className="py-12 text-center">
        <h2 className="text-xl font-semibold">
          Macro figures awaiting verification
        </h2>
        <p className="text-muted-foreground mt-3">
          No unverified values are displayed. Please check again later.
        </p>
      </div>
    );
  return (
    <div data-testid="macro-dashboard" aria-busy={!interactive}>
      <div className="flex flex-wrap justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-semibold">
            {dimension
              ? "Explore the economy"
              : "Economic conditions at a glance"}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {dimension
              ? "One dimension. Its trends, context and evidence."
              : "Select a dimension to explore its trends and evidence."}
          </p>
        </div>
        <p className="flex gap-2 items-center text-xs text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          Verified {verified ? dashboardFullDate(verified) : "pending"} ·
          official sources
        </p>
      </div>
      {dimension ? (
        <Workspace dimension={dimension} rows={rows} />
      ) : (
        <div
          className="columns-1 gap-4 sm:columns-2 xl:columns-3"
          role="group"
          aria-label="Macro overview"
        >
          {sections.map((section) => {
            const row = latestObservation(rows, section.metric);
            return (
              <Link
                key={section.id}
                to="/dashboards"
                search={{ tab: "macro", dimension: section.id }}
                aria-label={`Explore ${section.title}`}
                className={`${dashboardTileClass} mb-4 block w-full break-inside-avoid`}
              >
                <DashboardTileContent
                  icon={section.icon}
                  title={section.title}
                  value={
                    <MacroOverviewValues
                      rows={rows}
                      metrics={overviewMetrics[section.id] ?? [section.metric]}
                    />
                  }
                  valueClassName="text-base"
                  label={section.label}
                  period={row?.period_label ?? "Awaiting verification"}
                  change={
                    section.id === "finances"
                      ? fiscal
                        ? `${fiscal.percent.toFixed(1)}% of matching annual budget · ${format(fiscal.actual)} of ${format(fiscal.target)}`
                        : "Annual target awaiting verification"
                      : null
                  }
                />
              </Link>
            );
          })}
          <EconomicReleasesTile releases={releases} />
        </div>
      )}
      <details className="mt-6 border-t border-border pt-4">
        <summary className="text-xs font-semibold cursor-pointer min-h-11 flex items-center">
          Coverage & update policy
        </summary>
        <p className="text-xs text-muted-foreground leading-relaxed mt-2">
          Macro refresh target: once a month, including forex reserves despite
          weekly source publication. Quarterly, half-yearly and annual
          indicators follow their release cycles. Figures show their observation
          and verification dates. Some indicators have only two comparable
          periods, not complete long-term trends; source revisions and base-year
          changes must be checked before extending history.
        </p>
        <p className="text-xs text-muted-foreground mt-3">
          Monthly services activity, fuller BoP and further component/decision
          histories remain pending. No missing values are replaced with zero.
          For investor education only—not investment advice or a forecast.
        </p>
      </details>
    </div>
  );
}
