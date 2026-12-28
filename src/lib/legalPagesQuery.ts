import { supabase } from "@/integrations/supabase/client";
// Same query the Legal page uses, prefetched so the full documents are in the first HTML response.
export const legalPagesQuery = {
  queryKey: ["legal-pages"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("legal_pages")
      .select("slug, title, body, updated_at, last_reviewed_on")
      .order("slug");
    if (error) throw error;
    return data ?? [];
  },
};
