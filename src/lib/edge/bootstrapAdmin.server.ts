import { serverEnv } from "./env.server";
import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "./adminAuth.server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-admin-key, x-workflow-secret, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export const handle = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const __deny = await requireAdmin(req, corsHeaders, "super_admin");
    if (__deny) return __deny;

    const supabaseAdmin = createClient(
      serverEnv("SUPABASE_URL")!,
      serverEnv("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Check if any admin already exists — if so, reject
    const { data: existingAdmins, error: checkError } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .limit(1);

    if (checkError) throw checkError;

    if (existingAdmins && existingAdmins.length > 0) {
      return new Response(
        JSON.stringify({ error: "Admin already exists. Setup is locked." }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const { email, password, name } = await req.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email and password are required." }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Create the user via admin API (auto-confirmed)
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name: name || "Super Admin" },
      });

    if (authError) throw authError;

    // Grant super_admin role
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: authData.user.id, role: "super_admin" });

    if (roleError) throw roleError;

    // Audit log
    await supabaseAdmin.from("audit_logs").insert({
      action: "signup",
      entity_type: "user_roles",
      entity_id: authData.user.id,
      user_id: authData.user.id,
      user_email: email,
      source: "edge_function",
      ip_address:
        req.headers.get("x-forwarded-for") ||
        req.headers.get("cf-connecting-ip") ||
        "unknown",
      user_agent: req.headers.get("user-agent") || "",
      details: { role: "super_admin", name: name || "Super Admin" },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Super admin created successfully.",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    console.error("bootstrap-admin error:", err);
    return new Response(
      JSON.stringify({ error: "Failed to create admin. Check function logs." }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
};
