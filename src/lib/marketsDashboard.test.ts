import { describe, expect, it } from "vitest";
import {
  currencyHistory,
  marketChange,
  rebaseSeries,
  yieldSnapshot,
} from "./marketsDashboard";
import type { MacroObservation } from "./macroDashboard";
const row = (
  metric: string,
  value: number,
  period_end = "2026-12-28",
  unit = "%",
): MacroObservation => ({
  metric,
  value,
  period_end,
  period_label: period_end,
  unit,
  release_date: period_end,
  verified_on: period_end,
  source_name: "Test source",
  source_url: "https://example.com",
  note: "",
});
describe("Markets comparisons", () => {
  it("computes INR cross rates only on matching source dates", () => {
    expect(
      currencyHistory(
        [row("market_ecb_inr", 100), row("market_ecb_usd", 2)],
        "USD",
      )[0]?.value,
    ).toBe(50);
    expect(
      currencyHistory(
        [row("market_ecb_inr", 100), row("market_ecb_usd", 2, "2026-11-30")],
        "USD",
      ),
    ).toEqual([]);
  });
  it("quotes JPY per 100 yen and EUR directly", () => {
    const rows = [row("market_ecb_inr", 100), row("market_ecb_jpy", 200)];
    expect(currencyHistory(rows, "JPY")[0]?.value).toBe(50);
    expect(currencyHistory(rows, "JPY")[0]?.unit).toBe("₹ / 100 JPY");
    expect(currencyHistory(rows, "EUR")[0]?.value).toBe(100);
    expect(
      currencyHistory(
        [row("market_ecb_inr", 100), row("market_ecb_jpy", 0)],
        "JPY",
      ),
    ).toEqual([]);
  });
  it("compares yield changes in basis points and price changes in percent", () => {
    expect(
      marketChange(
        [row("yield", 7.21), row("yield", 7.2, "2026-12-11")],
        "yield",
      )?.value,
    ).toBeCloseTo(1);
    expect(
      marketChange(
        [
          row("gold", 90, "2026-12-28", "US$"),
          row("gold", 100, "2026-11-30", "US$"),
        ],
        "gold",
      )?.value,
    ).toBeCloseTo(-10);
  });
  it("never treats missing or incompatible history as zero", () => {
    expect(marketChange([row("x", 7)], "x")).toBeNull();
    expect(
      marketChange([row("x", 7), row("x", 7, "2026-11-30", "US$")], "x"),
    ).toBeNull();
    expect(
      marketChange(
        [row("x", 7, "2026-12-28", "US$"), row("x", 0, "2026-11-30", "US$")],
        "x",
      ),
    ).toBeNull();
  });
  it("rebases all assets at the first common date", () => {
    const result = rebaseSeries([
      [row("a", 10, "2026-10-31"), row("a", 20, "2026-11-30"), row("a", 30)],
      [row("b", 100, "2026-11-30"), row("b", 120)],
    ]);
    expect(result.map((r) => r.value)).toEqual([100, 150, 100, 120]);
    expect(
      rebaseSeries([[row("a", 0)], [row("b", 10)]]).filter(
        (r) => r.metric === "a",
      ),
    ).toEqual([]);
  });
  it("keeps yield snapshot instruments on the same date", () => {
    const result = yieldSnapshot([
      row("market_gsec10", 7),
      row("market_tbill91", 6),
      row("market_tbill182", 6.5, "2026-11-30"),
    ]);
    expect(result.map((r) => r.label)).toEqual(["91D", "10Y"]);
    expect(result[0]?.tenor).toBeCloseTo(91 / 365);
  });
});
