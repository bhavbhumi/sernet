import { ExternalLink } from 'lucide-react';
import { normalizeBody } from '@/components/shared/ArticleBodyRenderer';

/** Move only the featured image out of the displayed body; retain all notes, links and other visuals. */
export function imageWatchBody(body: string, imageUrl: string): string {
  return normalizeBody(body).split('\n').filter((line) => {
    const image = line.trim().match(/^!\[[^\]]*\]\(([^)]+)\)$/);
    return image?.[1] !== imageUrl;
  }).join('\n');
}

export function ImageWatchExperience({ title, imageUrl }: { title: string; imageUrl: string }) {
  return (
    <section aria-label={`View ${title}`} className="mb-8 min-w-0">
      <a
        href={imageUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View full-size image in a new tab"
        className="block h-[calc(100svh-10rem)] max-h-[70rem] overflow-hidden rounded-lg border border-border bg-muted/20 p-2 shadow-sm focus-visible:outline-2 focus-visible:outline-primary sm:p-3"
      >
        <img src={imageUrl} alt={title} fetchPriority="high" className="h-full w-full object-contain" />
      </a>
      <p className="mt-3 text-right text-xs">
        <a href={imageUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
          Open full-size image <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </p>
    </section>
  );
}