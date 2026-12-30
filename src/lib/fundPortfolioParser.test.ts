import { describe, expect, it } from "vitest";
import { parsePortfolioSheet } from "./fundPortfolioParser";

const sheet = (weight: unknown = 0.1): unknown[][] => [
  [null, "Example Fund"],
  [null, "Portfolio as on November 30, 2026"],
  [],
  [
    null,
    "Name",
    "ISIN",
    "Industry",
    "Quantity",
    "Market value",
    "% to Net Assets",
  ],
  [null, "EQUITY & EQUITY RELATED"],
  [null, "Bank", "INE040A01034", "Banks", 50, 100, weight],
  [null, "Total", null, null, null, 100, 0.1],
  [null, "Debt", "INE090A01021", "Debt", 2, 20, 0.01],
];
describe("official portfolio sheet validation", () => {
  it("converts NAV fractions and excludes non-equity sections", () => {
    expect(parsePortfolioSheet(sheet(), "2026-11-30").holdings).toEqual([
      {
        isin: "INE040A01034",
        name: "Bank",
        sector: "Banks",
        quantity: 50,
        weight: 10,
      },
    ]);
  });
  it("rejects wrong months, missing values and inconsistent totals", () => {
    expect(() => parsePortfolioSheet(sheet(), "2026-10-31")).toThrow(/date/);
    expect(() => parsePortfolioSheet(sheet(null), "2026-11-30")).toThrow(
      /weight/,
    );
    expect(() => parsePortfolioSheet(sheet(0.2), "2026-11-30")).toThrow(
      /reconcile/,
    );
  });
  it("aggregates repeated domestic equity ISINs once", () => {
    const rows = sheet(0.06);
    rows.splice(6, 0, [null, "Bank", "INE040A01034", "Banks", 20, 40, 0.04]);
    expect(parsePortfolioSheet(rows, "2026-11-30").holdings[0]).toMatchObject({
      quantity: 70,
      weight: 10,
    });
  });
  it("rejects a truncated domestic equity block", () => {
    expect(() =>
      parsePortfolioSheet(sheet().slice(0, 6), "2026-11-30"),
    ).toThrow(/reconcile/);
  });
  it("reads explicitly rounded percentage strings without estimating tiny holdings", () => {
    expect(
      parsePortfolioSheet(sheet("$10.00%"), "2026-11-30").holdings[0]?.weight,
    ).toBe(10);
  });
});
