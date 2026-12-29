import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BarChart3,
  ChartNoAxesCombined,
  Coins,
  Globe2,
  Landmark,
  Clock3,
  CircleHelp,
} from "lucide-react";
import {
  marketsDashboardQuery,
  currencies,
  currencyHistory,
  marketChange,
  rebaseSeries,
  yieldSnapshot,
} from "@/lib/marketsDashboard";
import {
  latestObservation,
  lineDomain,
  type MacroObservation,
} from "@/lib/macroDashboard";
import type { ReactNode } from "react";

const groups = [
  {
    id: "equity-cash",
    title: "Equity — Cash Market",
    short: "Cash market",
    icon: BarChart3,
    metric: "nifty",
    label: "Nifty 50 / Sensex",
  },
  {
    id: "equity-derivatives",
    title: "Equity — Futures & Options",
    short: "Equity F&O",
    icon: ChartNoAxesCombined,
    metric: "equity_fo",
    label: "Volume / open interest",
  },
  {
    id: "debt-rates",
    title: "Debt & Interest Rates",
    short: "Debt & rates",
    icon: Landmark,
    metric: "market_gsec10",
    label: "10-year G-Sec par yield",
  },
  {
    id: "commodity-markets",
    title: "Commodities — Futures & Options",
    short: "Commodities",
    icon: Coins,
    metric: "market_crude",
    label: "Crude reference average",
  },
  {
    id: "currency-markets",
    title: "Currency Markets",
    short: "Currencies",
    icon: Globe2,
    metric: "fx_USD",
    label: "USD / INR · derived",
  },
];
const labels: Record<string, string> = {
  market_tbill91: "91-day T-bill",
  market_tbill182: "182-day T-bill",
  market_tbill364: "364-day T-bill",
  market_gsec10: "10-year G-Sec par yield",
  market_call: "Weighted-average call rate",
  market_crude: "Crude oil · composite",
  market_gold: "Gold",
  market_silver: "Silver",
  fx_USD: "US dollar",
  fx_EUR: "Euro",
  fx_GBP: "Pound sterling",
  fx_JPY: "Japanese yen",
  fx_CHF: "Swiss franc",
};
const colors = [
  "hsl(var(--primary))",
  "hsl(var(--success))",
  "hsl(var(--sernet-red))",
  "hsl(var(--warning))",
  "hsl(var(--foreground))",
];
const name = (metric: string) =>
  labels[metric] ??
  metric.replace("market_ecb_", "ECB units / EUR · ").toUpperCase();
