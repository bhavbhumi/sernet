import { Fragment, startTransition, useEffect, useRef, useState } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link as PageLink } from "@tanstack/react-router";
import {
  AlertTriangle,
  Banknote,
  BookOpen,
  Briefcase,
  Building,
  CandlestickChart,
  ChevronLeft,
  ChevronRight,
  Coins,
  CornerDownRight,
  CreditCard,
  Factory,
  Globe2,
  GraduationCap,
  HandCoins,
  Headphones,
  Home,
  Landmark,
  Layers,
  LayoutGrid,
  LineChart,
  PieChart,
  PlayCircle,
  Rocket,
  Search,
  ShieldCheck,
  Star,
  TrendingUp,
  Umbrella,
  UserCheck,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { insightsQueryOptions, INSIGHTS_PAGE_SIZE } from "@/lib/insightsPosts";
import { PublicationCalendar } from "@/components/insights/PublicationCalendar";
import {
  InsightArticleCard,
  InsightCollectionCard,
} from "@/components/insights/InsightCards";
import { InsightsPreviewSection } from "@/components/insights/InsightsPreviewSection";
import {
  isInsightsOverview,
  insightsSectionSearch,
} from "@/lib/insightsPreview";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  POST_TYPES,
  MEDIA_GROUPS,
  categoriesFor,
  type MediaGroup,
} from "@/lib/insightsTaxonomy";

const FORMAT_ICON: Record<MediaGroup, LucideIcon> = {
  Read: BookOpen,
  Watch: PlayCircle,
  Listen: Headphones,
};
const CATEGORY_ICON: Record<string, LucideIcon> = {
  Macro: Globe2,
  Markets: TrendingUp,
  "Mutual Funds": PieChart,
  "Bonds & Fixed Income": Landmark,
  "Bank Deposits": Banknote,
  "Precious Metals": Coins,
  "Specialized Investment Funds (SIF)": Layers,
  "Alternative Investment Funds (AIF)": Briefcase,
  "Real Estate": Home,
  "Life Insurance": ShieldCheck,
  "Insurance Industry": Umbrella,
  Stocks: LineChart,
  IPO: Rocket,
  Industry: Factory,
  Sector: Building,
  Derivatives: CandlestickChart,
  "Loans Against Assets": CreditCard,
  "Credit Counselling": HandCoins,
  "Budgeting & Money Management": Wallet,
  "Employee Benefits": UserCheck,
  "Fraud & Safety": AlertTriangle,
  "Portfolio Management": GraduationCap,
};

const PAGE_SIZE = INSIGHTS_PAGE_SIZE;
const ALL = "All";
const ICON_TONES = [
  "text-primary",
  "text-[hsl(var(--sernet-red))]",
  "text-success",
  "text-stat-purple",
  "text-stat-orange",
  "text-stat-pink",
] as const;
const SUBCATEGORY_SEPARATOR = "::";

function optionTone(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1)
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  return ICON_TONES[hash % ICON_TONES.length] ?? "text-primary";
}

