import type { MacroObservation } from "./macroDashboard";
import { dashboardValue } from "./dashboardPresentation";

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

/** AMFI scheme categories supported by the verified subcategory history. */
export const fundSubcategories = [
  { prefix: "mf_eq_multi_cap", label: "Multi Cap" },
  { prefix: "mf_eq_large_cap", label: "Large Cap" },
  { prefix: "mf_eq_large_mid_cap", label: "Large & Mid Cap" },
  { prefix: "mf_eq_mid_cap", label: "Mid Cap" },
  { prefix: "mf_eq_small_cap", label: "Small Cap" },
  { prefix: "mf_eq_flexi_cap", label: "Flexi Cap" },
  { prefix: "mf_eq_dividend_yield", label: "Dividend Yield" },
  { prefix: "mf_eq_focused", label: "Focused" },
  { prefix: "mf_eq_elss", label: "ELSS / Tax Saver" },
  { prefix: "mf_eq_value", label: "Value" },
  { prefix: "mf_eq_contra", label: "Contra" },
  { prefix: "mf_eq_sectoral", label: "Sectoral" },
  { prefix: "mf_eq_thematic", label: "Thematic" },
  { prefix: "mf_etf_equity", label: "Equity ETFs" },
  { prefix: "mf_etf_gold", label: "Gold ETFs" },
  { prefix: "mf_etf_silver", label: "Silver ETFs" },
] as const;

export const colors = [
  "hsl(var(--primary))",
  "hsl(var(--success))",
  "hsl(var(--sernet-red))",
  "hsl(var(--warning))",
  "hsl(var(--foreground))",
];
export const name = (metric: string) => {
  const direct = labels[metric];
  if (direct) return direct;
  const category = fundSubcategories.find((item) =>
    metric.startsWith(`${item.prefix}_`),
  );
  if (!category) return metric;
  const suffix = metric.slice(category.prefix.length + 1);
  const measure =
    suffix === "flow"
      ? "net flow"
      : suffix === "aum"
        ? "AUM"
        : suffix === "folios"
          ? "folios"
          : suffix;
  return `${category.label} · ${measure}`;
};
export const number = (value: number, unit = "") =>
  value.toLocaleString("en-IN", {
    maximumFractionDigits: unit === "schemes" ? 0 : 2,
    minimumFractionDigits: unit === "schemes" ? 0 : 2,
  });
export const signed = (value: number) =>
  `${value > 0 ? "+" : ""}${number(value)}`;

export function formatMetric(row?: MacroObservation) {
  if (!row) return "—";

  if (row.unit.startsWith("million"))
    return row.value >= 10
      ? `${number(row.value / 10)} crore`
      : `${number(row.value * 10)} lakh`;
  return row.unit === "schemes"
    ? `${number(row.value, row.unit)} ${row.unit}`
    : dashboardValue(row.value, row.unit);
}

/** Signed flow values keep the reported currency unit and explicit zero state. */
export function formatSignedMetric(row?: MacroObservation) {
  if (!row) return "Pending";
  const absolute = { ...row, value: Math.abs(row.value) };
  const value = formatMetric(absolute);
  if (row.value === 0) return `${value} · reported zero`;
  return `${row.value > 0 ? "+" : "−"}${value}`;
}
