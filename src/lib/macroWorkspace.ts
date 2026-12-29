/** Presentation-only catalogue: metric IDs remain aligned with verified stored observations. */
export const macroDimensions = {
  policy: ["repo", "sdf", "msf", "crr", "slr"],
  finances: [
    "fiscal_deficit",
    "fiscal_target",
    "revenue_receipts",
    "tax_receipts",
    "nontax_receipts",
    "nondebt_receipts",
    "revenue_expenditure",
    "capital_expenditure",
    "interest_payments",
  ],
  inflation: [
    "cpi",
    "food",
    "rural_cpi",
    "urban_cpi",
    "wpi",
    "wpi_primary",
    "wpi_fuel",
    "wpi_manufactured",
    "cpi_food_beverages",
    "cpi_tobacco",
    "cpi_clothing",
    "cpi_housing",
    "cpi_furnishings",
    "cpi_health",
    "cpi_transport",
    "cpi_information",
    "cpi_recreation",
    "cpi_education",
    "cpi_restaurants",
    "cpi_personal",
  ],
  activity: [
    "core",
    "iip",
    "manufacturing_iip",
    "mining_iip",
    "electricity_iip",
    "water_iip",
    "core_coal",
    "core_crude",
    "core_gas",
    "core_refinery",
    "core_fertilizers",
    "core_steel",
    "core_cement",
    "core_electricity",
    "core_iron",
  ],
  external: [
    "goods_exports",
    "goods_imports",
    "services_exports",
    "services_imports",
    "trade_balance",
    "forex",
    "current_account",
    "current_account_gdp",
    "bop_reserve_change",
  ],
  growth: [
    "gdp",
    "nominal_gdp",
    "real_gva",
    "nominal_gva",
    "primary_gva",
    "secondary_gva",
    "tertiary_gva",
  ],
  global: ["us_lower", "us_upper"],
} as const;
export type MacroDimension = keyof typeof macroDimensions;
export function macroDimension(value?: string): MacroDimension | undefined {
  return value && Object.hasOwn(macroDimensions, value)
    ? (value as MacroDimension)
    : undefined;
}
export function chartIndex(value: string | undefined, length: number) {
  const index = Number(value ?? 0);
  return Number.isInteger(index) && index >= 0 && index < length ? index : 0;
}
