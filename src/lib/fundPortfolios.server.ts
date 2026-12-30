import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { EquityHolding, FundPortfolio } from "./fundPortfolios";

/** Public, verified-only reads; load one scheme, never the entire holdings catalogue. */
export async function readFundPortfolios(requestedScheme: string) {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Fund portfolio configuration unavailable");
  const db = createClient<Database>(url, key, {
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
  const { data: catalog, error: catalogError } = await db
    .from("dashboard_fund_portfolio_catalog")
    .select(
      "scheme_key,scheme_name,amc,first_period,latest_period,observations",
    )
    .order("amc")
    .order("scheme_key")
    .limit(100);
  if (catalogError)
    throw new Error("Verified portfolio catalogue temporarily unavailable");
  const schemes = (catalog ?? []).flatMap((s) =>
    s.scheme_key && s.scheme_name && s.amc
      ? [
          {
            ...s,
            scheme_key: s.scheme_key,
            scheme_name: s.scheme_name,
            amc: s.amc,
          },
        ]
      : [],
  );
  const selected =
    schemes.find((s) => s.scheme_key === requestedScheme) ?? schemes[0];
  if (!selected)
    return { schemes, selected: "", snapshots: [] as FundPortfolio[] };
  const { data, error } = await db
    .from("dashboard_fund_portfolios")
    .select(
      "scheme_key,scheme_name,amc,period_end,source_url,source_name,published_on,verified_on,note,holdings",
    )
    .eq("scheme_key", selected.scheme_key)
    .order("period_end", { ascending: false })
    .limit(24);
  if (error)
    throw new Error("Verified fund portfolio history temporarily unavailable");
  const snapshots: FundPortfolio[] = (data ?? []).map((row) => ({
    ...row,
    holdings: row.holdings as unknown as EquityHolding[],
  }));
  return { schemes, selected: selected.scheme_key, snapshots };
}
