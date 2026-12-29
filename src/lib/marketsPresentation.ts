import { BarChart3, Building2, Coins, Globe2, Landmark } from "lucide-react";
import { currencies, type MarketCurrency } from "./marketsDashboard";
import type { MarketAsset } from "./marketsWorkspace";
import { dashboardSeriesStyle } from "./dashboardPresentation";
export const sectorMetrics = [
  "market_sector_bank",
  "market_sector_it",
  "market_sector_auto",
  "market_sector_fmcg",
  "market_sector_pharma",
  "market_sector_realty",
  "market_sector_metal",
  "market_sector_energy",
] as const;
export const cashMetrics = [
  "market_nifty50",
  "market_sensex",
  "market_nifty500",
];
export const foMetrics = [
  "market_nifty_futures",
  "market_fo_index_futures_volume",
  "market_fo_stock_futures_volume",
  "market_fo_index_options_volume",
  "market_fo_stock_options_volume",
  "market_fo_index_futures_oi",
  "market_fo_stock_futures_oi",
  "market_fo_index_options_oi",
  "market_fo_stock_options_oi",
];
export const debtMetrics = [
  "market_tbill91",
  "market_tbill182",
  "market_tbill364",
  "market_gsec10",
  "market_call",
];
export const oisMetrics = ["market_ois_3m", "market_ois_1y", "market_ois_5y"];
export const commodityMetrics = [
  "market_agriculture_index",
  "market_energy_index",
  "market_metals_index",
  "market_brent_weekly",
  "market_crude",
  "market_gold",
  "market_silver",
];
export const crossPairs: { base: MarketCurrency; quote: MarketCurrency }[] = [
  { base: "EUR", quote: "USD" },
  { base: "GBP", quote: "USD" },
  { base: "EUR", quote: "GBP" },
  { base: "USD", quote: "JPY" },
  { base: "EUR", quote: "JPY" },
  { base: "GBP", quote: "JPY" },
];
export const groups = [
  {
    id: "equity-markets",
    title: "Equity",
    short: "Equity",
    icon: BarChart3,
    metric: "market_nifty50",
    label: "Cash, F&O, flows & sector rotation",
  },
  {
    id: "debt-rates",
    title: "Debt",
    short: "Debt",
    icon: Landmark,
    metric: "market_gsec10",
    label: "Rates, yield curve & OIS swaps",
  },
  {
    id: "commodity-markets",
    title: "Commodity",
    short: "Commodity",
    icon: Coins,
    metric: "market_brent_weekly",
    label: "Agri, energy, metals & weather",
  },
  {
    id: "currency-markets",
    title: "Currency",
    short: "Currency",
    icon: Globe2,
    metric: "fx_weekly_USD",
    label: "Five INR references & cross pairs",
  },
  {
    id: "real-estate",
    title: "Real Estate",
    short: "Real Estate",
    icon: Building2,
    metric: "market_re_hpi",
    label: "HPI & commercial-real-estate credit",
  },
];
const labels: Record<string, string> = {
  market_tbill91: "91-day T-bill",
  market_tbill182: "182-day T-bill",
  market_tbill364: "364-day T-bill",
  market_gsec10: "10-year G-Sec par yield",
  market_call: "Weighted-average call rate",
  market_crude: "Crude oil · composite",
  market_brent_weekly: "Brent crude · weekly spot",
  market_gold: "Gold",
  market_silver: "Silver",
  fx_USD: "US dollar",
  fx_EUR: "Euro",
  fx_GBP: "Pound sterling",
  fx_JPY: "Japanese yen",
  fx_CHF: "Swiss franc",
  fx_weekly_USD: "USD / INR",
  fx_weekly_EUR: "EUR / INR",
  fx_weekly_GBP: "GBP / INR",
  fx_weekly_JPY: "JPY / INR · per 100 yen",
  fx_weekly_CHF: "CHF / INR",
  market_nifty50: "Nifty 50",
  market_nifty500: "Nifty 500",
  market_sensex: "BSE SENSEX",
  market_nifty_futures: "Nifty Dec-2026 futures",
  market_fo_index_futures_volume: "Index futures · volume",
  market_fo_index_futures_oi: "Index futures · open interest",
  market_fo_stock_futures_volume: "Stock futures · volume",
  market_fo_stock_futures_oi: "Stock futures · open interest",
  market_fo_index_options_volume: "Index options · volume",
  market_fo_index_options_oi: "Index options · open interest",
  market_fo_stock_options_volume: "Stock options · volume",
  market_fo_stock_options_oi: "Stock options · open interest",
  market_fii_net: "FII/FPI · net cash flow",
  market_dii_net: "DII · net cash flow",
  market_sector_bank: "Nifty Bank",
  market_sector_it: "Nifty IT",
  market_sector_auto: "Nifty Auto",
  market_sector_fmcg: "Nifty FMCG",
  market_sector_pharma: "Nifty Pharma",
  market_sector_realty: "Nifty Realty",
  market_sector_metal: "Nifty Metal",
  market_sector_energy: "Nifty Energy",
  market_ois_3m: "3-month MIBOR-OIS",
  market_ois_1y: "1-year MIBOR-OIS",
  market_ois_5y: "5-year MIBOR-OIS",
  market_agriculture_index: "Agriculture index",
  market_energy_index: "Energy index",
  market_metals_index: "Metals & minerals index",
  market_re_hpi: "All-India House Price Index",
  market_re_hpi_yoy: "HPI · year-on-year",
  market_re_nbfc_credit_yoy: "Commercial real-estate credit · YoY",
};
export const colors = Array.from(
  { length: 8 },
  (_, i) => dashboardSeriesStyle(i).color,
);
export const name = (metric: string) => {
  if (metric.startsWith("fx_cross_")) {
    const [, , base, quote] = metric.split("_");
    return `${base} / ${quote}`;
  }
  return (
    labels[metric] ??
    metric
      .replace("market_ecb_weekly_", "ECB weekly units / EUR · ")
      .replace("market_ecb_", "ECB units / EUR · ")
      .toUpperCase()
  );
};
export const number = (value: number) =>
  value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
