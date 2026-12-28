import { supabase } from "@/integrations/supabase/client";
import { POST_TYPES } from "./insightsTaxonomy";
import { publishedArticles } from "./publicArticles";
import type { InsightsPost } from "./insightsPosts";
import { companionVersions } from "./insightsCompanions";

type HomeStory = {
  id: string;
  post_type: string | null;
  is_featured: boolean | null;
  story_published_at: string | null;
};

/** Keep editorial variety, with curated stories ahead of newer uncurated stories. */
export function selectHomeStories<T extends HomeStory>(stories: T[]): T[] {
  const seen = new Set<string>();
  return [...stories]
    .sort(
      (a, b) =>
        Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) ||
        (b.story_published_at ?? "").localeCompare(
          a.story_published_at ?? "",
        ) ||
        a.id.localeCompare(b.id),
    )
    .filter((story) => {
      if (!story.post_type || seen.has(story.post_type)) return false;
      seen.add(story.post_type);
      return true;
    })
    .slice(0, 3);
}

export function homeInsightsQueryOptions() {
  return {
    queryKey: ["home-insights-stories-v1"],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<InsightsPost[]> => {
      // One bounded candidate per editorial subject avoids a busy subject hiding the others.
      const candidates = await Promise.all(
        POST_TYPES.map(async (subject) => {
          const { data, error } = await publishedArticles(
            supabase
              .from("insights_story_posts")
              .select(
                "id,title,excerpt,category,sub_category,tags,post_type,content_type,thumbnail_url,media_url,media_kind,is_featured,item_date,published_at,updated_at,read_time,collection_id,collection_part,collection,companions,story_published_at",
              ),
          )
            .is("collection_id", null)
            .eq("post_type", subject)
            .order("is_featured", { ascending: false, nullsFirst: false })
            .order("story_published_at", {
              ascending: false,
              nullsFirst: false,
            })
            .order("id")
            .limit(1);
          if (error) throw error;
          return (data ?? []).flatMap((row) =>
            row.id && row.title && row.category && row.content_type
              ? [
                  {
                    ...row,
                    id: row.id,
                    title: row.title,
                    category: row.category,
                    content_type: row.content_type,
                    tags: row.tags ?? [],
                    collection: null,
                    companions: companionVersions(row.companions),
                  },
                ]
              : [],
          );
        }),
      );
      return selectHomeStories(candidates.flat());
    },
  };
}
