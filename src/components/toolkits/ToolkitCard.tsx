import { FileText, Star } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Badge } from "@/components/ui/badge";
import {
  formatToolkitDate,
  formatToolkitFileSize,
  toolkitFileTypeLabel,
  toolkitPath,
  type Toolkit,
} from "@/lib/toolkits";

export function ToolkitCard({ toolkit }: { toolkit: Toolkit }) {
  return (
    <Link
      to={toolkitPath(toolkit.slug)}
      className="editorial-card group block h-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-xs"
      aria-label={`View ${toolkit.title}`}
    >
      <article className="flex h-full flex-col">
        {toolkit.cover_url ? (
          <img
            src={toolkit.cover_url}
            alt=""
            width={800}
            height={500}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[16/10] w-full items-center justify-center bg-muted text-muted-foreground">
            <FileText className="h-10 w-10" aria-hidden="true" />
          </div>
        )}
        <div className="flex flex-1 flex-col p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{toolkit.category.name}</Badge>
            {toolkit.is_featured && (
              <Badge variant="outline" className="gap-1">
                <Star className="h-3 w-3" aria-hidden="true" /> Featured
              </Badge>
            )}
          </div>
          <h2 className="editorial-card-title text-xl font-semibold leading-snug text-foreground">
            {toolkit.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {toolkit.short_description}
          </p>
          <dl className="mt-5 space-y-2 text-xs text-muted-foreground">
            <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-2">
              <dt>Audience</dt>
              <dd className="text-foreground">{toolkit.intended_audience}</dd>
            </div>
            <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-2">
              <dt>File</dt>
              <dd className="text-foreground">
                {toolkitFileTypeLabel(toolkit.version.file_type)} ·{" "}
                {formatToolkitFileSize(toolkit.version.file_size_bytes)}
              </dd>
            </div>
          </dl>
          <div className="mt-auto flex flex-wrap gap-x-2 gap-y-1 pt-5 text-xs text-muted-foreground">
            <span>Version {toolkit.version.version_number}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {formatToolkitDate(toolkit.updated_at)}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
