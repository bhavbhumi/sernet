import { supabase } from "@/integrations/supabase/client";
import { notFound } from "@tanstack/react-router";
import {
  MEDIA_GROUPS,
  typeFromSlug,
  mediaGroupOf,
  type MediaGroup,
} from "@/lib/insightsTaxonomy";
import { isSifReadingOrder } from "@/lib/sifPlaybook";
import {
  formatFromGroups,
  summariseCollectionFormats,
  type CollectionFormat,
  type CollectionKind,
} from "@/lib/insightCollections";
import { validInsightsDate } from "@/lib/insightsCalendar";
import { storyVersions, type CompanionVersion } from "@/lib/insightsCompanions";
import { publishedArticles } from "@/lib/publicArticles";

export const INSIGHTS_PAGE_SIZE = 12;
export type InsightsSearch = {
  tab?: string;
  category?: string;
  sub?: string;
  tag?: string;
  format?: string;
  page?: string | number;
  q?: string;
  kind?: string;
  date?: string;
  view?: string;
};
export type InsightsCollection = {
  id: string;
  slug: string;
  title: string;
  description: string;
  kind: CollectionKind;
  post_type: string | null;
  category: string | null;
  sub_category: string | null;
  cover_url: string | null;
  learning_path?: string | null;
  estimated_learning_time?: string | null;
  prerequisites?: string | null;
  learning_outcomes?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  related_publication_ids?: string[];
  matchingTitle?: string;
  matchingArticleId?: string;
  format: CollectionFormat | null;
  availableFormats: MediaGroup[];
  parts: number;
};
export type InsightsPost = {
  id: string;
  title: string;
  excerpt: string | null;
  category: string;
  sub_category: string | null;
  tags: string[];
  post_type: string | null;
  content_type: string;
  thumbnail_url: string | null;
  media_url: string | null;
  media_kind: string | null;
  is_featured: boolean | null;
  item_date: string | null;
  published_at: string | null;
  updated_at: string | null;
  read_time: string | null;
  collection_id: string | null;
  collection_part: number | null;
  topic_number?: number | null;
  topic_title?: string | null;
  lesson_number?: number | null;
  lesson_title?: string | null;
  collection: { slug: string; title: string; kind: CollectionKind } | null;
  companions?: CompanionVersion[];
};
const COLUMNS =
  "id,title,excerpt,category,sub_category,tags,post_type,content_type,thumbnail_url,media_url,media_kind,is_featured,item_date,published_at,updated_at,read_time,collection_id,collection_part,topic_number,topic_title,lesson_number,lesson_title,collection:content_collections(slug,title,kind)";
const STORY_COLUMNS =
  "id,title,excerpt,category,sub_category,tags,post_type,content_type,thumbnail_url,media_url,media_kind,is_featured,item_date,published_at,updated_at,read_time,collection_id,collection_part,topic_number,topic_title,lesson_number,lesson_title,collection,companions";
const COLLECTION_COLUMNS =
  "id,slug,title,description,kind,post_type,category,sub_category,cover_url,related_publication_ids,learning_path,estimated_learning_time,prerequisites,learning_outcomes,meta_title,meta_description";
type CollectionRow = Omit<
  InsightsCollection,
  "parts" | "format" | "availableFormats"
>;

export function validateInsightsSearch(
  raw: Record<string, unknown>,
): InsightsSearch {
  const out: InsightsSearch = {};
  for (const key of [
    "tab",
    "category",
    "sub",
    "tag",
    "format",
    "page",
    "q",
    "kind",
    "date",
    "view",
  ] as const) {
    const value = raw[key];
    if (key === "page") {
      if (typeof value === "string" || typeof value === "number")
        out.page = insightsPageNumber(value);
    } else if (typeof value === "string" && value) out[key] = value;
  }
  if (
    out.kind &&
    !["course", "collection", "series", "article"].includes(out.kind)
  )
    delete out.kind;
  if (out.date && !validInsightsDate(out.date)) delete out.date;
  if (out.view !== "picks") delete out.view;
  return out;
}