export const signed = (value: number) =>
  `${value > 0 ? "+" : value < 0 ? "−" : ""}${number(Math.abs(value))}`;

export const assetKeys: MarketAsset[] = [
  "equity",
  "debt",
  "commodity",
  "currency",
  "property",
];
export const representative: Record<MarketAsset, string> = {
  equity: "market_nifty50",
  debt: "market_gsec10",
  commodity: "market_brent_weekly",
  currency: "fx_weekly_USD",
  property: "market_re_hpi",
};

/** The overview exposes the requested series without copying observation values. */
export const overviewMetrics: Record<MarketAsset, string[]> = {
  equity: ["market_nifty50", "market_sensex"],
  debt: ["market_gsec10", "market_tbill91", "market_call"],
  commodity: [
    "market_brent_weekly",
    "market_agriculture_index",
    "market_energy_index",
    "market_metals_index",
    "market_crude",
    "market_gold",
    "market_silver",
  ],
  currency: currencies.map((currency) => `fx_weekly_${currency}`),
  property: ["market_re_hpi", "market_re_hpi_yoy", "market_re_nbfc_credit_yoy"],
};

/** Keep source units meaningful while avoiding the ambiguous phrase "index points". */
export const displayUnit = (unit: string) => {
  const trimmed = unit.trim();
  if (/^index points$/i.test(trimmed)) return "Index level";
  const match = /^index \((.+)\)$/i.exec(trimmed);
  return match?.[1] ? `Index level · ${match[1]}` : trimmed;
};

/** Short provenance labels for compact overview values. */
export const metricOrigin = (metric: string) => {
  if (["market_nifty50", "market_nifty500"].includes(metric)) return "NSE";
  if (metric === "market_sensex") return "BSE";
  if (
    [
      "market_agriculture_index",
      "market_energy_index",
      "market_metals_index",
    ].includes(metric)
  )
    return "World Bank · non-exchange";
  if (metric === "market_brent_weekly") return "EIA · spot";
  if (["market_crude", "market_gold", "market_silver"].includes(metric))
    return "World Bank · monthly";
  if (metric.startsWith("fx_weekly_")) return "ECB-derived";
  if (metric.startsWith("market_re_")) return "RBI";
  return "";
};

