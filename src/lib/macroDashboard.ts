import { queryOptions } from "@tanstack/react-query";
import { getMacroDashboard } from "./macroDashboard.functions";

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
  const previous = history[1];
  if (!current || !previous || current.unit !== previous.unit)
    return "Comparison awaiting verified history";
  const difference = Math.round((current.value - previous.value) * 100) / 100;
  const direction =
    difference > 0 ? "Up" : difference < 0 ? "Down" : "Unchanged";
  const unit = current.unit === "%" ? "pp" : current.unit;
  return `${direction}${difference === 0 ? "" : ` ${Math.abs(difference).toFixed(2)} ${unit}`} vs ${previous.period_label}`;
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

export const macroDashboardQuery = queryOptions({
  queryKey: ["macro-dashboard-v2"],
  staleTime: 5 * 60_000,
  queryFn: () => getMacroDashboard(),
});
