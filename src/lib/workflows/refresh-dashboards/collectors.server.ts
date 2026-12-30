import { parseCpi, parseIip, parseGdp, parseTrade } from "./pdf-parsers";
import {
  date,
  monthEnd,
  weekEnd,
  weeklyDates,
  workbook,
  sheet,
  parseAmfi,
  parseEcb,
  number,
  text,
  htmlTables,
  flightObjects,
  csv,
  type Observation,
} from "./parsers";

export const sourceIds = [
  "amfi-mf",
  "amfi-sif",
  "amfi-sip",
  "ecb",
  "nse-indices",
  "eia",
  "worldbank",
  "rbi",
  "fed",
  "mospi",
  "oea",
  "commerce",
  "cga",
  "market-other",
  "fund-portfolios",
  "swp-stp",
];
export interface Collected {
  rows: Observation[];
  detail: string;
  hash: string;
}
const months = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];
const fullMonths = [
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
const hosts = new Set([
  "portal.amfiindia.com",
  "www.amfiindia.com",
  "www.ecb.europa.eu",
  "www.eia.gov",
  "www.worldbank.org",
  "thedocs.worldbank.org",
  "nsearchives.nseindia.com",
  "www.rbi.org.in",
  "rbidocs.rbi.org.in",
  "www.federalreserve.gov",
  "www.mospi.gov.in",
  "www.commerce.gov.in",
  "eaindustry.nic.in",
  "cga.nic.in",
]);
/** No user-supplied destination, credentials, private data or unsafe TLS fallback. */
async function get(url: string): Promise<Response> {
  if (!hosts.has(new URL(url).hostname) || !url.startsWith("https://"))
    throw new Error("Source URL outside approved official hosts");
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    redirect: "error",
  });
  if (!response.ok)
    throw new Error(`Official source returned HTTP ${response.status}`);
  const size = Number(response.headers.get("content-length") ?? 0);
  if (size > 8_000_000)
    throw new Error("Official source exceeds safe download size");
  return response;
}
async function body(url: string) {
  const value = await (await get(url)).text();
  if (value.length > 3_000_000)
    throw new Error("Source page exceeds safe size");
  return value;
}
async function digest(value: string) {
  return [
    ...new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  ]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}
