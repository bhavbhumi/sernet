import { queryOptions } from "@tanstack/react-query";
import { getMarketsDashboard } from "./marketsDashboard.functions";
import { latestObservation, type MacroObservation } from "./macroDashboard";

export const currencies = ["USD", "EUR", "GBP", "JPY", "CHF"] as const;
export type MarketCurrency = (typeof currencies)[number];

/** Preserve published ECB observations; derived INR quotes are a separate series. */
export function currencyHistory(
  rows: MacroObservation[],
  currency: MarketCurrency,
  sourcePrefix = "market_ecb",
  resultPrefix = "fx",
): MacroObservation[] {
  return rows
    .filter((row) => row.metric === `${sourcePrefix}_inr`)
    .flatMap((inr) => {
      const foreign =
        currency === "EUR"
          ? null
          : rows.find(
              (row) =>
                row.metric === `${sourcePrefix}_${currency.toLowerCase()}` &&
                row.period_end === inr.period_end,
            );
      if (
        currency !== "EUR" &&
        (!foreign || foreign.value <= 0 || foreign.unit !== inr.unit)
      )
        return [];
      return [
        {
          ...inr,
          metric: `${resultPrefix}_${currency}`,
          value:
            (inr.value / (foreign?.value ?? 1)) *
            (currency === "JPY" ? 100 : 1),
          unit: currency === "JPY" ? "₹ / 100 JPY" : `₹ / ${currency}`,
          source_name: "SERNET calculation using ECB reference rates",
          note: "INR per euro divided by foreign currency per euro on the same date. JPY is quoted per 100 yen. Not an FBIL reference or transaction rate.",
        },
      ];
    })
    .sort((a, b) => a.period_end.localeCompare(b.period_end));
}

/** Keep the latest four observations per indicator, without mixing frequencies. */
export function recentHistory(rows: MacroObservation[], count = 4) {
  if (!Number.isInteger(count) || count < 1) return [];
  return [...new Set(rows.map((row) => row.metric))].flatMap((metric) =>
    rows
      .filter((row) => row.metric === metric)
      .sort((a, b) => b.period_end.localeCompare(a.period_end))
      .slice(0, count)
      .reverse(),
  );
}

/** Rates move in basis points; prices move in percent. Unknown history stays unknown. */
export function marketChange(rows: MacroObservation[], metric: string) {
  const history = rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => b.period_end.localeCompare(a.period_end));
  const [current, previous] = history;
  if (
    !current ||
    !previous ||
    current.unit !== previous.unit ||
    !Number.isFinite(current.value) ||
    !Number.isFinite(previous.value)
  )
    return null;
  if (current.unit !== "%" && previous.value === 0) return null;
  const value =
    current.unit === "%"
      ? (current.value - previous.value) * 100
      : (current.value / previous.value - 1) * 100;
  return {
    value,
    unit: current.unit === "%" ? "bp" : "%",
    previous: previous.period_label,
    direction: value > 0 ? "Up" : value < 0 ? "Down" : "Unchanged",
  };
}

/** Rebase on a shared date, never mix each asset's own starting point. */
export function rebaseSeries(series: MacroObservation[][]) {
  if (!series.length || series.some((rows) => !rows.length)) return [];
  const common = series[0]!
    .map((row) => row.period_end)
    .filter((date) =>
      series.every((rows) => rows.some((row) => row.period_end === date)),
    )
    .sort();
  const baseDate = common[0];
  if (!baseDate) return [];
  return series.flatMap((rows) => {
    const base = rows.find((row) => row.period_end === baseDate);
    if (!base || base.value <= 0) return [];
    return rows
      .filter((row) => common.includes(row.period_end))
      .map((row) => ({
        ...row,
        value: (row.value / base.value) * 100,
        unit: "Index · base 100",
      }));
  });
}

export function yieldSnapshot(rows: MacroObservation[]) {
  const metrics = [
    "market_tbill91",
    "market_tbill182",
    "market_tbill364",
    "market_gsec10",
  ];
  const date = latestObservation(rows, "market_gsec10")?.period_end;
  if (!date) return [];
  return metrics.flatMap((metric, index) => {
    const row = rows.find(
      (item) =>
        item.metric === metric && item.period_end === date && item.unit === "%",
    );
    return row
      ? [
          {
            ...row,
            tenor: [91 / 365, 182 / 365, 364 / 365, 10][index]!,
            label: ["91D", "182D", "364D", "10Y"][index]!,
          },
        ]
      : [];
  });
}

export const marketsDashboardQuery = queryOptions({
  queryKey: ["markets-dashboard-v2"],
  staleTime: 5 * 60_000,
  queryFn: () => getMarketsDashboard(),
});
