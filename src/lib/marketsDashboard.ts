import { queryOptions } from "@tanstack/react-query";
import { getMarketsDashboard } from "./marketsDashboard.functions";
import { latestObservation, type MacroObservation } from "./macroDashboard";
import { dashboardValue, dashboardPeriodLabel } from "./dashboardPresentation";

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

/** Cross pairs use the same ECB date and currency-units-per-euro basis. */
export function crossRateHistory(
  rows: MacroObservation[],
  base: MarketCurrency,
  quote: MarketCurrency,
  sourcePrefix = "market_ecb_weekly",
): MacroObservation[] {
  if (base === quote) return [];
  return rows
    .filter((row) => row.metric === `${sourcePrefix}_inr`)
    .flatMap((anchor) => {
      const baseRow =
        base === "EUR"
          ? { ...anchor, value: 1 }
          : rows.find(
              (row) =>
                row.metric === `${sourcePrefix}_${base.toLowerCase()}` &&
                row.period_end === anchor.period_end,
            );
      const quoteRow =
        quote === "EUR"
          ? { ...anchor, value: 1 }
          : rows.find(
              (row) =>
                row.metric === `${sourcePrefix}_${quote.toLowerCase()}` &&
                row.period_end === anchor.period_end,
            );
      if (
        !baseRow ||
        !quoteRow ||
        baseRow.value <= 0 ||
        quoteRow.value <= 0 ||
        baseRow.unit !== quoteRow.unit
      )
        return [];
      return [
        {
          ...anchor,
          metric: `fx_cross_${base}_${quote}`,
          period_label: `${anchor.period_end} derived cross`,
          value: quoteRow.value / baseRow.value,
          unit: `${quote} / ${base}`,
          source_name: "SERNET calculation using ECB reference rates",
          note: "Quote units per EUR divided by base units per EUR on the same date. Not a transaction rate or an independently sourced quote.",
        },
      ];
    })
    .sort((a, b) => a.period_end.localeCompare(b.period_end));
}

/** Keep the requested number of observations per indicator, without mixing frequencies. */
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

/** Rates move in basis points; prices in percent; net flows in absolute ₹ crore. */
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
  const isRate = current.unit === "%";
  const isFlow = current.unit === "₹ crore";
  if (!isRate && !isFlow && previous.value === 0) return null;
  const value = isRate
    ? (current.value - previous.value) * 100
    : isFlow
      ? current.value - previous.value
      : (current.value / previous.value - 1) * 100;
  return {
    value,
    unit: isRate ? "bp" : isFlow ? "₹ crore" : "%",
    previous: previous.period_label,
    direction: value > 0 ? "Up" : value < 0 ? "Down" : "Unchanged",
  };
}

/** The note follows the plotted metric, with values and dates—not causal guesses. */
export function marketChangeSentence(
  rows: MacroObservation[],
  metric: string,
  label: string,
) {
  const history = rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => b.period_end.localeCompare(a.period_end));
  const [current, previous] = history;
  const change = marketChange(rows, metric);
  if (!current || !previous || !change)
    return "A change note awaits two comparable stored observations.";
  const amount = Math.abs(change.value);
  const movement =
    amount < 0.000001
      ? "unchanged"
      : `${change.value > 0 ? "up" : "down"} ${dashboardValue(amount, change.unit)}`;
  return `${label} was ${dashboardValue(current.value, current.unit)} on ${dashboardPeriodLabel(current.period_label)}, ${movement} from ${dashboardPeriodLabel(previous.period_label)}.`;
}

/** First-to-last change for a quarter or other displayed period. */
export function periodChange(rows: MacroObservation[], metric: string) {
  const history = rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => a.period_end.localeCompare(b.period_end));
  const first = history[0];
  const last = history[history.length - 1];
  if (
    !first ||
    !last ||
    first.period_end === last.period_end ||
    first.unit !== last.unit ||
    !Number.isFinite(first.value) ||
    !Number.isFinite(last.value) ||
    first.value === 0
  )
    return null;
  return {
    value: (last.value / first.value - 1) * 100,
    unit: "%",
    from: first.period_label,
    to: last.period_label,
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
  queryKey: ["markets-dashboard-v3"],
  staleTime: 5 * 60_000,
  queryFn: () => getMarketsDashboard(),
});
