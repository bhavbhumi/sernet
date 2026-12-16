import { supabase } from '@/integrations/supabase/client';
import { notFound } from '@tanstack/react-router';
import { MEDIA_GROUPS, typeFromSlug, mediaGroupOf, type MediaGroup } from '@/lib/insightsTaxonomy';
import { isSifReadingOrder } from '@/lib/sifPlaybook';
import { formatFromGroups, summariseCollectionFormats, type CollectionFormat } from '@/lib/insightCollections';

export const INSIGHTS_PAGE_SIZE = 12;
export type InsightsSearch = { tab?: string; category?: string; sub?: string; tag?: string; format?: string; page?: string | number; q?: string };
export type InsightsCollection = {
  id: string; slug: string; title: string; description: string; kind: 'course' | 'collection';
  post_type: string | null; category: string | null; sub_category: string | null; cover_url: string | null;
  format: CollectionFormat | null; availableFormats: MediaGroup[]; parts: number;
};
export type InsightsPost = {
  id: string; title: string; excerpt: string | null; category: string; sub_category: string | null;
  tags: string[]; post_type: string | null; content_type: string; thumbnail_url: string | null;
  media_url: string | null; media_kind: string | null; is_featured: boolean | null; item_date: string | null; published_at: string | null; updated_at: string | null; read_time: string | null;
  collection_id: string | null; collection_part: number | null;
  collection: { slug: string; title: string; kind: 'course' | 'collection' } | null;
};
const COLUMNS = 'id,title,excerpt,category,sub_category,tags,post_type,content_type,thumbnail_url,media_url,media_kind,is_featured,item_date,published_at,updated_at,read_time,collection_id,collection_part,collection:content_collections(slug,title,kind)';
const COLLECTION_COLUMNS = 'id,slug,title,description,kind,post_type,category,sub_category,cover_url';
type CollectionRow = Omit<InsightsCollection, 'parts' | 'format' | 'availableFormats'>;

export function validateInsightsSearch(raw: Record<string, unknown>): InsightsSearch {
  const out: InsightsSearch = {};
  for (const key of ['tab', 'category', 'sub', 'tag', 'format', 'page', 'q'] as const) {
    const value = raw[key];
    if (key === 'page') {
      if (typeof value === 'string' || typeof value === 'number') out.page = insightsPageNumber(value);
    } else if (typeof value === 'string' && value) out[key] = value;
  }
  return out;
}

