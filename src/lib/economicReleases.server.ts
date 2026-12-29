import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { EconomicRelease } from "./economicReleases";

export async function readUpcomingEconomicReleases(): Promise<
  EconomicRelease[]
> {
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  if (!key || !url)
    throw new Error("Economic release configuration unavailable");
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
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await client
    .from("economic_events")
    .select("id,event_date,event_time,event_name,country,category")
    .eq("status", "published")
    .gte("event_date", today)
    .order("event_date")
    .order("id")
    .limit(2);
  if (error)
    throw new Error("Economic release dates are temporarily unavailable");
  return data ?? [];
}
