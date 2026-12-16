import { Fragment, startTransition, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from '@/lib/router-compat';
import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, Link as PageLink } from '@tanstack/react-router';
import {
  AlertTriangle, ArrowRight, Banknote, BookOpen, Briefcase, Building, Calendar,
  CandlestickChart, ChevronLeft, ChevronRight, Coins, CornerDownRight, CreditCard, Factory, Globe2,
  GraduationCap, HandCoins, Headphones, Home, Landmark, Layers, LayoutGrid, LineChart,
  PieChart, PlayCircle, Rocket, Search, ShieldCheck, TrendingUp, Umbrella, UserCheck,
  Wallet, X, type LucideIcon,
} from 'lucide-react';
import { insightsQueryOptions, INSIGHTS_PAGE_SIZE } from '@/lib/insightsPosts';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SIF_PLAYBOOK, sifPartNumber, sifUpdateLabel } from '@/lib/sifPlaybook';
import { POST_TYPES, postPath, mediaGroupOf, MEDIA_GROUPS, categoriesFor, type MediaGroup } from '@/lib/insightsTaxonomy';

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
  const { posts: shown, collections, total, categories, subcategories, page } = data;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const collectionOnly = collections.length > 0 && shown.length === 0;
  const courseView = tag === SIF_PLAYBOOK;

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
              {MEDIA_GROUPS.map(group => {
                const Icon = FORMAT_ICON[group];
                return <SelectItem key={group} value={group}><span className="inline-flex items-center gap-2"><Icon className="h-4 w-4 text-primary" />{group}</span></SelectItem>;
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
            <p className="text-xs text-muted-foreground sm:text-sm">
              {collectionOnly ? '1 course collection' : total > 0 ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total} ${courseView ? 'lessons' : 'articles'}` : 'No articles match these filters'}
            </p>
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

        {total > 0 && <h2 className="mb-4 text-xl font-semibold text-foreground">{collectionOnly ? 'Courses & collections' : courseView ? 'Course lessons' : 'Articles'}</h2>}
        {total === 0 ? (
          <p className="py-16 text-center text-muted-foreground">Try another format, category or search.</p>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {collections.map(collection => {
                const href = `/insights?tag=${encodeURIComponent(collection.tag)}`;
                return (
                  <article key={collection.id} className="flex flex-col overflow-hidden rounded-lg border border-primary/30 bg-primary/5 transition-shadow hover:shadow-lg">
                    {collection.cover && (
                      <Link to={href} aria-label={`View ${collection.title} course`} className="block aspect-[16/9] border-b border-primary/20 bg-muted/30">
                        <img src={collection.cover} alt={`${collection.title} collection cover`} loading="lazy" className="h-full w-full object-contain" />
                      </Link>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-3 flex flex-wrap gap-1.5 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary"><GraduationCap className="h-3.5 w-3.5" />Course collection</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-muted-foreground"><Layers className="h-3.5 w-3.5" />{collection.parts} parts</span>
                      </div>
                      <Link to={href}><h3 className="mb-2 break-words text-lg font-semibold leading-snug text-foreground transition-colors hover:text-primary">{collection.title}</h3></Link>
                      <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{collection.description}</p>
                      <div className="mt-auto flex items-end justify-between gap-3 border-t border-primary/20 pt-3 text-xs text-muted-foreground">
                        <span>Guided learning series</span>
                        <Link to={href} className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">View course <ArrowRight className="h-4 w-4" /></Link>
                      </div>
                    </div>
                  </article>
                );
              })}
              {shown.map(post => {
                const img = post.thumbnail_url || (post.media_url && /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(post.media_url) ? post.media_url : null);
                const date = post.item_date || post.published_at;
                const href = postPath(post);
                const group = mediaGroupOf(post.media_kind);
                const FormatIcon = FORMAT_ICON[group];
                const part = sifPartNumber(post.title);
                const updated = sifUpdateLabel(post.title, post.updated_at);
                return (
                  <article key={post.id} className="flex flex-col overflow-hidden rounded-lg border border-border/60 bg-card transition-shadow hover:shadow-lg">
                    {img && (
                      <Link to={href} className="block aspect-[16/9] bg-muted/30">
                        <img src={img} alt={post.title} loading="lazy" className="h-full w-full object-contain" />
                      </Link>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-3 flex flex-wrap gap-1.5 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-muted-foreground" title={group}><FormatIcon className="h-3.5 w-3.5" />{group}</span>
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">{post.category}</span>
                        {post.sub_category && <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{post.sub_category}</span>}
                      </div>
                      {part && <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-primary">{SIF_PLAYBOOK} · Part {part} of 15</p>}
                      <Link to={href}><h3 className="mb-2 break-words text-lg font-semibold leading-snug text-foreground transition-colors hover:text-primary">{post.title}</h3></Link>
                      {post.excerpt && <p className="mb-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>}
                      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                        <div className="min-w-0">
                          {date && <time dateTime={date} className="flex items-center gap-1.5"><Calendar className="h-3 w-3 shrink-0" />{new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time>}
                          {updated && <time dateTime={post.updated_at ?? undefined} className="mt-1 block text-[10px] leading-relaxed">{updated}</time>}
                        </div>
                        <Link to={href} aria-label={`${group === 'Read' ? 'Read' : group === 'Watch' ? 'Watch' : 'Listen to'} ${post.title}`} className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">{group === 'Read' ? 'Read' : group === 'Watch' ? 'Watch' : 'Listen'} <ArrowRight className="h-4 w-4" /></Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3 text-sm">
                {page > 1 ? <PageLink to="/insights" search={pageSearch(page - 1)} rel="prev" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2"><ChevronLeft className="h-4 w-4" />Previous</PageLink> : <span aria-disabled="true" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 opacity-40"><ChevronLeft className="h-4 w-4" />Previous</span>}
                <span className="text-muted-foreground">Page {page} of {totalPages}</span>
                {page < totalPages ? <PageLink to="/insights" search={pageSearch(page + 1)} rel="next" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2">Next<ChevronRight className="h-4 w-4" /></PageLink> : <span aria-disabled="true" className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 opacity-40">Next<ChevronRight className="h-4 w-4" /></span>}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