const number = (value: number) =>
  value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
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
function Sources({
  rows,
  title = "Data & sources",
}: {
  rows: MacroObservation[];
  title?: string;
}) {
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
              ].map((t) => (
                <th key={t} className="text-left p-2 font-medium">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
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
function History({ rows, title }: { rows: MacroObservation[]; title: string }) {
  const metrics = [...new Set(rows.map((row) => row.metric))];
  const dates = [...new Set(rows.map((row) => row.period_end))].sort();
  if (dates.length < 2)
    return (
      <p className="text-xs text-muted-foreground p-4 border border-dashed rounded-md mt-4">
        History awaiting at least two verified observations.
      </p>
    );
  const { low, high } = lineDomain(rows.map((row) => row.value));
  const start = Date.parse(dates[0]!);
  const end = Date.parse(dates[dates.length - 1]!);
  const x = (date: string) =>
    62 + ((Date.parse(date) - start) / (end - start || 1)) * 486;
  const y = (value: number) => 174 - ((value - low) / (high - low)) * 142;
  return (
    <figure className="mt-5 min-w-0">
      <figcaption className="text-sm font-medium mb-2">{title}</figcaption>
      <p className="text-[11px] text-muted-foreground mb-2">
        {rows[0]?.unit} · observed dates only · non-zero vertical scale
      </p>
      <svg
        viewBox="0 0 580 224"
        role="img"
        aria-label={title}
        className="w-full h-auto"
      >
        <title>{title}</title>
        {[low, (low + high) / 2, high].map((v) => (
          <g key={v}>
            <line
              x1="62"
              x2="548"
              y1={y(v)}
              y2={y(v)}
              stroke="currentColor"
              className="text-border"
            />
            <text
              x="55"
              y={y(v) + 4}
              textAnchor="end"
              fill="currentColor"
              className="text-muted-foreground"
              fontSize="12"
            >
              {v.toFixed(1)}
            </text>
          </g>
        ))}
        {metrics.map((metric, index) => {
          const points = rows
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
  const y = (v: number) => 174 - ((v - low) / (high - low)) * 142;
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
        {[low, (low + high) / 2, high].map((v) => (
          <g key={v}>
            <line
              x1="62"
              x2="548"
              y1={y(v)}
              y2={y(v)}
              stroke="currentColor"
              className="text-border"
            />
            <text
              x="55"
              y={y(v) + 4}
              textAnchor="end"
              fontSize="12"
              fill="currentColor"
            >
              {v.toFixed(2)}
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
              points={list.map((p) => `${x(p.tenor)},${y(p.value)}`).join(" ")}
            />
            {list.map((p) => (
              <circle
                key={p.metric}
                cx={x(p.tenor)}
                cy={y(p.value)}
                r="3.5"
                fill={colors[index]}
              >
                <title>{`${p.label} · ${p.period_label}: ${p.value}%`}</title>
              </circle>
            ))}
          </g>
        ))}
        {[0, 1, 5, 10].map((t) => (
          <text
            key={t}
            x={x(t)}
            y="207"
            textAnchor={t === 0 ? "start" : t === 10 ? "end" : "middle"}
            fontSize="12"
            fill="currentColor"
          >
            {t}Y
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
function Pending({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border p-4 mt-4 text-xs leading-relaxed text-muted-foreground">
      <span className="font-semibold text-foreground">Coverage pending. </span>
      {children}
    </div>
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
  const fx = currencies.map((currency) => currencyHistory(rows, currency));
  const combined = [...rows, ...fx.flat()];
  const debt = rows.filter((row) =>
    [
      "market_tbill91",
      "market_tbill182",
      "market_tbill364",
      "market_gsec10",
      "market_call",
    ].includes(row.metric),
  );
  const commodities = rows.filter((row) =>
    ["market_crude", "market_gold", "market_silver"].includes(row.metric),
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
            Markets · first review edition
          </p>
          <h2 className="text-2xl font-semibold mt-2">
            Five markets. One clear perspective.
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
            Dated reference snapshots—not live quotes. Compare performance,
            rates and market activity without mixing unlike measures.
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
          Direction is not an investment signal. Yields change in basis points;
          prices change in percent. An increase in foreign-currency/INR means
          the rupee weakened against that currency. Every chart retains its
          observation dates.
        </p>
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <Panel
          id="equity-cash"
          title="Equity — Cash Market"
          index={1}
          summary="Benchmarks describe the broad market; sector breadth and institutional flows explain participation. No unlicensed price history or sample figures are shown."
        >
          <div className="grid grid-cols-2 gap-3 mt-5">
            {[
              "Nifty 50",
              "Sensex",
              "Sector performance",
              "FPI / DII flows",
            ].map((label) => (
              <div key={label} className="border border-border rounded-md p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium mt-3">
                  Source approval pending
                </p>
              </div>
            ))}
          </div>
          <Pending>
            Benchmark and broader-market histories, sector comparisons,
            turnover, breadth and FPI/DII flows need verified sources with
            confirmed reuse rights. This section is not yet a populated market
            report.
          </Pending>
          <a
            href="https://www.nseindia.com/market-data/live-equity-market"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary mt-4"
          >
            NSE market data <ArrowUpRight className="h-3 w-3" />
          </a>
        </Panel>
        <Panel
          id="equity-derivatives"
          title="Equity — Futures & Options"
          index={2}
          summary="Open interest measures outstanding positions—not bullishness. Futures turnover, options premium turnover and notional exposure must remain separate."
        >
          <div className="grid grid-cols-2 gap-3 mt-5">
            {[
              "Index futures",
              "Stock futures",
              "Index options",
              "Stock options",
            ].map((label) => (
              <div key={label} className="border border-border rounded-md p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium mt-3">
                  Verified history pending
                </p>
              </div>
            ))}
          </div>
          <Pending>
            Volume, open interest and consistently defined turnover for
            index/stock derivatives. Activity charts will appear only after
            source and display permission checks; no inferred trading signals.
          </Pending>
          <a
            href="https://www.nseindia.com/market-data/equity-derivatives-watch"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary mt-4"
          >
            NSE derivatives data <ArrowUpRight className="h-3 w-3" />
          </a>
        </Panel>
        <div className="lg:col-span-2 min-w-0">
          <Panel
            id="debt-rates"
            title="Debt & Interest Rates"
            index={3}
            summary={`10-year par yield: ${show("market_gsec10")}. Short-term auction yields and long-term par yields describe different points on the rate spectrum—not identical instruments.`}
          >
            <p className="text-xs text-muted-foreground mt-3">
              RBI published 25 Dec 2026 · observations through 18 Dec 2026
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
              {[
                "market_tbill91",
                "market_tbill182",
                "market_tbill364",
                "market_gsec10",
                "market_call",
              ].map((metric) => (
                <Metric key={metric} rows={debt} metric={metric} />
              ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <YieldCurve rows={debt} />
              <History
                rows={debt.filter((row) =>
                  ["market_gsec10", "market_tbill91"].includes(row.metric),
                )}
                title="Short and long rates · observed history"
              />
            </div>
            <Pending>
              Intermediate sovereign tenors and a consistent full yield curve,
              corporate-debt spreads, and interest-rate futures volume/open
              interest remain to be verified. RBI policy rates stay in Macro,
              avoiding duplicate coverage.
            </Pending>
            <Sources rows={debt} />
          </Panel>
        </div>
        <div className="lg:col-span-2 min-w-0">
          <Panel
            id="commodity-markets"
            title="Commodities — Futures & Options"
            index={4}
            summary={`Crude reference: ${show("market_crude")}. These international monthly averages provide context; Indian prices also reflect currency, duties and local market conditions.`}
          >
            <p className="text-xs text-muted-foreground mt-3">
              World Bank · September–November 2026 monthly averages · released 2
              Dec 2026
            </p>
            <div className="grid sm:grid-cols-3 gap-3 mt-4">
              {["market_crude", "market_gold", "market_silver"].map(
                (metric) => (
                  <Metric key={metric} rows={commodities} metric={metric} />
                ),
              )}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {["market_crude", "market_gold", "market_silver"].map(
                (metric) => (
                  <History
                    key={metric}
                    rows={commodities.filter((row) => row.metric === metric)}
                    title={`${name(metric)} · reference history`}
                  />
                ),
              )}
            </div>
            <History
              rows={rebaseSeries(
                ["market_crude", "market_gold", "market_silver"].map((metric) =>
                  commodities.filter((row) => row.metric === metric),
                ),
              )}
              title="Commodity performance · common September base = 100"
            />
            <Pending>
              MCX/NCDEX contract-specific futures/options activity and Indian
              reference prices. Futures charts must name the contract month and
              handle contract rolls; these references are not exchange
              settlements.
            </Pending>
            <Sources rows={commodities} />
          </Panel>
        </div>
        <div className="lg:col-span-2 min-w-0">
          <Panel
            id="currency-markets"
            title="Currency Markets"
            index={5}
            summary={`USD reference cross-rate: ${show("fx_USD")}. A higher INR quote means rupee depreciation; these derived information rates are not executable prices or FBIL benchmarks.`}
          >
            <p className="text-xs text-muted-foreground mt-3">
              USD · EUR · GBP · JPY · CHF against INR · source snapshots through
              28 Dec 2026
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
              {currencies.map((currency) => (
                <Metric
                  key={currency}
                  rows={fx.flat()}
                  metric={`fx_${currency}`}
                />
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {fx.map((history, index) => (
                <History
                  key={currencies[index]}
                  rows={history}
                  title={`${currencies[index]} / INR · dated reference history`}
                />
              ))}
            </div>
            <History
              rows={rebaseSeries(fx)}
              title="Currency comparison · common 30 September base = 100"
            />
            <p className="text-xs text-muted-foreground mt-4">
              Source: ECB statistics. SERNET calculates INR per currency as INR
              per EUR ÷ currency per EUR, using the same source date. EUR is
              direct; JPY is per 100 yen. Snapshots are month-end business days
              plus the latest available December observation—not monthly
              averages. Original ECB observations are preserved below.
            </p>
            <Sources rows={fx.flat()} title="Derived quotes & sources" />
            <Sources
              rows={rows.filter((row) => row.metric.startsWith("market_ecb_"))}
              title="Original ECB observations"
            />
          </Panel>
        </div>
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
            Collection policy and scheduling remain deferred until Macro,
            Markets and Funds coverage is agreed. No automatic collection or new
            scheduled task has been enabled.
          </p>
        </section>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mt-7 border-t border-border pt-5">
        First review edition: debt, commodity references and currency
        cross-rates are populated; equity and derivative activity remain
        pending. Histories are limited to verified observations—not complete
        long-term trends. Missing data is never replaced with zero. For investor
        education only, not investment advice.
      </p>
    </>
  );
}
