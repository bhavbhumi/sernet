import { supabase } from '@/integrations/supabase/client';
import { notFound } from '@tanstack/react-router';
import { typeFromSlug, mediaGroupOf } from '@/lib/insightsTaxonomy';
import { isSifReadingOrder, SIF_CATEGORY, SIF_PLAYBOOK } from '@/lib/sifPlaybook';

export const INSIGHTS_PAGE_SIZE = 12;
export type InsightsSearch = { tab?: string; category?: string; sub?: string; tag?: string; format?: string; page?: string | number; q?: string };
export type InsightsPost = {
  id: string; title: string; excerpt: string | null; category: string; sub_category: string | null;
  tags: string[]; post_type: string | null; content_type: string; thumbnail_url: string | null;
  media_url: string | null; media_kind: string | null; is_featured: boolean | null; item_date: string | null; published_at: string | null; updated_at: string | null; read_time: string | null;
};
const COLUMNS = 'id,title,excerpt,category,sub_category,tags,post_type,content_type,thumbnail_url,media_url,media_kind,is_featured,item_date,published_at,updated_at,read_time';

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

export function insightsQueryOptions(search: InsightsSearch) {
  const page = insightsPageNumber(search.page);
  return {
    queryKey: ['insights-page', insightsPagePath(search, page)],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const type = typeFromSlug(search.tab ?? null);
      const format = ['Read', 'Watch', 'Listen'].includes(search.format ?? '') ? search.format : 'All';
      const category = search.category && search.category !== 'All' ? search.category : null;
      const sub = search.sub && search.sub !== 'All' ? search.sub : null;
      const sifCollectionOverview = category === SIF_CATEGORY && !sub && !search.tag && !search.q?.trim() && (format === 'All' || format === 'Read');
      const baseQuery = () => {
        let query = supabase.from('articles').select(COLUMNS, { count: 'exact' }).eq('status', 'published');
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
        .range(sifCollectionOverview ? 0 : (page - 1) * INSIGHTS_PAGE_SIZE, sifCollectionOverview ? 0 : page * INSIGHTS_PAGE_SIZE - 1);
      if (page > 1 && error?.code === 'PGRST103') throw notFound();
      if (error) throw error;
      if (count === null) throw new Error('Insights count unavailable');
      if (page > 1 && (sifCollectionOverview || (page - 1) * INSIGHTS_PAGE_SIZE >= count)) throw notFound();

      // Scan only small facet batches, retaining sets rather than the whole catalogue.
      const categories = new Set<string>();
      const subcategories = new Map<string, Set<string>>();
      for (let offset = 0; ; offset += 1000) {
        let facets = supabase.from('articles').select('category,sub_category,media_kind').eq('status', 'published');
        if (type !== 'All') facets = facets.eq('post_type', type);
        const result = await facets.order('id').range(offset, offset + 999);
        if (result.error) throw result.error;
        for (const row of result.data ?? []) {
          const group = mediaGroupOf(row.media_kind);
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
      const coverPost = data?.[0] as InsightsPost | undefined;
      return {
        posts: (sifCollectionOverview ? [] : data ?? []) as InsightsPost[],
        collections: sifCollectionOverview && count > 0 ? [{
          id: 'sif-investor-playbook',
          title: SIF_PLAYBOOK,
          description: 'A practical investor guide to SIF structures, strategies, risks and decisions.',
          parts: count,
          cover: coverPost?.thumbnail_url ?? null,
          tag: SIF_PLAYBOOK,
        }] : [],
        total: sifCollectionOverview ? Math.min(count, 1) : count,
        categories: [...categories].sort(),
        subcategories: Object.fromEntries([...subcategories].map(([name, options]) => [name, [...options].sort()])),
        page,
      };
    },
  };
}
