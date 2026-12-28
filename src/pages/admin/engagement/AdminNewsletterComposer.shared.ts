import { supabase } from "@/integrations/supabase/client";

import { eligibleSubscriber } from "@/lib/newsletterConsent";

export async function loadEligibleRecipients(targets: string[]) {
  const out: {
    email: string;
    first_name: string | null;
    last_name: string | null;
  }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .select(
        "email, first_name, last_name, preferences, status, unsubscribed_at",
      )
      .eq("status", "active")
      .is("unsubscribed_at", null)
      .order("email")
      .range(from, from + 999);
    if (error) throw error;
    for (const row of data || []) {
      if (!eligibleSubscriber(row, targets)) continue;
      out.push({
        email: row.email,
        first_name: row.first_name,
        last_name: row.last_name,
      });
    }
    if (!data || data.length < 1000) break;
  }
  return out;
}