function obs(
  metric: string,
  value: number,
  unit: string,
  period: string,
  release: string,
  name: string,
  url: string,
  today: string,
  note: string,
): Observation {
  date(period);
  date(release);
  if (
    !Number.isFinite(value) ||
    period > today ||
    release > today ||
    (release < period &&
      !["repo", "sdf", "msf", "crr", "slr", "us_lower", "us_upper"].includes(
        metric,
      ))
  )
    throw new Error("Invalid or future observation");
  return {
    metric,
    value,
    unit,
    period_end: period,
    period_label: period,
    release_date: release,
    source_name: name,
    source_url: url,
    verified_on: today,
    note: `${note} Parser v1.`,
  };
}
export type ReleaseLookup = (
  sourceId: string,
  period: string,
  url: string,
) => Promise<string | null>;
async function amfi(
  id: string,
  today: string,
  lookup: ReleaseLookup,
): Promise<Collected> {
  const rows: Observation[] = [];
  const notes: string[] = [];
  const now = new Date(`${today}T00:00:00Z`);
  // Probe three completed months, but accept only internally dated official workbooks.
  for (let back = 1; back <= 3; back++) {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1),
    );
    const p = monthEnd(d.getUTCFullYear(), d.getUTCMonth() + 1);
    const url = `https://portal.amfiindia.com/spages/${id === "amfi-sif" ? "sif_" : ""}am${months[d.getUTCMonth()]}${d.getUTCFullYear()}repo.xls`;
    try {
      const book = workbook(await (await get(url)).arrayBuffer());
      const release = await lookup(id, p, url);
      if (!release) {
        notes.push(
          `${p}: publication date needs official evidence in administrator review; download timestamp is not substituted.`,
        );
        continue;
      }
      rows.push(
        ...parseAmfi(book, id === "amfi-sif", {
          period_end: p,
          period_label: p,
          release_date: release,
          source_name:
            id === "amfi-sif"
              ? "AMFI SIF Monthly Report"
              : "AMFI Monthly Report",
          source_url: url,
          verified_on: today,
        }),
      );
    } catch (e) {
      notes.push(
        `${p}: ${e instanceof Error ? e.message : "Source unavailable"}`,
      );
    }
  }
  return {
    rows,
    detail: notes.join(" "),
    hash: await digest(JSON.stringify(rows)),
  };
}
async function sip(today: string): Promise<Collected> {
  const url = "https://www.amfiindia.com/mutual-fund";
  const html = await body(url);
  const objects = flightObjects(html);
  const edition = objects.find(
    (v) =>
      typeof v["second_table_heading"] === "string" &&
      String(v["second_table_heading"]).includes("SIP Count in Lakh"),
  );
  if (!edition || typeof edition["publishedAt"] !== "string")
    throw new Error("Official SIP edition publication date missing");
  const release = date(edition["publishedAt"].slice(0, 10));
  const table = htmlTables(html).find((t) =>
    t.some((r) =>
      r.some((c) => c.includes("Total No. of outstanding SIP Accounts")),
    ),
  );
  if (!table) throw new Error("Official SIP participation table missing");
  const rows: Observation[] = [];
  for (const r of table) {
    const m = r[0]?.match(
      /^(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*-\s*(\d{2})$/i,
    );
    if (!m) continue;
    const p = monthEnd(
      2000 + Number(m[2]),
      months.indexOf(m[1].slice(0, 3).toLowerCase()) + 1,
    );
    if (r.length !== 7) throw new Error("SIP table schema changed");
    const metric = [
      "sip_accounts",
      "sip_new",
      "sip_discontinued",
      "sip_contributing_accounts",
      "sip_contribution",
      "sip_aum",
    ];
    metric.forEach((key, i) =>
      rows.push(
        obs(
          key,
          number(r[i + 1]) / (i < 4 ? 10 : 1),
          i < 4 ? "million accounts" : "₹ crore",
          p,
          release,
          "AMFI SIP data",
          url,
          today,
          "Official table edition publishedAt retained as release/vintage date, not an assumed original monthly release. Lakh counts divided by 10. Discontinued includes tenure completed.",
        ),
      ),
    );
  }
  if (!rows.length) throw new Error("SIP monthly observations missing");
  return {
    rows,
    detail:
      "SIP table edition date and lakh-to-million conversion verified; no SWP/STP proxies.",
    hash: await digest(JSON.stringify(rows)),
  };
}
async function eia(today: string): Promise<Collected> {
  const url = "https://www.eia.gov/dnav/pet/hist_xls/RBRTEw.xls";
  const book = workbook(await (await get(url)).arrayBuffer());
  const contents = sheet(book, "Contents");
  const releaseCell = contents.find((r) => r[0] === "Release Date:")?.[1];
  const m = String(releaseCell).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m || !JSON.stringify(contents).includes("Dollars per Barrel"))
    throw new Error("EIA release date or unit missing");
  const release = date(
    `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`,
  );
  const rows = sheet(book, "Data 1")
    .filter((r) => r[0] instanceof Date && typeof r[1] === "number")
    .slice(-24)
    .map((r) =>
      obs(
        "market_brent_weekly",
        number(r[1]),
        "US$/barrel",
        (r[0] as Date).toISOString().slice(0, 10),
        release,
        "US Energy Information Administration",
        url,
        today,
        "Published weekly Europe Brent Spot Price FOB; not a Friday close or futures price. Workbook release date preserved.",
      ),
    );
  if (!rows.length) throw new Error("EIA weekly data missing");
  return {
    rows,
    detail: "Published weekly spot series and workbook release date verified.",
    hash: await digest(JSON.stringify(rows)),
  };
}
async function worldbank(today: string): Promise<Collected> {
  const page = await body(
    "https://www.worldbank.org/en/research/commodity-markets",
  );
  const links = [
    ...page.matchAll(
      /href=["']([^"']+CMO-Historical-Data-Monthly\.xlsx(?:\?[^"']*)?)["']/g,
    ),
  ].map((m) => m[1].replace(/&amp;/g, "&"));
  if (new Set(links).size !== 1)
    throw new Error("Current World Bank workbook link missing or ambiguous");
  const url = links[0];
  const book = workbook(await (await get(url)).arrayBuffer());
  const prices = sheet(book, "Monthly Prices");
  const indices = sheet(book, "Monthly Indices");
  const updated = prices
    .flat()
    .find((c) => typeof c === "string" && c.startsWith("Updated on"));
  const m = String(updated).match(/Updated on (\w+) (\d{1,2}), (\d{4})/);
  if (!m) throw new Error("World Bank edition date missing");
  const release = date(
    `${m[3]}-${String(fullMonths.indexOf(m[1]) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`,
  );
  const names = prices.find((r) => r.includes("Crude oil, average"));
  const units = names ? prices[prices.indexOf(names) + 1] : null;
  if (
    !names ||
    !units ||
    !JSON.stringify(indices.slice(0, 10)).includes("2010=100")
  )
    throw new Error("World Bank headings or base year missing");
  const rows: Observation[] = [];
  for (const [metric, label, unit, sourceUnit] of [
    ["market_crude", "Crude oil, average", "US$/barrel", "($/bbl)"],
    ["market_gold", "Gold", "US$/troy oz", "($/troy oz)"],
    ["market_silver", "Silver", "US$/troy oz", "($/troy oz)"],
  ]) {
    const index = names.indexOf(label);
    if (index < 0 || units[index] !== sourceUnit)
      throw new Error(`World Bank unit mismatch: ${label}`);
    for (const r of prices
      .filter((r) => typeof r[0] === "string" && /^\d{4}M\d{2}$/.test(r[0]))
      .slice(-12)) {
      const p = String(r[0]);
      rows.push(
        obs(
          metric,
          number(r[index]),
          unit,
          monthEnd(Number(p.slice(0, 4)), Number(p.slice(5))),
          release,
          "World Bank Commodity Price Data",
          url,
          today,
          "Monthly US-dollar reference price; not an exchange contract. Source edition date preserved.",
        ),
      );
    }
  }
  for (const [metric, index, label] of [
    ["market_energy_index", 2, "Energy"],
    ["market_agriculture_index", 4, "Agriculture **"],
    ["market_metals_index", 14, "Metals & Minerals"],
  ] as const) {
    if (
      !indices
        .slice(0, 10)
        .some((r) => String(r[index]).replace(/\s+/g, " ") === label)
    )
      throw new Error("World Bank index columns changed");
    for (const r of indices
      .filter((r) => typeof r[0] === "string" && /^\d{4}M\d{2}$/.test(r[0]))
      .slice(-12)) {
      const p = String(r[0]);
      rows.push(
        obs(
          metric,
          number(r[index]),
          "index (2010=100)",
          monthEnd(Number(p.slice(0, 4)), Number(p.slice(5))),
          release,
          "World Bank Commodity Price Data",
          url,
          today,
          "Monthly non-exchange commodity index; 2010=100. Metals & Minerals includes iron ore.",
        ),
      );
    }
  }
  return {
    rows,
    detail:
      "Current official workbook discovered; edition date, reference units and base year validated.",
    hash: await digest(JSON.stringify(rows)),
  };
}
function rss(xml: string) {
  const clean = (s: string) => s.replace(/^<!\[CDATA\[|\]\]>$/g, "").trim();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => ({
    title: clean(m[1].match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""),
    url: clean(m[1].match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? ""),
    published: clean(m[1].match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? ""),
  }));
}
function namedDate(value: string) {
  const m = value.match(/([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/);
  if (!m) throw new Error("Official dated publication missing");
  const mon = months.indexOf(m[1].slice(0, 3).toLowerCase());
  if (mon < 0) throw new Error("Unrecognised source month");
  return date(
    `${m[3]}-${String(mon + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`,
  );
}
async function rbi(today: string): Promise<Collected> {
  const feed = await body("https://www.rbi.org.in/pressreleases_rss.xml");
  const items = rss(feed)
    .filter((r) =>
      /Weekly Statistical Supplement|Liquidity Adjustment Facility.*Change in Rates|House Price Index/i.test(
        r.title,
      ),
    )
    .slice(0, 5);
  const rows: Observation[] = [];
  for (const item of items) {
    const url = item.url
      .replace(/^http:/, "https:")
      .replace("https://rbi.org.in/", "https://www.rbi.org.in/");
    const html = await body(url);
    const plain = text(html);
    const release = namedDate(
      plain.match(/Date\s*:\s*([\s\S]{0,30})/)?.[1] ?? item.published,
    );
    if (/Weekly Statistical Supplement/i.test(item.title)) {
      const section = plain.match(
        /2\. Foreign Exchange Reserves[\s\S]*?As on ([\s\S]*?) Variation/,
      );
      if (!section) throw new Error("RBI reserves as-on heading missing");
      const p = namedDate(section[1]);
      const table = htmlTables(html).find((t) =>
        t.some((r) => r.some((c) => c.includes("Total Reserves"))),
      );
      const total = table?.find((r) =>
        r.some((c) => /^\d*\s*Total Reserves$/.test(c)),
      );
      if (!total) throw new Error("RBI reserve-stock row missing");
      const idx = total.findIndex((c) => /^\d*\s*Total Reserves$/.test(c));
      if (!JSON.stringify(table).includes("US$ Mn."))
        throw new Error("RBI reserve-stock unit missing");
      rows.push(
        obs(
          "forex",
          number(total[idx + 2]) / 1000,
          "US$ bn",
          p,
          release,
          "Reserve Bank of India",
          url,
          today,
          "RBI Total Reserves current stock, US$ million divided by 1,000; not a variation column.",
        ),
      );
    }
    if (/House Price Index/i.test(item.title))
      throw new Error(
        "New HPI release detected: base-year and city-coverage reconciliation needs administrator review",
      );
  }
  return {
    rows,
    detail:
      "Checked official RBI release feed; reserves retain the as-on date. Policy/BoP/HPI format changes require certified parsing before publication.",
    hash: await digest(JSON.stringify(rows)),
  };
}
function fraction(value: string) {
  const m = value.match(/^(\d+)(?:-(\d+)\/(\d+))?$/);
  if (!m) throw new Error("Unsupported Fed target fraction");
  return Number(m[1]) + (m[2] ? Number(m[2]) / Number(m[3]) : 0);
}
async function fed(today: string): Promise<Collected> {
  const feed = await body(
    "https://www.federalreserve.gov/feeds/press_monetary.xml",
  );
  const item = rss(feed).find(
    (r) => r.title === "Federal Reserve issues FOMC statement",
  );
  if (!item) throw new Error("Fed decision not found in official feed");
  const release = date(new Date(item.published).toISOString().slice(0, 10));
  const plain = text(await body(item.url));
  const range = plain.match(
    /target range for the federal funds rate[^.]*?(?:to|at)\s+(\d+(?:-\d+\/\d+)?)\s+to\s+(\d+(?:-\d+\/\d+)?)\s+percent/i,
  );
  if (!range) throw new Error("Fed target range changed format");
  const implementation = item.url.replace(/a\.htm$/, "a1.htm");
  if (implementation === item.url)
    throw new Error("Fed implementation note link needs validation");
  const note = text(await body(implementation));
  const effective = note.match(/effective\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i);
  if (!effective) throw new Error("Fed effective date missing");
  const p = namedDate(effective[1]);
  const low = fraction(range[1]),
    high = fraction(range[2]);
  if (high - low !== 0.25 || low < 0 || high > 30)
    throw new Error("Fed policy corridor does not reconcile");
  const rows = [
    obs(
      "us_lower",
      low,
      "%",
      p,
      release,
      "Federal Reserve",
      item.url,
      today,
      `Effective date confirmed in ${implementation}; announcement date retained separately.`,
    ),
    obs(
      "us_upper",
      high,
      "%",
      p,
      release,
      "Federal Reserve",
      item.url,
      today,
      `Effective date confirmed in ${implementation}; announcement date retained separately.`,
    ),
  ];
  return {
    rows,
    detail:
      "Fed announcement and implementation dates reconciled; target-range boundaries validated.",
    hash: await digest(JSON.stringify(rows)),
  };
}
async function nse(today: string): Promise<Collected> {
  const now = new Date(`${today}T00:00:00Z`);
  now.setUTCDate(now.getUTCDate() - ((now.getUTCDay() + 2) % 7 || 7));
  const Friday = now.toISOString().slice(0, 10);
  const mapping: Record<string, string> = {
    "nifty 50": "market_nifty50",
    "nifty 500": "market_nifty500",
    "nifty bank": "market_sector_bank",
    "nifty it": "market_sector_it",
    "nifty auto": "market_sector_auto",
    "nifty fmcg": "market_sector_fmcg",
    "nifty metal": "market_sector_metal",
    "nifty pharma": "market_sector_pharma",
    "nifty realty": "market_sector_realty",
    "nifty energy": "market_sector_energy",
  };
  let lastError = "No official completed-week file";
  for (let back = 0; back < 3; back++) {
    const d = new Date(`${Friday}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - back);
    const p = d.toISOString().slice(0, 10);
    const url = `https://nsearchives.nseindia.com/content/indices/ind_close_all_${p.slice(8)}${p.slice(5, 7)}${p.slice(0, 4)}.csv`;
    try {
      const table = csv(await body(url));
      const head = table[0];
      const name = head.indexOf("Index Name"),
        closing = head.indexOf("Closing Index Value"),
        when = head.indexOf("Index Date");
      if (Math.min(name, closing, when) < 0)
        throw new Error("NSE index CSV headers changed");
      const rows = table
        .slice(1)
        .filter((r) => mapping[r[name]?.toLowerCase()])
        .map((r) => {
          if (r[when] !== `${p.slice(8)}-${p.slice(5, 7)}-${p.slice(0, 4)}`)
            throw new Error("NSE closing date mismatch");
          return obs(
            mapping[r[name].toLowerCase()],
            number(r[closing]),
            "index points",
            p,
            p,
            "NSE daily index report",
            url,
            today,
            `Price-index close from actual trading date ${p}; completed week ending ${weekEnd(p)}. Not total-return or a live quote.`,
          );
        });
      if (
        rows.length !== Object.keys(mapping).length ||
        new Set(rows.map((r) => r.metric)).size !== rows.length
      )
        throw new Error("NSE target indices incomplete or duplicated");
      return {
        rows,
        detail:
          "Last available official session in a completed week; cash/sector indices only.",
        hash: await digest(JSON.stringify(rows)),
      };
    } catch (e) {
      lastError = e instanceof Error ? e.message : "NSE source unavailable";
    }
  }
  throw new Error(lastError);
}
export async function collectSource(
  id: string,
  today: string,
  lookup: ReleaseLookup,
): Promise<Collected> {
  if (id === "amfi-mf" || id === "amfi-sif") return amfi(id, today, lookup);
  if (id === "amfi-sip") return sip(today);
  if (id === "ecb") {
    const rows = parseEcb(
      await body(
        "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml",
      ),
      today,
    );
    return {
      rows,
      detail: "Five same-date currency legs, completed weeks only.",
      hash: await digest(JSON.stringify(rows)),
    };
  }
  if (id === "eia") return eia(today);
  if (id === "worldbank") return worldbank(today);
  if (id === "rbi") return rbi(today);
  if (id === "fed") return fed(today);
  if (id === "nse-indices") return nse(today);
  if (id === "mospi") {
    const rows: Observation[] = [];
    for (const [product, parser] of [
      [9, parseCpi],
      [54, parseIip],
      [6, parseGdp],
    ] as const) {
      const response = await fetch(
        "https://www.mospi.gov.in/api/product/get-product-data",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: product, lang: "en" }),
          signal: AbortSignal.timeout(15000),
        },
      );
      if (!response.ok)
        throw new Error(`MoSPI release discovery HTTP ${response.status}`);
      const json = await response.json();
      const releases = json?.data?.latestRelease;
      if (
        !Array.isArray(releases) ||
        !releases.length ||
        typeof releases[0].link !== "string"
      )
        throw new Error("MoSPI official release discovery missing");
      const url = new URL(releases[0].link, "https://www.mospi.gov.in/").href;
      const parsed = parser(await pdfPages(url), url, today);
      if (
        parsed.some((r) => r.release_date === today) &&
        new Date().getUTCHours() * 60 + new Date().getUTCMinutes() < 630
      )
        throw new Error("MoSPI 16:00 IST publication embargo has not elapsed");
      rows.push(...parsed);
    }
    return {
      rows,
      detail:
        "MoSPI CPI/IIP/GDP official PDFs: headline/table, reporting period, release date and base year validated; no AI or index-to-growth substitution.",
      hash: await digest(JSON.stringify(rows)),
    };
  }
  if (id === "commerce") {
    const json = JSON.parse(
      await body(
        "https://www.commerce.gov.in/ministryofcommerce/api/v1/statistics-trade/current-figures-trade",
      ),
    );
    if (!Array.isArray(json))
      throw new Error("Commerce official release discovery changed");
    const latest = json
      .filter(
        (r) =>
          typeof r.field_date === "string" &&
          typeof r.field_upload_pdf === "string",
      )
      .sort((a, b) =>
        a.field_date
          .split("-")
          .reverse()
          .join("-")
          .localeCompare(b.field_date.split("-").reverse().join("-")),
      )
      .at(-1);
    if (!latest) throw new Error("Commerce dated release missing");
    const url = new URL(latest.field_upload_pdf, "https://www.commerce.gov.in/")
      .href;
    const rows = parseTrade(await pdfPages(url), url, today);
    if (
      rows[0].release_date !== latest.field_date.split("-").reverse().join("-")
    )
      throw new Error("Commerce listing/PDF dates do not reconcile");
    return {
      rows,
      detail:
        "Current-month trade components reconcile with total exports/imports and trade balance; estimated services remain explicitly labelled.",
      hash: await digest(JSON.stringify(rows)),
    };
  }
  const reasons: Record<string, string> = {
    cga: "Fiscal source lacks an established release date; retain existing figures until official publication evidence and parser are reconciled.",
    oea: "OEA source has certificate-chain/format verification outstanding; never disable TLS validation or infer inflation from rounded index levels.",
    "market-other":
      "BSE archive access, complete FII/DII weekly coverage, F&O contracts/lot units, OIS and other market histories need verified reusable exports. No daily flow is substituted for a weekly sum.",
    "fund-portfolios":
      "Sector allocation and stock-level purchases/sales need comparable official AMC portfolio scope; industry totals are not substitutes.",
    "swp-stp":
      "Separately reported SWP/STP industry statistics unavailable; no redemption or switch proxies.",
  };
  return {
    rows: [],
    detail: reasons[id] ?? "Source parser not yet certified",
    hash: "",
  };
}

async function pdfPages(url: string) {
  const bytes = await (await get(url)).arrayBuffer();
  if (bytes.byteLength > 4_000_000)
    throw new Error("Official PDF exceeds safe size");
  const { getDocumentProxy, extractText } = await import("unpdf");
  const doc = await getDocumentProxy(new Uint8Array(bytes));
  try {
    if (doc.numPages > 30)
      throw new Error("Official PDF needs bounded extraction review");
    const result = await extractText(doc, { mergePages: false });
    return result.text;
  } finally {
    await doc.loadingTask.destroy();
  }
}