export function insightsPageNumber(value?: string | number) {
  const page = Number(value ?? 1);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function insightsPagePath(
  search: InsightsSearch,
  page = insightsPageNumber(search.page),
) {
  const params = new URLSearchParams();
  for (const key of [
    "tab",
    "category",
    "sub",
    "tag",
    "format",
    "q",
    "kind",
    "date",
    "view",
  ] as const) {
    const value = search[key];
    if (value && value !== "All" && !(key === "tab" && value === "all"))
      params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  return `/insights${params.size ? `?${params}` : ""}`;
}

async function loadCollectionStats(collectionId: string) {
  const { data, error } = await supabase
    .from("content_story_collection_public_stats")
    .select("parts,has_read,has_watch,has_listen")
    .eq("collection_id", collectionId)
    .maybeSingle();
  if (error) throw error;
  const availableFormats = (
    [
      data?.has_read ? "Read" : null,
      data?.has_watch ? "Watch" : null,
      data?.has_listen ? "Listen" : null,
    ] as const
  ).filter((group): group is MediaGroup => group !== null);
  return {
    parts: data?.parts ?? 0,
    format: formatFromGroups([...availableFormats]),
    availableFormats: [...availableFormats],
  };
}

async function loadCollectionCards(
  search: InsightsSearch,
  page: number,
  format: string,
  type: string,
  category: string | null,
): Promise<InsightsCollection[]> {
  // Search and tag views intentionally surface matching lessons directly.
  if (
    page !== 1 ||
    search.kind === "article" ||
    (!search.date && (search.tag || search.q?.trim()))
  )
    return [];
  let query = supabase
    .from("content_collections")
    .select(COLLECTION_COLUMNS)
    .eq("status", "published");
  if (search.kind) query = query.eq("kind", search.kind);
  if (type !== "All")
    query = query.or(
      `post_type.eq."${type.replace(/["\\]/g, "")}",post_type.is.null`,
    );
  if (category)
    query = query.or(
      `category.eq."${category.replace(/["\\]/g, "")}",category.is.null`,
    );
  if (search.sub && search.sub !== "All")
    query = query.or(
      `sub_category.eq."${search.sub.replace(/["\\]/g, "")}",sub_category.is.null`,
    );
  const { data, error } = await query.order("title");
  if (error) throw error;

  const dates = search.date
    ? await insightsCalendarQueryOptions(
        search,
        search.date.slice(0, 7),
      ).queryFn()
    : [];
  const cards = await Promise.all(
    (data ?? []).map(async (row) => {
      const match = search.date
        ? dates.find(
            (entry) =>
              entry.day === search.date && entry.collection_id === row.id,
          )
        : null;
      if (search.date && !match) return null;
      if (
        (!row.post_type && type !== "All") ||
        (!row.category && category) ||
        (!row.sub_category && search.sub && search.sub !== "All")
      ) {
        let members = publishedArticles(
          supabase
            .from("articles")
            .select("id", { count: "exact", head: true }),
        ).eq("collection_id", row.id);
        if (type !== "All") members = members.eq("post_type", type);
        if (category) members = members.eq("category", category);
        if (search.sub && search.sub !== "All")
          members = members.eq("sub_category", search.sub);
        if (format === "Watch")
          members = members.in("media_kind", ["image", "gif", "video"]);
        else if (format === "Listen")
          members = members.eq("media_kind", "audio");
        else if (format === "Read")
          members = members.or(
            "media_kind.is.null,media_kind.not.in.(image,gif,video,audio)",
          );
        const matchResult = await members;
        if (matchResult.error) throw matchResult.error;
        if (!matchResult.count) return null;
      }
      const stats = await loadCollectionStats(row.id);
      if (stats.parts === 0) return null;
      if (
        format !== "All" &&
        !stats.availableFormats.includes(format as MediaGroup)
      )
        return null;
      return {
        ...(row as CollectionRow),
        ...stats,
        ...(match
          ? {
              matchingTitle: match.matching_title,
              matchingArticleId: match.matching_article_id,
            }
          : {}),
      };
    }),
  );
  return cards.filter((card): card is InsightsCollection => card !== null);
}

async function loadEditorPicks(
  search: InsightsSearch,
  page: number,
  format: string,
  type: string,
  category: string | null,
  sub: string | null,
) {
  if (
    page !== 1 ||
    search.date ||
    (search.kind && search.kind !== "article") ||
    search.tag ||
    search.q?.trim()
  )
    return [];
  let query = publishedArticles(
    supabase.from("insights_story_posts").select(STORY_COLUMNS),
  )
    .eq("is_featured", true)
    .is("collection_id", null);
  if (type !== "All") query = query.eq("post_type", type);
  if (category) query = query.eq("category", category);
  if (sub) query = query.eq("sub_category", sub);
  if (format === "Watch")
    query = query.overlaps("story_kinds", ["image", "gif", "video"]);
  else if (format === "Listen")
    query = query.overlaps("story_kinds", ["audio"]);
  else if (format === "Read")
    query = query.overlaps("story_kinds", ["text", "image_text"]);
  const { data, error } = await query
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("id");
  if (error) throw error;
  return (data ?? []) as InsightsPost[];
}

export function insightsQueryOptions(search: InsightsSearch) {
  const page = insightsPageNumber(search.page);
  return {
    queryKey: ["insights-page", insightsPagePath(search, page)],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const type = typeFromSlug(search.tab ?? null);
      const format = ["Read", "Watch", "Listen"].includes(search.format ?? "")
        ? search.format!
        : "All";
      const category =
        search.category && search.category !== "All" ? search.category : null;
      const sub = search.sub && search.sub !== "All" ? search.sub : null;
      const directDiscovery =
        Boolean(search.tag || search.q?.trim()) && !search.date;
      let kindIds: string[] = [];
      if (search.kind && search.kind !== "article") {
        const parents = await supabase
          .from("content_collections")
          .select("id")
          .eq("kind", search.kind)
          .eq("status", "published");
        if (parents.error) throw parents.error;
        kindIds = (parents.data ?? []).map((row) => row.id);
      }
      const baseQuery = () => {
        let query = publishedArticles(
          supabase
            .from("insights_story_posts")
            .select(STORY_COLUMNS, { count: "exact" }),
        );
        if (type !== "All") query = query.eq("post_type", type);
        if (format === "Watch")
          query = query.overlaps("story_kinds", ["image", "gif", "video"]);
        else if (format === "Listen")
          query = query.overlaps("story_kinds", ["audio"]);
        else if (format === "Read")
          query = query.overlaps("story_kinds", ["text", "image_text"]);
        return query;
      };
      let query = baseQuery();
      if (search.kind && search.kind !== "article")
        query = query.in(
          "collection_id",
          directDiscovery
            ? kindIds.length
              ? kindIds
              : ["00000000-0000-0000-0000-000000000000"]
            : ["00000000-0000-0000-0000-000000000000"],
        );
      else if (!directDiscovery || search.kind === "article")
        query = query.is("collection_id", null);
      if (!directDiscovery && !search.date)
        query = query.eq("is_featured", false);
      if (search.date) query = query.contains("story_dates", [search.date]);
      if (category) query = query.eq("category", category);
      if (sub) query = query.eq("sub_category", sub);
      if (search.tag) query = query.contains("tags", [search.tag]);
      if (search.q?.trim())
        query = query.ilike(
          "search_text",
          `%${search.q.trim().replace(/[\\%_]/g, "\\$&")}%`,
        );
      const ordered = isSifReadingOrder(search)
        ? query.order("title", { ascending: false })
        : query.order("story_published_at", {
            ascending: false,
            nullsFirst: false,
          });
      const { data, count, error } = await ordered
        .order("id")
        .range((page - 1) * INSIGHTS_PAGE_SIZE, page * INSIGHTS_PAGE_SIZE - 1);
      if (page > 1 && error?.code === "PGRST103") throw notFound();
      if (error) throw error;
      if (count === null) throw new Error("Insights count unavailable");
      if (page > 1 && (page - 1) * INSIGHTS_PAGE_SIZE >= count)
        throw notFound();

      const [collections, editorPicks] = await Promise.all([
        loadCollectionCards(search, page, format, type, category),
        loadEditorPicks(search, page, format, type, category, sub),
      ]);

      // Scan only small facet batches, retaining sets rather than the whole catalogue.
      const categories = new Set<string>();
      const subcategories = new Map<string, Set<string>>();
      const formatSet = new Set<MediaGroup>();
      for (let offset = 0; ;) {
        let facets = publishedArticles(
          supabase
            .from("articles")
            .select("category,sub_category,media_kind", { count: "exact" }),
        );
        if (search.kind === "article")
          facets = facets.is("collection_id", null);
        else if (search.kind)
          facets = facets.in(
            "collection_id",
            kindIds.length ? kindIds : ["00000000-0000-0000-0000-000000000000"],
          );
        if (type !== "All") facets = facets.eq("post_type", type);
        const result = await facets.order("id").range(offset, offset + 999);
        if (result.error) throw result.error;
        for (const row of result.data ?? []) {
          const group = mediaGroupOf(row.media_kind);
          formatSet.add(group);
          if (format === "All" || format === group) {
            categories.add(row.category);
            if (row.sub_category) {
              const options =
                subcategories.get(row.category) ?? new Set<string>();
              options.add(row.sub_category);
              subcategories.set(row.category, options);
            }
          }
        }
        if (!result.data?.length) break;
        offset += result.data.length;
        if (
          result.count !== undefined && result.count !== null
            ? offset >= result.count
            : result.data.length < 1000
        )
          break;
      }
      return {
        posts: (data ?? []) as InsightsPost[],
        collections,
        editorPicks,
        total: count,
        categories: [...categories].sort(),
        subcategories: Object.fromEntries(
          [...subcategories].map(([name, options]) => [
            name,
            [...options].sort(),
          ]),
        ),
        availableFormats: MEDIA_GROUPS.filter((group) => formatSet.has(group)),
        page,
      };
    },
  };
}

export function insightsCollectionQueryOptions(slug: string) {
  return {
    queryKey: ["insight-collection", slug],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw notFound();
      const { data: collection, error } = await supabase
        .from("content_collections")
        .select(COLLECTION_COLUMNS)
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      if (!collection) throw notFound();

      const lessons: InsightsPost[] = [];
      const pageSize = 200;
      for (let offset = 0; ; offset += pageSize) {
        let lessonsQuery = publishedArticles(
          supabase.from("insights_story_posts").select(STORY_COLUMNS),
        ).eq("collection_id", collection.id);
        lessonsQuery =
          collection.kind !== "series"
            ? lessonsQuery
                .order("collection_part", {
                  ascending: false,
                  nullsFirst: false,
                })
                .order("item_date", { ascending: false, nullsFirst: false })
                .order("published_at", { ascending: false, nullsFirst: false })
            : lessonsQuery
                .order("item_date", { ascending: false, nullsFirst: false })
                .order("published_at", { ascending: false, nullsFirst: false });
        const { data, error: lessonsError } = await lessonsQuery
          .order("id")
          .range(offset, offset + pageSize - 1);
        if (lessonsError) throw lessonsError;
        lessons.push(...((data ?? []) as InsightsPost[]));
        if (!data || data.length < pageSize) break;
      }
      const stats = summariseCollectionFormats(
        lessons.flatMap((lesson) =>
          storyVersions(lesson).map((version) => version.media_kind),
        ),
      );
      const relatedIds = collection.related_publication_ids ?? [];
      const related = relatedIds.length
        ? await supabase
            .from("content_collections")
            .select("id,slug,title,kind")
            .in("id", relatedIds)
            .eq("status", "published")
        : { data: [], error: null };
      if (related.error) throw related.error;
      return {
        related: related.data ?? [],
        collection: {
          ...(collection as CollectionRow),
          ...stats,
          parts: lessons.length,
        },
        lessons,
      };
    },
  };
}

