import { describe, expect, it } from "vitest";
import {
  barScale,
  lineDomain,
  latestObservation,
  pointChange,
  changeLabel,
  fiscalProgress,
  usPolicyRange,
  materialChange,
  policyCorridor,
  formatMacroValue,
  tradeBalanceBridge,
  type MacroObservation,
} from "./macroDashboard";
const row = (
  period: string,
  value: number,
  metric = "cpi",
): MacroObservation => ({
  metric,
  period_end: period,
  period_label: period,
  value,
  unit: "%",
  release_date: "2026-12-14",
  source_name: "MoSPI",
  source_url: "https://mospi.gov.in",
  note: "",
  verified_on: "2026-12-29",
});
describe("Macro dashboard comparisons", () => {
  it("shows small US policy changes on a labelled non-zero line axis", () => {
    expect(lineDomain([4, 4.25])).toEqual({ low: 3.975, high: 4.275 });
    expect(lineDomain([-19.2, -18.8]).high).toBeLessThan(0);
    expect(lineDomain([3, 3]).high).toBeGreaterThan(lineDomain([3, 3]).low);
  });
  it("uses reporting period rather than array order or release date", () => {
    expect(
      latestObservation(
        [row("2026-11-30", 6.17), row("2026-10-31", 6.09)],
        "cpi",
      )?.value,
    ).toBe(6.17);
  });
  it("keeps a next-day policy effective date distinct from its announcement", () => {
    const policy = {
      ...row("2026-12-10", 4.25, "us_upper"),
      release_date: "2026-12-09",
    };
    expect(latestObservation([policy], "us_upper")?.period_end).toBe(
      "2026-12-10",
    );
    expect(latestObservation([policy], "us_upper")?.release_date).toBe(
      "2026-12-09",
    );
  });
  it("compares inflation rates in percentage points", () => {
    expect(
      pointChange([row("2026-10-31", 6.09), row("2026-11-30", 6.17)], "cpi"),
    ).toEqual({ value: 0.08, previous: "2026-10-31" });
  });
  it("does not invent zero or a change for missing history", () => {
    expect(latestObservation([], "cpi")).toBeUndefined();
    expect(pointChange([row("2026-11-30", 6.17)], "cpi")).toBeNull();
  });
  it("preserves negative industrial growth left of the common zero", () => {
    const scale = barScale([-4.7, 2.8, 9.8]);
    expect(scale.position(-4.7)).toBe(0);
    expect(scale.position(0)).toBe(scale.zero);
    expect(scale.position(9.8)).toBe(100);
    expect(scale.zero).toBeGreaterThan(0);
  });
  it("distinguishes missing history, unchanged rates and rising rates", () => {
    expect(changeLabel([row("2026-12-04", 6, "repo")], "repo")).toBe(
      "Comparison awaiting verified history",
    );
    expect(
      changeLabel(
        [row("2026-10-07", 5.5, "repo"), row("2026-12-04", 6, "repo")],
        "repo",
      ),
    ).toBe("Up 0.50 pp vs 7 Oct 2026");
    expect(
      changeLabel(
        [row("2026-11-13", 3, "crr"), row("2026-12-11", 3, "crr")],
        "crr",
      ),
    ).toBe("Unchanged vs 13 Nov 2026");
  });
  it("compares fiscal actuals against the annual amount, not GDP", () => {
    const actual = {
      ...row("2026-10-31", 954370, "fiscal_deficit"),
      unit: "₹ crore",
    };
    const target = {
      ...row("2026-10-31", 1695768, "fiscal_target"),
      unit: "₹ crore",
    };
    expect(fiscalProgress([actual, target])?.percent).toBeCloseTo(56.3, 1);
    expect(
      fiscalProgress([actual, { ...target, period_end: "2025-10-31" }]),
    ).toBeNull();
    expect(fiscalProgress([actual, { ...target, value: 0 }])).toBeNull();
  });
  it("formats large fiscal comparisons with Indian grouping and lakh crore", () => {
    const values = [
      row("2025-11-30", 100000, "fiscal_deficit"),
      row("2026-11-30", 339957, "fiscal_deficit"),
    ].map((r) => ({ ...r, unit: "₹ crore" }));
    expect(changeLabel(values, "fiscal_deficit")).toBe(
      "Up ₹2.40 lakh crore vs 30 Nov 2025",
    );
    expect(formatMacroValue(239957, "₹ crore")).toBe("₹2.40 lakh crore");
  });
  it("builds a same-month goods and services trade bridge without inventing values", () => {
    const values = [
      row("2026-11-30", 42.08, "goods_exports"),
      row("2026-11-30", 91.71, "goods_imports"),
      row("2026-11-30", 37.4, "services_exports"),
      row("2026-11-30", 21.31, "services_imports"),
      row("2026-11-30", -33.54, "trade_balance"),
    ].map((r) => ({ ...r, unit: "US$ bn" }));
    const bridge = tradeBalanceBridge(values);
    expect(bridge?.goodsBalance).toBeCloseTo(-49.63);
    expect(bridge?.servicesBalance).toBeCloseTo(16.09);
    expect(bridge?.combined).toBeCloseTo(-33.54);
    expect(
      tradeBalanceBridge(values.filter((r) => r.metric !== "services_imports")),
    ).toBeNull();
  });
  it("never labels an amount change as percentage points", () => {
    const values = [
      row("2025-11-30", -7.74, "trade_balance"),
      row("2026-11-30", -33.54, "trade_balance"),
    ].map((r) => ({ ...r, unit: "US$ bn" }));
    expect(changeLabel(values, "trade_balance")).toBe(
      "Down $25.80 bn vs 30 Nov 2025",
    );
    expect(pointChange(values, "trade_balance")).toBeNull();
  });
  it("states the actual plotted policy values and dates without guessing causes", () => {
    const values = [
      row("2026-10-07", 5.5, "repo"),
      row("2026-12-04", 6, "repo"),
    ];
    const note = materialChange(values, "policy", "repo");
    expect(note).toContain("Repo rate was 6.00% in 4 Dec 2026");
    expect(note).toContain("5.50% in 7 Oct 2026");
    expect(materialChange([values[1]!], "policy", "repo")).toContain(
      "awaits two comparable",
    );
  });
  it("requires matching dates and ordered boundaries for the policy corridor", () => {
    const floor = row("2026-12-04", 5.75, "sdf");
    const centre = row("2026-12-04", 6, "repo");
    const ceiling = row("2026-12-04", 6.25, "msf");
    expect(policyCorridor([floor, centre, ceiling])).toEqual({
      floor,
      centre,
      ceiling,
    });
    expect(
      policyCorridor([floor, centre, { ...ceiling, period_end: "2026-10-07" }]),
    ).toBeNull();
    expect(
      policyCorridor([floor, centre, { ...ceiling, value: 5.5 }]),
    ).toBeNull();
    expect(
      policyCorridor([floor, centre, { ...ceiling, value: floor.value }]),
    ).toBeNull();
  });
  it("requires matching dates and ordered boundaries for the US range", () => {
    const lower = row("2026-12-10", 4, "us_lower");
    const upper = row("2026-12-10", 4.25, "us_upper");
    expect(usPolicyRange([lower, upper])).toEqual({ lower, upper });
    expect(
      usPolicyRange([lower, { ...upper, period_end: "2026-10-29" }]),
    ).toBeNull();
    expect(usPolicyRange([lower, { ...upper, value: 3.75 }])).toBeNull();
  });
});
