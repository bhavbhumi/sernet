import { supabase } from '@/integrations/supabase/client';
import { notFound } from '@tanstack/react-router';
import { typeFromSlug, mediaGroupOf } from '@/lib/insightsTaxonomy';
import { DAILY_NEWS_TITLE_PATTERN, insightsCollection } from '@/lib/insightsEditorial';
import { isSifReadingOrder } from '@/lib/sifPlaybook';

export const INSIGHTS_PAGE_SIZE = 12;
export type InsightsSearch = { tab?: string; category?: string; sub?: string; tag?: string; format?: string; page?: string | number; q?: string; collection?: string };
export type InsightsPost = {
  id: string; title: string; excerpt: string | null; category: string; sub_category: string | null;
  tags: string[]; post_type: string | null; content_type: string; thumbnail_url: string | null;
  media_url: string | null; media_kind: string | null; is_featured: boolean | null; item_date: string | null; published_at: string | null; updated_at: string | null; read_time: string | null;
};
const COLUMNS = 'id,title,excerpt,category,sub_category,tags,post_type,content_type,thumbnail_url,media_url,media_kind,is_featured,item_date,published_at,updated_at,read_time';

export function validateInsightsSearch(raw: Record<string, unknown>): InsightsSearch {
  const out: InsightsSearch = {};
  for (const key of ['tab', 'category', 'sub', 'tag', 'format', 'page', 'q', 'collection'] as const) {
    const value = raw[key];
    if (key === 'page') {
      if (typeof value === 'string' || typeof value === 'number') out.page = insightsPageNumber(value);
    } else if (key === 'collection') {
      if (value === 'archive') out.collection = value;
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
  for (const key of ['tab', 'category', 'sub', 'tag', 'format', 'q', 'collection'] as const) {
    const value = search[key];
    if (value && value !== 'All' && !(key === 'tab' && value === 'all')) params.set(key, value);
  }
  if (page > 1) params.set('page', String(page));
  return `/insights${params.size ? `?${params}` : ''}`;
}

export function insightsQueryOptions(search: InsightsSearch) {
  const page = insightsPageNumber(search.page);
  const archive = insightsCollection(search.collection) === 'archive';
  return {
    queryKey: ['insights-page', insightsPagePath(search, page)],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const type = typeFromSlug(search.tab ?? null);
      const format = ['Read', 'Watch', 'Listen'].includes(search.format ?? '') ? search.format : 'All';
      const category = search.category && search.category !== 'All' ? search.category : null;
      const sub = search.sub && search.sub !== 'All' ? search.sub : null;
      const baseQuery = () => {
        let query = supabase.from('articles').select(COLUMNS, { count: 'exact' }).eq('status', 'published');
        query = archive ? query.ilike('title', DAILY_NEWS_TITLE_PATTERN) : query.not('title', 'ilike', DAILY_NEWS_TITLE_PATTERN);
        if (type !== 'All') query = query.eq('post_type', type);
        if (format === 'Watch') query = query.in('media_kind', ['image', 'gif', 'video']);
        else if (format === 'Listen') query = query.eq('media_kind', 'audio');
        else if (format === 'Read') query = query.or('media_kind.is.null,media_kind.not.in.(image,gif,video,audio)');
        return query;
      };
      let query = baseQuery();
      if (category) query = query.eq('category', category);
      if (sub) query = query.eq('sub_category', sub);
      if (search.tag) query = query.contains('tags', [search.tag]);
      if (search.q?.trim()) query = query.ilike('title', `%${search.q.trim().replace(/[\\%_]/g, '\\$&')}%`);
      const ordered = isSifReadingOrder(search)
        ? query.order('title', { ascending: false })
        : query.order('published_at', { ascending: false, nullsFirst: false });
      const { data, count, error } = await ordered.order('id')
        .range((page - 1) * INSIGHTS_PAGE_SIZE, page * INSIGHTS_PAGE_SIZE - 1);
      if (page > 1 && error?.code === 'PGRST103') throw notFound();
      if (error) throw error;
      if (count === null) throw new Error('Insights count unavailable');
      if (page > 1 && (page - 1) * INSIGHTS_PAGE_SIZE >= count) throw notFound();

      // Scan only small facet batches, retaining sets/counts rather than the whole catalogue.
      const categories = new Set<string>();
      const subs = new Set<string>();
      const formatCounts: Record<string, number> = {};
      for (let offset = 0; ; offset += 1000) {
        let facets = supabase.from('articles').select('category,sub_category,media_kind').eq('status', 'published');
        facets = archive ? facets.ilike('title', DAILY_NEWS_TITLE_PATTERN) : facets.not('title', 'ilike', DAILY_NEWS_TITLE_PATTERN);
        if (type !== 'All') facets = facets.eq('post_type', type);
        const result = await facets.order('id').range(offset, offset + 999);
        if (result.error) throw result.error;
        for (const row of result.data ?? []) {
          const group = mediaGroupOf(row.media_kind);
          formatCounts[group] = (formatCounts[group] ?? 0) + 1;
          if (format === 'All' || format === group) {
            categories.add(row.category);
            if ((!category || row.category === category) && row.sub_category) subs.add(row.sub_category);
          }
        }
        if (!result.data || result.data.length < 1000) break;
      }
      const picks: InsightsPost[] = [];
      if (!archive && page === 1 && !category && !search.tag && !search.q?.trim()) {
        const result = await baseQuery().eq('is_featured', true).order('published_at', { ascending: false, nullsFirst: false }).order('id').limit(3);
        if (result.error) throw result.error;
        picks.push(...(result.data ?? []) as InsightsPost[]);
      }
      return { posts: (data ?? []) as InsightsPost[], total: count, picks, categories: [...categories].sort(), subs: [...subs].sort(), formatCounts, page };
    },
  };
}