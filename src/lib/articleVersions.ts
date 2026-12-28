import { supabase } from "@/integrations/supabase/client";
import { publishedArticles } from "./publicArticles";

/** Only the explicit root and its published companions, never title matches or drafts. */
export function articleVersionsQueryOptions(rootId: string) {
  return {
    queryKey: ["article-versions", rootId],
    queryFn: async () => {
      if (!/^[0-9a-f-]{36}$/i.test(rootId)) return [];
      const { data, error } = await publishedArticles(
        supabase.from("articles").select("*"),
      )
        .or(`id.eq.${rootId},companion_of.eq.${rootId}`)
        .order("created_at")
        .limit(12);
      if (error) throw error;
      return data ?? [];
    },
  };
}
