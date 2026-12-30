import { describe, it, expect } from "vitest";
import { utils } from "@e965/xlsx";
import { number, date, weeklyDates, csv, parseAmfi, parseEcb } from "./parsers";
import { parseCpi, parseIip, parseTrade } from "./pdf-parsers";

const today = "2026-12-30";
const meta = {
  period_end: "2026-11-30",
  period_label: "Nov 2026",
  release_date: "2026-12-10",
  source_name: "AMFI Monthly Report",
  source_url: "https://portal.amfiindia.com/spages/amnov2026repo.xls",
  verified_on: today,
};
function sifBook(change = 0) {
  const b = utils.book_new();
  const rows = [
    ["SIF Monthly Report for November 2026"],
    [
      "Sr",
      "Scheme Name",
      "No. of Schemes as on November 30, 2026",
      "No. of Folios as on November 30, 2026",
      "Funds Mobilized (INR in crore)",
      "Repurchase/Redemption (INR in crore)",
      "Net Inflow (INR in crore)",
      "Net Assets Under Management (INR in crore)",
      "Average Net Assets",
    ],
    ["A", "Equity Oriented Investment Strategies"],
    ["i", "Equity Long-Short Fund", 1, 1, 10, 2, 8, 20, 19],
    ["", "Sub Total - I", 1, 1, 10, 2, 8, 20, 19],
    ["B", "Debt Oriented Investment Strategies"],
    ["i", "Debt Long-Short Fund", 0, 0, 0, 0, 0, 0, 0],
    ["", "Sub Total - II", 0, 0, 0, 0, 0, 0, 0],
    ["C", "Hybrid Investment Strategies"],
    ["i", "Hybrid Long-Short Fund", 1, 2, 5, 1, 4, 10, 9],
    ["", "Sub Total - III", 1, 2, 5, 1, 4, 10, 9],
    ["", "Grand Total", 2, 3, 15, 3, 12 + change, 30, 28],
  ];
  utils.book_append_sheet(b, utils.aoa_to_sheet(rows), "SIF_MCR_MonthlyReport");
  return b;
}
describe("approved collection rules", () => {
  it("never turns missing values or placeholders into zero", () => {
    for (const x of [null, undefined, "", "-", "..", "NaN"])
      expect(() => number(x)).toThrow();
    expect(number("0")).toBe(0);
    expect(number("-1,234.50")).toBe(-1234.5);
  });
  it("rejects invalid source dates", () =>
    expect(() => date("2026-02-30")).toThrow());
  it("uses completed weeks and actual common trading dates", () =>
    expect(
      weeklyDates(
        ["2026-12-18", "2026-12-24", "2026-12-28", "2026-12-29"],
        today,
      ),
    ).toEqual(["2026-12-18", "2026-12-24"]));
  it("preserves quoted CSV fields and rejects truncation", () => {
    expect(csv('Name,Value\n"Nifty, example",100\n')).toEqual([
      ["Name", "Value"],
      ["Nifty, example", "100"],
    ]);
    expect(() => csv('Name,"unfinished')).toThrow();
  });
  it("keeps genuine SIF debt zeros and does not invent a missing value", () => {
    const r = parseAmfi(sifBook(), true, meta);
    expect(r.find((r) => r.metric === "sif_debt_aum")?.value).toBe(0);
    expect(r.find((r) => r.metric === "sif_folios")?.value).toBe(0.000003);
  });
  it("rejects gross/redemption/net total mismatches", () =>
    expect(() => parseAmfi(sifBook(1), true, meta)).toThrow());
  it("rejects a workbook from another reporting month", () =>
    expect(() =>
      parseAmfi(sifBook(), true, { ...meta, period_end: "2026-10-31" }),
    ).toThrow());
  it("does not publish partial same-date ECB currency snapshots", () =>
    expect(() =>
      parseEcb(
        '<Cube time="2026-12-24"><Cube currency="USD" rate="1.0695"/></Cube>',
        today,
      ),
    ).toThrow());
  it("keeps ECB legs per EUR and excludes the unfinished week", () => {
    const d = (p: string) =>
      `<Cube time="${p}">${["INR", "USD", "GBP", "JPY", "CHF"].map((c, i) => `<Cube currency="${c}" rate="${i + 1}"/>`).join("")}</Cube>`;
    const r = parseEcb(d("2026-12-24") + d("2026-12-29"), today);
    expect(r).toHaveLength(5);
    expect(
      r.every(
        (r) =>
          r.period_end === "2026-12-24" && r.unit === "currency units / EUR",
      ),
    ).toBe(true);
  });
});
// Minimal extracts of official releases fetched 30 Dec 2026; no fixture resembles live stored observations.
const cpi =
  "Dated 14th December, 2026 PRESS RELEASE FOR NOVEMBER, 2026 BASE 2024=100 over November, 2025 is 6.17% Inflation (%) CPI (General) 6.63 5.42 6.09 6.74 5.46 6.17 CFPI 9.09 8.68 8.94 9.20 8.75 9.04 Index";
const iip =
  "28th December 2026 Month of November 2026 (Base 2022-23=100) Growth of 2.8% i. The IIP growth rate for the month of November 2026 is 2.8 percent ii. The growth rates of the sectors, Mining & Quarrying, Manufacturing, Electricity & Gas Supply and Water for November 2026 are (-) 4.7 percent, 2.8 percent, 9.8 percent and 5.1 percent respectively";
const trade =
  "Dated 14th December, 2026 Table 1: Trade during November 2026 (US$ Billion) Merchandise Exports 42.08 37.85 Imports 91.71 62.97 Services* Exports 37.40 34.26 Imports 21.31 16.88 Total Trade (Merchandise +Services) * Exports 79.48 72.11 Imports 113.02 79.85 Trade Balance -33.54 -7.74";
describe("source rate and table safeguards", () => {
  it("extracts CPI rates rather than adjacent index levels", () => {
    const r = parseCpi([cpi], meta.source_url, today);
    expect(r.find((r) => r.metric === "cpi")?.value).toBe(6.17);
    expect(() =>
      parseCpi(
        [cpi.replace("BASE 2024=100", "BASE 2012=100")],
        meta.source_url,
        today,
      ),
    ).toThrow();
  });
  it("retains negative mining growth and named sector order", () =>
    expect(
      parseIip([iip], meta.source_url, today).find(
        (r) => r.metric === "mining_iip",
      )?.value,
    ).toBe(-4.7));
  it("reconciles current-month goods and estimated services without FYTD substitution", () => {
    expect(
      parseTrade([trade], meta.source_url, today).find(
        (r) => r.metric === "trade_balance",
      )?.value,
    ).toBe(-33.54);
    expect(() =>
      parseTrade([trade.replace("113.02", "114.02")], meta.source_url, today),
    ).toThrow();
  });
  it("never publishes unreleased future press figures", () =>
    expect(() => parseCpi([cpi], meta.source_url, "2026-12-01")).toThrow());
});
