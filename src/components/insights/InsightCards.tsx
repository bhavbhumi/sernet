import { ArrowRight, BookOpen, Calendar, GraduationCap, Headphones, Image as ImageIcon, Layers, PlayCircle, Star, type LucideIcon } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { mediaGroupOf, postPath, type MediaGroup } from '@/lib/insightsTaxonomy';
import { publicationLabel, lessonLabel, topicLabel } from '@/lib/insightCollections';
import { sifUpdateLabel } from '@/lib/sifPlaybook';
import type { InsightsCollection, InsightsPost } from '@/lib/insightsPosts';
import { formatAction, formatLabel, storyVersions } from '@/lib/insightsCompanions';

const FORMAT_ICON: Record<MediaGroup, LucideIcon> = { Read: BookOpen, Watch: PlayCircle, Listen: Headphones };

export function InsightCollectionCard({ collection }: { collection: InsightsCollection }) {
  const href = `/insights/collections/${collection.slug}`;
  const label = publicationLabel(collection.kind);
  const isCourse = collection.kind === 'course';
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-primary/30 bg-primary/5 transition-shadow hover:shadow-lg">
      {collection.cover_url && (
        <Link to={href} aria-label={`View ${collection.title} ${label.toLowerCase()}`} className="relative block aspect-video w-full shrink-0 overflow-hidden border-b border-primary/20 bg-muted/30">
          <img src={collection.cover_url} alt={`${collection.title} ${label.toLowerCase()} cover`} width={1792} height={1008} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap gap-1.5 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">{isCourse ? <GraduationCap className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}{label}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-muted-foreground"><Layers className="h-3.5 w-3.5" />{collection.parts} {isCourse ? 'lessons' : collection.kind === 'series' ? 'editions' : 'articles'}</span>
          {collection.availableFormats.map(format => { const Icon = FORMAT_ICON[format]; return <span key={format} className="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-muted-foreground"><Icon className="h-3.5 w-3.5" />{format}</span>; })}
        </div>
        <Link to={href}><h3 className="mb-2 break-words text-lg font-semibold leading-snug text-foreground transition-colors hover:text-primary">{collection.title}</h3></Link>
        <p className="mb-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{collection.description}</p>
        {collection.matchingTitle && <p className="mb-3 text-xs text-primary">Matching {collection.kind === 'series' ? 'edition' : 'chapter'}: {collection.matchingTitle}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-primary/20 pt-3 text-xs text-muted-foreground">
          <span>{isCourse ? 'Guided learning' : collection.kind === 'series' ? 'Dated editions' : 'Focused collection'}</span>
          <Link to={href} className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">View {label.toLowerCase()} <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </article>
  );
}

export function InsightArticleCard({ post, activeFormat }: { post: InsightsPost; activeFormat?: string }) {
  const img = post.thumbnail_url || (post.media_url && /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(post.media_url) ? post.media_url : null);
  const date = post.item_date || post.published_at;
  const versions = storyVersions(post, activeFormat);
  const href = postPath(versions[0] ?? post);
  const labels = [...new Set(versions.map(version => formatLabel(version.media_kind)))];
  const hasVideo = versions.some(version => version.media_kind === 'video');
  const hasImage = versions.some(version => version.media_kind === 'image' || version.media_kind === 'gif');
  const updated = sifUpdateLabel(post.title, post.updated_at);
  const part = post.collection_part ? String(post.collection_part).padStart(2, '0') : null;
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border/60 bg-card transition-shadow hover:shadow-lg">
      {img && (
        <Link to={href} className="relative block aspect-video w-full shrink-0 overflow-hidden bg-muted/30">
          <img src={img} alt={post.title} width={1792} height={1008} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
          {(hasVideo || hasImage) && <span aria-hidden="true" className="absolute bottom-2 right-2 rounded-md border border-border bg-background/95 p-1.5 text-primary">{hasVideo ? <PlayCircle className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}</span>}
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap gap-1.5 text-xs">
          {labels.map(label => <span key={label} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-muted-foreground">{label}</span>)}
          {post.is_featured && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary"><Star className="h-3.5 w-3.5 fill-current" />Editor’s Pick</span>}
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">{post.category}</span>
          {post.sub_category && <span className="rounded-full bg-muted px-2 py-1 text-muted-foreground">{post.sub_category}</span>}
        </div>
        {post.collection && <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-primary">{post.collection.title}{post.collection.kind === 'course' ? `${post.topic_number || post.topic_title ? ` → ${topicLabel(post.topic_number, post.topic_title)}` : ''}${lessonLabel(post) ? ` → ${lessonLabel(post)}` : ''}` : part ? ` · Part ${part}` : ''}</p>}
        <Link to={href}><h3 className="mb-2 break-words text-lg font-semibold leading-snug text-foreground transition-colors hover:text-primary">{post.lesson_title || post.title}</h3></Link>
        {post.excerpt && <p className="mb-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>}
        <div className="mt-auto space-y-3 border-t border-border/40 pt-3 text-xs text-muted-foreground">
          <div className="min-w-0">
            {date && <time dateTime={date} className="flex items-center gap-1.5"><Calendar className="h-3 w-3 shrink-0" />{new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time>}
            {updated && <time dateTime={post.updated_at ?? undefined} className="mt-1 block text-[10px] leading-relaxed">{updated}</time>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">{versions.map(version => { const Icon = version.media_kind === 'image' || version.media_kind === 'gif' ? ImageIcon : FORMAT_ICON[mediaGroupOf(version.media_kind)]; return <Link key={version.id} to={postPath(version)} aria-label={`${formatAction(version.media_kind)}: ${version.title}`} className="inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-primary hover:underline"><Icon className="h-4 w-4 shrink-0" />{formatAction(version.media_kind)}<ArrowRight className="h-3.5 w-3.5" /></Link>; })}</div>
        </div>
      </div>
    </article>
  );
}
