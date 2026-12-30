import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { lazy } from "react";
import {
  fundPortfolioQuery,
  amcQuantityChanges,
  amcSectorBreadth,
  sameAmcSample,
} from "@/lib/fundPortfolios";
import {
  dashboardDirectionClass,
  dashboardFullDate,
} from "@/lib/dashboardPresentation";
import { DashboardChangeNote, DashboardTrendIcon } from "./DashboardPrimitives";
import type { MacroObservation } from "@/lib/macroDashboard";

const History = lazy(() => import("./FundsHistory"));
const route = getRouteApi("/dashboards");
const digits = (value: number) => value.toLocaleString("en-IN");

export default function FundPortfolioWorkspace() {
  const search = route.useSearch();
  const { data } = useSuspenseQuery(fundPortfolioQuery(search.chart));
  const history = data.snapshots;
  const current =
    history.find((s) => s.period_end === search.month) ?? history.at(-1);
  const previous = current ? history[history.indexOf(current) - 1] : undefined;
  const changes = current ? amcQuantityChanges(current, previous) : null;
  const sectors = current ? amcSectorBreadth(current) : [];
  const priorSectors = previous && changes ? amcSectorBreadth(previous) : [];
  const link = (amc: string, month?: string) => ({
    tab: "funds",
    dimension: "mutual-funds",
    view: "Portfolio Changes & Sectors",
    chart: amc,
    ...(month ? { month } : {}),
  });
  if (!current)
    return (
      <p className="mt-4 text-sm text-muted-foreground">
        Independent AMC history is awaiting verification. No article-derived
        figures are shown.
      </p>
    );
  const leaders = sectors.slice(0, 5).map((s) => s.sector);
  const comparableHistory = history.filter((s) => sameAmcSample(current, s));
  const sectorRows: MacroObservation[] = comparableHistory.flatMap((s) => {
    const counts = amcSectorBreadth(s);
    return leaders.map((sector) => ({
      metric: sector,
      period_end: s.period_end,
      period_label: dashboardFullDate(s.period_end),
      value: counts.find((r) => r.sector === sector)?.count ?? 0,
      unit: "distinct stocks",
      release_date: "",
      source_name: `${data.selected} official portfolio disclosures`,
      source_url: s.sources[0]?.url ?? "",
      verified_on: s.verified_on,
      note: "Covered scheme sample only. Counts are not asset allocation weights.",
    }));
  });
  const coverageRows: MacroObservation[] = comparableHistory.map((s) => ({
    metric: "Distinct stocks",
    period_end: s.period_end,
    period_label: dashboardFullDate(s.period_end),
    value: s.holdings.length,
    unit: "distinct stocks",
    release_date: "",
    source_name: `${data.selected} official portfolio disclosures`,
    source_url: s.sources[0]?.url ?? "",
    verified_on: s.verified_on,
    note: "Same covered scheme sample; not a complete AMC portfolio.",
  }));
  const movement = (value: number) => (
    <span
      className={`inline-flex items-center gap-1 ${dashboardDirectionClass(value)}`}
    >
      <DashboardTrendIcon value={value} />
      {value > 0 ? "+" : ""}
      {digits(value)}
    </span>
  );
  const topChanges = [...(changes ?? [])]
    .filter((c) => c.change !== 0)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 10);
  return (
    <div
      className="mt-4 min-w-0 space-y-5"
      data-testid="fund-portfolio-workspace"
    >
      <div>
        <h4 className="text-base font-semibold">AMC portfolio insights</h4>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          A compact fund-house view using existing verified disclosures. Select
          an AMC to explore its covered sample—not its complete portfolio.
        </p>
      </div>
      <nav aria-label="Portfolio AMCs" className="flex flex-wrap gap-2">
        {data.amcs.map((a) => (
          <Link
            key={a.amc}
            to="/dashboards"
            search={link(a.amc)}
            aria-current={data.selected === a.amc ? "page" : undefined}
            className={`min-h-11 rounded-md border px-4 py-2 text-sm ${data.selected === a.amc ? "border-primary bg-primary/10 text-primary" : "border-border"}`}
          >
            {a.amc}
            <span className="ml-2 text-xs text-muted-foreground">
              {a.schemes} covered {a.schemes === 1 ? "scheme" : "schemes"}
            </span>
          </Link>
        ))}
      </nav>
      <div className="rounded-md border border-border bg-muted/20 p-4 text-xs leading-relaxed">
        <p className="font-semibold">{data.selected} · partial AMC sample</p>
        <p className="mt-2">
          Domestic equity only. Quantities are combined by security across{" "}
          {current.schemes.length} covered{" "}
          {current.schemes.length === 1 ? "scheme" : "schemes"}. Cash, debt,
          foreign holdings and derivatives are excluded. Net quantity changes
          are not gross buying/selling and may reflect corporate actions.
        </p>
        <p className="mt-2">
          Complete AMC AUM, flows and asset-weighted sector allocation are not
          available in this verified dataset. No scheme percentages are averaged
          or presented as AMC weights.
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        As at {dashboardFullDate(current.period_end)} · verified{" "}
        {dashboardFullDate(current.verified_on)}
      </p>
      <nav
        aria-label="Portfolio reporting months"
        className="flex flex-wrap gap-2"
      >
        {history.map((s) => (
          <Link
            key={s.period_end}
            to="/dashboards"
            search={link(data.selected, s.period_end)}
            aria-current={
              s.period_end === current.period_end ? "page" : undefined
            }
            className={`min-h-11 rounded-md border px-3 py-2 text-xs ${s.period_end === current.period_end ? "border-primary bg-primary/10 text-primary" : "border-border"}`}
          >
            {dashboardFullDate(s.period_end)}
          </Link>
        ))}
      </nav>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Covered schemes", value: current.schemes.length },
          { label: "Distinct equity stocks", value: current.holdings.length },
          { label: "Represented sectors", value: sectors.length },
        ].map((k) => (
          <div
            key={k.label}
            className="min-w-0 rounded-md border border-border p-3"
          >
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-2 text-xl font-semibold tabular-nums">
              {digits(k.value)}
            </p>
          </div>
        ))}
      </div>
      <DashboardChangeNote>
        {changes
          ? `${dashboardFullDate(current.period_end)} vs ${dashboardFullDate(previous!.period_end)}: ${changes.filter((c) => c.status === "Increased").length} holdings increased, ${changes.filter((c) => c.status === "Reduced").length} reduced, ${changes.filter((c) => c.status === "New holding").length} new and ${changes.filter((c) => c.status === "Exited").length} exited across the same scheme sample.`
          : "A consecutive month with the same covered schemes is required for quantity comparisons. Missing coverage is never treated as a sale or zero."}
      </DashboardChangeNote>
      <History
        rows={coverageRows}
        metrics={["Distinct stocks"]}
        title="AMC sample · distinct stock history"
        zeroBase
      />
      {changes && (
        <section aria-label="Equity quantity changes">
          <h4 className="text-sm font-semibold">
            Largest disclosed quantity changes · AMC sample
          </h4>
          <p className="mt-1 text-xs text-muted-foreground">
            Absolute shares by security, not transaction values or cross-AMC
            rankings. No corporate-action adjustment.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {topChanges.map((c) => (
              <article
                key={c.isin}
                className="min-w-0 rounded-md border border-border p-3"
              >
                <h5 className="text-sm font-medium break-words">{c.name}</h5>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {c.sector} · {c.status}
                </p>
                <p className="mt-2 text-sm tabular-nums">
                  {movement(c.change)} shares
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {digits(c.previousQuantity)} → {digits(c.quantity)} shares
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
      <section aria-label="AMC sector stock counts">
        <h4 className="text-sm font-semibold">
          Sector breadth · distinct stock counts
        </h4>
        <p className="mt-1 text-xs text-muted-foreground">
          Each stock counts once across the covered schemes. These bars show
          breadth—not asset allocation, sector weights or preferences.
        </p>
        <div className="mt-3 space-y-3">
          {sectors.map((s) => {
            const before =
              priorSectors.find((r) => r.sector === s.sector)?.count ?? 0;
            return (
              <div key={s.sector}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-xs">
                  <span className="min-w-0 break-words">{s.sector}</span>
                  <span className="tabular-nums">
                    {s.count} stocks{" "}
                    {changes && (
                      <span className="ml-2">{movement(s.count - before)}</span>
                    )}
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-sm bg-muted">
                  <div
                    className="h-full rounded-sm bg-primary"
                    style={{
                      width: `${(s.count / Math.max(1, current.holdings.length)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <History
        rows={sectorRows}
        metrics={leaders}
        title="Leading sectors · stock-count history"
        zeroBase
      />
      <details className="rounded-md border border-border p-3">
        <summary className="cursor-pointer text-xs">
          Covered schemes & original disclosures
        </summary>
        <p className="mt-3 text-xs text-muted-foreground">
          Only these schemes contribute to the selected month. AMC-wide
          completeness has not been established.
        </p>
        <ul className="mt-2 space-y-1 text-xs">
          {current.schemes.map((s) => (
            <li key={s.key}>{s.name}</li>
          ))}
        </ul>
        <ul className="mt-4 space-y-3 text-xs">
          {history.flatMap((s) =>
            s.sources.map((source) => (
              <li key={`${s.period_end}-${source.url}`}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline break-words"
                >
                  {source.name} · {dashboardFullDate(s.period_end)}
                </a>
                <p className="mt-1 text-muted-foreground">
                  Publication date:{" "}
                  {source.published_on
                    ? dashboardFullDate(source.published_on)
                    : "not independently established"}
                </p>
              </li>
            )),
          )}
        </ul>
      </details>
    </div>
  );
}
