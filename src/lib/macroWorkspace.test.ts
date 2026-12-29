import { describe, expect, it } from "vitest";
import { macroDimension, macroDimensions, chartIndex } from "./macroWorkspace";

describe("Macro workspace navigation and coverage", () => {
  it("opens only known dimensions and falls back to overview for invalid links", () => {
    for (const dimension of Object.keys(macroDimensions)) {
      expect(macroDimension(dimension)).toBe(dimension);
    }
    expect(macroDimension("unknown")).toBeUndefined();
    expect(macroDimension("constructor")).toBeUndefined();
    expect(macroDimension()).toBeUndefined();
  });
  it("keeps all 67 existing indicators in exactly one economic dimension", () => {
    const metrics = Object.values(macroDimensions).flat();
    expect(metrics).toHaveLength(67);
    expect(new Set(metrics).size).toBe(67);
    expect(macroDimensions.policy).toEqual([
      "repo",
      "sdf",
      "msf",
      "crr",
      "slr",
    ]);
    expect(macroDimensions.external).toContain("bop_reserve_change");
    expect(macroDimensions.inflation).toContain("cpi_personal");
    expect(macroDimensions.activity).toContain("water_iip");
    expect(macroDimensions.growth).toContain("tertiary_gva");
  });
  it("never selects an unavailable chart through a malformed URL", () => {
    expect(chartIndex("2", 3)).toBe(2);
    for (const value of [undefined, "-1", "0.5", "bad", "99", "Infinity"]) {
      expect(chartIndex(value, 3)).toBe(0);
    }
  });
});
