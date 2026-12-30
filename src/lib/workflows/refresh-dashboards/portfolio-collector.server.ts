import { CFB, read, utils } from "@e965/xlsx";
import { parsePortfolioSheet } from "@/lib/fundPortfolioParser";
import type { FundPortfolio } from "@/lib/fundPortfolios";
import type { Json } from "@/integrations/supabase/types";

const sources = [
  {
    amc: "DSP",
    page: "https://www.dspim.com/mandatory-disclosures/portfolio-disclosures",
    host: "www.dspim.com",
    sheets: ["FLEXICAP", "LARGE", "MIDCAP", "SMALLCAP", "TIGER"],
  },
  {
    amc: "PPFAS",
    page: "https://amc.ppfas.com/downloads/portfolio-disclosure/",
    host: "amc.ppfas.com",
    sheets: ["PPFCF"],
  },
] as const;

async function fetchOfficial(url: string, host: string) {
  const parsed = new URL(url);
  if (
    parsed.protocol !== "https:" ||
    parsed.hostname !== host ||
    parsed.username ||
    parsed.password ||
    parsed.port !== ""
  )
    throw new Error("Unapproved official portfolio URL");
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    redirect: "error",
  });
  if (!response.ok)
    throw new Error(
      `Official portfolio source returned HTTP ${response.status}`,
    );
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Official portfolio response is empty");
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 8_000_000) {
      await reader.cancel();
      throw new Error("Portfolio download exceeds safe size");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

/** Check ZIP directory sizes before inflation; never write archive paths to disk. */
export function equityWorkbook(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let entries = 0;
  let size = 0;
  for (let i = 0; i + 46 <= bytes.length; i++) {
    if (view.getUint32(i, true) !== 0x02014b50) continue;
    entries++;
    size += view.getUint32(i + 24, true);
    if (entries > 12 || size > 8_000_000)
      throw new Error("Portfolio archive exceeds safe extraction size");
    i +=
      45 +
      view.getUint16(i + 28, true) +
      view.getUint16(i + 30, true) +
      view.getUint16(i + 32, true);
  }
  if (!entries) throw new Error("Portfolio ZIP directory missing");
  const zip = CFB.read(bytes, { type: "array" });
  const candidates = (
    zip.FileIndex as { name: string; content?: Uint8Array }[]
  ).filter((f) => /Equity.*\.xlsx$/i.test(f.name));
  if (candidates.length !== 1 || !candidates[0]?.content)
    throw new Error("Equity workbook missing or ambiguous");
  return candidates[0].content;
}

/** Fixed six-scheme scope; a partial sample never becomes an industry aggregate. */
export async function collectPortfolios(runId: string) {
  const { supabaseAdmin: db } =
    await import("@/integrations/supabase/client.server");
  const { data: prior, error: priorError } = await db
    .from("dashboard_collection_batches")
    .select("status,inserted,skipped,held,detail")
    .eq("run_id", runId)
    .eq("source_id", "fund-portfolios")
    .maybeSingle();
  if (priorError) throw priorError;
  if (prior) return { sourceId: "fund-portfolios", ...prior };
  const today = new Date().toISOString().slice(0, 10);
  let inserted = 0,
    skipped = 0,
    held = 0;
  const failures: string[] = [];
  for (const source of sources) {
    try {
      const html = new TextDecoder().decode(
        await fetchOfficial(source.page, source.host),
      );
      const links = [...html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map(
        (m) => new URL(m[1].replace(/&amp;/g, "&"), source.page).href,
      );
      const dated = links
        .flatMap((url) => {
          if (new URL(url).hostname !== source.host) return [];
          const match =
            source.amc === "DSP"
              ? /dsp-monthend-portfolio-as-on-(\d{1,2})-([a-z]+)-(\d{4})\.zip/i.exec(
                  url,
                )
              : /PPFCF_PPFAS_Monthly_Portfolio_Report_([a-z]+)_(\d{1,2})_(\d{4})\.xlsx/i.exec(
                  url,
                );
          if (!match) return [];
          const date = new Date(
            `${source.amc === "DSP" ? match[2] : match[1]} ${source.amc === "DSP" ? match[1] : match[2]}, ${match[3]} UTC`,
          );
          if (Number.isNaN(date.getTime())) return [];
          const period = date.toISOString().slice(0, 10);
          const next = new Date(date);
          next.setUTCDate(next.getUTCDate() + 1);
          return period < today && next.getUTCDate() === 1
            ? [{ url, period }]
            : [];
        })
        .sort((a, b) => b.period.localeCompare(a.period));
      const latest = dated[0];
      if (!latest) throw new Error("No completed month-end disclosure found");
      const download = await fetchOfficial(latest.url, source.host);
      const workbookBytes =
        source.amc === "DSP" ? equityWorkbook(download) : download;
      const book = read(workbookBytes, {
        type: "array",
        cellFormula: false,
        cellHTML: false,
      });
      for (const sheet of source.sheets) {
        const data = book.Sheets[sheet];
        if (!data) throw new Error(`Required scheme sheet missing: ${sheet}`);
        const parsed = parsePortfolioSheet(
          utils.sheet_to_json(data, { header: 1, defval: null }),
          latest.period,
        );
        const snapshot: FundPortfolio = {
          amc: source.amc,
          scheme_key: `${source.amc}-${sheet}`.toLowerCase(),
          scheme_name: parsed.schemeName,
          period_end: latest.period,
          source_url: latest.url.split("?")[0],
          source_name: `${source.amc} Mutual Fund · monthly portfolio disclosure`,
          published_on: null,
          verified_on: today,
          note: "Complete domestic equity section, including disclosed arbitrage holdings where present; duplicate ISIN lots are combined. Source NAV fractions converted to percent. Published rounded zero weights remain zero; foreign equities, debt, cash and derivatives are excluded. Quantity changes are unadjusted for corporate actions and are not gross trades. Publication date not independently established.",
          holdings: parsed.holdings,
        };
        const { data: old, error: oldError } = await db
          .from("dashboard_fund_portfolios")
          .select("holdings,source_url")
          .eq("scheme_key", snapshot.scheme_key)
          .eq("period_end", snapshot.period_end)
          .maybeSingle();
        if (oldError) throw oldError;
        if (old) {
          // Ignore row order; never overwrite an official revision without review.
          const canonical = (h: Json) =>
            JSON.stringify(
              (h as unknown as FundPortfolio["holdings"])
                .map((r) => ({
                  isin: r.isin,
                  name: r.name,
                  sector: r.sector,
                  quantity: r.quantity,
                  weight: r.weight,
                }))
                .sort((a, b) => a.isin.localeCompare(b.isin)),
            );
          if (
            canonical(old.holdings) ===
              canonical(snapshot.holdings as unknown as Json) &&
            old.source_url === snapshot.source_url
          )
            skipped++;
          else {
            const { error } = await db
              .from("dashboard_fund_portfolio_candidates")
              .upsert(
                {
                  scheme_key: snapshot.scheme_key,
                  period_end: snapshot.period_end,
                  old_snapshot: old as unknown as NonNullable<Json>,
                  proposed_snapshot: snapshot as unknown as NonNullable<Json>,
                  source_url: snapshot.source_url,
                },
                {
                  onConflict: "scheme_key,period_end,source_url",
                  ignoreDuplicates: true,
                },
              );
            if (error) throw error;
            held++;
          }
        } else {
          const { error } = await db.from("dashboard_fund_portfolios").insert({
            ...snapshot,
            holdings: snapshot.holdings as unknown as NonNullable<Json>,
          });
          if (error) throw error;
          inserted++;
        }
      }
    } catch (error) {
      failures.push(
        `${source.amc}: ${error instanceof Error ? error.message : "source unavailable"}`,
      );
    }
  }
  const status = failures.length ? "partial" : held ? "review" : "reconciled";
  const detail =
    `Six-scheme DSP/PPFAS sample only. ${inserted} new snapshots, ${skipped} unchanged, ${held} revisions held. Domestic equity quantities and NAV weights; not gross trades, corporate-action-adjusted trades or industry-wide totals. ${failures.join("; ")}`.slice(
      0,
      2500,
    );
  const { error: batchError } = await db
    .from("dashboard_collection_batches")
    .upsert({
      run_id: runId,
      source_id: "fund-portfolios",
      status,
      inserted,
      skipped,
      held,
      detail,
    });
  if (batchError) throw batchError;
  const { error: stateError } = await db
    .from("dashboard_collection_sources")
    .update({ status, detail, checked_at: new Date().toISOString() })
    .eq("id", "fund-portfolios");
  if (stateError) throw stateError;
  return {
    sourceId: "fund-portfolios",
    status,
    inserted,
    skipped,
    held,
    detail,
  };
}
