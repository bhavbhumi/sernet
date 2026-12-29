import { describe, expect, it } from "vitest";
import {
  categoryShare,
  fundsChange,
  fundsPeriodChange,
  fundComposition,
  fundMonthlyInsight,
  sipParticipation,
} from "./fundsDashboard";
import { formatMetric, formatSignedMetric } from "./fundsPresentation";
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
  it("formats participation in Indian units without changing stored counts", () => {
    expect(
      formatMetric(row("sip_accounts", 107.9, "2026-11-30", "million")),
    ).toBe("10.79 crore");
    expect(formatMetric(row("sif_folios", 0.19, "2026-11-30", "million"))).toBe(
      "1.90 lakh",
    );
    expect(formatMetric(row("sif_debt_aum", 0))).toBe("₹0.00 crore");
    expect(formatSignedMetric(row("mf_equity_flow", 12))).toBe("+₹12.00 crore");
    expect(formatSignedMetric(row("mf_equity_flow", -12))).toBe(
      "−₹12.00 crore",
    );
    expect(formatSignedMetric(row("mf_equity_flow", 0))).toContain(
      "reported zero",
    );
  });
  it("reconciles omitted AUM against the same-month denominator", () => {
    const composition = fundComposition(
      [row("mf_aum", 100), row("mf_equity_aum", 40), row("mf_debt_aum", 50)],
      ["mf_equity_aum", "mf_debt_aum"],
      "mf_aum",
    );
    expect(composition?.remainder).toBe(10);
    expect(composition?.items[0]?.share).toBe(40);
  });
  it("rejects mismatched months and overlapping composition totals", () => {
    expect(
      fundComposition(
        [row("mf_aum", 100), row("mf_equity_aum", 40, "2026-10-31")],
        ["mf_equity_aum"],
        "mf_aum",
      ),
    ).toBeNull();
    expect(
      fundComposition(
        [row("mf_aum", 100), row("mf_equity_aum", 110)],
        ["mf_equity_aum"],
        "mf_aum",
      ),
    ).toBeNull();
  });
  it("keeps reported zero distinct from missing strategy data", () => {
    expect(
      fundComposition(
        [row("sif_aum", 100), row("sif_debt_aum", 0)],
        ["sif_debt_aum"],
        "sif_aum",
      )?.items[0]?.value,
    ).toBe(0);
    expect(
      fundComposition([row("sif_aum", 100)], ["sif_debt_aum"], "sif_aum"),
    ).toBeNull();
  });
  it("does not infer investment returns from AUM growth with outflows", () => {
    expect(
      fundMonthlyInsight(
        [
          row("mf_aum", 110),
          row("mf_aum", 100, "2026-10-31"),
          row("mf_net_flow", -5),
        ],
        "mf",
      ),
    ).toContain("increased despite net outflows");
    expect(fundMonthlyInsight([row("mf_aum", 110)], "mf")).toContain("awaits");
  });
  it("derives SIP participation only from same-month account counts", () => {
    expect(
      sipParticipation([
        row("sip_accounts", 100, "2026-11-30", "million"),
        row("sip_contributing_accounts", 90, "2026-11-30", "million"),
      ]),
    ).toBe(90);
    expect(
      sipParticipation([
        row("sip_accounts", 100),
        row("sip_contributing_accounts", 90, "2026-10-31"),
      ]),
    ).toBeNull();
  });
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
