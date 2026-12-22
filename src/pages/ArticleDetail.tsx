import { lessonLabel, topicLabel } from '@/lib/insightCollections';
import { InlineNewsletter } from '@/components/insights/InlineNewsletter';
import { WatchExperience } from '@/components/insights/WatchExperience';
import { PostBreadcrumb, PostFooter } from '@/components/insights/PostContext';
import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/shared/SEOHead';
import { ArrowLeft, Calendar, User, Clock, FileText, Image, Headphones, Video, Heart, Share2, List, Download, GraduationCap, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { AISummarizer } from '@/components/shared/AISummarizer';
import { motion } from 'framer-motion';
import { useArticleEngagement } from '@/hooks/useArticleEngagement';
import { useToast } from '@/hooks/use-toast';
import { ArticleBodyRenderer, extractToc, TocEntry } from '@/components/shared/ArticleBodyRenderer';
import { articlePath, articleShareImage, articleSeo } from '@/lib/articleMetadata';
import { sifUpdateLabel } from '@/lib/sifPlaybook';
import { articleQueryOptions } from '@/lib/articleRoute';
import { articleCollectionNavigationQueryOptions, courseNavigationFor } from '@/lib/articleNavigation';

const formatIcons: Record<string, React.ElementType> = {
  Text: FileText,
  Image: Image,
  Audio: Headphones,
  Video: Video,
};

const formatColors: Record<string, string> = {
  Text: 'bg-blue-500/10 text-blue-600',
  Image: 'bg-emerald-500/10 text-emerald-600',
  Audio: 'bg-purple-500/10 text-purple-600',
  Video: 'bg-red-500/10 text-red-600',
};

// Sticky Table-of-Contents component
function TableOfContents({ toc, activeSlug, isCourse = false }: { toc: TocEntry[]; activeSlug: string; isCourse?: boolean }) {
  const activeRef = useRef<HTMLAnchorElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const active = activeRef.current;
    const container = scrollRef.current;
    if (active && container) {
      const item = active.getBoundingClientRect();
      const bounds = container.getBoundingClientRect();
      if (item.top < bounds.top) container.scrollTop -= bounds.top - item.top;
      else if (item.bottom > bounds.bottom) container.scrollTop += item.bottom - bounds.bottom;
    }
  }, [activeSlug]);

  if (!toc.length) return null;

  return (
    <aside className="min-h-0 flex flex-col rounded-lg border border-border/60 bg-muted/30 overflow-hidden">
        <div className="flex items-center gap-2 p-4 pb-3 text-sm font-semibold text-foreground shrink-0">
          <List className="h-4 w-4 text-primary" />
          {isCourse ? 'Section Index' : 'Topic Index'}
        </div>
        <div ref={scrollRef} className="min-h-0 overflow-y-auto px-3 pb-3" style={{ scrollbarWidth: 'thin' }}>
        <nav aria-label={isCourse ? 'Section Index' : 'Topic Index'} className="space-y-1">
          {toc.map((entry) => {
            const isActive = activeSlug === entry.slug;
            return (
              <a
                key={entry.slug}
                ref={isActive ? activeRef : undefined}
                href={`#${entry.slug}`}
                aria-current={isActive ? 'location' : undefined}
                className={`block text-sm leading-snug py-2 transition-colors rounded px-2 focus-visible:outline-2 focus-visible:outline-primary ${
                  entry.level === 1 ? 'font-semibold' : entry.level === 2 ? 'pl-3' : 'pl-5 text-muted-foreground'
                } ${
                  isActive
                    ? 'text-primary bg-primary/10 font-medium border-l-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {entry.text}
              </a>
            );
          })}
        </nav>
        </div>
    </aside>
  );
}

export default function ArticleDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [activeSlug, setActiveSlug] = useState('');

  const { data: article, isLoading } = useQuery({
    ...articleQueryOptions(id ?? ''),
    enabled: !!id,
  });
  const { data: collectionNavigation } = useQuery({
    ...articleCollectionNavigationQueryOptions(article?.collection_id ?? null),
    enabled: !!article,
  });

  const { likeCount, liked, shareCount, alreadyShared, toggleLike, recordShare } = useArticleEngagement(id ?? '');

  // Extract TOC from article body
  const allToc: TocEntry[] = article?.body ? extractToc(article.body) : [];
  const toc = collectionNavigation?.collection.kind === 'course' && (article?.topic_number || article?.topic_title) ? allToc.filter(entry => /^Section /i.test(entry.text)) : allToc;
  // Only these headings become chips in the mobile topic index
  const mobileToc = toc;

  // Intersection observer to highlight active TOC section
  useEffect(() => {
    if (!toc.length) return;
    const headingEls = toc.map(({ slug }) => document.getElementById(slug)).filter(Boolean) as HTMLElement[];
    if (!headingEls.length) return;
    setActiveSlug(headingEls[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.length) return;
        const passed = headingEls.filter(el => el.getBoundingClientRect().top <= 140);
        setActiveSlug((passed.at(-1) ?? headingEls[0]).id);
      },
      { rootMargin: '-100px 0px -65% 0px', threshold: 0 }
    );
    headingEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc.length, article?.body]);

  const handleShare = async () => {
    const url = window.location.href;
    const isNew = await recordShare();
    navigator.clipboard.writeText(url);
    toast({
      title: '🔗 Link copied!',
      description: isNew
        ? 'Share count recorded. Paste it anywhere to share!'
        : 'Link copied to clipboard. Paste it anywhere to share.',
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container-sernet py-16 max-w-5xl mx-auto space-y-4">
          <div className="h-6 w-32 bg-muted animate-pulse rounded" />
          <div className="h-10 w-3/4 bg-muted animate-pulse rounded" />
          <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
          <div className="space-y-2 mt-8">
            {Array(8).fill(0).map((_, i) => <div key={i} className="h-4 bg-muted animate-pulse rounded" />)}
          </div>
        </div>
      </Layout>
    );
  }

  if (!article) {
    return (
      <Layout>
        <div className="container-sernet py-24 text-center">
          <h1 className="text-2xl font-semibold mb-4">Article not found</h1>
          <Link to="/insights" className="text-primary hover:underline flex items-center gap-1 justify-center">
            <ArrowLeft className="h-4 w-4" /> Back to Insights
          </Link>
        </div>
      </Layout>
    );
  }

  const FormatIcon = formatIcons[article.format] ?? FileText;
  const fmtColor = formatColors[article.format] ?? formatColors['Text'];
  const dateStr = (article.item_date || article.published_at)
    ? new Date((article.item_date || article.published_at)!).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  const LikeButton = ({ size = 'sm' }: { size?: 'sm' | 'md' }) => (
    <button
      onClick={toggleLike}
      className={`flex items-center gap-1.5 rounded-full text-sm border transition-colors ${
        size === 'md' ? 'px-4 py-2' : 'px-3 py-1.5'
      } ${
        liked
          ? 'bg-red-50 border-red-200 text-red-500 dark:bg-red-950/30 dark:border-red-800'
          : 'border-border text-muted-foreground hover:border-red-300 hover:text-red-500'
      }`}
    >
      <Heart className={`h-4 w-4 ${liked ? 'fill-red-500' : ''}`} />
      <span>{likeCount > 0 ? `${likeCount} ` : ''}{liked ? 'Liked' : 'Like'}</span>
    </button>
  );

  const ShareButton = ({ size = 'sm' }: { size?: 'sm' | 'md' }) => (
    <button
      onClick={handleShare}
      className={`flex items-center gap-1.5 rounded-full text-sm border transition-colors ${
        size === 'md' ? 'px-4 py-2' : 'px-3 py-1.5'
      } ${
        alreadyShared
          ? 'border-primary/40 text-primary bg-primary/5'
          : 'border-border text-muted-foreground hover:border-primary hover:text-primary'
      }`}
      title={alreadyShared ? 'Copy link again' : 'Copy & share link'}
    >
      <Share2 className="h-4 w-4" />
      <span>{shareCount > 0 ? `${shareCount} ` : ''}Share</span>
    </button>
  );

  const isImageUrl = (url: string | null) => url && /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(url);
  // thumbnail_url or media_url (now stores actual image, not blog URL)
  const sidebarImageUrl = article.thumbnail_url || (isImageUrl(article.media_url) ? article.media_url : null);
  const mk = (article as { media_kind?: string }).media_kind;
  const mediaFormat = mk === 'audio' ? 'Audio' : mk === 'video' ? 'Video' : article.format;
  const isVideoWatch = Boolean(article.media_url && mediaFormat === 'Video');
  const hasMedia = !isVideoWatch && (sidebarImageUrl || (article.media_url && mediaFormat === 'Audio'));

  const seo = articleSeo(article);
  const parentKind = collectionNavigation?.collection.kind;
  const isCourseMember = parentKind === 'course';
  const isOrderedMember = Boolean(collectionNavigation && parentKind !== 'series' && collectionNavigation.lessons.some(lesson => lesson.collection_part !== null));
  const courseNavigation = isOrderedMember && collectionNavigation
    ? courseNavigationFor(article.id, collectionNavigation.lessons)
    : null;

  return (
    <Layout>
      <SEOHead
        title={seo.title}
        exactTitle
        description={seo.description}
        path={articlePath(article.id, article.content_type)}
        image={articleShareImage(sidebarImageUrl)}
        type="article"
        structuredDataManagedByRoute
      />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="container-sernet py-8 md:py-10 max-w-6xl mx-auto"
      >
        <PostBreadcrumb post={article} />

        {/* Two-column layout: TOC sidebar + main content */}
        <div className={`grid gap-6 lg:gap-8 items-start ${(hasMedia || toc.length > 0) ? 'md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)]' : ''}`}>
          {/* LEFT: TOC sidebar (only shown when there are 2+ headings) */}
          {(hasMedia || toc.length > 0) && (
            <div className="hidden md:flex flex-col gap-3 sticky top-24 self-start max-h-[calc(100dvh-8rem)] min-h-0 overflow-hidden" data-testid="article-sidebar">
              {/* Media / thumbnail at top of sidebar column */}
              {hasMedia && (
                <div className="w-full shrink-0">
                  {article.media_url && mediaFormat === 'Audio' && (
                    <div className="p-3 bg-muted/40 rounded-xl border border-border mb-3">
                      <audio controls className="w-full" src={article.media_url} />
                    </div>
                  )}
                  {article.media_url && mediaFormat === 'Video' && (
                    <div className="rounded-xl overflow-hidden border border-border aspect-video mb-3">
                      <video controls preload="metadata" poster={article.thumbnail_url ?? undefined} className="w-full h-full" src={article.media_url} />
                    </div>
                  )}
                  {sidebarImageUrl && (
                    <div className="rounded-xl overflow-hidden border border-border mb-3">
                      <img src={sidebarImageUrl} alt={article.title} width={1792} height={1008} fetchPriority="high" className="w-full aspect-video object-contain" />
                    </div>
                  )}
                </div>
              )}
              <TableOfContents toc={toc} activeSlug={activeSlug} isCourse={collectionNavigation?.collection.kind === 'course'} />
            </div>
          )}

          {/* MAIN: Article content */}
          <article className="min-w-0 w-full max-w-3xl" data-testid="article-content">
            {/* Mobile: image + TOC at top before everything else */}
            {(hasMedia || toc.length > 0) && (
              <div className="md:hidden mb-6">
                {!isVideoWatch && sidebarImageUrl && (
                  <div className="rounded-xl overflow-hidden border border-border mb-4">
                    <img src={sidebarImageUrl} alt={article.title} width={1792} height={1008} className="w-full aspect-video object-contain" onError={(e) => { const wrapper = (e.target as HTMLElement).closest('.rounded-xl'); if (wrapper) (wrapper as HTMLElement).style.display = 'none'; }} />
                  </div>
                )}
                {article.media_url && mediaFormat === 'Audio' && (
                  <div className="p-4 bg-muted/40 rounded-xl border border-border mb-4">
                    <audio controls className="w-full" src={article.media_url} />
                  </div>
                )}
                {!isVideoWatch && article.media_url && mediaFormat === 'Video' && (
                  <div className="rounded-xl overflow-hidden border border-border aspect-video mb-4">
                    <video controls preload="metadata" poster={article.thumbnail_url ?? undefined} className="w-full h-full" src={article.media_url} />
                  </div>
                )}
                {mobileToc.length > 0 && (
                  <details className="bg-muted/30 border border-border/60 rounded-lg p-4">
                    <summary className="cursor-pointer text-sm font-semibold text-foreground">
                      <span className="inline-flex items-center gap-2"><List className="h-4 w-4 text-primary" />{isCourseMember ? 'Section Index' : 'Topic Index'}</span>
                    </summary>
                    <nav aria-label={isCourseMember ? 'Mobile Section Index' : 'Mobile Topic Index'} className="mt-3 max-h-72 overflow-y-auto space-y-1">
                      {mobileToc.map((entry) => (
                        <a
                          key={entry.slug}
                          href={`#${entry.slug}`}
                          aria-current={activeSlug === entry.slug ? 'location' : undefined}
                          className={`block text-sm py-2 text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary ${entry.level === 3 ? 'pl-4' : ''}`}
                        >
                          {entry.text}
                        </a>
                      ))}
                    </nav>
                  </details>
                )}
              </div>
            )}

            {collectionNavigation && (
              <Link
                to={`/insights/collections/${collectionNavigation.collection.slug}`}
                className="mb-5 flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3.5 transition-colors hover:bg-primary/10"
              >
                {isCourseMember ? <GraduationCap className="h-5 w-5 shrink-0 text-primary" /> : <Layers className="h-5 w-5 shrink-0 text-primary" />}
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium uppercase tracking-wide text-primary">Part of {parentKind ?? 'collection'}</span>
                  <span className="block break-words text-sm font-semibold text-foreground">{collectionNavigation.collection.title}</span>
                  {isCourseMember && (article.topic_number || article.topic_title) && <span className="mt-1 block text-xs text-primary">{topicLabel(article.topic_number, article.topic_title)} → {[lessonLabel(article), article.lesson_title || article.title].filter(Boolean).join(' · ')}</span>}
                </span>
                {courseNavigation?.currentPart && (
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">{isCourseMember ? `${lessonLabel(article) ?? 'Lesson'} · ${courseNavigation.position ?? courseNavigation.currentPart} of ${courseNavigation.totalParts}` : `Part ${String(courseNavigation.currentPart).padStart(2, '0')} of ${courseNavigation.totalParts}`}</span>
                )}
                <ChevronRight className="h-4 w-4 shrink-0 text-primary" />
              </Link>
            )}

            {/* Badges */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
                {article.category}
              </span>
              <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center gap-1.5 ${fmtColor}`}>
                <FormatIcon className="h-3.5 w-3.5" />
                {article.format}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl md:text-3xl font-semibold text-foreground leading-tight mb-4 break-words">{article.lesson_title || article.title}</h1>

            {/* Meta + Engagement row */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div className="flex items-center gap-5 text-sm text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1.5"><User className="h-4 w-4" />{article.author}</span>
                {dateStr && <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{dateStr}</span>}
                {sifUpdateLabel(article.title, article.updated_at) && <time dateTime={article.updated_at ?? undefined}>{sifUpdateLabel(article.title, article.updated_at)}</time>}
                {article.read_time && <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{article.read_time}</span>}
              </div>
              <div className="flex items-center gap-3">
                <LikeButton />
                <ShareButton />
              </div>
            </div>

            {/* Excerpt */}
            {article.excerpt && (
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed border-l-4 border-primary/40 pl-4 italic">
                {article.excerpt}
              </p>
            )}

            {isVideoWatch && article.media_url && (
              <WatchExperience
                title={article.title}
                videoUrl={article.media_url}
                posterUrl={article.thumbnail_url}
                body={article.body ?? ''}
              />
            )}

            {/* Report download */}
            {article.file_url && (
              <a
                href={article.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 mb-6 p-4 rounded-lg border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors group"
              >
                <span className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary/10 text-primary shrink-0">
                  <Download className="h-5 w-5" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Download the full report</span>
                  <span className="block text-xs text-muted-foreground">PDF document — opens in a new tab</span>
                </span>
                <ArrowLeft className="h-4 w-4 text-primary rotate-180 shrink-0" />
              </a>
            )}

            {/* AI Summarizer */}
            {article.body && (
              <AISummarizer
                contentId={article.id}
                title={article.title}
                body={article.body}
                contentType="article"
              />
            )}

            {/* Body — rich renderer */}
            {article.body && (
              <div className="text-foreground leading-relaxed">
                <ArticleBodyRenderer body={article.body} />
              </div>
            )}

            {collectionNavigation && (
              <nav aria-label={isCourseMember ? 'Course navigation' : 'Collection navigation'} className="mt-10 border-t border-border pt-6">
                {isOrderedMember && courseNavigation ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {courseNavigation.previous ? (
                      <Link to={articlePath(courseNavigation.previous.id, courseNavigation.previous.content_type)} className="group rounded-lg border border-border p-4 transition-colors hover:border-primary/40 hover:bg-primary/5">
                        <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground"><ChevronLeft className="h-4 w-4" />Previous lesson</span>
                        <span className="mt-2 block break-words text-sm font-semibold text-foreground group-hover:text-primary">{isCourseMember ? lessonLabel(courseNavigation.previous) ?? 'Lesson' : `Part ${String(courseNavigation.previous.collection_part ?? '').padStart(2, '0')}`}: {courseNavigation.previous.lesson_title || courseNavigation.previous.title}</span>
                      </Link>
                    ) : <div className="hidden sm:block" />}
                    {courseNavigation.next ? (
                      <Link to={articlePath(courseNavigation.next.id, courseNavigation.next.content_type)} className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-primary/40 hover:bg-primary/5">
                        <span className="flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground">Next lesson<ChevronRight className="h-4 w-4" /></span>
                        <span className="mt-2 block break-words text-sm font-semibold text-foreground group-hover:text-primary">{isCourseMember ? lessonLabel(courseNavigation.next) ?? 'Lesson' : `Part ${String(courseNavigation.next.collection_part ?? '').padStart(2, '0')}`}: {courseNavigation.next.lesson_title || courseNavigation.next.title}</span>
                      </Link>
                    ) : (
                      <Link to={`/insights/collections/${collectionNavigation.collection.slug}`} className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-primary/40 hover:bg-primary/5">
                        <span className="flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground">{isCourseMember ? 'Course complete' : 'Final chapter'}<ChevronRight className="h-4 w-4" /></span>
                        <span className="mt-2 block text-sm font-semibold text-foreground group-hover:text-primary">Return to the publication overview</span>
                      </Link>
                    )}
                  </div>
                ) : (
                  <Link to={`/insights/collections/${collectionNavigation.collection.slug}`} className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                    View full {isCourseMember ? 'course' : 'collection'}<ChevronRight className="h-4 w-4" />
                  </Link>
                )}
              </nav>
            )}

            <PostFooter post={article} />

            <InlineNewsletter className="mt-10" />

            {/* Bottom engagement bar */}
            <div className="mt-12 pt-6 border-t border-border flex items-center justify-between flex-wrap gap-3">
              <p className="text-sm text-muted-foreground">Was this article helpful?</p>
              <div className="flex items-center gap-3">
                <LikeButton size="md" />
                <ShareButton size="md" />
              </div>
            </div>
          </article>
        </div>
      </motion.div>
    </Layout>
  );
}
