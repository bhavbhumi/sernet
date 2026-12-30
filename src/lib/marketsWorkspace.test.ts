import { viewMetrics } from "./marketsPresentation";
import { describe, expect, it } from "vitest";
import {
  marketAsset,
  marketView,
  marketViews,
  marketComparison,
  comparisonMonthStart,
} from "./marketsWorkspace";
import type { MacroObservation } from "./macroDashboard";
const row = (
  metric: string,
  value: number,
  period_end: string,
  unit = "index points",
): MacroObservation => ({
  metric,
  value,
  period_end,
  unit,
  period_label: period_end,
  release_date: period_end,
  verified_on: period_end,
  source_name: "Fixture",
  source_url: "https://example.com",
  note: "",
});
describe("Markets V2 workspace safeguards", () => {
  it("rolls the month comparison into a new year without using unrelated asset dates", () => {
    const rows = [
      row("market_nifty50", 100, "2027-01-29"),
      row("market_sensex", 200, "2027-01-29"),
      row("market_gold", 300, "2027-02-28"),
    ];
    expect(
      comparisonMonthStart(rows, ["market_nifty50", "market_sensex"]),
    ).toBe("2027-01-01");
    expect(comparisonMonthStart([], ["market_nifty50"])).toBe("");
  });
  it("validates asset and nested view without affecting legacy asset links", () => {
    expect(marketAsset("equity-markets")).toBe("equity");
    expect(marketAsset("other")).toBeNull();
    expect(marketView("debt", "Indices")).toBe("Overview");
    expect(marketView("equity", "Institutional Flows")).toBe(
      "Institutional Flows",
    );
    expect(marketView("equity", "Sector Rotation")).toBe("Sector Performance");
    expect(Object.keys(marketViews)).toHaveLength(5);
  });
  it("refuses mixed asset classes, rates, duplicate or single indicators", () => {
    const rows = [
      row("market_nifty50", 100, "2026-10-01"),
      row("market_gsec10", 7, "2026-10-01", "%"),
    ];
    expect(
      marketComparison(rows, "equity", ["market_nifty50", "market_gsec10"]),
    ).toEqual([]);
    expect(marketComparison(rows, "equity", ["market_nifty50"])).toEqual([]);
    expect(
      marketComparison(rows, "equity", ["market_nifty50", "market_nifty50"]),
    ).toEqual([]);
  });
  it("rebases only shared dates and preserves the source observations", () => {
    const rows = [
      row("market_nifty50", 50, "2026-10-01"),
      row("market_nifty50", 100, "2026-10-09"),
      row("market_nifty50", 110, "2026-12-24"),
      row("market_sensex", 200, "2026-10-09"),
      row("market_sensex", 240, "2026-12-24"),
    ];
    const original = structuredClone(rows);
    const result = marketComparison(rows, "equity", [
      "market_nifty50",
      "market_sensex",
    ]);
    expect(result.map((r) => r.period_end)).toEqual([
      "2026-10-09",
      "2026-12-24",
      "2026-10-09",
      "2026-12-24",
    ]);
    expect(result.map((r) => r.value)).toEqual([
      100, 110.00000000000001, 100, 120,
    ]);
    expect(rows).toEqual(original);
  });
  it("requires two common dates and positive compatible series", () => {
    const rows = [
      row("market_nifty50", 100, "2026-12-24"),
      row("market_sensex", 200, "2026-12-24"),
    ];
    expect(
      marketComparison(rows, "equity", ["market_nifty50", "market_sensex"]),
    ).toEqual([]);
    expect(
      marketComparison(
        [
          ...rows,
          row("market_nifty50", 0, "2026-12-18"),
          row("market_sensex", 190, "2026-12-18"),
        ],
        "equity",
        ["market_nifty50", "market_sensex"],
      ),
    ).toEqual([]);
  });
  it("limits the selected period before choosing a common base", () => {
    const rows = [
      row("market_nifty50", 100, "2026-10-01"),
      row("market_sensex", 200, "2026-10-01"),
      row("market_nifty50", 120, "2026-12-11"),
      row("market_sensex", 220, "2026-12-11"),
      row("market_nifty50", 150, "2026-12-24"),
      row("market_sensex", 242, "2026-12-24"),
    ];
    const result = marketComparison(
      rows,
      "equity",
      ["market_nifty50", "market_sensex"],
      "2026-12-01",
    );
    expect(result[0]?.period_end).toBe("2026-12-11");
    expect(result[0]?.value).toBe(100);
    expect(result[1]?.value).toBe(125);
  });
});

describe("Preserved Markets indicator access", () => {
  it("retains every existing chart indicator in an analytical selector", () => {
    const expected = {
      equity: [
        "market_nifty50",
        "market_sensex",
        "market_nifty500",
        "market_nifty_futures",
        "market_fii_net",
        "market_dii_net",
        "market_fo_index_futures_volume",
        "market_fo_stock_futures_volume",
        "market_fo_index_options_volume",
        "market_fo_stock_options_volume",
        "market_fo_index_futures_oi",
        "market_fo_stock_futures_oi",
        "market_fo_index_options_oi",
        "market_fo_stock_options_oi",
        "market_sector_bank",
        "market_sector_it",
        "market_sector_auto",
        "market_sector_fmcg",
        "market_sector_pharma",
        "market_sector_realty",
        "market_sector_metal",
        "market_sector_energy",
      ],
      debt: [
        "market_tbill91",
        "market_tbill182",
        "market_tbill364",
        "market_gsec10",
        "market_call",
        "market_ois_3m",
        "market_ois_1y",
        "market_ois_5y",
      ],
      commodity: [
        "market_agriculture_index",
        "market_energy_index",
        "market_metals_index",
        "market_brent_weekly",
        "market_crude",
        "market_gold",
        "market_silver",
      ],
      currency: [
        "fx_weekly_USD",
        "fx_weekly_EUR",
        "fx_weekly_GBP",
        "fx_weekly_JPY",
        "fx_weekly_CHF",
      ],
      property: [
        "market_re_hpi",
        "market_re_hpi_yoy",
        "market_re_nbfc_credit_yoy",
      ],
    };
    for (const [asset, metrics] of Object.entries(expected)) {
      const key = marketAsset(asset)!;
      const reachable = new Set(
        marketViews[key].flatMap((view) => viewMetrics(key, view)),
      );
      for (const metric of metrics)
        expect(reachable.has(metric), metric).toBe(true);
    }
  });
});
