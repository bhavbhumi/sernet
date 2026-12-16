import { Fragment, startTransition, useEffect, useRef, useState } from 'react';
import { useSearchParams } from '@/lib/router-compat';
import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, Link as PageLink } from '@tanstack/react-router';
import {
  AlertTriangle, Banknote, BookOpen, Briefcase, Building, CandlestickChart, ChevronLeft,
  ChevronRight, Coins, CornerDownRight, CreditCard, Factory, Globe2, GraduationCap,
  HandCoins, Headphones, Home, Landmark, Layers, LayoutGrid, LineChart, PieChart,
  PlayCircle, Rocket, Search, ShieldCheck, Star, TrendingUp, Umbrella, UserCheck, Wallet, X,
  type LucideIcon,
} from 'lucide-react';
import { insightsQueryOptions, INSIGHTS_PAGE_SIZE } from '@/lib/insightsPosts';
import { InsightArticleCard, InsightCollectionCard } from '@/components/insights/InsightCards';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { POST_TYPES, MEDIA_GROUPS, categoriesFor, type MediaGroup } from '@/lib/insightsTaxonomy';

const FORMAT_ICON: Record<MediaGroup, LucideIcon> = { Read: BookOpen, Watch: PlayCircle, Listen: Headphones };
const CATEGORY_ICON: Record<string, LucideIcon> = {
  Macro: Globe2,
  Markets: TrendingUp,
  'Mutual Funds': PieChart,
  'Bonds & Fixed Income': Landmark,
  'Bank Deposits': Banknote,
  'Precious Metals': Coins,
  'Specialized Investment Funds (SIF)': Layers,
  'Alternative Investment Funds (AIF)': Briefcase,
  'Real Estate': Home,
  'Life Insurance': ShieldCheck,
  'Insurance Industry': Umbrella,
  Stocks: LineChart,
  IPO: Rocket,
  Industry: Factory,
  Sector: Building,
  Derivatives: CandlestickChart,
  'Loans Against Assets': CreditCard,
  'Credit Counselling': HandCoins,
  'Budgeting & Money Management': Wallet,
  'Employee Benefits': UserCheck,
  'Fraud & Safety': AlertTriangle,
  'Portfolio Management': GraduationCap,
};

const PAGE_SIZE = INSIGHTS_PAGE_SIZE;
const ALL = 'All';
const ICON_TONES = ['text-primary', 'text-[hsl(var(--sernet-red))]', 'text-success', 'text-stat-purple', 'text-stat-orange', 'text-stat-pink'] as const;
const SUBCATEGORY_SEPARATOR = '::';

function optionTone(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  return ICON_TONES[hash % ICON_TONES.length] ?? 'text-primary';
}

