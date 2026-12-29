import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { MacroObservation } from "./macroDashboard";

export async function readMarketsDashboard(): Promise<MacroObservation[]> {
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  if (!key || !url)
    throw new Error("Markets dashboard configuration unavailable");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (
          key.startsWith("sb_") &&
          headers.get("Authorization") === `Bearer ${key}`
        )
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  // Reserve 64 metric slots × 24 periods so new dashboard coverage cannot
  // silently truncate later metrics. Page beneath the Data API response cap.
  const maxRows = 64 * 24;
  const data = [];
  let offset = 0;
  while (offset < maxRows) {
    const { data: page, error } = await client
      .from("markets_dashboard_history")
      .select(
        "metric,period_end,period_label,value,unit,release_date,source_name,source_url,note,verified_on",
      )
      .order("metric")
      .order("period_end")
      .order("id")
      .range(offset, Math.min(offset + 199, maxRows - 1));
    if (error)
      throw new Error("Verified Markets figures are temporarily unavailable");
    if (!page?.length) break;
    data.push(...page);
    offset += page.length;
  }
  return (data ?? []).flatMap((row) =>
    row.metric &&
    row.period_end &&
    row.period_label &&
    row.value !== null &&
    row.unit &&
    row.release_date &&
    row.source_name &&
    row.source_url &&
    row.verified_on
      ? [
          {
            ...row,
            metric: row.metric,
            period_end: row.period_end,
            period_label: row.period_label,
            value: Number(row.value),
            unit: row.unit,
            release_date: row.release_date,
            source_name: row.source_name,
            source_url: row.source_url,
            note: row.note ?? "",
            verified_on: row.verified_on,
          },
        ]
      : [],
  );
}