export function insightsPageNumber(value?: string | number) {
  const page = Number(value ?? 1);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function insightsPagePath(search: InsightsSearch, page = insightsPageNumber(search.page)) {
  const params = new URLSearchParams();
  for (const key of ['tab', 'category', 'sub', 'tag', 'format', 'q'] as const) {
    const value = search[key];
    if (value && value !== 'All' && !(key === 'tab' && value === 'all')) params.set(key, value);
  }
  if (page > 1) params.set('page', String(page));
  return `/insights${params.size ? `?${params}` : ''}`;
}

async function loadCollectionStats(collectionId: string) {
  const { data, error } = await supabase
    .from('content_collection_public_stats')
    .select('parts,has_read,has_watch,has_listen')
    .eq('collection_id', collectionId)
    .maybeSingle();
  if (error) throw error;
  const availableFormats = ([
    data?.has_read ? 'Read' : null,
    data?.has_watch ? 'Watch' : null,
    data?.has_listen ? 'Listen' : null,
  ] as const).filter((group): group is MediaGroup => group !== null);
  return { parts: data?.parts ?? 0, format: formatFromGroups([...availableFormats]), availableFormats: [...availableFormats] };
}

async function loadCollectionCards(search: InsightsSearch, page: number, format: string, type: string, category: string | null): Promise<InsightsCollection[]> {
  // Search and tag views intentionally surface matching lessons directly.
  if (page !== 1 || search.tag || search.q?.trim()) return [];
  let query = supabase.from('content_collections').select(COLLECTION_COLUMNS).eq('status', 'published');
  if (type !== 'All') query = query.eq('post_type', type);
  if (category) query = query.eq('category', category);
  if (search.sub && search.sub !== 'All') query = query.eq('sub_category', search.sub);
  const { data, error } = await query.order('title');
  if (error) throw error;

  const cards = await Promise.all((data ?? []).map(async row => {
    const stats = await loadCollectionStats(row.id);
    if (stats.parts === 0) return null;
    if (format !== 'All' && !stats.availableFormats.includes(format as MediaGroup)) return null;
    return { ...(row as CollectionRow), ...stats };
  }));
  return cards.filter((card): card is InsightsCollection => card !== null);
}

async function loadEditorPicks(search: InsightsSearch, page: number, format: string, type: string, category: string | null, sub: string | null) {
  if (page !== 1 || search.tag || search.q?.trim()) return [];
  let query = supabase.from('articles')
    .select(COLUMNS)
    .eq('status', 'published')
    .eq('is_featured', true)
    .is('collection_id', null);
  if (type !== 'All') query = query.eq('post_type', type);
  if (category) query = query.eq('category', category);
  if (sub) query = query.eq('sub_category', sub);
  if (format === 'Watch') query = query.in('media_kind', ['image', 'gif', 'video']);
  else if (format === 'Listen') query = query.eq('media_kind', 'audio');
  else if (format === 'Read') query = query.or('media_kind.is.null,media_kind.not.in.(image,gif,video,audio)');
  const { data, error } = await query
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('id');
  if (error) throw error;
  return (data ?? []) as InsightsPost[];
}

export function insightsQueryOptions(search: InsightsSearch) {
  const page = insightsPageNumber(search.page);
  return {
    queryKey: ['insights-page', insightsPagePath(search, page)],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const type = typeFromSlug(search.tab ?? null);
      const format = ['Read', 'Watch', 'Listen'].includes(search.format ?? '') ? search.format! : 'All';
      const category = search.category && search.category !== 'All' ? search.category : null;
      const sub = search.sub && search.sub !== 'All' ? search.sub : null;
      const directDiscovery = Boolean(search.tag || search.q?.trim());
      const baseQuery = () => {
        let query = supabase.from('articles').select(COLUMNS, { count: 'exact' }).eq('status', 'published');
        if (type !== 'All') query = query.eq('post_type', type);
        if (format === 'Watch') query = query.in('media_kind', ['image', 'gif', 'video']);
        else if (format === 'Listen') query = query.eq('media_kind', 'audio');
        else if (format === 'Read') query = query.or('media_kind.is.null,media_kind.not.in.(image,gif,video,audio)');
        return query;
      };
      let query = baseQuery();
      if (!directDiscovery) query = query.is('collection_id', null).eq('is_featured', false);
      if (category) query = query.eq('category', category);
      if (sub) query = query.eq('sub_category', sub);
      if (search.tag) query = query.contains('tags', [search.tag]);
      if (search.q?.trim()) query = query.ilike('search_text', `%${search.q.trim().replace(/[\\%_]/g, '\\$&')}%`);
      const ordered = isSifReadingOrder(search)
        ? query.order('title', { ascending: false })
        : query.order('published_at', { ascending: false, nullsFirst: false });
      const { data, count, error } = await ordered.order('id')
        .range((page - 1) * INSIGHTS_PAGE_SIZE, page * INSIGHTS_PAGE_SIZE - 1);
      if (page > 1 && error?.code === 'PGRST103') throw notFound();
      if (error) throw error;
      if (count === null) throw new Error('Insights count unavailable');
      if (page > 1 && (page - 1) * INSIGHTS_PAGE_SIZE >= count) throw notFound();

      const [collections, editorPicks] = await Promise.all([
        loadCollectionCards(search, page, format, type, category),
        loadEditorPicks(search, page, format, type, category, sub),
      ]);

      // Scan only small facet batches, retaining sets rather than the whole catalogue.
      const categories = new Set<string>();
      const subcategories = new Map<string, Set<string>>();
      const formatSet = new Set<MediaGroup>();
      for (let offset = 0; ; offset += 1000) {
        let facets = supabase.from('articles').select('category,sub_category,media_kind').eq('status', 'published');
        if (type !== 'All') facets = facets.eq('post_type', type);
        const result = await facets.order('id').range(offset, offset + 999);
        if (result.error) throw result.error;
        for (const row of result.data ?? []) {
          const group = mediaGroupOf(row.media_kind);
          formatSet.add(group);
          if (format === 'All' || format === group) {
            categories.add(row.category);
            if (row.sub_category) {
              const options = subcategories.get(row.category) ?? new Set<string>();
              options.add(row.sub_category);
              subcategories.set(row.category, options);
            }
          }
        }
        if (!result.data || result.data.length < 1000) break;
      }
      return {
        posts: (data ?? []) as InsightsPost[],
        collections,
        editorPicks,
        total: count,
        categories: [...categories].sort(),
        subcategories: Object.fromEntries([...subcategories].map(([name, options]) => [name, [...options].sort()])),
        availableFormats: MEDIA_GROUPS.filter(group => formatSet.has(group)),
        page,
      };
    },
  };
}

export function insightsCollectionQueryOptions(slug: string) {
  return {
    queryKey: ['insight-collection', slug],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw notFound();
      const { data: collection, error } = await supabase
        .from('content_collections')
        .select(COLLECTION_COLUMNS)
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();
      if (error) throw error;
      if (!collection) throw notFound();

      const lessons: InsightsPost[] = [];
      const pageSize = 200;
      for (let offset = 0; ; offset += pageSize) {
        let lessonsQuery = supabase
          .from('articles')
          .select(COLUMNS)
          .eq('status', 'published')
          .eq('collection_id', collection.id);
        lessonsQuery = collection.kind === 'course'
          ? lessonsQuery.order('collection_part', { ascending: false, nullsFirst: false })
          : lessonsQuery.order('published_at', { ascending: false, nullsFirst: false });
        const { data, error: lessonsError } = await lessonsQuery
          .order('id')
          .range(offset, offset + pageSize - 1);
        if (lessonsError) throw lessonsError;
        lessons.push(...((data ?? []) as InsightsPost[]));
        if (!data || data.length < pageSize) break;
      }
      const stats = summariseCollectionFormats(lessons.map(lesson => lesson.media_kind));
      return { collection: { ...(collection as CollectionRow), ...stats, parts: lessons.length }, lessons };
    },
  };
}
