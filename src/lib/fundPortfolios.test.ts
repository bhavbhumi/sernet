import { describe, it, expect } from "vitest";
import {
  portfolioChanges,
  portfolioSectors,
  amcQuantityChanges,
  amcSectorBreadth,
  amcHistorySchema,
  type AmcSnapshot,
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

const amc = (period_end: string, schemes = ["a", "b"]): AmcSnapshot => ({
  period_end,
  verified_on: "2026-12-30",
  schemes: schemes.map((key) => ({ key, name: key })),
  sources: [],
  holdings: [{ isin: "A", name: "A", sector: "Banks", quantity: 30 }],
});
describe("AMC sample rules", () => {
  it("refuses comparisons when scheme coverage changes", () => {
    expect(
      amcQuantityChanges(amc("2026-11-30"), amc("2026-10-31", ["a"])),
    ).toBeNull();
  });
  it("accepts the same schemes in another order and compares aggregate quantities", () => {
    const old = {
      ...amc("2026-10-31", ["b", "a"]),
      holdings: [{ isin: "A", name: "A", sector: "Banks", quantity: 20 }],
    };
    expect(amcQuantityChanges(amc("2026-11-30"), old)?.[0]).toMatchObject({
      change: 10,
      status: "Increased",
    });
  });
  it("does not turn missing months into changes", () => {
    expect(amcQuantityChanges(amc("2026-11-30"), amc("2026-09-30"))).toBeNull();
    expect(amcQuantityChanges(amc("2026-11-30"))).toBeNull();
  });
  it("counts distinct positive-quantity stocks, not scheme percentages", () => {
    const s = amc("2026-11-30");
    s.holdings.push(
      { isin: "A", name: "A", sector: "Banks", quantity: 10 },
      { isin: "B", name: "B", sector: "IT", quantity: 0 },
    );
    expect(amcSectorBreadth(s)).toEqual([{ sector: "Banks", count: 1 }]);
  });
  it("retains new and exited securities without invented trade values", () => {
    const now = {
      ...amc("2026-11-30"),
      holdings: [{ isin: "B", name: "B", sector: "IT", quantity: 5 }],
    };
    expect(amcQuantityChanges(now, amc("2026-10-31"))).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ isin: "A", status: "Exited", change: -30 }),
        expect.objectContaining({
          isin: "B",
          status: "New holding",
          change: 5,
        }),
      ]),
    );
  });
  it("rejects unsafe share totals before presentation", () => {
    const s = amc("2026-11-30");
    s.holdings[0]!.quantity = Number.MAX_SAFE_INTEGER + 1;
    expect(
      amcHistorySchema.safeParse({ amcs: [], selected: "DSP", snapshots: [s] })
        .success,
    ).toBe(false);
  });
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
