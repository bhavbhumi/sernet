import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  Landmark,
  Layers3,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import {
  macroDashboardQuery,
  latestObservation,
  pointChange,
  barScale,
  type MacroObservation,
} from "@/lib/macroDashboard";

const cards = [
  {
    metric: "gdp",
    label: "Real GDP growth",
    icon: TrendingUp,
    target: "growth",
    description: "Quarterly · year on year",
  },
  {
    metric: "cpi",
    label: "Retail inflation",
    icon: Layers3,
    target: "inflation",
    description: "Monthly · CPI year on year",
  },
  {
    metric: "iip",
    label: "Industrial production",
    icon: BarChart3,
    target: "industry",
    description: "Monthly · IIP year on year",
  },
  {
    metric: "repo",
    label: "Policy repo rate",
    icon: Landmark,
    target: "policy",
    description: "Effective policy rate",
  },
];

function Source({ row }: { row: MacroObservation }) {
  return (
    <a
      href={row.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-primary underline underline-offset-4"
    >
      {row.source_name} <ArrowUpRight className="h-3 w-3" />
      <span className="sr-only"> official source (opens in new tab)</span>
    </a>
  );
}
function DataTable({
  rows,
  labels,
}: {
  rows: MacroObservation[];
  labels?: Record<string, string>;
}) {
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
                    {labels?.[row.metric] ?? row.metric}
                  </span>
                  <div className="text-muted-foreground">
                    {row.period_label}
                  </div>
                  <p className="mt-1 text-muted-foreground max-w-xs">
                    {row.note}
                  </p>
                </td>
                <td className="py-3 pr-3 tabular-nums whitespace-nowrap">
                  {row.value.toFixed(2)}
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
function Bars({
  items,
}: {
  items: { label: string; value: number; secondary?: boolean }[];
}) {
  const scale = barScale(items.map((item) => item.value));
  return (
    <div
      className="space-y-4 my-6"
      role="img"
      aria-label={items
        .map((item) => `${item.label}: ${item.value}%`)
        .join("; ")}
    >
      {items.map((item) => {
        const end = scale.position(item.value);
        return (
          <div
            key={item.label}
            className="grid grid-cols-[minmax(0,110px)_minmax(0,1fr)_52px] gap-3 items-center text-xs"
          >
            <span className="text-muted-foreground">{item.label}</span>
            <div className="relative h-6 bg-muted/50 rounded-sm">
              <span
                className="absolute inset-y-0 border-l border-muted-foreground/40"
                style={{ left: `${scale.zero}%` }}
              />
              <span
                className={`absolute top-1 bottom-1 rounded-sm ${item.value < 0 ? "bg-destructive/75" : item.secondary ? "bg-primary/35" : "bg-primary"}`}
                style={{
                  left: `${Math.min(scale.zero, end)}%`,
                  width: `${Math.abs(end - scale.zero)}%`,
                }}
              />
            </div>
            <span className="font-semibold tabular-nums text-right">
              {item.value.toFixed(2)}%
            </span>
          </div>
        );
      })}
      <p className="text-[11px] text-muted-foreground">
        Common zero baseline · rates in %
      </p>
    </div>
  );
}
function Panel({
  id,
  number,
  title,
  subtitle,
  children,
}: {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-40 rounded-lg border border-border bg-card p-5 md:p-6 surface-elevated"
    >
      <div className="flex gap-3 items-start">
        <span className="text-xs font-semibold text-primary bg-primary/10 rounded px-2 py-1">
          {number}
        </span>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
export function MacroDashboard() {
  const { data: rows } = useSuspenseQuery(macroDashboardQuery);
  const latest = (metric: string) => latestObservation(rows, metric);
  const selected = (metrics: string[]) =>
    metrics.flatMap((metric) => {
      const row = latest(metric);
      return row ? [row] : [];
    });
  const inflation = rows.filter((row) => ["cpi", "food"].includes(row.metric));
  const industry = selected([
    "mining_iip",
    "manufacturing_iip",
    "electricity_iip",
    "water_iip",
  ]);
  const growth = selected(["primary_gva", "secondary_gva", "tertiary_gva"]);
  const policy = selected(["sdf", "repo", "msf"]);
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
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            India · Macro snapshot
          </p>
          <h2 className="text-2xl font-semibold mt-1">
            The economy, in perspective
          </h2>
        </div>
        <span className="inline-flex gap-2 items-center text-xs text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          Verified {verified} · official sources
        </span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
        {cards.map((card) => {
          const row = latest(card.metric);
          const change = pointChange(rows, card.metric);
          return (
            <a
              href={`#${card.target}`}
              key={card.metric}
              className="rounded-lg border border-border bg-card text-card-foreground p-4 md:p-5 surface-elevated hover:border-primary/50 transition-colors"
              style={{
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
              }}
            >
              <div className="flex justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {card.label}
                </span>
                <card.icon className="h-4 w-4 text-primary shrink-0" />
              </div>
              <div className="text-3xl md:text-4xl font-semibold tracking-tight tabular-nums mt-4">
                {row ? `${row.value.toFixed(2)}%` : "—"}
              </div>
              <p className="text-xs font-medium mt-2">
                {row?.period_label ?? "Awaiting verification"}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {card.description}
              </p>
              <div className="border-t border-border mt-4 pt-3 text-[11px] text-muted-foreground">
                {change
                  ? `${change.value > 0 ? "+" : ""}${change.value.toFixed(2)} pp vs ${change.previous}`
                  : card.metric === "repo"
                    ? "RBI decision · 4 December"
                    : "Verified snapshot"}
              </div>
            </a>
          );
        })}
      </div>
      <div className="mb-8 rounded-lg bg-primary/5 border border-primary/15 p-4 flex gap-3">
        <CircleHelp className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium">
            Different clocks. One clear view.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            GDP is quarterly, inflation and IIP are monthly, and policy rates
            change on decision dates. Compare like-for-like periods—not the
            headline numbers with one another.
          </p>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <Panel
          id="inflation"
          number="01"
          title="Inflation & household prices"
          subtitle="CPI and food inflation · year on year · base 2024=100"
        >
          <Bars
            items={inflation.map((row) => ({
              label: `${row.metric === "cpi" ? "CPI" : "Food"} · ${row.period_label}`,
              value: row.value,
              secondary: row.metric === "food",
            }))}
          />
          <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
            {[
              { metric: "rural_cpi", label: "Rural CPI" },
              { metric: "urban_cpi", label: "Urban CPI" },
            ].map((item) => (
              <div key={item.metric}>
                <p className="text-xs text-muted-foreground">
                  {item.label} · {latest(item.metric)?.period_label}
                </p>
                <p className="text-xl font-semibold mt-1">
                  {latest(item.metric)?.value.toFixed(2) ?? "—"}%
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Food inflation is a separate index, not a contribution to headline
            CPI. November figures are provisional; October figures are final.
          </p>
          <DataTable
            rows={[...inflation, ...selected(["rural_cpi", "urban_cpi"])]}
            labels={{
              cpi: "Headline CPI",
              food: "Food inflation",
              rural_cpi: "Rural CPI",
              urban_cpi: "Urban CPI",
            }}
          />
        </Panel>
        <Panel
          id="growth"
          number="02"
          title="Growth & the real economy"
          subtitle={`${latest("gdp")?.period_label ?? "Quarterly GDP"} · constant 2022–23 prices`}
        >
          <div className="flex items-baseline gap-3 mt-6">
            <span className="text-4xl font-semibold tracking-tight">
              {latest("gdp")?.value.toFixed(2) ?? "—"}%
            </span>
            <span className="text-xs text-muted-foreground">
              Real GDP · year on year
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Sectoral real GVA growth—not shares of GDP or contributions to its
            growth.
          </p>
          <Bars
            items={growth.map((row) => ({
              label:
                (
                  {
                    primary_gva: "Primary sector",
                    secondary_gva: "Secondary sector",
                    tertiary_gva: "Services",
                  } as Record<string, string>
                )[row.metric] ?? row.metric,
              value: row.value,
            }))}
          />
          <p className="text-xs text-muted-foreground">
            Constant-price growth strips out price changes. Nominal growth
            answers a different question and is not plotted on this scale.
          </p>
          <DataTable
            rows={[...rows.filter((row) => row.metric === "gdp"), ...growth]}
            labels={{
              gdp: "Real GDP",
              primary_gva: "Primary GVA",
              secondary_gva: "Secondary GVA",
              tertiary_gva: "Tertiary GVA",
            }}
          />
        </Panel>
        <Panel
          id="industry"
          number="03"
          title="Industrial activity"
          subtitle={`${latest("iip")?.period_label ?? "Monthly IIP"} · IIP year on year · base 2022–23`}
        >
          <Bars
            items={industry.map((row) => ({
              label:
                (
                  {
                    mining_iip: "Mining",
                    manufacturing_iip: "Manufacturing",
                    electricity_iip: "Electricity & gas",
                    water_iip: "Water & waste",
                  } as Record<string, string>
                )[row.metric] ?? row.metric,
              value: row.value,
            }))}
          />
          <p className="text-xs text-muted-foreground">
            Quick estimates can be revised. A single month's change does not
            establish a lasting industrial trend.
          </p>
          <DataTable
            rows={[...rows.filter((row) => row.metric === "iip"), ...industry]}
            labels={{
              iip: "All-industry IIP",
              mining_iip: "Mining",
              manufacturing_iip: "Manufacturing",
              electricity_iip: "Electricity & gas",
              water_iip: "Water & waste",
            }}
          />
        </Panel>
        <Panel
          id="policy"
          number="04"
          title="Monetary policy"
          subtitle={`RBI rates · effective ${latest("repo")?.period_label ?? "date shown in source"}`}
        >
          <Bars
            items={policy.map((row) => ({
              label:
                (
                  { sdf: "SDF", repo: "Repo", msf: "MSF" } as Record<
                    string,
                    string
                  >
                )[row.metric] ?? row.metric,
              value: row.value,
              secondary: row.metric !== "repo",
            }))}
          />
          <p className="text-xs text-muted-foreground">
            The repo rate is a monetary-policy instrument—not the rate a bank
            must offer you. SDF and MSF frame the policy corridor.
          </p>
          <Link
            to="/insights/collections/$slug"
            params={{ slug: "rbi-monetary-policy-and-mpc-minutes" }}
            className="inline-flex gap-2 items-center text-xs text-primary mt-4"
          >
            Explore decisions & MPC minutes <ArrowRight className="h-3 w-3" />
          </Link>
          <DataTable
            rows={policy}
            labels={{
              sdf: "Standing deposit facility",
              repo: "Policy repo rate",
              msf: "Marginal standing facility",
            }}
          />
        </Panel>
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mt-8">
        <section className="rounded-lg border border-border p-5">
          <div className="flex gap-2 items-center mb-3">
            <CalendarDays className="w-4 h-4 text-primary" />
            <h3 className="font-semibold">What comes next</h3>
          </div>
          <p className="text-sm">December CPI · scheduled 12 January 2027</p>
          <p className="text-xs text-muted-foreground mt-2">
            According to the November MoSPI release, subject to working-day
            changes. December inflation is not yet available.
          </p>
          <Link
            to="/calendars"
            search={{ tab: "economic" }}
            className="inline-flex gap-2 items-center text-xs text-primary mt-4"
          >
            Economic events calendar <ArrowRight className="h-3 w-3" />
          </Link>
        </section>
        <section className="rounded-lg border border-border p-5">
          <h3 className="font-semibold mb-3">Understand the numbers</h3>
          <p className="text-xs text-muted-foreground">
            Keep the context, not just the statistics. Your explanatory
            Collection remains alongside the dashboard.
          </p>
          <Link
            to="/insights/collections/$slug"
            params={{ slug: "understanding-india-s-macro-indicators" }}
            className="inline-flex gap-2 items-center text-sm text-primary mt-4"
          >
            Understanding India’s Macro Indicators{" "}
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </section>
      </div>
      <section className="mt-8 border-t border-border pt-6">
        <h3 className="text-sm font-semibold">Coverage & update policy</h3>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Macro pilot: inflation, GDP, IIP and policy rates. Trade, current
          account, fiscal position, forex reserves, core industries and global
          policy will be added after source verification. History is limited to
          verified observations—not a complete long-term series. Figures are
          stored and reviewed; automatic collection is not enabled yet.
          Reporting periods, release dates and verification dates are distinct.
          Source revisions may change earlier estimates.
        </p>
        <p className="text-xs text-muted-foreground mt-3">
          For information and investor education only; not investment advice or
          a forecast. Existing articles have not been archived during this
          pilot.
        </p>
      </section>
    </>
  );
}