export type InsightsCalendarEntry = {
  day: string;
  collection_id: string | null;
  article_count: number;
  matching_title: string;
  matching_article_id: string;
};
export function insightsCalendarQueryOptions(
  search: InsightsSearch,
  month: string,
) {
  const filters = { ...search };
  delete filters.date;
  delete filters.page;
  return {
    queryKey: ["insights-calendar", month, insightsPagePath(filters)],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<InsightsCalendarEntry[]> => {
      if (!/^\d{4}-\d{2}$/.test(month) || !validInsightsDate(`${month}-01`))
        throw new Error("Invalid calendar month");
      const subject = typeFromSlug(search.tab ?? null);
      const { data, error } = await supabase.rpc(
        "insights_story_calendar_entries",
        {
          _month: `${month}-01`,
          _kind: search.kind || undefined,
          _format: MEDIA_GROUPS.includes(search.format as MediaGroup)
            ? search.format
            : undefined,
          _subject: subject === "All" ? undefined : subject,
          _category:
            search.category && search.category !== "All"
              ? search.category
              : undefined,
          _sub: search.sub && search.sub !== "All" ? search.sub : undefined,
          _tag: search.tag || undefined,
          _query: search.q?.trim() || undefined,
        },
      );
      if (error) throw error;
      return data ?? [];
    },
  };
}