/** Full provenance and instrument context for the analytical metric cards. */
export const metricOriginDetail = (metric: string) => {
  if (["market_nifty50", "market_nifty500"].includes(metric))
    return "NSE · official closing index";
  if (metric === "market_sensex") return "BSE · official closing index";
  if (
    [
      "market_agriculture_index",
      "market_energy_index",
      "market_metals_index",
    ].includes(metric)
  )
    return "World Bank group index · 2010=100 · not an exchange contract";
  if (metric === "market_brent_weekly")
    return "EIA · weekly Europe Brent spot · not an exchange settlement";
  if (["market_crude", "market_gold", "market_silver"].includes(metric))
    return "World Bank · monthly international reference · not an exchange settlement";
  if (metric.startsWith("fx_weekly_"))
    return "SERNET calculation from same-date ECB reference rates";
  if (metric === "market_re_hpi") return "RBI · quarterly all-India HPI";
  if (metric === "market_re_hpi_yoy") return "RBI · quarterly HPI growth";
  if (metric === "market_re_nbfc_credit_yoy")
    return "RBI · monthly commercial-real-estate credit growth";
  return metricOrigin(metric);
};
export const frequency = (metric: string) =>
  metric.startsWith("market_re_hpi")
    ? "Quarterly"
    : metric.includes("ois") ||
        [
          "market_agriculture_index",
          "market_energy_index",
          "market_metals_index",
          "market_crude",
          "market_gold",
          "market_silver",
          "market_re_nbfc_credit_yoy",
        ].includes(metric)
      ? "Monthly"
      : "Daily observation sampled weekly";
export const tableGroups: Record<
  MarketAsset,
  { title: string; metrics: string[] }[]
> = {
  equity: [
    { title: "Cash market · quarter closing values", metrics: cashMetrics },
    {
      title: "FII/DII net flows · quarter observations",
      metrics: ["market_fii_net", "market_dii_net"],
    },
    {
      title: "F&O volume · quarter daily snapshots",
      metrics: foMetrics.slice(1, 5),
    },
    {
      title: "F&O open interest · quarter end-of-day snapshots",
      metrics: foMetrics.slice(5),
    },
  ],
  debt: [
    {
      title: "Debt rates · quarter weekly observations",
      metrics: debtMetrics,
    },
    { title: "OIS swap rates · monthly observations", metrics: oisMetrics },
  ],
  commodity: [
    {
      title: "Agriculture index · monthly observations",
      metrics: ["market_agriculture_index"],
    },
    {
      title: "Energy index · monthly observations",
      metrics: ["market_energy_index"],
    },
    {
      title: "Brent crude · weekly observations",
      metrics: ["market_brent_weekly"],
    },
    {
      title: "Metals · monthly group and reference observations",
      metrics: ["market_metals_index", "market_gold", "market_silver"],
    },
    {
      title: "Crude composite · monthly observations",
      metrics: ["market_crude"],
    },
  ],
  currency: [
    {
      title: "Currency references · quarter observations",
      metrics: currencies.map((c) => `fx_weekly_${c}`),
    },
  ],
  property: [
    {
      title: "Housing prices · quarterly observations",
      metrics: ["market_re_hpi", "market_re_hpi_yoy"],
    },
    {
      title: "Commercial real-estate credit · monthly YoY observations",
      metrics: ["market_re_nbfc_credit_yoy"],
    },
  ],
};
export function viewMetrics(asset: MarketAsset, view: string): string[] {
  switch (asset) {
    case "equity":
      return view === "Institutional Flows"
        ? ["market_fii_net", "market_dii_net"]
        : view === "Derivatives"
          ? foMetrics
          : view === "Sector Performance" || view === "Sector Rotation"
            ? [...sectorMetrics]
            : cashMetrics;
    case "debt":
      return view === "OIS Swaps" ? oisMetrics : debtMetrics;
    case "commodity":
      return view === "Agriculture"
        ? ["market_agriculture_index"]
        : view === "Energy"
          ? ["market_energy_index", "market_brent_weekly", "market_crude"]
          : view === "Metals"
            ? ["market_metals_index", "market_gold", "market_silver"]
            : overviewMetrics.commodity;
    case "currency":
      return currencies.map((c) => `fx_weekly_${c}`);
    case "property":
      return view === "Financing"
        ? ["market_re_nbfc_credit_yoy"]
        : ["market_re_hpi", "market_re_hpi_yoy"];
  }
}
