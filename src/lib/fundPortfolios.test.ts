import { describe, it, expect } from "vitest";
import {
  portfolioChanges,
  portfolioSectors,
  type FundPortfolio,
} from "./fundPortfolios";

const snap = (
  period_end: string,
  holdings: FundPortfolio["holdings"],
): FundPortfolio => ({
  scheme_key: "sample",
  scheme_name: "Sample",
  amc: "AMC",
  period_end,
  source_url: "https://www.hdfcfund.com/report.xlsx",
  source_name: "AMC",
  published_on: null,
  verified_on: "2026-12-30",
  note: "Equity holdings only",
  holdings,
});
const h = (
  isin: string,
  quantity: number,
  weight: number,
  sector = "Banks",
) => ({ isin, name: isin, sector, quantity, weight });
describe("official portfolio comparisons", () => {
  it("compares quantities, not valuation changes", () => {
    const rows = portfolioChanges(
      snap("2026-11-30", [h("A", 10, 8)]),
      snap("2026-10-31", [h("A", 10, 5)]),
    );
    expect(rows?.[0]).toMatchObject({
      change: 0,
      weightChange: 3,
      status: "Unchanged",
    });
  });
  it("retains new holdings and exits without infinite percentages", () => {
    const rows = portfolioChanges(
      snap("2026-11-30", [h("B", 20, 2)]),
      snap("2026-10-31", [h("A", 10, 1)]),
    );
    expect(rows?.find((r) => r.isin === "B")).toMatchObject({
      change: 20,
      status: "New holding",
    });
    expect(rows?.find((r) => r.isin === "A")).toMatchObject({
      change: -10,
      status: "Exited",
      quantity: 0,
    });
  });
  it("refuses a gap or a different scheme", () => {
    const now = snap("2026-11-30", [h("A", 10, 2)]);
    expect(
      portfolioChanges(now, snap("2026-09-30", [h("A", 5, 1)])),
    ).toBeNull();
    expect(
      portfolioChanges(now, {
        ...snap("2026-10-31", [h("A", 5, 1)]),
        scheme_key: "other",
      }),
    ).toBeNull();
  });
  it("handles year boundaries and reports reductions", () => {
    expect(
      portfolioChanges(
        snap("2027-01-31", [h("A", 5, 1)]),
        snap("2026-12-31", [h("A", 10, 2)]),
      )?.[0],
    ).toMatchObject({ change: -5, status: "Reduced" });
  });
  it("sums published sector NAV weights without pretending they total 100", () => {
    expect(
      portfolioSectors(
        snap("2026-11-30", [
          h("A", 10, 20),
          h("B", 5, 10),
          h("C", 7, 15, "IT"),
        ]),
      ),
    ).toEqual([
      { sector: "Banks", weight: 30 },
      { sector: "IT", weight: 15 },
    ]);
  });
});
