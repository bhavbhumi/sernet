import { queryOptions } from "@tanstack/react-query";
import { getMacroDashboard } from "./macroDashboard.functions";
import { dashboardValue, dashboardPeriodLabel } from "./dashboardPresentation";

export interface MacroObservation {
  metric: string;
  period_end: string;
  period_label: string;
  value: number;
  unit: string;
  release_date: string;
  source_name: string;
  source_url: string;
  note: string;
  verified_on: string;
}

export function latestObservation(rows: MacroObservation[], metric: string) {
  return rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => b.period_end.localeCompare(a.period_end))[0];
}

/** Indian grouping and large-amount units are shared by KPIs and comparisons. */
export function formatMacroValue(value: number, unit: string) {
  return dashboardValue(value, unit);
}

/** Percentage rates compare in percentage points, never percent change. */
export function pointChange(rows: MacroObservation[], metric: string) {
  const history = rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => b.period_end.localeCompare(a.period_end));
  const current = history[0];
  const previous = history[1];
  if (!current || !previous || current.unit !== "%" || previous.unit !== "%")
    return null;
  return {
    value: Math.round((current.value - previous.value) * 100) / 100,
    previous: previous.period_label,
  };
}

/** Missing observations are never treated as zero or as an unchanged trend. */
export function changeLabel(rows: MacroObservation[], metric: string) {
  const history = rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => b.period_end.localeCompare(a.period_end));
  const current = history[0];
  // Cumulative fiscal actuals compare only the same elapsed period a year earlier.
  const previous =
    metric === "fiscal_deficit" && current
      ? history.find(
          (row) =>
            row.period_end ===
            `${Number(current.period_end.slice(0, 4)) - 1}${current.period_end.slice(4)}`,
        )
      : history[1];
  if (!current || !previous || current.unit !== previous.unit)
    return "Comparison awaiting verified history";
  const difference = Math.round((current.value - previous.value) * 100) / 100;
  const direction =
    difference > 0 ? "Up" : difference < 0 ? "Down" : "Unchanged";
  const change =
    current.unit === "%"
      ? `${Math.abs(difference).toFixed(2)} pp`
      : formatMacroValue(Math.abs(difference), current.unit);
  return `${direction}${difference === 0 ? "" : ` ${change}`} vs ${dashboardPeriodLabel(previous.period_label)}`;
}

/** One factual sentence names the plotted metric and its stored comparison values. */
export function materialChange(
  rows: MacroObservation[],
  dimension: string,
  metric: string,
) {
  const current = latestObservation(rows, metric);
  if (dimension === "finances") {
    const fiscal = fiscalProgress(rows);
    if (!fiscal)
      return "Fiscal-budget utilisation awaits matching verified actual and budget observations.";
    return `${fiscal.percent.toFixed(1)}% of the annual fiscal-deficit budget was used through ${dashboardPeriodLabel(fiscal.actual.period_label)} (${formatMacroValue(fiscal.actual.value, fiscal.actual.unit)}); ${changeLabel(rows, "fiscal_deficit").toLowerCase()}.`;
  }
  const previous = rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => b.period_end.localeCompare(a.period_end))[1];
  if (!current || !previous || current.unit !== previous.unit)
    return "A change note awaits two comparable stored periods.";
  const labels: Record<string, string> = {
    repo: "Repo rate",
    cpi: "Headline CPI inflation",
    iip: "Headline IIP growth",
    trade_balance: "Trade balance",
    gdp: "Real GDP growth",
  };
  if (dimension === "global") {
    const range = usPolicyRange(rows);
    const previousLower = rows.find(
      (row) =>
        row.metric === "us_lower" && row.period_end === previous.period_end,
    );
    const previousUpper = rows.find(
      (row) =>
        row.metric === "us_upper" && row.period_end === previous.period_end,
    );
    if (!range || !previousLower || !previousUpper)
      return "A change note awaits two comparable policy ranges.";
    return `The US target range was ${range.lower.value.toFixed(2)}–${range.upper.value.toFixed(2)}% on ${dashboardPeriodLabel(current.period_label)}, compared with ${previousLower.value.toFixed(2)}–${previousUpper.value.toFixed(2)}% on ${dashboardPeriodLabel(previous.period_label)}.`;
  }
  return `${labels[metric] ?? "Selected indicator"} was ${formatMacroValue(current.value, current.unit)} in ${dashboardPeriodLabel(current.period_label)}, compared with ${formatMacroValue(previous.value, previous.unit)} in ${dashboardPeriodLabel(previous.period_label)}.`;
}

