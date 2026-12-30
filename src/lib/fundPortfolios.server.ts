import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { amcHistorySchema } from "./fundPortfolios";

/** One database aggregation: one AMC sample, three months, no raw scheme payloads. */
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
  const { data, error } = await db.rpc("dashboard_fund_amc_history", {
    requested_amc: requestedScheme.slice(0, 100),
  });
  if (error)
    throw new Error("Verified fund portfolio history temporarily unavailable");
  return amcHistorySchema.parse(data);
}
