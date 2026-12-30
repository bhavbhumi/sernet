import type { EquityHolding } from "./fundPortfolios";

/** Official DSP/PPFAS B:G layout. Only the complete domestic equity block is used. */
export function parsePortfolioSheet(rows: unknown[][], expectedDate: string) {
  const schemeName = String(rows[0]?.[1] ?? "").trim();
  const header = rows
    .slice(0, 4)
    .map((r) => r.map(String).join(" "))
    .join(" ");
  const matched = /(?:as on)\s+([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/i.exec(
    header,
  );
  const date = matched
    ? new Date(`${matched[1]} ${matched[2]}, ${matched[3]} UTC`)
    : null;
  if (
    !schemeName ||
    !date ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== expectedDate
  )
    throw new Error(
      "Portfolio reporting date does not match the requested month",
    );
  const columns = rows.find((r) => String(r[2]).trim() === "ISIN");
  if (
    !columns ||
    !/quantity/i.test(String(columns[4])) ||
    !/net.*assets/i.test(String(columns[6]).replace(/\s+/g, " "))
  )
    throw new Error("Unsupported portfolio columns");
  let active = false;
  let completed = false;
  let totalWeight: number | null = null;
  const map = new Map<string, EquityHolding>();
  const weight = (v: unknown) => {
    if (typeof v === "number" && Number.isFinite(v)) return v * 100;
    if (typeof v === "string" && /^[\s$]*\d+(?:\.\d+)?%\s*$/.test(v))
      return Number(v.replace(/[$%\s]/g, ""));
    throw new Error("Undisclosed or invalid portfolio weight");
  };
  for (const r of rows) {
    const name = String(r[1] ?? "").trim();
    if (/^equity.*equity related/i.test(name)) {
      if (/foreign/i.test(name)) break;
      active = true;
      continue;
    }
    if (!active) continue;
    if (/^total$/i.test(name)) {
      totalWeight = weight(r[6]);
      completed = true;
      break;
    }
    const isin = String(r[2] ?? "").trim();
    if (!/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)) continue;
    const sector = String(r[3] ?? "").trim();
    const quantity = typeof r[4] === "number" ? r[4] : NaN;
    const w = weight(r[6]);
    if (
      !name ||
      !sector ||
      !Number.isSafeInteger(quantity) ||
      quantity < 0 ||
      w < 0 ||
      w > 100
    )
      throw new Error("Incomplete domestic equity holding");
    const old = map.get(isin);
    if (old && old.sector !== sector)
      throw new Error("Inconsistent industry for repeated ISIN");
    map.set(isin, {
      isin,
      name,
      sector,
      quantity: quantity + (old?.quantity ?? 0),
      weight: Number((w + (old?.weight ?? 0)).toFixed(6)),
    });
  }
  const holdings = [...map.values()];
  const sum = holdings.reduce((n, h) => n + h.weight, 0);
  if (
    !completed ||
    !holdings.length ||
    holdings.length > 500 ||
    totalWeight === null ||
    Math.abs(sum - totalWeight) > 0.15
  )
    throw new Error(
      "Domestic equity section does not reconcile with its published total",
    );
  return { schemeName, holdings };
}
