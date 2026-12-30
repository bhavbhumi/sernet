import { monthEnd, number, type Observation } from "./parsers";
const months = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];
export function pressDate(input: string) {
  const m = input.match(
    /(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December),?\s+(\d{4})/i,
  );
  if (!m) throw new Error("Dated official press release missing");
  return `${m[3]}-${String(months.indexOf(m[2].toLowerCase()) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}
function period(input: string) {
  const m = input.match(
    /(?:FOR|Month of|during)\s+(January|February|March|April|May|June|July|August|September|October|November|December),?\s+(\d{4})/i,
  );
  if (!m) throw new Error("Monthly reporting period missing");
  return monthEnd(Number(m[2]), months.indexOf(m[1].toLowerCase()) + 1);
}
function rows(
  values: Record<string, number>,
  p: string,
  release: string,
  url: string,
  today: string,
  note: string,
  unit = "%",
  name = "MoSPI / NSO",
): Observation[] {
  if (release > today || p > today || release < p)
    throw new Error("Future or inconsistent official release date");
  return Object.entries(values).map(([metric, value]) => ({
    metric,
    value,
    unit,
    period_end: p,
    period_label: p,
    release_date: release,
    source_name: name,
    source_url: url,
    note: `${note} Deterministic PDF parser v1.`,
    verified_on: today,
  }));
}
/** Rates are extracted only from the inflation table, never the adjacent index table. */
export function parseCpi(pages: string[], url: string, today: string) {
  const page = pages[0]?.replace(/\s+/g, " ") ?? "";
  if (!page.includes("BASE 2024=100"))
    throw new Error("CPI base year needs review");
  const p = period(page);
  const release = pressDate(page);
  const rates = page.match(
    /Inflation\s*\(%\)\s*CPI\s*\(General\)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+CFPI\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+Index/,
  );
  if (!rates)
    throw new Error("CPI rural/urban/combined inflation table changed");
  const headline = page.match(/over\s+\w+,?\s+\d{4}\s+is\s+([-\d.]+)%/);
  if (!headline || number(headline[1]) !== number(rates[6]))
    throw new Error("CPI headline/table reconciliation failed");
  return rows(
    {
      rural_cpi: number(rates[4]),
      urban_cpi: number(rates[5]),
      cpi: number(rates[6]),
      food: number(rates[12]),
    },
    p,
    release,
    url,
    today,
    "Published YoY inflation rates; CPI base 2024=100; current month provisional, not index levels.",
  );
}
export function parseIip(pages: string[], url: string, today: string) {
  const page = pages[0]?.replace(/\s+/g, " ") ?? "";
  if (!page.includes("Base 2022-23=100"))
    throw new Error("IIP base year needs review");
  const p = period(page);
  const release = pressDate(page);
  const headline = page.match(
    /The IIP growth rate for the month of\s+\w+\s+\d{4}\s+is\s+([-\d.]+)\s+percent/,
  );
  const sectors = page.match(
    /ii\. The growth rates[\s\S]*?are\s+(\(-\)\s*)?([\d.]+)\s+percent,\s+([-\d.]+)\s+percent,\s+([-\d.]+)\s+percent and\s+([-\d.]+)\s+percent respectively/,
  );
  if (
    !headline ||
    !sectors ||
    !page.includes(
      "Mining & Quarrying, Manufacturing, Electricity & Gas Supply",
    )
  )
    throw new Error("IIP sector growth statements changed");
  const main = number(headline[1]);
  const title = page.match(/Growth of\s+([-\d.]+)%/);
  if (!title || number(title[1]) !== main)
    throw new Error("IIP headline reconciliation failed");
  return rows(
    {
      iip: main,
      mining_iip: (sectors[1] ? -1 : 1) * number(sectors[2]),
      manufacturing_iip: number(sectors[3]),
      electricity_iip: number(sectors[4]),
      water_iip: number(sectors[5]),
    },
    p,
    release,
    url,
    today,
    "Published YoY quick-estimate growth, base 2022–23=100; electricity includes gas and water includes sewerage/waste management. Not production-index levels.",
  );
}
export function parseGdp(pages: string[], url: string, today: string) {
  const all = pages.slice(0, 5).join(" ").replace(/\s+/g, " ");
  if (!all.includes("Constant (2022-23)"))
    throw new Error("GDP base year needs review");
  const quarter = all.match(
    /QUARTER \((JANUARY-MARCH|APRIL-JUNE|JULY-SEPTEMBER|OCTOBER-DECEMBER)\) OF (\d{4})-(\d{2})/,
  );
  if (!quarter) throw new Error("GDP fiscal quarter missing");
  const end = (
    {
      "JANUARY-MARCH": 3,
      "APRIL-JUNE": 6,
      "JULY-SEPTEMBER": 9,
      "OCTOBER-DECEMBER": 12,
    } as Record<string, number>
  )[quarter[1]];
  const p = monthEnd(Number(quarter[2]) + (end === 3 ? 1 : 0), end);
  const release = pressDate(all);
  const keys = all.slice(all.indexOf("KEY HIGHLIGHTS"));
  const real = keys.match(
    /Real GDP has been estimated to grow by\s+([\d.]+)% in Q[1-4]/,
  );
  const nominal = keys.match(
    /Nominal GDP has witnessed a growth of\s+([\d.]+)\s*% in Q[1-4]/,
  );
  const gva = keys.match(
    /Real and Nominal GVA has been assessed to grow by\s+([\d.]+)% and ([\d.]+)% respectively in Q[1-4]/,
  );
  const primary = keys.match(
    /Primary sector has secured a growth rate of ([\d.]+)% at Constant prices/,
  );
  const secondary = keys.match(
    /Secondary sector has recorded a growth of ([\d.]+)% at Constant prices/,
  );
  const tertiary = keys.match(
    /Tertiary sector has registered ([\d.]+)% growth at Constant prices/,
  );
  if (!real || !nominal || !gva || !primary || !secondary || !tertiary)
    throw new Error(
      "Quarterly GDP/GVA named highlights changed; no H1 substitution",
    );
  return rows(
    {
      gdp: number(real[1]),
      nominal_gdp: number(nominal[1]),
      real_gva: number(gva[1]),
      nominal_gva: number(gva[2]),
      primary_gva: number(primary[1]),
      secondary_gva: number(secondary[1]),
      tertiary_gva: number(tertiary[1]),
    },
    p,
    release,
    url,
    today,
    "Quarterly YoY growth from named Q2 highlights, constant 2022–23/current prices kept separate; broad-sector growth is not weighted contribution. No H1 substitution.",
  );
}
export function parseTrade(pages: string[], url: string, today: string) {
  const page = pages[0]?.replace(/\s+/g, " ") ?? "";
  const release = pressDate(page);
  const table = page.slice(page.indexOf("Table 1: Trade during"));
  const p = period(table);
  if (!table.includes("(US$ Billion)"))
    throw new Error("Trade table unit missing");
  const match = table.match(
    /Merchandise Exports ([\d.]+) ([\d.]+) Imports ([\d.]+) ([\d.]+) Services\* Exports ([\d.]+) ([\d.]+) Imports ([\d.]+) ([\d.]+) Total Trade \(Merchandise \+Services\) \* Exports ([\d.]+) ([\d.]+) Imports ([\d.]+) ([\d.]+) Trade Balance ([-\d.]+) ([-\d.]+)/,
  );
  if (!match) throw new Error("Current-month trade table schema changed");
  const goods = number(match[1]),
    imports = number(match[3]),
    services = number(match[5]),
    serviceImports = number(match[7]),
    totalExports = number(match[9]),
    totalImports = number(match[11]),
    balance = number(match[13]);
  if (
    Math.abs(goods + services - totalExports) > 0.03 ||
    Math.abs(imports + serviceImports - totalImports) > 0.03 ||
    Math.abs(totalExports - totalImports - balance) > 0.03
  )
    throw new Error("Trade component/total/balance reconciliation failed");
  return rows(
    {
      goods_exports: goods,
      goods_imports: imports,
      services_exports: services,
      services_imports: serviceImports,
      trade_balance: balance,
    },
    p,
    release,
    url,
    today,
    "Current-month merchandise and services combined; services are Commerce estimates pending RBI actuals. Source table 1, not April-to-date totals.",
    "US$ bn",
    "Department of Commerce",
  );
}
