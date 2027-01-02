import type { ToolkitAssistanceInput } from "./toolkitAssistance";
import {
  normalizeToolkitEmail,
  normalizeToolkitPhone,
} from "./toolkitAssistance";

export async function submitToolkitAssistance(input: ToolkitAssistanceInput) {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  const { data: toolkit, error: toolkitError } = await supabaseAdmin
    .from("toolkits")
    .select("id,title,slug")
    .eq("slug", input.toolkitSlug)
    .eq("status", "published")
    .maybeSingle();
  if (toolkitError)
    throw new Error("Assistance requests are temporarily unavailable");
  if (!toolkit) throw new Error("This toolkit is no longer available");

  const email = normalizeToolkitEmail(input.email);
  const phone = normalizeToolkitPhone(input.phone);
  const phoneVariants = [...new Set([input.phone.trim(), phone])];
  const [emailMatch, phoneMatch] = await Promise.all([
    supabaseAdmin
      .from("leads")
      .select("id")
      .ilike("email", email)
      .limit(1)
      .maybeSingle(),
    supabaseAdmin
      .from("leads")
      .select("id")
      .in("phone", phoneVariants)
      .limit(1)
      .maybeSingle(),
  ]);
  if (emailMatch.error || phoneMatch.error)
    throw new Error("Assistance requests are temporarily unavailable");
  const duplicateOf = emailMatch.data?.id ?? phoneMatch.data?.id ?? null;
  const now = new Date().toISOString();
  const context = {
    toolkit_id: toolkit.id,
    toolkit_title: toolkit.title,
    toolkit_slug: toolkit.slug,
    submission_source: "toolkits",
    service_interest: input.serviceInterest,
    submitted_at: now,
    consent: {
      granted: true,
      text: "I agree to be contacted by SERNET about this toolkit and the selected service interest.",
      timestamp: now,
    },
    attribution: input.attribution ?? {},
    ...(duplicateOf ? { duplicate_of: duplicateOf } : {}),
  };
  const { error } = await supabaseAdmin.from("leads").insert({
    name: input.name.trim(),
    email,
    phone,
    source: "website",
    lead_type: "toolkit_assistance",
    status: "new",
    context,
    notes: null,
    assigned_to: null,
    qualification_status: duplicateOf ? "duplicate" : "unreviewed",
    contact_permission: "permitted",
    handoff_status: "marketing",
    handoff_at: null,
  });
  if (error)
    throw new Error("Your request could not be submitted. Please try again.");
  return { ok: true as const };
}
