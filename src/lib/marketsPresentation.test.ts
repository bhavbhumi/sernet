import { describe, expect, it } from "vitest";
import {
  displayUnit,
  metricOrigin,
  metricOriginDetail,
  overviewMetrics,
} from "./marketsPresentation";

describe("Markets overview presentation", () => {
  it("shows both requested equity indices and all five INR references", () => {
    expect(overviewMetrics.equity).toEqual(["market_nifty50", "market_sensex"]);
    expect(overviewMetrics.currency).toEqual([
      "fx_weekly_USD",
      "fx_weekly_EUR",
      "fx_weekly_GBP",
      "fx_weekly_JPY",
      "fx_weekly_CHF",
    ]);
  });

  it("keeps commodity groups and crude, gold and silver references together", () => {
    expect(overviewMetrics.commodity).toEqual([
      "market_agriculture_index",
      "market_energy_index",
      "market_metals_index",
      "market_brent_weekly",
      "market_crude",
      "market_gold",
      "market_silver",
    ]);
  });

  it("uses index-level wording without changing other units", () => {
    expect(displayUnit("index points")).toBe("Index level");
    expect(displayUnit("index (2010=100)")).toBe("Index level · 2010=100");
    expect(displayUnit("index (2022-23=100)")).toBe(
      "Index level · 2022-23=100",
    );
    expect(displayUnit("US$/barrel")).toBe("US$/barrel");
  });

  it("distinguishes publishers and exchanges instead of implying contracts", () => {
    expect(metricOrigin("market_nifty50")).toBe("NSE");
    expect(metricOrigin("market_sensex")).toBe("BSE");
    expect(metricOrigin("market_agriculture_index")).toContain("non-exchange");
    expect(metricOriginDetail("market_brent_weekly")).toContain("EIA");
    expect(metricOriginDetail("market_gold")).toContain("World Bank");
  });
});
