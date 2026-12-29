import type { MacroObservation } from "./macroDashboard";

const labels: Record<string, string> = {
  mf_aum: "Industry AUM",
  mf_aaum: "Average AUM (AAUM)",
  mf_net_flow: "Net industry flow",
  mf_schemes: "Schemes",
  mf_folios: "Folios",
  mf_equity_aum: "Equity · AUM",
  mf_equity_flow: "Equity · net flow",
  mf_debt_aum: "Debt · AUM",
  mf_debt_flow: "Debt · net flow",
  mf_hybrid_aum: "Hybrid · AUM",
  mf_hybrid_flow: "Hybrid · net flow",
  mf_index_aum: "Index funds · AUM",
  mf_index_flow: "Index funds · net flow",
  mf_etf_aum: "ETFs · AUM",
  mf_etf_flow: "ETFs · net flow",
  sip_contribution: "SIP contribution",
  sip_aum: "SIP AUM",
  sip_accounts: "Outstanding SIP accounts",
  sip_contributing_accounts: "Contributing SIP accounts",
  sip_new: "New SIP registrations",
  sip_discontinued: "SIPs discontinued / tenure completed",
  sif_aum: "SIF AUM",
  sif_net_flow: "SIF net flow",
  sif_schemes: "SIF schemes",
  sif_folios: "SIF folios",
  sif_equity_aum: "Equity strategies · AUM",
  sif_equity_flow: "Equity strategies · net flow",
  sif_equity_schemes: "Equity strategies · schemes",
  sif_hybrid_aum: "Hybrid strategies · AUM",
  sif_hybrid_flow: "Hybrid strategies · net flow",
  sif_hybrid_schemes: "Hybrid strategies · schemes",
  sif_debt_aum: "Debt strategies · AUM",
  sif_debt_flow: "Debt strategies · net flow",
  sif_debt_schemes: "Debt strategies · schemes",
};
export const colors = [
  "hsl(var(--primary))",
  "hsl(var(--success))",
  "hsl(var(--sernet-red))",
  "hsl(var(--warning))",
  "hsl(var(--foreground))",
];
export const name = (metric: string) => labels[metric] ?? metric;
export const number = (value: number, unit = "") =>
  value.toLocaleString("en-IN", {
    maximumFractionDigits: unit === "schemes" ? 0 : 2,
    minimumFractionDigits: unit === "schemes" ? 0 : 2,
  });
export const signed = (value: number) =>
  `${value > 0 ? "+" : ""}${number(value)}`;

export function formatMetric(row?: MacroObservation) {
  if (!row) return "—";
  if (
    row.unit === "₹ crore" &&
    row.value >= 100000 &&
    !row.metric.endsWith("_flow")
  )
    return `₹${(row.value / 100000).toFixed(2)} lakh cr`;
  if (row.unit === "₹ crore")
    return `${row.value < 0 ? "-" : ""}₹${number(Math.abs(row.value))} crore`;
  if (row.unit.startsWith("million"))
    return row.value >= 10
      ? `${number(row.value / 10)} crore`
      : `${number(row.value * 10)} lakh`;
  return `${number(row.value, row.unit)} ${row.unit}`;
}

/** Signed flow values keep the reported currency unit and explicit zero state. */
export function formatSignedMetric(row?: MacroObservation) {
  if (!row) return "Pending";
  const absolute = { ...row, value: Math.abs(row.value) };
  const value = formatMetric(absolute);
  if (row.value === 0) return `${value} · reported zero`;
  return `${row.value > 0 ? "+" : "−"}${value}`;
}
