import { z } from "zod";

/** Callers choose a document, never a storage path; only its stored published file is signed. */
export async function publishedSupportFile(id: string): Promise<string | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("support_documents")
    .select("file_url")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  if (!data?.file_url) return null;
  const prefix = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/support-documents/`;
  if (!data.file_url.startsWith(prefix)) return null;
  const path = decodeURIComponent(
    data.file_url.slice(prefix.length).split("?")[0] ?? "",
  );
  if (!path || path.split("/").some((segment) => segment === "..")) return null;
  const signed = await supabaseAdmin.storage
    .from("support-documents")
    .createSignedUrl(path, 60);
  if (signed.error) throw signed.error;
  return signed.data.signedUrl;
}
