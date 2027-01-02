import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Toolkit } from "./toolkits";
import {
  privateToolkitCoverPath,
  toolkitCoverUrl,
  TOOLKIT_PRIVATE_BUCKET,
} from "./toolkitStorage";

function createPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Toolkit configuration unavailable");
  return createClient<Database>(url, key, {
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
}

const toolkitColumns =
  "id,slug,title,short_description,category_id,cover_url,intended_audience,status,is_featured,published_at,updated_at,current_version_id";

export async function readPublicToolkits(slug?: string): Promise<Toolkit[]> {
  const client = createPublicClient();
  let query = client
    .from("toolkits")
    .select(toolkitColumns)
    .eq("status", "published");
  if (slug) query = query.eq("slug", slug);
  const { data: rows, error } = await query
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("id");
  if (error) throw new Error("Toolkits are temporarily unavailable");
  if (!rows?.length) return [];

  const currentVersionIds = rows.flatMap((row) =>
    row.current_version_id ? [row.current_version_id] : [],
  );
  const categoryPromise = client
    .from("toolkit_categories")
    .select("id,name,slug")
    .eq("is_active", true);
  const versionPromise = currentVersionIds.length
    ? client
        .from("toolkit_versions")
        .select("id,version_number,file_type,file_name,file_size_bytes")
        .in("id", currentVersionIds)
    : Promise.resolve({ data: [], error: null });
  const [
    { data: categories, error: categoryError },
    { data: versions, error: versionError },
  ] = await Promise.all([categoryPromise, versionPromise]);
  if (categoryError || versionError)
    throw new Error("Toolkits are temporarily unavailable");

  const categoryMap = new Map(
    (categories ?? []).map((category) => [category.id, category]),
  );
  const versionMap = new Map(
    (versions ?? []).map((version) => [version.id, version]),
  );
  return rows.flatMap((row) => {
    const category = categoryMap.get(row.category_id);
    const version = row.current_version_id
      ? versionMap.get(row.current_version_id)
      : undefined;
    if (!category || !version) return [];
    return [
      {
        id: row.id,
        slug: row.slug,
        title: row.title,
        short_description: row.short_description,
        cover_url: toolkitCoverUrl(row.slug, row.cover_url),
        intended_audience: row.intended_audience,
        status: row.status,
        is_featured: row.is_featured,
        published_at: row.published_at,
        updated_at: row.updated_at,
        category,
        version,
      },
    ];
  });
}

export async function readPublishedToolkitFile(slug: string, cover = false) {
  const client = createPublicClient();
  const { data: toolkit, error } = await client
    .from("toolkits")
    .select("id,current_version_id,cover_url")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error("Toolkit file is temporarily unavailable");
  if (!toolkit?.current_version_id) return null;
  const { data: version, error: versionError } = await client
    .from("toolkit_versions")
    .select("storage_bucket,file_path,file_name,file_type,file_size_bytes")
    .eq("id", toolkit.current_version_id)
    .eq("toolkit_id", toolkit.id)
    .maybeSingle();
  if (versionError) throw new Error("Toolkit file is temporarily unavailable");
  if (!version) return null;
  return cover ? coverFile(toolkit.cover_url) : version;
}

function coverFile(value: string | null) {
  const path = privateToolkitCoverPath(value);
  if (!path) return null;
  const extension = path.split(".").pop()?.toLowerCase();
  const types: Record<string, string> = {
    webp: "image/webp",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
  };
  const type = types[extension ?? ""];
  if (!type) return null;
  return {
    storage_bucket: TOOLKIT_PRIVATE_BUCKET,
    file_path: path,
    file_name: path.split("/").pop() ?? "cover",
    file_type: type,
    file_size_bytes: null,
  };
}

/** Called only after the delivery handler's requireAdmin check. */
export async function readAdminToolkitFile(
  slug: string,
  versionId: string | null,
  cover: boolean,
) {
  if (!versionId) return null;
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  const { data: toolkit, error } = await supabaseAdmin
    .from("toolkits")
    .select("id,cover_url")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Toolkit unavailable");
  if (!toolkit) return null;
  const { data: version, error: versionError } = await supabaseAdmin
    .from("toolkit_versions")
    .select("storage_bucket,file_path,file_name,file_type,file_size_bytes")
    .eq("id", versionId)
    .eq("toolkit_id", toolkit.id)
    .maybeSingle();
  if (versionError) throw new Error("Toolkit version unavailable");
  if (!version) return null;
  return cover ? coverFile(toolkit.cover_url) : version;
}
