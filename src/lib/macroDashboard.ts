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

/** Indian grouping and large-amount units are shared by KPIs and comparisons. */
export function formatMacroValue(value: number, unit: string) {
  const absolute = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  const digits = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  } as const;
  if (unit === "₹ crore") {
    if (absolute >= 100000)
      return `${sign}₹${(absolute / 100000).toLocaleString("en-IN", digits)} lakh crore`;
    return `${sign}₹${absolute.toLocaleString("en-IN", digits)} crore`;
  }
  if (unit === "%") return `${sign}${absolute.toFixed(2)}%`;
  return `${sign}${absolute.toLocaleString("en-IN", digits)} ${unit}`;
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
  const change =
    current.unit === "%"
      ? `${Math.abs(difference).toFixed(2)} pp`
      : formatMacroValue(Math.abs(difference), current.unit);
  return `${direction}${difference === 0 ? "" : ` ${change}`} vs ${previous.period_label}`;
}

/** Explain the material movement without repeating the KPI's numerical change. */
export function materialChange(
  rows: MacroObservation[],
  dimension: string,
  metric: string,
) {
  const history = rows
    .filter((row) => row.metric === metric)
    .sort((a, b) => b.period_end.localeCompare(a.period_end));
  const current = history[0];
  const previous = history[1];
  if (!current || !previous)
    return "A material-change note awaits two comparable stored periods; no movement is inferred.";
  if (current.unit !== previous.unit)
    return "The stored periods use different units, so no material-change comparison is made.";
  const difference = current.value - previous.value;
  const period = `${previous.period_label} and ${current.period_label}`;
  if (difference === 0)
    return `The selected indicator is unchanged between ${period}; this is a stored-period comparison, not a longer-term trend.`;
  const increased = difference > 0;
  switch (dimension) {
    case "policy":
      return `The policy setting moved ${increased ? "up" : "down"} between ${period}. Read SDF and MSF with Repo to see the corridor; CRR and SLR remain separate reserve requirements.`;
    case "finances":
      return `The cumulative fiscal deficit ${increased ? "increased" : "decreased"} between ${period}. This is a year-to-date cash-flow position, not a year-end forecast; receipts and expenditure provide the context.`;
    case "inflation":
      return `Headline CPI inflation ${increased ? "rose" : "eased"} between ${period}. Food and rural/urban lenses describe the movement, but do not by themselves establish its cause.`;
    case "activity":
      return `Headline IIP ${increased ? "improved" : "weakened"} between ${period}. Manufacturing IIP and core industries provide related but distinct measures; component rates are not weighted contributions.`;
    case "external":
      return `The total trade balance ${increased ? "increased" : "decreased"} between ${period}. Goods, services and the current account measure different parts of the external position.`;
    case "growth":
      return `Real GDP growth ${increased ? "strengthened" : "slowed"} between ${period}. Nominal GDP includes price changes, while GVA is a related but distinct aggregate.`;
    case "global":
      return `The US target range moved ${increased ? "up" : "down"} between ${period}. Both boundaries matter; the target range is not the traded overnight rate.`;
    default:
      return `The selected indicator ${increased ? "increased" : "decreased"} between ${period}; no broader conclusion is inferred.`;
  }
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
