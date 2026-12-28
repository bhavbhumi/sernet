import { supabase } from "@/integrations/supabase/client";

/** Private bucket links are signed only when the document's publication policy permits access. */
export async function supportFileUrl(url: string): Promise<string> {
  const base = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/support-documents/`;
  if (!url.startsWith(base)) return url;
  const path = decodeURIComponent(url.slice(base.length).split("?")[0] ?? "");
  const { data, error } = await supabase.storage
    .from("support-documents")
    .createSignedUrl(path, 300);
  if (error) throw error;
  return data.signedUrl;
}
