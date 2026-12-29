import { describe, expect, it } from "vitest";
import {
  barScale,
  latestObservation,
  pointChange,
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
  it("uses reporting period rather than array order or release date", () => {
    expect(
      latestObservation(
        [row("2026-11-30", 6.17), row("2026-10-31", 6.09)],
        "cpi",
      )?.value,
    ).toBe(6.17);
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
});
