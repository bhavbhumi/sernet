import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
  fundPortfolioQuery,
  portfolioChanges,
  portfolioSectors,
} from "@/lib/fundPortfolios";
import {
  dashboardDirectionClass,
  dashboardFullDate,
} from "@/lib/dashboardPresentation";
import { DashboardChangeNote, DashboardTrendIcon } from "./DashboardPrimitives";
import { lazy } from "react";
import type { MacroObservation } from "@/lib/macroDashboard";

const History = lazy(() => import("./FundsHistory"));
const route = getRouteApi("/dashboards");
const digits = (value: number, decimals = 0) =>
  value.toLocaleString("en-IN", { maximumFractionDigits: decimals });
const signed = (value: number, decimals = 0) =>
  `${value > 0 ? "+" : ""}${digits(value, decimals)}`;

export default function FundPortfolioWorkspace() {
  const search = route.useSearch();
  const { data } = useSuspenseQuery(fundPortfolioQuery(search.chart));
  const history = [...data.snapshots].sort((a, b) =>
    a.period_end.localeCompare(b.period_end),
  );
  const current =
    history.find((s) => s.period_end === search.month) ?? history.at(-1);
  const currentIndex = current ? history.indexOf(current) : -1;
  const previous = currentIndex > 0 ? history[currentIndex - 1] : undefined;
  const changes = current ? portfolioChanges(current, previous) : null;
  const sectors = current ? portfolioSectors(current) : [];
  const priorSectors = previous && changes ? portfolioSectors(previous) : [];
  const link = (chart: string, month?: string) => ({
    tab: "funds",
    dimension: "mutual-funds",
    view: "Portfolio Changes & Sectors",
    chart,
    ...(month ? { month } : {}),
  });
  if (!current)
    return (
      <p className="mt-4 text-sm text-muted-foreground">
        Independent official portfolio history is awaiting verification. No
        article-derived figures are shown.
      </p>
    );
  const leaders = sectors.slice(0, 5).map((s) => s.sector);
  const sectorRows: MacroObservation[] = history.flatMap((s) =>
    leaders.map((sector) => ({
      metric: sector,
      period_end: s.period_end,
      period_label: dashboardFullDate(s.period_end),
      value: portfolioSectors(s).find((r) => r.sector === sector)?.weight ?? 0,
      unit: "%",
      release_date: s.published_on ?? "",
      source_name: s.source_name,
      source_url: s.source_url,
      verified_on: s.verified_on,
      note: s.note,
    })),
  );
  const ordered = [...(changes ?? [])].sort(
    (a, b) => Math.abs(b.change) - Math.abs(a.change),
  );
  const movement = (value: number, decimals = 0) => (
    <span
      className={`inline-flex items-center gap-1 ${dashboardDirectionClass(value)}`}
    >
      <DashboardTrendIcon value={value} />
      {signed(value, decimals)}
    </span>
  );
  return (
    <div
      className="mt-4 min-w-0 space-y-5"
      data-testid="fund-portfolio-workspace"
    >
      <div className="rounded-md border border-border bg-muted/20 p-4 text-xs leading-relaxed">
        <p className="font-semibold">
          Official scheme sample · not whole-industry coverage
        </p>
        <p className="mt-2">
          {data.schemes.length} covered schemes. Domestic equity holdings only;
          overseas holdings, cash, debt and derivatives are excluded. Quantity
          changes are not gross trades and can reflect corporate actions.
          Sector-weight changes also reflect prices. These are historical
          disclosures, not investment recommendations.
        </p>
      </div>
      <nav aria-label="Portfolio schemes" className="flex flex-wrap gap-2">
        {data.schemes.map((s) => (
          <Link
            key={s.scheme_key}
            to="/dashboards"
            search={link(s.scheme_key)}
            aria-current={data.selected === s.scheme_key ? "page" : undefined}
            className={`min-h-11 rounded-md border px-3 py-2 text-xs ${data.selected === s.scheme_key ? "border-primary bg-primary/10 text-primary" : "border-border"}`}
          >
            {s.scheme_name}
          </Link>
        ))}
      </nav>
      <div>
        <h4 className="text-base font-semibold">{current.scheme_name}</h4>
        <p className="mt-1 text-xs text-muted-foreground">
          {current.amc} · as at {dashboardFullDate(current.period_end)} ·
          verified {dashboardFullDate(current.verified_on)}
        </p>
      </div>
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
          {
            label: "Equity securities",
            value: digits(current.holdings.length),
          },
          {
            label: "Disclosed equity weight",
            value: `${digits(
              current.holdings.reduce((sum, h) => sum + h.weight, 0),
              2,
            )}% of NAV`,
          },
          { label: "Comparable month ends", value: digits(history.length) },
        ].map((k) => (
          <div
            key={k.label}
            className="min-w-0 rounded-md border border-border p-3"
          >
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-2 text-xl font-semibold tabular-nums">{k.value}</p>
          </div>
        ))}
      </div>
      <DashboardChangeNote>
        {changes
          ? `${dashboardFullDate(current.period_end)} vs ${dashboardFullDate(previous!.period_end)}: ${changes.filter((c) => c.status === "Increased").length} holdings increased, ${changes.filter((c) => c.status === "Reduced").length} reduced, ${changes.filter((c) => c.status === "New holding").length} new and ${changes.filter((c) => c.status === "Exited").length} exited. These are unadjusted disclosed share quantities, not confirmed buy/sell transactions.`
          : "A consecutive prior month is required to show quantity changes. No missing observation is treated as zero."}
      </DashboardChangeNote>
      {changes && (
        <section aria-label="Equity quantity changes">
          <h4 className="text-sm font-semibold">
            Largest disclosed quantity changes
          </h4>
          <p className="mt-1 text-xs text-muted-foreground">
            Absolute shares, not transaction value or percentage rankings.
            Corporate-action adjustment is not available.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {ordered
              .filter((c) => c.change !== 0)
              .slice(0, 10)
              .map((c) => (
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
      <section aria-label="Scheme sector allocation">
        <h4 className="text-sm font-semibold">
          Sector allocation · % of scheme NAV
        </h4>
        <div className="mt-3 space-y-3">
          {sectors.map((s) => {
            const prior =
              priorSectors.find((r) => r.sector === s.sector)?.weight ?? 0;
            return (
              <div key={s.sector}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-xs">
                  <span className="min-w-0">{s.sector}</span>
                  <span className="tabular-nums">
                    {digits(s.weight, 2)}%{" "}
                    {changes && (
                      <span className="ml-2">
                        {movement(s.weight - prior, 2)} pp
                      </span>
                    )}
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-sm bg-muted">
                  <div
                    className="h-full rounded-sm bg-primary"
                    style={{ width: `${s.weight}%` }}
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
        title="Leading sector weights · disclosed monthly history"
      />
      <details className="rounded-md border border-border p-3">
        <summary className="cursor-pointer text-xs">
          View complete equity holdings and changes
        </summary>
        <div className="mt-3 space-y-3">
          {(
            changes ??
            current.holdings.map((h) => ({
              ...h,
              change: null,
              status: "Prior month unavailable",
              previousQuantity: null,
            }))
          ).map((h) => (
            <div
              key={h.isin}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border py-2 text-xs"
            >
              <div className="min-w-0">
                <p className="font-medium break-words">{h.name}</p>
                <p className="mt-1 text-muted-foreground break-words">
                  {h.isin} · {h.sector}
                </p>
              </div>
              <div className="text-right">
                <p>{digits(h.quantity)} shares</p>
                <p>{digits(h.weight, 2)}% NAV</p>
                {h.change !== null && <p>{movement(h.change)}</p>}
              </div>
            </div>
          ))}
        </div>
      </details>
      <section aria-label="Official portfolio sources">
        <h4 className="text-sm font-semibold">
          Original disclosures & methodology
        </h4>
        <p className="mt-2 text-xs text-muted-foreground">{current.note}</p>
        <ul className="mt-3 space-y-2 text-xs">
          {history.map((s) => (
            <li key={s.period_end}>
              <a
                href={s.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                {s.source_name} · {dashboardFullDate(s.period_end)}
              </a>
              <span className="ml-2 text-muted-foreground">
                Publication date:{" "}
                {s.published_on
                  ? dashboardFullDate(s.published_on)
                  : "not independently established"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
