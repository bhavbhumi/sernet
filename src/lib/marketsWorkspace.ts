import type { MacroObservation } from "./macroDashboard";
import { rebaseSeries } from "./marketsDashboard";

/** URL-backed presentation catalogue; no observation values live here. */
export const marketViews = {
  equity: [
    "Overview",
    "Indices",
    "Institutional Flows",
    "Derivatives",
    "Sector Performance",
    "Context",
    "Data & Sources",
  ],
  debt: [
    "Overview",
    "Yield Structure",
    "Interest Rates",
    "OIS Swaps",
    "Context",
    "Data & Sources",
  ],
  commodity: [
    "Overview",
    "Agriculture",
    "Energy",
    "Metals",
    "Context",
    "Data & Sources",
  ],
  currency: [
    "Overview",
    "INR Pairs",
    "Cross Pairs",
    "Comparison",
    "Context",
    "Data & Sources",
  ],
  property: [
    "Overview",
    "Housing Prices",
    "Financing",
    "Context",
    "Data & Sources",
  ],
} as const;
export type MarketAsset = keyof typeof marketViews;
/** Use the selected verified series, not a fixed calendar month or unrelated asset. */
export function comparisonMonthStart(
  rows: MacroObservation[],
  metrics: string[],
) {
  const latest = rows
    .filter((row) => metrics.includes(row.metric))
    .map((row) => row.period_end)
    .sort()
    .at(-1);
  return latest ? `${latest.slice(0, 7)}-01` : "";
}
export function marketAsset(value: string | undefined): MarketAsset | null {
  const legacy: Record<string, MarketAsset> = {
    "equity-markets": "equity",
    "debt-rates": "debt",
    "commodity-markets": "commodity",
    "currency-markets": "currency",
    "real-estate": "property",
  };
  if (!value) return null;
  return Object.hasOwn(marketViews, value)
    ? (value as MarketAsset)
    : (legacy[value] ?? null);
}
export function marketView(
  asset: MarketAsset,
  value: string | undefined,
): string {
  // Preserve previously shared links while using the more precise public label.
  const normalized =
    asset === "equity" && value === "Sector Rotation"
      ? "Sector Performance"
      : value;
  return (marketViews[asset] as readonly string[]).includes(normalized ?? "")
    ? normalized!
    : "Overview";
}
export const comparisonGroups = {
  equity: ["market_nifty50", "market_sensex", "market_nifty500"],
  currency: [
    "fx_weekly_USD",
    "fx_weekly_EUR",
    "fx_weekly_GBP",
    "fx_weekly_JPY",
    "fx_weekly_CHF",
  ],
} as const;
/** Only compatible groups can be rebased; rates and mixed-frequency references are excluded. */
export function marketComparison(
  rows: MacroObservation[],
  mode: string,
  metrics: string[],
  since = "",
) {
  const allowed: readonly string[] =
    mode === "equity"
      ? comparisonGroups.equity
      : mode === "currency"
        ? comparisonGroups.currency
        : [];
  if (
    metrics.length < 2 ||
    new Set(metrics).size !== metrics.length ||
    metrics.some((metric) => !allowed.includes(metric))
  )
    return [];
  const series = metrics.map((metric) =>
    rows.filter((row) => row.metric === metric && row.period_end >= since),
  );
  if (
    series.some(
      (history) =>
        new Set(history.map((row) => row.unit)).size !== 1 ||
        history.some((row) => !Number.isFinite(row.value) || row.value <= 0),
    )
  )
    return [];
  const rebased = rebaseSeries(series);
  return new Set(rebased.map((row) => row.period_end)).size >= 2 ? rebased : [];
}
export const marketContext: Record<
  MarketAsset,
  { dimension: string; title: string; note: string; pending: string }
> = {
  equity: {
    dimension: "growth",
    title: "Growth Monitor",
    note: "Cash indices describe price movements, not total returns. Institutional flows are one daily cash-market snapshot per week, not weekly sums. Sector-index performance does not establish where capital flowed.",
    pending:
      "Turnover, breadth and participant-wise positioning await verified reusable histories. Activity and open interest alone are not bullish or bearish signals.",
  },
  debt: {
    dimension: "policy",
    title: "Monetary Policy",
    note: "Call rates, primary T-bill yields, G-Sec par yields and OIS swaps describe different instruments. Read financing conditions alongside monetary policy, without treating the relationship as a causal prediction.",
    pending:
      "Intermediate sovereign tenors, corporate spreads and interest-rate futures activity remain pending. No fitted curve or interpolated tenor is supplied.",
  },
  commodity: {
    dimension: "inflation",
    title: "Inflation",
    note: "World Bank group indices are not exchange contracts. Weekly Brent is an EIA spot reference; crude, gold and silver monthly averages are World Bank references. Energy and metal prices provide context for inflation; they do not alone establish its cause.",
    pending:
      "Individual agricultural benchmarks, weather derivatives, MCX/NCDEX contract activity and Indian reference prices await verified reusable sources.",
  },
  currency: {
    dimension: "external",
    title: "External Position",
    note: "Quotes are INR per foreign currency, with JPY per 100 yen. A rise means the rupee weakened against that currency. Same-date ECB-derived references are not executable prices or FBIL benchmarks.",
    pending:
      "Currency futures/options activity awaits verified reusable exchange history. Cross pairs remain derived calculations, not independently sourced quotes.",
  },
  property: {
    dimension: "growth",
    title: "Growth Monitor",
    note: "Quarterly house-price index levels and year-on-year housing growth describe physical prices. Monthly commercial-real-estate credit growth is a separate financing measure, not a property-price return.",
    pending:
      "City HPI, launches, inventory, REIT statistics and RERA indicators remain pending comparable verified sources and display rights.",
  },
};