/** Fiscal utilisation compares matching FYTD actuals with that year's budget amount. */
export function fiscalProgress(rows: MacroObservation[]) {
  const actual = latestObservation(rows, "fiscal_deficit");
  const target = latestObservation(rows, "fiscal_target");
  if (
    !actual ||
    !target ||
    actual.period_end !== target.period_end ||
    actual.unit !== target.unit ||
    target.value <= 0
  )
    return null;
  return { actual, target, percent: (actual.value / target.value) * 100 };
}

/** A US target range needs both boundaries for the same effective date. */
export function usPolicyRange(rows: MacroObservation[]) {
  const lower = latestObservation(rows, "us_lower");
  const upper = latestObservation(rows, "us_upper");
  return lower &&
    upper &&
    lower.period_end === upper.period_end &&
    lower.unit === "%" &&
    upper.unit === "%" &&
    lower.value <= upper.value
    ? { lower, upper }
    : null;
}

/** A policy corridor needs three same-date, ordered percentage observations. */
export function policyCorridor(rows: MacroObservation[]) {
  const floor = latestObservation(rows, "sdf");
  const centre = latestObservation(rows, "repo");
  const ceiling = latestObservation(rows, "msf");
  if (
    !floor ||
    !centre ||
    !ceiling ||
    floor.period_end !== centre.period_end ||
    centre.period_end !== ceiling.period_end ||
    floor.unit !== "%" ||
    centre.unit !== "%" ||
    ceiling.unit !== "%" ||
    floor.value > centre.value ||
    centre.value > ceiling.value ||
    floor.value === ceiling.value
  )
    return null;
  return { floor, centre, ceiling };
}

/** A shared zero baseline preserves negative growth and comparable bar lengths. */
export function barScale(values: number[]) {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  return {
    zero: (-min / span) * 100,
    position: (value: number) => ((value - min) / span) * 100,
  };
}

/** Unlike comparison bars, dated lines use a labelled, padded change domain. */
export function lineDomain(values: number[]) {
  if (!values.length) return { low: 0, high: 1 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = (max - min) * 0.1 || Math.abs(max) * 0.1 || 1;
  return { low: min - padding, high: max + padding };
}

/** Same-month goods/services components form an arithmetic trade bridge. */
export function tradeBalanceBridge(rows: MacroObservation[]) {
  const anchor = latestObservation(rows, "goods_exports");
  if (!anchor) return null;
  const find = (metric: string) =>
    rows.find(
      (row) =>
        row.metric === metric &&
        row.period_end === anchor.period_end &&
        row.unit === anchor.unit &&
        Number.isFinite(row.value),
    );
  const goodsExports = find("goods_exports");
  const goodsImports = find("goods_imports");
  const servicesExports = find("services_exports");
  const servicesImports = find("services_imports");
  if (!goodsExports || !goodsImports || !servicesExports || !servicesImports)
    return null;
  const goodsBalance = goodsExports.value - goodsImports.value;
  const servicesBalance = servicesExports.value - servicesImports.value;
  const combined = goodsBalance + servicesBalance;
  const storedTotal = find("trade_balance");
  if (storedTotal && Math.abs(storedTotal.value - combined) > 0.05) return null;
  return {
    period: anchor,
    goodsExports,
    goodsImports,
    servicesExports,
    servicesImports,
    goodsBalance,
    servicesBalance,
    combined,
    storedTotal,
  };
}

export const macroDashboardQuery = queryOptions({
  queryKey: ["macro-dashboard-v2"],
  staleTime: 5 * 60_000,
  queryFn: () => getMacroDashboard(),
});
