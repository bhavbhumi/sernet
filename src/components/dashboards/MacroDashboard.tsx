import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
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
  CircleHelp,
} from "lucide-react";
import {
  macroDashboardQuery,
  latestObservation,
  changeLabel,
  fiscalProgress,
  usPolicyRange,
  barScale,
  lineDomain,
  type MacroObservation,
} from "@/lib/macroDashboard";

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
    metric: "core",
    label: "Core-industry growth",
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
  if (!row) return "—";
  if (row.unit === "₹ crore")
    return `₹${(row.value / 100000).toFixed(2)} lakh cr`;
  if (row.unit === "%") return `${row.value.toFixed(2)}%`;
  return `${row.value.toFixed(2)} ${row.unit}`;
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
function DataTable({ rows }: { rows: MacroObservation[] }) {
  if (!rows.length) return null;
  return (
    <details className="mt-5 border-t border-border pt-3">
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
                  {row.value.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  {row.unit}
                </td>
                <td className="py-3">
                  <Source row={row} />
                  <div className="mt-1 text-muted-foreground">
                    Released {row.release_date}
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
  return (
    <div className="min-w-0 rounded-md border border-border bg-muted/25 p-3">
      <p className="text-xs text-muted-foreground">{title ?? labels[metric]}</p>
      <p className="text-xl font-semibold tabular-nums mt-2 break-words">
        {format(row)}
      </p>
      <p className="text-[11px] text-muted-foreground mt-1">
        {row?.period_label ?? "Awaiting verified source"}
      </p>
      <p className="text-[11px] text-primary mt-2">
        {changeLabel(rows, metric)}
      </p>
    </div>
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
    history.find((row) => row.period_end === date)?.period_label ?? date;
  return (
    <figure className="mt-5 min-w-0">
      <figcaption className="text-xs font-semibold mb-2">{title}</figcaption>
      <svg
        viewBox="0 0 600 185"
        className="w-full text-primary"
        role="img"
        aria-label={`${title}. ${history.map((row) => `${labels[row.metric]} ${row.period_label}: ${format(row)}`).join("; ")}`}
      >
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line
              x1="82"
              x2="546"
              y1={142 - f * 112}
              y2={142 - f * 112}
              stroke="currentColor"
              opacity="0.12"
            />
            <text
              x="76"
              y={146 - f * 112}
              textAnchor="end"
              fill="currentColor"
              className="text-[26px] sm:text-[14px]"
            >
              {(low + span * f).toFixed(1)}
            </text>
          </g>
        ))}
        {metrics.map((metric, index) => {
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
            <g key={metric} opacity={index === 0 ? 1 : 0.6}>
              {points.length > 1 && (
                <path
                  d={path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeDasharray={
                    index === 0 ? undefined : index === 1 ? "6 4" : "2 4"
                  }
                />
              )}
              {points.map((row) => (
                <circle
                  key={row.period_end}
                  cx={x(row.period_end)}
                  cy={y(row.value)}
                  r="3.5"
                  fill="currentColor"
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
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        {metrics.map((metric, i) => (
          <span key={metric} className="inline-flex items-center gap-1.5">
            <span
              className={`w-4 border-t-2 border-primary ${i === 0 ? "" : "border-dashed opacity-60"}`}
            />
            {labels[metric]}
          </span>
        ))}
        <span>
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
            className="grid grid-cols-[minmax(0,105px)_minmax(0,1fr)_64px] gap-2 items-center text-[11px]"
          >
            <span className="text-muted-foreground">{labels[row.metric]}</span>
            <div className="relative h-6 bg-muted/50 rounded-sm">
              <span
                className="absolute inset-y-0 border-l border-muted-foreground/40"
                style={{ left: `${scale.zero}%` }}
              />
              <span
                className={`absolute top-1 bottom-1 rounded-sm ${row.value < 0 ? "bg-destructive/75" : "bg-primary"}`}
                style={{
                  left: `${Math.min(scale.zero, scale.position(row.value))}%`,
                  width: `${Math.abs(scale.position(row.value) - scale.zero)}%`,
                }}
              />
            </div>
            <span className="font-semibold tabular-nums text-right">
              {row.unit === "₹ crore"
                ? (row.value / 100000).toFixed(2)
                : row.value.toFixed(2)}
              {row.unit === "%" ? "%" : ""}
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
function Panel({
  id,
  number,
  title,
  cadence,
  summary,
  children,
  wide = false,
}: {
  id: string;
  number: string;
  title: string;
  cadence: string;
  summary: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`min-w-0 scroll-mt-40 rounded-lg border border-border bg-card text-card-foreground surface-elevated flex flex-col ${wide ? "lg:col-span-2" : ""}`}
    >
      <div className="p-5 md:p-6 pb-0 md:pb-0">
        <div className="flex gap-3 items-start">
          <span className="text-xs font-semibold text-primary bg-primary/10 rounded px-2 py-1">
            {number}
          </span>
          <div className="min-w-0">
            <h3 id={`${id}-title`} className="text-lg font-semibold">
              {title}
            </h3>
            <p className="inline-flex gap-1.5 items-start text-[11px] text-muted-foreground mt-1">
              <Clock3 className="h-3 w-3 shrink-0 mt-0.5" />
              {cadence}
            </p>
          </div>
        </div>
      </div>
      <div className="p-5 md:p-6 pt-4 md:pt-4 flex-1">{children}</div>
      <div className="border-t border-border bg-primary/5 rounded-b-lg px-5 md:px-6 py-4">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-primary mb-1">
          In perspective
        </p>
        <p className="text-xs leading-relaxed">{summary}</p>
      </div>
    </section>
  );
}
function Pending({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 text-xs text-muted-foreground rounded-md border border-dashed border-border p-3">
      <span className="font-medium text-foreground">
        Coverage still to verify:{" "}
      </span>
      {children}
    </p>
  );
}
export function MacroDashboard() {
  const { data: rows } = useSuspenseQuery(macroDashboardQuery);
  const latest = (metric: string) => latestObservation(rows, metric);
  const selected = (metrics: string[]) =>
    rows.filter((row) => metrics.includes(row.metric));
  const fiscal = fiscalProgress(rows),
    us = usPolicyRange(rows);
  const verified = rows
    .map((row) => row.verified_on)
    .sort()
    .at(-1);
  const policyMetrics = ["repo", "sdf", "msf", "crr", "slr"];
  const fiscalMetrics = [
    "fiscal_deficit",
    "fiscal_target",
    "revenue_receipts",
    "tax_receipts",
    "nontax_receipts",
    "nondebt_receipts",
    "revenue_expenditure",
    "capital_expenditure",
    "interest_payments",
  ];
  const cpiDivisions = [
    "cpi_food_beverages",
    "cpi_tobacco",
    "cpi_clothing",
    "cpi_housing",
    "cpi_furnishings",
    "cpi_health",
    "cpi_transport",
    "cpi_information",
    "cpi_recreation",
    "cpi_education",
    "cpi_restaurants",
    "cpi_personal",
  ];
  const inflationMetrics = [
    ...cpiDivisions,
    "cpi",
    "food",
    "rural_cpi",
    "urban_cpi",
    "wpi",
    "wpi_primary",
    "wpi_fuel",
    "wpi_manufactured",
  ];
  const coreMetrics = [
    "core_coal",
    "core_crude",
    "core_gas",
    "core_refinery",
    "core_fertilizers",
    "core_steel",
    "core_cement",
    "core_electricity",
    "core_iron",
  ];
  const tradeMetrics = [
    "goods_exports",
    "goods_imports",
    "services_exports",
    "services_imports",
    "trade_balance",
    "forex",
    "current_account",
    "current_account_gdp",
    "bop_reserve_change",
  ];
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
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            India · Macro snapshot
          </p>
          <h2 className="text-2xl font-semibold mt-1">
            The economy, in perspective
          </h2>
          <p className="text-xs text-muted-foreground mt-2">
            Seven connected lenses. Each on its own reporting clock.
          </p>
        </div>
        <span className="inline-flex gap-2 items-center text-xs text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          Verified {verified} · official sources
        </span>
      </div>
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6"
        aria-label="Macro overview"
      >
        {sections.map((section, index) => {
          const row = latest(section.metric);
          const display =
            section.id === "finances"
              ? fiscal
                ? `${fiscal.percent.toFixed(1)}%`
                : "—"
              : section.id === "global"
                ? us
                  ? `${us.lower.value.toFixed(2)}–${us.upper.value.toFixed(2)}%`
                  : "—"
                : format(row);
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="min-w-0 rounded-lg border border-border bg-card text-card-foreground p-4 surface-elevated hover:border-primary/50 transition-colors"
              style={{
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
              }}
            >
              <div className="flex justify-between gap-2">
                <span className="text-[11px] font-semibold text-primary">
                  0{index + 1} · {section.title}
                </span>
                <section.icon className="h-4 w-4 text-primary shrink-0" />
              </div>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums mt-4 break-words">
                {display}
              </p>
              <p className="text-[11px] text-muted-foreground mt-2">
                {section.label}
              </p>
              <p className="text-[11px] font-medium mt-2">
                {row?.period_label ?? "Awaiting verification"}
              </p>
              <p className="border-t border-border mt-3 pt-3 text-[11px] text-muted-foreground">
                {section.id === "finances"
                  ? fiscal
                    ? `${format(fiscal.actual)} of ${format(fiscal.target)}`
                    : "Annual target awaiting verification"
                  : changeLabel(rows, section.metric)}
              </p>
            </a>
          );
        })}
      </div>
      <nav aria-label="Macro indicators" className="flex flex-wrap gap-2 mb-6">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="text-xs border border-border rounded-md px-3 py-2 text-muted-foreground hover:text-primary hover:border-primary/40"
          >
            {section.title}
          </a>
        ))}
      </nav>
      <div className="mb-6 rounded-lg bg-primary/5 border border-primary/15 p-4 flex gap-3">
        <CircleHelp className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">
            Different clocks. Consistent comparisons.
          </span>{" "}
          Rates compare in percentage points; amounts retain their own units.
          Fiscal accounts are financial-year-to-date, trade is monthly, and
          GDP/GVA is quarterly. Charts show available verified history, not
          estimated missing periods.
        </p>
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <Panel
          id="policy"
          number="01"
          title="Monetary Policy"
          cadence="RBI MPC decisions · normally every two months; reserve ratios on notification, checked against weekly RBI statistics"
          wide
          summary={`Repo ${format(latest("repo"))}: ${changeLabel(rows, "repo")}. CRR/SLR are reserve requirements, not policy rates.`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {policyMetrics.map((metric) => (
              <Metric key={metric} rows={rows} metric={metric} />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <HistoryChart
                rows={rows}
                metrics={["repo", "sdf", "msf"]}
                title="Policy-rate change history"
                stepped
              />
              <p className="text-xs text-muted-foreground mt-3">
                SDF is the corridor floor; MSF is the ceiling. The chart uses
                effective decision dates, not assumed monthly observations.
              </p>
            </div>
            <div>
              <HistoryChart
                rows={rows}
                metrics={["crr", "slr"]}
                title="Reserve requirements · observed history"
                stepped
              />
              <p className="text-xs text-muted-foreground mt-3">
                CRR: cash reserve ratio. SLR: statutory liquidity ratio. These
                are separately dated observations, not evidence of a new
                notification.
              </p>
            </div>
          </div>
          <Link
            to="/insights/collections/$slug"
            params={{ slug: "rbi-monetary-policy-and-mpc-minutes" }}
            className="inline-flex gap-2 items-center text-xs text-primary mt-4"
          >
            Explore decisions & MPC minutes <ArrowRight className="h-3 w-3" />
          </Link>
          <DataTable rows={selected(policyMetrics)} />
        </Panel>
        <Panel
          id="finances"
          number="02"
          title="Government Finances"
          cadence="CGA monthly · cumulative April–March accounts; annual target from the Union Budget"
          summary={
            fiscal
              ? `Fiscal deficit uses ${fiscal.percent.toFixed(1)}% of the annual budget. Uneven cash flows mean this is not a year-end forecast.`
              : "Fiscal utilisation awaits comparable actuals and annual budget figures. Missing fiscal data is never treated as zero."
          }
        >
          {fiscal && (
            <>
              <div className="flex flex-wrap justify-between gap-2 items-baseline">
                <p className="text-3xl font-semibold tabular-nums">
                  {fiscal.percent.toFixed(1)}%{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    of annual budget
                  </span>
                </p>
                <span className="text-xs text-muted-foreground">
                  {fiscal.actual.period_label}
                </span>
              </div>
              <div
                className="h-3 bg-muted rounded-sm mt-3 overflow-hidden"
                role="meter"
                aria-label="Fiscal deficit as share of annual budget estimate"
                aria-valuenow={Number(fiscal.percent.toFixed(1))}
                aria-valuemin={0}
                aria-valuemax={Math.max(100, fiscal.percent)}
              >
                <div
                  className="h-full bg-primary"
                  style={{
                    width: `${Math.min(100, Math.max(0, fiscal.percent))}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Actual {format(fiscal.actual)} / annual estimate{" "}
                {format(fiscal.target)}
              </p>
            </>
          )}
          <HistoryChart
            rows={rows.filter((row) => row.period_end.startsWith("2026"))}
            metrics={["fiscal_deficit"]}
            title="Fiscal deficit · cumulative history"
          />
          <ComparisonBars
            rows={rows}
            metrics={["tax_receipts", "nontax_receipts", "nondebt_receipts"]}
            title="Non-debt receipt constituents"
          />
          <ComparisonBars
            rows={rows}
            metrics={["revenue_expenditure", "capital_expenditure"]}
            title="Expenditure constituents"
          />
          <p className="text-xs text-muted-foreground mt-3">
            Interest payments: {format(latest("interest_payments"))}, included
            within revenue expenditure—not an additional total.
          </p>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <Metric rows={rows} metric="revenue_receipts" />
            <Metric rows={rows} metric="capital_expenditure" />
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">
            Prior-year April–October figures for every constituent are in the
            table below; compare the same elapsed period.
          </p>
          <HistoryChart
            rows={rows}
            metrics={["revenue_receipts", "revenue_expenditure"]}
            title="Revenue receipts & expenditure · annual comparison"
          />
          <HistoryChart
            rows={rows}
            metrics={["capital_expenditure"]}
            title="Capital expenditure · annual comparison"
          />
          <DataTable rows={selected(fiscalMetrics)} />
        </Panel>
        <Panel
          id="inflation"
          number="03"
          title="Inflation"
          cadence="CPI: MoSPI monthly · WPI: Office of Economic Adviser monthly; provisional data may be revised"
          summary={`CPI ${format(latest("cpi"))}; WPI ${format(latest("wpi"))}. Retail and wholesale indices measure different price baskets.`}
        >
          <div className="grid grid-cols-2 gap-3">
            <Metric rows={rows} metric="cpi" />
            <Metric rows={rows} metric="wpi" />
          </div>
          <HistoryChart
            rows={rows}
            metrics={["cpi", "wpi"]}
            title="Retail & wholesale inflation history"
          />
          <HistoryChart
            rows={rows}
            metrics={["cpi", "food"]}
            title="CPI & food inflation history"
          />
          <ComparisonBars
            rows={rows}
            metrics={["food", "rural_cpi", "urban_cpi"]}
            title="Retail price lenses"
          />
          <ComparisonBars
            rows={rows}
            metrics={["wpi_primary", "wpi_fuel", "wpi_manufactured"]}
            title="Wholesale price constituents"
          />
          <ComparisonBars
            rows={rows}
            metrics={cpiDivisions}
            title="CPI basket · division inflation rates"
          />
          <p className="text-xs text-muted-foreground mt-4">
            Division inflation rates are not weighted contributions. Food &
            beverages is broader than CFPI; rural/urban are population lenses,
            not additive divisions. Division history remains to be verified.
          </p>
          <DataTable rows={selected(inflationMetrics)} />
        </Panel>
        <Panel
          id="activity"
          number="04"
          title="Economic Activity"
          cadence="IIP: MoSPI monthly · Core industries: OEA monthly · services GVA: quarterly in Growth Monitor"
          summary={`Core growth ${format(latest("core"))}; manufacturing IIP ${format(latest("manufacturing_iip"))}. Monthly output differs from quarterly services GVA.`}
        >
          <div className="grid grid-cols-2 gap-3">
            <Metric rows={rows} metric="core" />
            <Metric rows={rows} metric="manufacturing_iip" />
          </div>
          <HistoryChart
            rows={rows}
            metrics={["core"]}
            title="Core-industry growth history"
          />
          <HistoryChart
            rows={rows}
            metrics={["iip"]}
            title="Industrial production history"
          />
          <ComparisonBars
            rows={rows}
            metrics={coreMetrics}
            title="Core-industry component comparison"
          />
          <p className="text-[11px] text-muted-foreground mt-3">
            The current base-2022–23 official release includes iron ore as a
            ninth constituent. Do not splice it into an older eight-industry
            series.
          </p>
          <ComparisonBars
            rows={rows}
            metrics={[
              "manufacturing_iip",
              "mining_iip",
              "electricity_iip",
              "water_iip",
            ]}
            title="Industrial production components"
          />
          <Pending>
            A freely redistributable monthly services activity series and longer
            manufacturing component history. Quarterly services GVA is shown
            once in Growth Monitor, not relabelled as monthly output.
          </Pending>
          <DataTable
            rows={selected([
              "core",
              "iip",
              ...coreMetrics,
              "manufacturing_iip",
              "mining_iip",
              "electricity_iip",
              "water_iip",
            ])}
          />
        </Panel>
        <Panel
          id="external"
          number="05"
          title="External Position"
          cadence="Goods/services trade: monthly · RBI BoP/current account: quarterly · forex reserves: weekly"
          summary={`Trade balance ${format(latest("trade_balance"))}. A trade deficit is not the current-account deficit; services trade is estimated.`}
        >
          <Metric
            rows={rows}
            metric="trade_balance"
            title="Total goods + services trade balance*"
          />
          <HistoryChart
            rows={rows}
            metrics={["trade_balance"]}
            title="Trade balance · same-month annual comparison"
          />
          <ComparisonBars
            rows={rows}
            metrics={["goods_exports", "goods_imports"]}
            title="Merchandise trade"
          />
          <ComparisonBars
            rows={rows}
            metrics={["services_exports", "services_imports"]}
            title="Services trade*"
          />
          <p className="text-xs text-muted-foreground mt-3">
            * November 2026 services figures are Department of Commerce
            estimates; the release says RBI services data was available through
            October. Goods means all merchandise, not only manufacturing.
          </p>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <Metric rows={rows} metric="current_account" />
            <Metric rows={rows} metric="forex" />
          </div>
          <HistoryChart
            rows={rows}
            metrics={["current_account"]}
            title="Current account · same-quarter annual comparison"
          />
          <p className="text-xs text-muted-foreground mt-3">
            Current account: {format(latest("current_account_gdp"))} of GDP. It
            includes goods, services, income and transfers; BoP is the wider
            framework.
          </p>
          <HistoryChart
            rows={rows}
            metrics={["forex"]}
            title="Forex reserves · weekly stock history"
          />
          <p className="text-xs text-muted-foreground mt-3">
            Quarterly reserve accretion on a BoP transaction basis:{" "}
            {format(latest("bop_reserve_change"))} (
            {latest("bop_reserve_change")?.period_label}). This is not the
            weekly reserve-stock change, which also includes valuation effects.
          </p>
          <Pending>
            Consecutive-month trade history and a fuller BoP breakdown. Monthly,
            quarterly and weekly balances are deliberately plotted separately.
          </Pending>
          <div className="flex flex-wrap gap-4 mt-4">
            <a
              href="https://data.rbi.org.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary underline underline-offset-4"
            >
              RBI external-sector datasets{" "}
              <ArrowUpRight className="inline h-3 w-3" />
            </a>
          </div>
          <DataTable rows={selected(tradeMetrics)} />
        </Panel>
        <Panel
          id="growth"
          number="06"
          title="Growth Monitor"
          cadence="MoSPI quarterly GDP/GVA · annual and advance estimates follow the official release calendar"
          summary={`Real GDP ${format(latest("gdp"))}; nominal GDP ${format(latest("nominal_gdp"))}. Current-price growth includes price changes, not only output.`}
        >
          <div className="grid grid-cols-2 gap-3">
            {["gdp", "nominal_gdp", "real_gva", "nominal_gva"].map((metric) => (
              <Metric key={metric} rows={rows} metric={metric} />
            ))}
          </div>
          <HistoryChart
            rows={rows}
            metrics={["gdp", "nominal_gdp"]}
            title="GDP growth · same-quarter annual comparison"
          />
          <ComparisonBars
            rows={rows}
            metrics={["primary_gva", "secondary_gva", "tertiary_gva"]}
            title="Real GVA by broad sector"
          />
          <Pending>
            Consecutive-quarter GDP/GVA history and longer sector series. The
            two GDP points compare Q2 across financial years, not
            quarter-on-quarter growth.
          </Pending>
          <DataTable
            rows={selected([
              "gdp",
              "nominal_gdp",
              "real_gva",
              "nominal_gva",
              "primary_gva",
              "secondary_gva",
              "tertiary_gva",
            ])}
          />
        </Panel>
        <Panel
          id="global"
          number="07"
          title="Global Context"
          cadence="US Federal Reserve · eight scheduled FOMC meetings a year; update on effective decision dates"
          summary={
            us
              ? `US target ${us.lower.value.toFixed(2)}–${us.upper.value.toFixed(2)}%, effective ${us.lower.period_label}. A policy target range, not the traded overnight rate.`
              : "The US policy range awaits matching official boundaries and an effective date; no midpoint or direction is invented."
          }
        >
          <p className="text-xs text-muted-foreground">
            US federal funds target range
          </p>
          <p className="text-3xl font-semibold tabular-nums mt-2">
            {us
              ? `${us.lower.value.toFixed(2)}–${us.upper.value.toFixed(2)}%`
              : "—"}
          </p>
          <p className="text-xs text-primary mt-2">
            {changeLabel(rows, "us_upper")}
          </p>
          <HistoryChart
            rows={rows}
            metrics={["us_upper", "us_lower"]}
            title="US policy-rate range history"
            stepped
          />
          <p className="text-xs text-muted-foreground mt-4">
            Both boundaries are shown; no midpoint is presented as an official
            policy rate. Longer decision history is still to be verified.
          </p>
          <DataTable rows={selected(["us_lower", "us_upper"])} />
        </Panel>
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-8">
        <section className="rounded-lg border border-border p-5">
          <h3 className="font-semibold">Understand the numbers</h3>
          <p className="text-xs text-muted-foreground mt-2">
            Keep analysis and education beside the dashboard, rather than
            repeating each statistical release.
          </p>
          <Link
            to="/insights/collections/$slug"
            params={{ slug: "understanding-india-s-macro-indicators" }}
            className="inline-flex gap-2 items-center text-xs text-primary mt-4"
          >
            Understanding India’s Macro Indicators{" "}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </section>
        <section className="rounded-lg border border-border p-5">
          <h3 className="font-semibold">Follow the release calendar</h3>
          <p className="text-xs text-muted-foreground mt-2">
            December CPI is scheduled for 12 January 2027; December core
            industries for 20 January. Dates remain subject to official changes.
          </p>
          <Link
            to="/calendars"
            search={{ tab: "economic" }}
            className="inline-flex gap-2 items-center text-xs text-primary mt-4"
          >
            Economic events calendar <ArrowRight className="h-3 w-3" />
          </Link>
        </section>
      </div>
      <section className="mt-8 border-t border-border pt-6">
        <h3 className="text-sm font-semibold">Coverage & update policy</h3>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Macro refresh target: once a month, including forex reserves even
          though RBI publishes them weekly. Quarterly and half-yearly indicators
          refresh with their respective releases; annual indicators retain their
          annual cycle. Source release frequencies are shown beside each section
          and are distinct from this dashboard refresh target. Automatic
          collection is not enabled yet. Figures are
          stored in Lovable Cloud, dated and verified against official releases.
          Some indicators have only two comparable points; they are not complete
          long-term trends. Source revisions and base-year changes must be
          checked before extending history.
        </p>
        <p className="text-xs text-muted-foreground mt-3">
          A monthly services activity indicator, fuller BoP breakdown and
          further component/decision history remain to be verified. No missing
          values are replaced with zero. For investor education only—not
          investment advice or a forecast. Existing articles have not been
          archived during this pilot.
        </p>
      </section>
    </>
  );
}
