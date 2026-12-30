import { read, utils, type WorkBook } from "@e965/xlsx";
import sanitizeHtml from "sanitize-html";

export interface Observation {
  metric: string;
  period_end: string;
  period_label: string;
  value: number;
  unit: string;
  release_date: string;
  source_name: string;
  source_url: string;
  note: string;
  verified_on: string;
}
export function text(html: string) {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}
export function number(value: unknown): number {
  if (typeof value !== "number" && typeof value !== "string")
    throw new Error("Missing numerical cell");
  const raw = String(value).trim().replace(/,/g, "");
  if (!/^-?\d+(?:\.\d+)?$/.test(raw))
    throw new Error(`Non-numerical source cell: ${raw.slice(0, 30)}`);
  const result = Number(raw);
  if (!Number.isFinite(result)) throw new Error("Non-finite source cell");
  return result;
}
export function date(value: string) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value
  )
    throw new Error("Invalid source date");
  return value;
}
export function monthEnd(year: number, month: number) {
  if (month < 1 || month > 12) throw new Error("Invalid month");
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}
export function weekEnd(value: string) {
  const d = new Date(`${date(value)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((5 - d.getUTCDay() + 7) % 7));
  return d.toISOString().slice(0, 10);
}
/** Only completed weeks: the selected date is the actual common source session. */
export function weeklyDates(dates: string[], today: string) {
  const groups = new Map<string, string>();
  for (const d of dates.sort()) {
    const end = weekEnd(d);
    if (end < today) groups.set(end, d);
  }
  return [...groups.values()].slice(-13);
}
export function csv(input: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (c === '"') {
      if (quoted && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if (c === "\n" && !quoted) {
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  if (quoted) throw new Error("Incomplete CSV");
  if (cell || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows;
}
export function htmlTables(input: string) {
  return [...input.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map(
    (table) =>
      [...table[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((row) =>
        [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(
          (cell) => text(cell[1]),
        ),
      ),
  );
}
/** Next's serialized public records are data, never evaluated as JavaScript. */
export function flightObjects(input: string): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  function visit(v: unknown) {
    if (Array.isArray(v)) v.forEach(visit);
    else if (v && typeof v === "object") {
      found.push(v as Record<string, unknown>);
      Object.values(v).forEach(visit);
    }
  }
  for (const match of input.matchAll(
    /self\.__next_f\.push\((\[[\s\S]*?\])\)<\/script>/g,
  )) {
    const payload = JSON.parse(match[1]) as unknown[];
    if (typeof payload[1] !== "string") continue;
    for (const line of payload[1].split("\n")) {
      const json = line.slice(line.indexOf(":") + 1);
      if (json.startsWith("[") || json.startsWith("{")) {
        try {
          visit(JSON.parse(json));
        } catch {
          /* Non-JSON Flight references are not financial records. */
        }
      }
    }
  }
  return found;
}
export function workbook(bytes: ArrayBuffer): WorkBook {
  if (bytes.byteLength > 8_000_000)
    throw new Error("Source workbook exceeds safe size");
  return read(bytes, {
    type: "array",
    cellDates: true,
    cellFormula: false,
    cellHTML: false,
  });
}
export function sheet(book: WorkBook, name: string): unknown[][] {
  if (!book.Sheets[name])
    throw new Error(`Required source sheet missing: ${name}`);
  return utils.sheet_to_json(book.Sheets[name], { header: 1, defval: null });
}
const equity: Record<string, string> = {
  "Multi Cap Fund": "multi_cap",
  "Large Cap Fund": "large_cap",
  "Large & Mid Cap Fund": "large_mid_cap",
  "Mid Cap Fund": "mid_cap",
  "Small Cap Fund": "small_cap",
  "Flexi Cap Fund": "flexi_cap",
  "Dividend Yield Fund": "dividend_yield",
  "Value Fund": "value",
  "Contra Fund": "contra",
  "Focused Fund": "focused",
  "Sectoral Fund": "sectoral",
  "Thematic Fund": "thematic",
  "ELSS- Tax Saver Fund": "elss",
};
export function parseAmfi(
  book: WorkBook,
  sif: boolean,
  meta: Omit<Observation, "metric" | "value" | "unit" | "note">,
): Observation[] {
  const candidates = book.SheetNames.filter((name) =>
    (sif
      ? ["SIF_MCR_MonthlyReport", "AMFI SIF MONTHLY"]
      : ["MCR_MonthlyReport"]
    ).includes(name),
  );
  if (candidates.length !== 1)
    throw new Error("AMFI report sheet is missing or ambiguous");
  const rows = sheet(book, candidates[0]);
  const heading = rows.find((r) => String(r[0]).includes("Monthly Report"));
  const title = String(heading?.[0] ?? "");
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const match = title.match(
    /(January|February|March|April|May|June|July|August|September|October|November|December)\s*-?\s*(\d{4})/,
  );
  if (
    !match ||
    monthEnd(Number(match[2]), months.indexOf(match[1]) + 1) !== meta.period_end
  )
    throw new Error("Workbook reporting period mismatch");
  const headers = rows.find((r) =>
    r.some((c) => String(c).startsWith("No. of Schemes")),
  );
  if (
    !headers ||
    !headers.some(
      (c) =>
        String(c).includes(`30, ${match[2]}`) ||
        String(c).includes(`${Number(meta.period_end.slice(-2))}, ${match[2]}`),
    )
  )
    throw new Error("Workbook as-on date missing");
  const col = (prefix: string) => {
    const i = headers.findIndex((c) => String(c).startsWith(prefix));
    if (i < 0) throw new Error(`Missing AMFI column: ${prefix}`);
    return i;
  };
  const c = {
    schemes: col("No. of Schemes"),
    folios: col("No. of Folios"),
    gross: col("Funds Mobilized"),
    redeemed: col("Repurchase/Redemption"),
    flow: col("Net Inflow"),
    aum: col("Net Assets Under Management"),
    aaum: col("Average Net Assets"),
  };
  if (!String(headers[c.aum]).includes("INR in crore"))
    throw new Error("AMFI unit changed");
  const result: Observation[] = [];
  let group = "";
  let section = "";
  let leaves: unknown[][] = [];
  const totals: unknown[][] = [];
  const groups: unknown[][] = [];
  const add = (r: unknown[], prefix: string, fields: string[]) => {
    if (
      Math.abs(number(r[c.gross]) - number(r[c.redeemed]) - number(r[c.flow])) >
      0.02
    )
      throw new Error("AMFI gross/redemption/net flow do not reconcile");
    for (const field of fields) {
      const index = c[field as keyof typeof c];
      const raw = number(r[index]);
      const divisor = field === "folios" ? 1_000_000 : 1;
      if (field !== "flow" && raw < 0)
        throw new Error("Negative AMFI stock/count");
      result.push({
        ...meta,
        metric: `${prefix}_${field}`,
        value:
          Math.round((raw / divisor) * (field === "folios" ? 1_000_000 : 100)) /
          (field === "folios" ? 1_000_000 : 100),
        unit:
          field === "schemes"
            ? "schemes"
            : field === "folios"
              ? "million folios"
              : "₹ crore",
        note: `AMFI published ${sif ? "SIF" : section === "Open ended Schemes" ? "open-ended category" : "industry"} figures; folios / 1,000,000; gross minus redemption reconciled. Parser v1. ${title.trim()}`,
      });
    }
  };
  for (const r of rows.slice(rows.indexOf(headers) + 1)) {
    const label = String(r[1] ?? "")
      .trim()
      .replace(/\s+/g, " ");
    if (!label) continue;
    if (typeof r[c.schemes] !== "number") {
      if (/^(Open ended|Close Ended|Interval) Schemes$/i.test(label)) {
        section = label;
        group = "";
        leaves = [];
      } else if (
        /Schemes|Strategies|Index Funds|Exchange Traded Funds/.test(label) &&
        !label.startsWith("Total")
      ) {
        group = sif
          ? /Equity/.test(label)
            ? "equity"
            : /Debt/.test(label)
              ? "debt"
              : /Hybrid/.test(label)
                ? "hybrid"
                : ""
          : /Equity/.test(label)
            ? "equity"
            : /Debt/.test(label)
              ? "debt"
              : /Hybrid/.test(label)
                ? "hybrid"
                : /Index Funds/.test(label)
                  ? "index"
                  : /Exchange Traded/.test(label)
                    ? "etf"
                    : "";
        leaves = [];
      } else {
        // New/unsupported AMFI headings must not inherit the previous category.
        group = "";
        leaves = [];
      }
      continue;
    }
    if (label === "Grand Total") {
      const parts = sif ? groups : totals;
      if (!parts.length) throw new Error("AMFI component totals missing");
      for (const field of [
        "schemes",
        "folios",
        "gross",
        "redeemed",
        "flow",
        "aum",
        "aaum",
      ] as const) {
        const tolerance = field === "schemes" || field === "folios" ? 0 : 0.05;
        if (
          Math.abs(
            parts.reduce((a, v) => a + number(v[c[field]]), 0) -
              number(r[c[field]]),
          ) > tolerance
        )
          throw new Error(`AMFI grand total mismatch: ${field}`);
      }
      add(r, sif ? "sif" : "mf", [
        "aum",
        ...(sif ? [] : ["aaum"]),
        "flow",
        "schemes",
        "folios",
      ]);
      continue;
    }
    if (/^Total [ABC]/i.test(label)) {
      totals.push(r);
      group = "";
      leaves = [];
      continue;
    }
    if (/^Sub ?Total/i.test(label)) {
      if (leaves.length)
        for (const field of ["schemes", "folios", "flow", "aum"] as const) {
          if (
            Math.abs(
              leaves.reduce((a, v) => a + number(v[c[field]]), 0) -
                number(r[c[field]]),
            ) > (field === "schemes" || field === "folios" ? 0 : 0.05)
          )
            throw new Error(`AMFI category total mismatch: ${label}`);
        }
      if (sif && group) groups.push(r);
      if (group && (sif || section === "Open ended Schemes"))
        add(r, `${sif ? "sif" : "mf"}_${group}`, [
          "aum",
          "flow",
          ...(sif ? ["schemes"] : []),
        ]);
      leaves = [];
      continue;
    }
    if (/Fund of Funds Scheme \(Domestic\)/.test(label)) continue;
    leaves.push(r);
    if (
      !sif &&
      section === "Open ended Schemes" &&
      meta.period_end >= "2026-08-31"
    ) {
      const key =
        group === "equity"
          ? equity[label]
          : group === "etf"
            ? (
                {
                  "Equity ETF": "equity",
                  "Gold ETF": "gold",
                  "Silver ETF": "silver",
                } as Record<string, string>
              )[label]
            : null;
      if (key)
        add(r, `mf_${group === "equity" ? "eq" : "etf"}_${key}`, [
          "aum",
          "flow",
          "folios",
        ]);
    }
  }
  // Dashboard names deliberately differ from AMFI's industry "flow" label.
  for (const r of result)
    if (r.metric === "mf_flow" || r.metric === "sif_flow")
      r.metric = r.metric.replace("_flow", "_net_flow");
  if (!result.some((r) => r.metric === (sif ? "sif_aum" : "mf_aum")))
    throw new Error("AMFI industry total missing");
  if (new Set(result.map((r) => r.metric)).size !== result.length)
    throw new Error("Ambiguous duplicate AMFI categories");
  return result;
}
export function parseEcb(xml: string, today: string): Observation[] {
  const days = new Map<string, Map<string, number>>();
  for (const m of xml.matchAll(
    /<Cube\s+time=['"]([^'"]+)['"]>([\s\S]*?)<\/Cube>/g,
  )) {
    const rates = new Map<string, number>();
    for (const rate of m[2].matchAll(
      /<Cube\s+currency=['"]([A-Z]+)['"]\s+rate=['"]([^'"]+)['"]\s*\/>/g,
    )) {
      if (rates.has(rate[1])) throw new Error("Duplicate ECB currency");
      rates.set(rate[1], number(rate[2]));
    }
    if (
      !["INR", "USD", "GBP", "JPY", "CHF"].every((c) => (rates.get(c) ?? 0) > 0)
    )
      throw new Error("Incomplete same-date ECB snapshot");
    days.set(date(m[1]), rates);
  }
  if (!days.size) throw new Error("ECB dated reference observations missing");
  return weeklyDates([...days.keys()], today).flatMap((d) =>
    ["INR", "USD", "GBP", "JPY", "CHF"].map((currency) => ({
      metric: `market_ecb_weekly_${currency.toLowerCase()}`,
      period_end: d,
      period_label: d,
      value: days.get(d)!.get(currency)!,
      unit: "currency units / EUR",
      release_date: d,
      source_name: "ECB euro foreign-exchange reference rates",
      source_url:
        "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml",
      note: "Official dated daily ECB reference; last common session of a completed week. Source legs per EUR; displayed INR/cross pairs are derived. Parser v1.",
      verified_on: today,
    })),
  );
}
