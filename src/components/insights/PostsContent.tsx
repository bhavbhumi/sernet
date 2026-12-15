import { startTransition } from 'react';
import { Link, useSearchParams } from '@/lib/router-compat';
import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, Link as PageLink } from '@tanstack/react-router';
import { Calendar, Search, ChevronLeft, ChevronRight, ArrowRight, BookOpen, PlayCircle, Headphones, Star } from 'lucide-react';
import { insightsQueryOptions, INSIGHTS_PAGE_SIZE } from '@/lib/insightsPosts';
import { Input } from '@/components/ui/input';
import { insightsCollection } from '@/lib/insightsEditorial';
import { sifUpdateLabel } from '@/lib/sifPlaybook';
import { POST_TYPES, postPath, mediaGroupOf, MEDIA_GROUPS, type PostType, type MediaGroup } from '@/lib/insightsTaxonomy';

const FORMAT_ICON: Record<MediaGroup, typeof BookOpen> = { Read: BookOpen, Watch: PlayCircle, Listen: Headphones };

const PAGE_SIZE = INSIGHTS_PAGE_SIZE;

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`px-3.5 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors ${
        active ? 'bg-primary text-primary-foreground font-medium' : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
      }`}
    >
      {children}
    </button>
  );
}

export function PostsContent({ type }: { type: PostType | 'All' }) {
  const [, setParams] = useSearchParams();
  const search = getRouteApi('/insights/').useSearch();
  const params = new URLSearchParams(Object.entries(search).map(([key, value]) => [key, String(value)]));
  const category = params.get('category') ?? 'All';
  const sub = params.get('sub') ?? 'All';
  const tag = params.get('tag');
  const fmtRaw = params.get('format');
  const format = (MEDIA_GROUPS as readonly string[]).includes(fmtRaw ?? '') ? (fmtRaw as MediaGroup) : 'All';
  const q = params.get('q') ?? '';
  const archive = insightsCollection(search.collection) === 'archive';
  const { data } = useSuspenseQuery(insightsQueryOptions(search));
  const { posts: shown, total, picks, categories, subs, formatCounts, page } = data;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const ql = q.trim().toLowerCase();
  const pageSearch = (target: number) => {
    const next = { ...search };
    if (target <= 1) delete next.page;
    else next.page = target;
    return next;
  };

  const update = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v && v !== 'All' ? p.set(k, v) : p.delete(k)));
    if (!('page' in next)) p.delete('page');
    startTransition(() => setParams(p, { replace: true }));
  };

  return (
    <section className="section-padding">
      <div className="container-sernet">
        <div className="flex flex-col gap-4 mb-8">
          <nav aria-label="Insights collection" className="flex flex-wrap gap-2">
            <PageLink to="/insights" search={{ ...search, collection: undefined, page: undefined }} aria-current={!archive ? 'page' : undefined} className={`rounded-md px-4 py-2 text-sm border ${!archive ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border text-muted-foreground'}`}>Reading library</PageLink>
            <PageLink to="/insights" search={{ ...search, collection: 'archive', page: undefined }} aria-current={archive ? 'page' : undefined} className={`rounded-md px-4 py-2 text-sm border ${archive ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border text-muted-foreground'}`}>News archive</PageLink>
          </nav>
          <div className="max-w-3xl">
            <h2 className="text-xl font-semibold text-foreground mb-2">{archive ? 'Daily news archive' : 'Explore the reading library'}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{archive ? 'Historical daily market editions, preserved with their original dates and links. These describe the period reported, not current market conditions or recommendations.' : 'Explore guides, explainers and market analysis by subject. Historical daily-news editions are available separately in the news archive.'}</p>
          </div>
          <div className="inline-flex self-start rounded-lg border border-border p-1 bg-muted/30" role="group" aria-label="Format">
            {(['All', ...MEDIA_GROUPS] as const).map((g) => {
              const Icon = g === 'All' ? null : FORMAT_ICON[g];
              const n = g === 'All' ? null : formatCounts[g] ?? 0;
              if (n === 0) return null;
              return (
                <button key={g} aria-pressed={format === g} onClick={() => update({ format: g === 'All' ? null : g, category: null, sub: null })}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 text-sm rounded-md transition-colors ${format === g ? 'bg-background text-foreground font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                  {Icon && <Icon className="h-4 w-4" />}{g === 'All' ? 'All formats' : g}
                </button>
              );
            })}
          </div>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Search posts by title" className="pl-9" aria-label="Search posts" />
          </div>
          {categories.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }} aria-label="Category">
              <Chip active={category === 'All'} onClick={() => update({ category: null, sub: null })}>All categories</Chip>
              {categories.map((c) => <Chip key={c} active={category === c} onClick={() => update({ category: c, sub: null })}>{c}</Chip>)}
            </div>
          )}
          {category !== 'All' && subs.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }} aria-label="Subcategory">
              <Chip active={sub === 'All'} onClick={() => update({ sub: null })}>All</Chip>
              {subs.map((s) => <Chip key={s} active={sub === s} onClick={() => update({ sub: s })}>{s}</Chip>)}
            </div>
          )}
          {tag && (
            <div className="text-sm text-muted-foreground">
              Tag: <span className="font-medium text-foreground">#{tag}</span>{' '}
              <button className="text-primary hover:underline ml-2" onClick={() => update({ tag: null })}>Clear</button>
            </div>
          )}
        </div>

        {total === 0 ? (
          <p className="text-center py-20 text-muted-foreground">No posts match these filters.</p>
        ) : (
          <>
            {picks.length > 0 && page === 1 && category === 'All' && !tag && !ql && (
              <div className="mb-10">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground mb-4"><Star className="h-5 w-5 text-primary" />Editor's Pick</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {picks.map((p) => (
                    <Link key={p.id} to={postPath(p)} className="surface-elevated flex gap-3 items-start p-4 rounded-md border border-primary/20 bg-primary/5 hover:border-primary/40 transition-colors">
                      {p.thumbnail_url && <img src={p.thumbnail_url} alt="" loading="lazy" className="w-20 h-14 object-contain rounded bg-muted/30 shrink-0" />}
                      <div className="min-w-0">
                        <span className="text-xs text-primary font-medium">{p.category}</span>
                        <p className="text-sm font-semibold text-foreground line-clamp-2">{p.title}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground mb-4">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {shown.map((p) => {
                const img = p.thumbnail_url || (p.media_url && /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(p.media_url) ? p.media_url : null);
                const d = p.item_date || p.published_at;
                const href = postPath(p);
                const grp = mediaGroupOf(p.media_kind);
                const FIcon = FORMAT_ICON[grp];
                return (
                  <article key={p.id} className="bg-card rounded-lg overflow-hidden border border-border/60 hover:shadow-lg transition-shadow flex flex-col">
                    {img && (
                      <Link to={href} className="block aspect-[16/9] bg-muted/30">
                        <img src={img} alt={p.title} loading="lazy" className="w-full h-full object-contain" />
                      </Link>
                    )}
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex flex-wrap gap-1.5 mb-3 text-xs">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-muted text-muted-foreground" title={grp}><FIcon className="h-3.5 w-3.5" />{grp}</span>
                        {type === 'All' && p.post_type && <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{p.post_type}</span>}
                        <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">{p.category}</span>
                        {p.sub_category && <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground">{p.sub_category}</span>}
                      </div>
                      <Link to={href}><h3 className="text-lg font-semibold text-foreground mb-2 break-words hover:text-primary transition-colors">{p.title}</h3></Link>
                      {p.excerpt && <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{p.excerpt}</p>}
                      {p.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1 mb-3 text-xs">
                          {p.tags.slice(0, 4).map((t) => (
                            <button key={t} onClick={() => update({ tag: t })} className="text-muted-foreground hover:text-primary">#{t}</button>
                          ))}
                        </div>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-3 border-t border-border/40 text-xs text-muted-foreground">
                        <span className="flex flex-col gap-1">
                          {d && <><Calendar className="h-3 w-3" />{new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</>}
                          {sifUpdateLabel(p.title, p.updated_at) && <time dateTime={p.updated_at ?? undefined}>{sifUpdateLabel(p.title, p.updated_at)}</time>}
                        </span>
                        <Link to={href} aria-label={`${grp === 'Read' ? 'Read' : grp === 'Watch' ? 'Watch' : 'Listen to'} ${p.title}`} className="flex items-center gap-1 text-primary text-sm font-medium hover:underline">{grp === 'Read' ? 'Read' : grp === 'Watch' ? 'Watch' : 'Listen'} <ArrowRight className="h-4 w-4" /></Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10 text-sm">
                {page > 1 ? <PageLink to="/insights" search={pageSearch(page - 1)} rel="prev" className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border"><ChevronLeft className="h-4 w-4" />Prev</PageLink> : <span aria-disabled="true" className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border opacity-40"><ChevronLeft className="h-4 w-4" />Prev</span>}
                <span className="text-muted-foreground">Page {page} of {totalPages}</span>
                {page < totalPages ? <PageLink to="/insights" search={pageSearch(page + 1)} rel="next" className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border">Next<ChevronRight className="h-4 w-4" /></PageLink> : <span aria-disabled="true" className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border opacity-40">Next<ChevronRight className="h-4 w-4" /></span>}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export { POST_TYPES };