function CategoryOption({ category, subcategory }: { category: string; subcategory?: string }) {
  const Icon = subcategory ? CornerDownRight : CATEGORY_ICON[category] ?? LayoutGrid;
  const label = subcategory ?? category;
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Icon className={`h-4 w-4 shrink-0 ${optionTone(`${category}/${label}`)}`} aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function PostsContent() {
  const [, setParams] = useSearchParams();
  const search = getRouteApi('/insights/').useSearch();
  const params = new URLSearchParams(Object.entries(search).map(([key, value]) => [key, String(value)]));
  const category = params.get('category') ?? ALL;
  const sub = params.get('sub') ?? ALL;
  const tag = params.get('tag');
  const fmtRaw = params.get('format');
  const format = (MEDIA_GROUPS as readonly string[]).includes(fmtRaw ?? '') ? (fmtRaw as MediaGroup) : ALL;
  const q = params.get('q') ?? '';
  const [searchOpen, setSearchOpen] = useState(Boolean(q));
  const searchRef = useRef<HTMLInputElement>(null);
  const { data } = useSuspenseQuery(insightsQueryOptions(search));
  const { posts: shown, collections, editorPicks, total, categories, subcategories, availableFormats, page } = data;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const courses = collections.filter(collection => collection.kind === 'course');
  const curatedCollections = collections.filter(collection => collection.kind === 'collection');
  const hasPicks = editorPicks.length > 0;
  const hasCollections = collections.length > 0;
  const hasArticles = total > 0;
  const selectableFormats = MEDIA_GROUPS.filter(group => availableFormats.includes(group) || group === format);

  useEffect(() => {
    if (q) setSearchOpen(true);
  }, [q]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const pageSearch = (target: number) => {
    const next = { ...search };
    if (target <= 1) delete next.page;
    else next.page = target;
    return next;
  };

  const update = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([key, value]) => (value && value !== ALL ? p.set(key, value) : p.delete(key)));
    if (!('page' in next)) p.delete('page');
    startTransition(() => setParams(p, { replace: true }));
  };

  const closeSearch = () => {
    setSearchOpen(false);
    if (q) update({ q: null });
  };

  const groupedCategories = POST_TYPES.map(postType => ({
    postType,
    categories: categoriesFor(postType).filter(item => categories.includes(item)),
  })).filter(group => group.categories.length > 0);
  const categorySelection = category !== ALL && sub !== ALL ? `${category}${SUBCATEGORY_SEPARATOR}${sub}` : category;
  const selectCategory = (value: string) => {
    const separatorAt = value.indexOf(SUBCATEGORY_SEPARATOR);
    if (separatorAt < 0) {
      update({ category: value, sub: null, tab: null });
      return;
    }
    update({
      category: value.slice(0, separatorAt),
      sub: value.slice(separatorAt + SUBCATEGORY_SEPARATOR.length),
      tab: null,
    });
  };
  const collectionSummary = [
    hasPicks ? `${editorPicks.length} ${editorPicks.length === 1 ? 'Editor’s Pick' : 'Editor’s Picks'}` : '',
    courses.length ? `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}` : '',
    curatedCollections.length ? `${curatedCollections.length} ${curatedCollections.length === 1 ? 'collection' : 'collections'}` : '',
  ].filter(Boolean).join(' · ');
  const articleSummary = total > 0
    ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total.toLocaleString('en-IN')} articles`
    : '';
  const resultSummary = [collectionSummary, articleSummary].filter(Boolean).join(' · ') || 'No content matches these filters';

  return (
    <section aria-label="Insights articles">
      <div className="sticky top-16 z-20 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="container-sernet grid gap-3 py-4 sm:grid-cols-2 sm:gap-5">
          <Select value={format} onValueChange={value => update({ format: value, category: null, sub: null })}>
            <SelectTrigger id="insights-format" className="h-11 bg-background" aria-label="Format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}><span className="inline-flex items-center gap-2"><LayoutGrid className="h-4 w-4 text-primary" />All formats</span></SelectItem>
              {selectableFormats.map(group => {
                const Icon = FORMAT_ICON[group];
                const unavailable = !availableFormats.includes(group);
                return <SelectItem key={group} value={group} disabled={unavailable}><span className="inline-flex items-center gap-2"><Icon className="h-4 w-4 text-primary" />{group}{unavailable ? ' (no content)' : ''}</span></SelectItem>;
              })}
            </SelectContent>
          </Select>
          <Select value={categorySelection} onValueChange={selectCategory}>
            <SelectTrigger id="insights-category" className="h-11 min-w-0 bg-background" aria-label="Category and subcategory">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[70vh]">
              <SelectItem value={ALL}><span className="inline-flex items-center gap-2"><LayoutGrid className="h-4 w-4 text-primary" />All categories</span></SelectItem>
              {groupedCategories.map(group => (
                <SelectGroup key={group.postType}>
                  <SelectLabel className="text-xs uppercase tracking-wide text-muted-foreground">{group.postType}</SelectLabel>
                  {group.categories.map(item => (
                    <Fragment key={item}>
                      <SelectItem value={item}><CategoryOption category={item} /></SelectItem>
                      {(subcategories[item] ?? []).map(option => (
                        <SelectItem key={option} value={`${item}${SUBCATEGORY_SEPARATOR}${option}`} className="pl-12">
                          <CategoryOption category={item} subcategory={option} />
                        </SelectItem>
                      ))}
                    </Fragment>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="container-sernet py-6 md:py-8">
        <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground sm:text-sm">{resultSummary}</p>
            {tag && (
              <p className="mt-1 text-xs text-muted-foreground">
                Collection: <span className="font-medium text-foreground">{tag}</span>{' '}
                <button className="text-primary hover:underline" onClick={() => update({ tag: null })}>Clear</button>
              </p>
            )}
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2">
            {searchOpen && (
              <Input
                ref={searchRef}
                id="insights-article-search"
                value={q}
                onChange={event => update({ q: event.target.value })}
                placeholder="Search articles…"
                className="h-11 w-[min(52vw,320px)] min-w-0"
                aria-label="Search articles"
              />
            )}
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              aria-expanded={searchOpen}
              aria-controls={searchOpen ? 'insights-article-search' : undefined}
              onClick={searchOpen ? closeSearch : () => setSearchOpen(true)}
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {!hasPicks && !hasCollections && !hasArticles ? (
          <p className="py-16 text-center text-muted-foreground">Try another format, category or search.</p>
        ) : (
          <>
            {hasPicks && (
              <section aria-labelledby="insights-editor-picks-heading">
                <h2 id="insights-editor-picks-heading" className="mb-4 flex items-center gap-2 text-xl font-semibold text-foreground"><Star className="h-5 w-5 fill-primary text-primary" />Editor’s Picks</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {editorPicks.map(post => <InsightArticleCard key={post.id} post={post} />)}
                </div>
              </section>
            )}
            {courses.length > 0 && (
              <section aria-labelledby="insights-courses-heading" className={hasPicks ? 'mt-10' : ''}>
                <h2 id="insights-courses-heading" className="mb-4 text-xl font-semibold text-foreground">Courses</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {courses.map(collection => <InsightCollectionCard key={collection.id} collection={collection} />)}
                </div>
              </section>
            )}
            {curatedCollections.length > 0 && (
              <section aria-labelledby="insights-collections-heading" className={hasPicks || courses.length ? 'mt-10' : ''}>
                <h2 id="insights-collections-heading" className="mb-4 text-xl font-semibold text-foreground">Collections</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {curatedCollections.map(collection => <InsightCollectionCard key={collection.id} collection={collection} />)}
                </div>
              </section>
            )}
            {hasArticles && (
              <section aria-labelledby="insights-articles-heading" className={hasPicks || hasCollections ? 'mt-10' : ''}>
                <h2 id="insights-articles-heading" className="mb-4 text-xl font-semibold text-foreground">Articles</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {shown.map(post => <InsightArticleCard key={post.id} post={post} />)}
                </div>
                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-3 text-sm">
                    {page > 1 ? <PageLink to="/insights" search={pageSearch(page - 1)} rel="prev" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2"><ChevronLeft className="h-4 w-4" />Previous</PageLink> : <span aria-disabled="true" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 opacity-40"><ChevronLeft className="h-4 w-4" />Previous</span>}
                    <span className="text-muted-foreground">Page {page} of {totalPages}</span>
                    {page < totalPages ? <PageLink to="/insights" search={pageSearch(page + 1)} rel="next" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2">Next<ChevronRight className="h-4 w-4" /></PageLink> : <span aria-disabled="true" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 opacity-40">Next<ChevronRight className="h-4 w-4" /></span>}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </section>
  );
}