function CategoryOption({
  category,
  subcategory,
}: {
  category: string;
  subcategory?: string;
}) {
  const Icon = subcategory
    ? CornerDownRight
    : (CATEGORY_ICON[category] ?? LayoutGrid);
  const label = subcategory ?? category;
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Icon
        className={`h-4 w-4 shrink-0 ${optionTone(`${category}/${label}`)}`}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function PostsContent() {
  const [, setParams] = useSearchParams();
  const search = getRouteApi("/insights/").useSearch();
  const params = new URLSearchParams(
    Object.entries(search).map(([key, value]) => [key, String(value)]),
  );
  const category = params.get("category") ?? ALL;
  const sub = params.get("sub") ?? ALL;
  const tag = params.get("tag");
  const fmtRaw = params.get("format");
  const format = (MEDIA_GROUPS as readonly string[]).includes(fmtRaw ?? "")
    ? (fmtRaw as MediaGroup)
    : ALL;
  const kind = search.kind ?? ALL;
  const date = search.date;
  const q = params.get("q") ?? "";
  const [searchOpen, setSearchOpen] = useState(Boolean(q));
  const searchRef = useRef<HTMLInputElement>(null);
  const { data } = useSuspenseQuery(insightsQueryOptions(search));
  const {
    posts: shown,
    collections,
    editorPicks,
    total,
    categories,
    subcategories,
    availableFormats,
    page,
  } = data;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const courses = collections.filter(
    (collection) => collection.kind === "course",
  );
  const series = collections.filter(
    (collection) => collection.kind === "series",
  );
  const curatedCollections = collections.filter(
    (collection) => collection.kind === "collection",
  );
  const hasPicks = editorPicks.length > 0;
  const picksOnly = search.view === "picks";
  const overview = isInsightsOverview(search);
  const previewParents = <T,>(items: T[]) =>
    overview ? items.slice(0, 3) : items;
  const hasCollections = !picksOnly && collections.length > 0;
  const hasArticles = !picksOnly && total > 0;
  const selectableFormats = MEDIA_GROUPS.filter(
    (group) => availableFormats.includes(group) || group === format,
  );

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
    Object.entries(next).forEach(([key, value]) =>
      value && value !== ALL ? p.set(key, value) : p.delete(key),
    );
    if (!("page" in next)) p.delete("page");
    startTransition(() => setParams(p, { replace: false }));
  };

  const closeSearch = () => {
    setSearchOpen(false);
    if (q) update({ q: null });
  };

  const groupedCategories = POST_TYPES.map((postType) => ({
    postType,
    categories: categoriesFor(postType).filter((item) =>
      categories.includes(item),
    ),
  })).filter((group) => group.categories.length > 0);
  const categorySelection =
    category !== ALL && sub !== ALL
      ? `${category}${SUBCATEGORY_SEPARATOR}${sub}`
      : category;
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
    hasPicks
      ? `${editorPicks.length} ${editorPicks.length === 1 ? "Editor’s Pick" : "Editor’s Picks"}`
      : "",
    !picksOnly && courses.length
      ? `${courses.length} ${courses.length === 1 ? "course" : "courses"}`
      : "",
    !picksOnly && series.length ? `${series.length} series` : "",
    !picksOnly && curatedCollections.length
      ? `${curatedCollections.length} ${curatedCollections.length === 1 ? "collection" : "collections"}`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const articleSummary =
    !picksOnly && total > 0
      ? overview
        ? `${total.toLocaleString("en-IN")} articles`
        : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total.toLocaleString("en-IN")} articles`
      : "";
  const resultSummary =
    [collectionSummary, articleSummary].filter(Boolean).join(" · ") ||
    "No content matches these filters";

  return (
    <section aria-label="Insights articles">
      <div className="sticky top-16 z-20 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="container-sernet grid grid-cols-2 gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.6fr)_auto_auto]">
          <Select
            value={kind}
            onValueChange={(value) => update({ kind: value, view: null })}
          >
            <SelectTrigger
              className="h-11 min-w-0 bg-background"
              aria-label="Publication type"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All types</SelectItem>
              <SelectItem value="course">Courses</SelectItem>
              <SelectItem value="collection">Collections</SelectItem>
              <SelectItem value="series">Series</SelectItem>
              <SelectItem value="article">Articles</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={format}
            onValueChange={(value) =>
              update({ format: value, category: null, sub: null })
            }
          >
            <SelectTrigger
              id="insights-format"
              className="h-11 bg-background"
              aria-label="Format"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>
                <span className="inline-flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4 text-primary" />
                  All formats
                </span>
              </SelectItem>
              {selectableFormats.map((group) => {
                const Icon = FORMAT_ICON[group];
                const unavailable = !availableFormats.includes(group);
                return (
                  <SelectItem key={group} value={group} disabled={unavailable}>
                    <span className="inline-flex items-center gap-2">
                      <Icon className="h-4 w-4 text-primary" />
                      {group}
                      {unavailable ? " (no content)" : ""}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <Select value={categorySelection} onValueChange={selectCategory}>
            <SelectTrigger
              id="insights-category"
              className="h-11 min-w-0 bg-background"
              aria-label="Category and subcategory"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[70vh]">
              <SelectItem value={ALL}>
                <span className="inline-flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4 text-primary" />
                  All categories
                </span>
              </SelectItem>
              {groupedCategories.map((group) => (
                <SelectGroup key={group.postType}>
                  <SelectLabel className="text-xs uppercase tracking-wide text-muted-foreground">
                    {group.postType}
                  </SelectLabel>
                  {group.categories.map((item) => (
                    <Fragment key={item}>
                      <SelectItem value={item}>
                        <CategoryOption category={item} />
                      </SelectItem>
                      {(subcategories[item] ?? []).map((option) => (
                        <SelectItem
                          key={option}
                          value={`${item}${SUBCATEGORY_SEPARATOR}${option}`}
                          className="pl-12"
                        >
                          <CategoryOption
                            category={item}
                            subcategory={option}
                          />
                        </SelectItem>
                      ))}
                    </Fragment>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 lg:contents">
            <PublicationCalendar
              search={search}
              onSelect={(value) => update({ date: value })}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0"
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
              onClick={searchOpen ? closeSearch : () => setSearchOpen(true)}
            >
              {searchOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </Button>
          </div>
          {searchOpen && (
            <Input
              ref={searchRef}
              id="insights-article-search"
              value={q}
              onChange={(event) => update({ q: event.target.value })}
              placeholder="Search articles…"
              className="col-span-2 h-11 min-w-0 lg:col-span-5"
              aria-label="Search articles"
            />
          )}
          {(picksOnly ||
            date ||
            tag ||
            kind !== ALL ||
            format !== ALL ||
            category !== ALL ||
            q) && (
            <div className="col-span-2 flex flex-wrap items-center gap-2 text-xs lg:col-span-5">
              {date && (
                <button
                  className="rounded-md border border-border px-2 py-1"
                  aria-label="Remove date filter"
                  onClick={() => update({ date: null })}
                >
                  {date} ×
                </button>
              )}
              {tag && (
                <button
                  className="rounded-md border border-border px-2 py-1"
                  onClick={() => update({ tag: null })}
                >
                  {tag} ×
                </button>
              )}
              <button
                className="text-primary hover:underline"
                onClick={() =>
                  update({
                    kind: null,
                    format: null,
                    category: null,
                    sub: null,
                    q: null,
                    date: null,
                    tag: null,
                    tab: null,
                    view: null,
                  })
                }
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="container-sernet py-6 md:py-8">
        <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground sm:text-sm">
              {resultSummary}
            </p>
            {tag && (
              <p className="mt-1 text-xs text-muted-foreground">
                Tag: <span className="font-medium text-foreground">{tag}</span>{" "}
                <button
                  className="text-primary hover:underline"
                  onClick={() => update({ tag: null })}
                >
                  Clear
                </button>
              </p>
            )}
          </div>
        </div>

        {!hasPicks && !hasCollections && !hasArticles ? (
          <p className="py-16 text-center text-muted-foreground">
            Try another format, category or search.
          </p>
        ) : (
          <>
            {(search.kind || picksOnly) && (
              <PageLink
                to="/insights"
                search={(() => {
                  const next = { ...search };
                  delete next.kind;
                  delete next.view;
                  delete next.page;
                  return next;
                })()}
                className="mb-6 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                <ChevronLeft className="h-4 w-4" />
                Back to overview
              </PageLink>
            )}
            {hasPicks && (
              <InsightsPreviewSection
                id="insights-editor-picks-heading"
                title={
                  <>
                    <Star className="h-5 w-5 shrink-0 fill-primary text-primary" />
                    Editor’s Picks
                  </>
                }
                swipe={overview && editorPicks.length > 1}
                moreSearch={
                  overview ? insightsSectionSearch(search, "picks") : undefined
                }
              >
                {previewParents(editorPicks).map((post) => (
                  <InsightArticleCard
                    key={post.id}
                    post={post}
                    activeFormat={format}
                  />
                ))}
              </InsightsPreviewSection>
            )}
            {!picksOnly && courses.length > 0 && (
              <InsightsPreviewSection
                id="insights-courses-heading"
                title="Courses"
                className={hasPicks ? "mt-10" : ""}
                swipe={overview && courses.length > 1}
                moreSearch={
                  overview ? insightsSectionSearch(search, "course") : undefined
                }
              >
                {previewParents(courses).map((collection) => (
                  <InsightCollectionCard
                    key={collection.id}
                    collection={collection}
                  />
                ))}
              </InsightsPreviewSection>
            )}
            {!picksOnly && curatedCollections.length > 0 && (
              <InsightsPreviewSection
                id="insights-collections-heading"
                title="Collections"
                className={hasPicks || courses.length ? "mt-10" : ""}
                swipe={overview && curatedCollections.length > 1}
                moreSearch={
                  overview
                    ? insightsSectionSearch(search, "collection")
                    : undefined
                }
              >
                {previewParents(curatedCollections).map((collection) => (
                  <InsightCollectionCard
                    key={collection.id}
                    collection={collection}
                  />
                ))}
              </InsightsPreviewSection>
            )}
            {!picksOnly && series.length > 0 && (
              <InsightsPreviewSection
                id="insights-series-heading"
                title="Series"
                className={
                  hasPicks || courses.length || curatedCollections.length
                    ? "mt-10"
                    : ""
                }
                swipe={overview && series.length > 1}
                moreSearch={
                  overview ? insightsSectionSearch(search, "series") : undefined
                }
              >
                {previewParents(series).map((collection) => (
                  <InsightCollectionCard
                    key={collection.id}
                    collection={collection}
                  />
                ))}
              </InsightsPreviewSection>
            )}
            {hasArticles && (
              <div className={hasPicks || hasCollections ? "mt-10" : ""}>
                <InsightsPreviewSection
                  id="insights-articles-heading"
                  title="Articles"
                  moreSearch={
                    overview
                      ? insightsSectionSearch(search, "article")
                      : undefined
                  }
                >
                  {(overview ? shown.slice(0, 6) : shown).map((post, index) => (
                    <div
                      key={post.id}
                      className={`${overview && index >= 3 ? "hidden md:flex" : "flex"} [&>article]:w-full`}
                    >
                      <InsightArticleCard post={post} activeFormat={format} />
                    </div>
                  ))}
                </InsightsPreviewSection>
                {!overview && totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-3 text-sm">
                    {page > 1 ? (
                      <PageLink
                        to="/insights"
                        search={pageSearch(page - 1)}
                        rel="prev"
                        className="flex items-center gap-1 rounded-lg border border-border px-3 py-2"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </PageLink>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      Page {page} of {totalPages}
                    </span>
                    {page < totalPages ? (
                      <PageLink
                        to="/insights"
                        search={pageSearch(page + 1)}
                        rel="next"
                        className="flex items-center gap-1 rounded-lg border border-border px-3 py-2"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </PageLink>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 opacity-40"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
