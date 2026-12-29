import { describe, expect, it } from "vitest";
import {
  crossRateHistory,
  currencyHistory,
  marketChange,
  marketChangeSentence,
  periodChange,
  recentHistory,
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
  it("summarises the plotted yield instead of a different debt instrument", () => {
    const rows = [
      row("market_gsec10", 7.28, "2026-12-24"),
      row("market_gsec10", 7.2, "2026-12-18"),
      row("market_tbill91", 6.1, "2026-12-24"),
      row("market_tbill91", 6.2, "2026-12-18"),
    ];
    expect(marketChangeSentence(rows, "market_gsec10", "10-year yield")).toBe(
      "10-year yield was 7.28% on 24 Dec 2026, up 8 bp from 18 Dec 2026.",
    );
    expect(marketChangeSentence(rows, "missing", "Unavailable")).toContain(
      "awaits",
    );
  });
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
  it("keeps four recent observations per indicator without mixing dates", () => {
    const result = recentHistory([
      row("a", 1, "2026-11-01"),
      row("a", 2, "2026-11-08"),
      row("a", 3, "2026-11-15"),
      row("a", 4, "2026-11-22"),
      row("a", 5, "2026-11-29"),
      row("b", 10, "2026-11-15"),
      row("b", 20, "2026-11-29"),
    ]);
    expect(result.filter((r) => r.metric === "a").map((r) => r.value)).toEqual([
      2, 3, 4, 5,
    ]);
    expect(result.filter((r) => r.metric === "b").map((r) => r.value)).toEqual([
      10, 20,
    ]);
  });
  it("calculates cross pairs from matching ECB dates and bases", () => {
    const rows = [
      row("market_ecb_weekly_inr", 100, "2026-12-24", "currency units / EUR"),
      row("market_ecb_weekly_usd", 2, "2026-12-24", "currency units / EUR"),
      row("market_ecb_weekly_gbp", 0.8, "2026-12-24", "currency units / EUR"),
      row("market_ecb_weekly_usd", 3, "2026-12-18", "currency units / EUR"),
    ];
    expect(crossRateHistory(rows, "EUR", "USD")[0]?.value).toBe(2);
    expect(crossRateHistory(rows, "GBP", "USD")[0]?.value).toBe(2.5);
    expect(crossRateHistory(rows, "USD", "JPY")).toEqual([]);
    expect(crossRateHistory(rows, "USD", "USD")).toEqual([]);
  });
  it("measures quarter change from the first to the last observation", () => {
    expect(
      periodChange(
        [
          row("sector", 100, "2026-10-01", "index points"),
          row("sector", 110, "2026-10-09", "index points"),
          row("sector", 120, "2026-12-24", "index points"),
        ],
        "sector",
      )?.value,
    ).toBeCloseTo(20);
    expect(
      periodChange([row("sector", 0), row("sector", 10)], "sector"),
    ).toBeNull();
  });
  it("uses absolute rupee changes for flows instead of dividing by zero", () => {
    expect(
      marketChange(
        [
          row("flow", 100, "2026-12-24", "₹ crore"),
          row("flow", -50, "2026-12-18", "₹ crore"),
        ],
        "flow",
      ),
    ).toMatchObject({ value: 150, unit: "₹ crore", direction: "Up" });
  });
  it("keeps weekly currency cross-rates separate from monthly references", () => {
    const rows = [
      row("market_ecb_weekly_inr", 100),
      row("market_ecb_weekly_usd", 2),
    ];
    const result = currencyHistory(
      rows,
      "USD",
      "market_ecb_weekly",
      "fx_weekly",
    );
    expect(result[0]?.metric).toBe("fx_weekly_USD");
    expect(result[0]?.value).toBe(50);
  });
});
