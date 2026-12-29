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
  if (!current || !previous) return null;
  return {
    value: Math.round((current.value - previous.value) * 100) / 100,
    previous: previous.period_label,
  };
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

export const macroDashboardQuery = queryOptions({
  queryKey: ["macro-dashboard-v1"],
  staleTime: 5 * 60_000,
  queryFn: () => getMacroDashboard(),
});
