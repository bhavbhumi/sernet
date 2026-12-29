import { queryOptions } from "@tanstack/react-query";
import { getFundsDashboard } from "./fundsDashboard.functions";
import { latestObservation, type MacroObservation } from "./macroDashboard";

const flowMetric = (metric: string) =>
  metric.endsWith("_flow") ||
  metric === "sip_new" ||
  metric === "sip_discontinued";

/** AUM and participation use percentage change; flows use their published unit. */
export function fundsChange(rows: MacroObservation[], metric: string) {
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
  const absolute = flowMetric(metric);
  if (!absolute && previous.value === 0) return null;
  const value = absolute
    ? current.value - previous.value
    : (current.value / previous.value - 1) * 100;
  return {
    value,
    unit: absolute ? current.unit : "%",
    previous: previous.period_label,
    direction: value > 0 ? "Up" : value < 0 ? "Down" : "Unchanged",
  };
}

/** First-to-last change for AUM/participation; flows are never divided by zero. */
export function fundsPeriodChange(rows: MacroObservation[], metric: string) {
  if (flowMetric(metric)) return null;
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
    first.value === 0 ||
    !Number.isFinite(first.value) ||
    !Number.isFinite(last.value)
  )
    return null;
  return {
    value: (last.value / first.value - 1) * 100,
    from: first.period_label,
    to: last.period_label,
  };
}

/** Category shares compare only observations from the same reporting month. */
export function categoryShare(
  rows: MacroObservation[],
  metric: string,
  totalMetric = "mf_aum",
) {
  const current = latestObservation(rows, metric);
  const total = latestObservation(rows, totalMetric);
  if (
    !current ||
    !total ||
    current.period_end !== total.period_end ||
    total.value <= 0
  )
    return null;
  return (current.value / total.value) * 100;
}

export const fundsDashboardQuery = queryOptions({
  queryKey: ["funds-dashboard-v1"],
  staleTime: 5 * 60_000,
  queryFn: () => getFundsDashboard(),
});
