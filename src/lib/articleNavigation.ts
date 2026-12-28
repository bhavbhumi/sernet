import { supabase } from "@/integrations/supabase/client";
import { type CollectionKind } from "@/lib/insightCollections";
import { publishedArticles } from "@/lib/publicArticles";

export interface ArticleCollectionLesson {
  id: string;
  title: string;
  content_type: string;
  collection_part: number | null;
  topic_number?: number | null;
  topic_title?: string | null;
  lesson_number?: number | null;
  lesson_title?: string | null;
}

export interface ArticleCollectionNavigation {
  collection: {
    id: string;
    slug: string;
    title: string;
    kind: CollectionKind;
  };
  lessons: ArticleCollectionLesson[];
}

export function courseNavigationFor(
  articleId: string,
  lessons: ArticleCollectionLesson[],
) {
  const currentIndex = lessons.findIndex((lesson) => lesson.id === articleId);
  const current = currentIndex >= 0 ? lessons[currentIndex] : undefined;
  return {
    currentPart: current?.collection_part ?? null,
    position: currentIndex >= 0 ? currentIndex + 1 : null,
    totalParts: lessons.length,
    previous: currentIndex > 0 ? (lessons[currentIndex - 1] ?? null) : null,
    next: currentIndex >= 0 ? (lessons[currentIndex + 1] ?? null) : null,
  };
}

export function articleCollectionNavigationQueryOptions(
  collectionId: string | null,
) {
  return {
    queryKey: ["article-collection-navigation", collectionId],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<ArticleCollectionNavigation | null> => {
      if (!collectionId) return null;
      const { data: collection, error } = await supabase
        .from("content_collections")
        .select("id,slug,title,kind")
        .eq("id", collectionId)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      if (!collection) return null;
      const kind = collection.kind;
      if (kind !== "course" && kind !== "collection" && kind !== "series")
        return null;
      if (kind === "series")
        return { collection: { ...collection, kind }, lessons: [] };

      const { data: lessons, error: lessonsError } = await publishedArticles(
        supabase
          .from("insights_story_posts")
          .select(
            "id,title,content_type,collection_part,topic_number,topic_title,lesson_number,lesson_title",
          ),
      )
        .eq("collection_id", collectionId)
        .order("topic_number", { ascending: true, nullsFirst: false })
        .order("collection_part", { ascending: true, nullsFirst: false })
        .order("id");
      if (lessonsError) throw lessonsError;
      return {
        collection: { ...collection, kind },
        lessons: (lessons ?? []) as ArticleCollectionLesson[],
      };
    },
  };
}
