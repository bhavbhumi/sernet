import { queryOptions } from "@tanstack/react-query";
import { getFundsDashboard } from "./fundsDashboard.functions";
import { latestObservation, type MacroObservation } from "./macroDashboard";
import { dashboardPeriodLabel } from "./dashboardPresentation";
import { formatMetric, formatSignedMetric } from "./fundsPresentation";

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

export const fundViews = {
  "mutual-funds": [
    "Overview",
    "AUM & Capital Flows",
    "Category Intelligence",
    "Investor Participation",
    "Systematic Plans",
    "Portfolio Changes & Sectors",
    "Data & Sources",
  ],
  sif: [
    "Overview",
    "AUM & Capital Flows",
    "Strategy Intelligence",
    "Investor Participation",
    "Data & Sources",
  ],
} as const;

/** Only same-month, same-unit components can form an industry composition. */
export function fundComposition(
  rows: MacroObservation[],
  metrics: string[],
  totalMetric: string,
) {
  const total = latestObservation(rows, totalMetric);
  if (!total || !Number.isFinite(total.value) || total.value <= 0) return null;
  const components = metrics.map((metric) =>
    rows.find(
      (row) => row.metric === metric && row.period_end === total.period_end,
    ),
  );
  if (
    components.some(
      (row) =>
        !row ||
        row.unit !== total.unit ||
        !Number.isFinite(row.value) ||
        row.value < 0,
    )
  )
    return null;
  const items = components.map((row) => ({
    metric: row!.metric,
    value: row!.value,
    share: (row!.value / total.value) * 100,
  }));
  const remainder =
    total.value - items.reduce((sum, item) => sum + item.value, 0);
  if (remainder < -0.01) return null;
  return { total, items, remainder: Math.max(0, remainder) };
}

/** Positive equity inflows can be compared in percent; zero/sign crossings stay absolute. */
export function equityFlowInsight(rows: MacroObservation[], period?: string) {
  const history = rows
    .filter(
      (row) =>
        row.metric === "mf_equity_flow" &&
        (!period || row.period_end <= period),
    )
    .sort((a, b) => b.period_end.localeCompare(a.period_end));
  const [current, previous] = history;
  if (!current || (period && current.period_end !== period))
    return "Equity net-flow data awaits a verified observation for this month.";
  const movement =
    previous &&
    current.unit === previous.unit &&
    current.value >= 0 &&
    previous.value > 0
      ? `, ${Math.abs((current.value / previous.value - 1) * 100).toFixed(0)}% ${current.value < previous.value ? "less" : current.value > previous.value ? "more" : "change"} than in ${dashboardPeriodLabel(previous.period_label)}`
      : "";
  return `Equity funds reported ${formatSignedMetric(current)} net flow in ${dashboardPeriodLabel(current.period_label)}${movement}.`;
}

/** AUM is a stock of assets, not an investment return; flows describe fresh money. */
export function fundMonthlyInsight(
  rows: MacroObservation[],
  prefix: "mf" | "sif",
) {
  const current = latestObservation(rows, `${prefix}_aum`);
  const change = fundsChange(rows, `${prefix}_aum`);
  const flow = rows.find(
    (row) =>
      row.metric === `${prefix}_net_flow` &&
      row.period_end === current?.period_end,
  );
  if (!current || !change || !flow)
    return "A monthly interpretation awaits comparable AUM history and a same-month net-flow observation.";
  const equity =
    prefix === "mf" ? `${equityFlowInsight(rows, current.period_end)} ` : "";
  return `${equity}${dashboardPeriodLabel(current.period_label)}: ${prefix === "mf" ? "industry" : "SIF"} AUM was ${formatMetric(current)} (${change.value > 0 ? "up" : change.value < 0 ? "down" : "unchanged"}${change.value === 0 ? "" : ` ${Math.abs(change.value).toFixed(2)}%`} from ${dashboardPeriodLabel(change.previous)}); net flow was ${formatSignedMetric(flow)}.`;
}

/** Participation ratios require aligned reporting periods and compatible units. */
export function sipParticipation(rows: MacroObservation[]) {
  const outstanding = latestObservation(rows, "sip_accounts");
  const contributing = latestObservation(rows, "sip_contributing_accounts");
  if (
    !outstanding ||
    !contributing ||
    outstanding.period_end !== contributing.period_end ||
    outstanding.unit !== contributing.unit ||
    outstanding.value <= 0 ||
    contributing.value < 0 ||
    contributing.value > outstanding.value
  )
    return null;
  return (contributing.value / outstanding.value) * 100;
}
