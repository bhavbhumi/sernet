import { describe, expect, it, vi, beforeEach } from 'vitest';
import { supabase } from '@/integrations/supabase/client';
import { insightsPageNumber, insightsPagePath, insightsQueryOptions, validateInsightsSearch } from './insightsPosts';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));

function builder(result: object) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ['select', 'eq', 'in', 'not', 'or', 'contains', 'ilike', 'order', 'range', 'limit']) chain[method] = vi.fn().mockReturnValue(chain);
  chain['then'] = vi.fn((resolve) => Promise.resolve(result).then(resolve));
  return chain;
}

describe('Insights public pagination', () => {
  beforeEach(() => vi.clearAllMocks());
  it('keeps topic, category, tag and query in crawlable page links', () => {
    expect(insightsPagePath({ tab: 'investment', category: 'Mutual Funds', tag: 'SIP', q: 'Funds' }, 2)).toBe('/insights?tab=investment&category=Mutual+Funds&tag=SIP&q=Funds&page=2');
  });
  it('normalises invalid pages and ignores unrecognised search fields', () => {
    expect(insightsPageNumber('NaN')).toBe(1);
    expect(insightsPageNumber('-2')).toBe(1);
    expect(insightsPageNumber('1.5')).toBe(1);
    expect(validateInsightsSearch({ page: 2, tab: 'investment', private: 'hidden' })).toEqual({ page: 2, tab: 'investment' });
    expect(validateInsightsSearch({ page: '2' }).page).toBe(2);
  });
  it('reads only one page of cards, uses exact totals and preserves filters', async () => {
    const cards = builder({ data: [], count: 30, error: null });
    const facets = builder({ data: [{ category: 'Mutual Funds', sub_category: 'Equity', media_kind: 'text' }], error: null });
    vi.mocked(supabase.from).mockReturnValueOnce(cards as never).mockReturnValueOnce(facets as never);
    const data = await insightsQueryOptions({ page: '2', tab: 'investment', category: 'Mutual Funds', tag: 'SIP' }).queryFn();
    expect(cards['range']).toHaveBeenCalledWith(12, 23);
    expect(cards['eq']).toHaveBeenCalledWith('status', 'published');
    expect(cards['not']).toHaveBeenCalledWith('title', 'ilike', 'Daily Market News Update%');
    expect(facets['not']).toHaveBeenCalledWith('title', 'ilike', 'Daily Market News Update%');
    expect(cards['eq']).toHaveBeenCalledWith('post_type', 'Investment');
    expect(cards['contains']).toHaveBeenCalledWith('tags', ['SIP']);
    expect(data.total).toBe(30);
    expect(data.categories).toEqual(['Mutual Funds']);
  });
  it('does not turn query failures into an empty catalogue', async () => {
    const failed = builder({ data: null, count: null, error: new Error('Service unavailable') });
    vi.mocked(supabase.from).mockReturnValueOnce(failed as never);
    await expect(insightsQueryOptions({}).queryFn()).rejects.toThrow('Service unavailable');
  });
  it('orders the SIF Playbook by descending numbered title before pagination without changing publication dates', async () => {
    const cards = builder({ data: [], count: 15, error: null });
    const facets = builder({ data: [], error: null });
    vi.mocked(supabase.from).mockReturnValueOnce(cards as never).mockReturnValueOnce(facets as never);
    await insightsQueryOptions({ category: 'Specialized Investment Funds (SIF)' }).queryFn();
    expect(cards['order']).toHaveBeenNthCalledWith(1, 'title', { ascending: false });
    expect(cards['order']).toHaveBeenNthCalledWith(2, 'id');
    expect(cards['range']).toHaveBeenCalledWith(0, 11);
  });
  it('keeps other category listings in publication chronology', async () => {
    const cards = builder({ data: [], count: 1, error: null });
    const facets = builder({ data: [], error: null });
    vi.mocked(supabase.from).mockReturnValueOnce(cards as never).mockReturnValueOnce(facets as never);
    await insightsQueryOptions({ category: 'Mutual Funds' }).queryFn();
    expect(cards['order']).toHaveBeenNthCalledWith(1, 'published_at', { ascending: false, nullsFirst: false });
  });
  it.each([{ tag: 'SIF Investor Playbook' }, { q: 'SIF Investor Playbook' }])('orders series tag/search before pagination: %j', async (search) => {
    const cards = builder({ data: [], count: 15, error: null });
    const facets = builder({ data: [], error: null });
    vi.mocked(supabase.from).mockReturnValueOnce(cards as never).mockReturnValueOnce(facets as never);
    await insightsQueryOptions({ ...search, page: 2 }).queryFn();
    expect(cards['order']).toHaveBeenNthCalledWith(1, 'title', { ascending: false });
    expect(cards['range']).toHaveBeenCalledWith(12, 23);
  });
  it('keeps archive scope in pagination and rejects unknown collection values', () => {
    expect(insightsPagePath({ collection: 'archive' }, 2)).toBe('/insights?collection=archive&page=2');
    expect(validateInsightsSearch({ collection: 'private' })).toEqual({});
  });
  it('reads historical daily news separately and never promotes archive entries as picks', async () => {
    const cards = builder({ data: [], count: 169, error: null });
    const facets = builder({ data: [{ category: 'Markets', media_kind: 'text' }], error: null });
    vi.mocked(supabase.from).mockReturnValueOnce(cards as never).mockReturnValueOnce(facets as never);
    const data = await insightsQueryOptions({ collection: 'archive' }).queryFn();
    expect(cards['ilike']).toHaveBeenCalledWith('title', 'Daily Market News Update%');
    expect(facets['ilike']).toHaveBeenCalledWith('title', 'Daily Market News Update%');
    expect(data.total).toBe(169);
    expect(data.picks).toEqual([]);
    expect(supabase.from).toHaveBeenCalledTimes(2);
  });
  it('returns not found rather than an indexable empty page beyond the last page', async () => {
    const cards = builder({ data: [], count: 12, error: null });
    vi.mocked(supabase.from).mockReturnValueOnce(cards as never);
    await expect(insightsQueryOptions({ page: 2 }).queryFn()).rejects.toMatchObject({ isNotFound: true });
  });
  it('recognises an out-of-range response without swallowing other errors', async () => {
    const cards = builder({ data: null, count: null, error: { code: 'PGRST103', message: 'Requested range not satisfiable' } });
    vi.mocked(supabase.from).mockReturnValueOnce(cards as never);
    await expect(insightsQueryOptions({ page: 99999 }).queryFn()).rejects.toMatchObject({ isNotFound: true });
  });
});