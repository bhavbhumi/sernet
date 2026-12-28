import { describe, expect, it } from "vitest";
import { csvCell } from "./csv";

describe("spreadsheet-safe CSV fields", () => {
  it.each([
    "=1+1",
    "+SUM(A1)",
    "-2+1",
    "@SUM(A1)",
    "  =1",
    "\t=1",
    "\r=1",
    "\n=1",
  ])("neutralises %j", (value) => {
    expect(csvCell(value)).toBe(`"'${value}"`);
  });
  it("preserves ordinary names and quotes safely", () => {
    expect(csvCell('Bhavesh "B"')).toBe('"Bhavesh ""B"""');
    expect(csvCell(null)).toBe('""');
  });
});
