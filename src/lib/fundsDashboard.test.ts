import { describe, expect, it } from "vitest";
import {
  categoryShare,
  fundsChange,
  fundsPeriodChange,
} from "./fundsDashboard";
import type { MacroObservation } from "./macroDashboard";

const row = (
  metric: string,
  value: number,
  period_end = "2026-11-30",
  unit = "₹ crore",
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

describe("Funds dashboard comparisons", () => {
  it("uses percentage change for AUM", () => {
    const change = fundsChange(
      [row("mf_aum", 110), row("mf_aum", 100, "2026-10-31")],
      "mf_aum",
    );
    expect(change).toMatchObject({ unit: "%", direction: "Up" });
    expect(change?.value).toBeCloseTo(10);
  });

  it("uses absolute published units for net flows, including a sign crossing", () => {
    expect(
      fundsChange(
        [row("mf_net_flow", 50), row("mf_net_flow", -100, "2026-10-31")],
        "mf_net_flow",
      ),
    ).toMatchObject({ value: 150, unit: "₹ crore", direction: "Up" });
  });

  it("does not invent a percentage when the previous non-flow value is zero", () => {
    expect(
      fundsChange(
        [
          row("sif_schemes", 10, "2026-11-30", "schemes"),
          row("sif_schemes", 0, "2026-10-31", "schemes"),
        ],
        "sif_schemes",
      ),
    ).toBeNull();
  });

  it("calculates category share only on the same reporting month", () => {
    const rows = [
      row("mf_equity_aum", 40),
      row("mf_aum", 100),
      row("mf_equity_aum", 30, "2026-10-31"),
      row("mf_aum", 90, "2026-10-31"),
    ];
    expect(categoryShare(rows, "mf_equity_aum")).toBe(40);
    expect(categoryShare(rows.slice(1), "mf_equity_aum")).toBeNull();
  });

  it("measures period change from the first to the last observation", () => {
    expect(
      fundsPeriodChange(
        [
          row("sip_aum", 100, "2026-04-30"),
          row("sip_aum", 110, "2026-08-31"),
          row("sip_aum", 120),
        ],
        "sip_aum",
      )?.value,
    ).toBeCloseTo(20);
    expect(
      fundsPeriodChange(
        [row("mf_net_flow", 100, "2026-04-30"), row("mf_net_flow", 120)],
        "mf_net_flow",
      ),
    ).toBeNull();
  });
});
