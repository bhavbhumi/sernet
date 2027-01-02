import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ToolkitActions } from "./ToolkitActions";
import {
  formatToolkitDate,
  formatToolkitFileSize,
  toolkitFileTypeLabel,
  type Toolkit,
} from "@/lib/toolkits";

export function ToolkitDetailContent({
  toolkit,
  showActions = true,
}: {
  toolkit: Toolkit;
  showActions?: boolean;
}) {
  return (
    <article className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="min-w-0">
        {toolkit.cover_url ? (
          <img
            src={toolkit.cover_url}
            alt=""
            width={1200}
            height={750}
            fetchPriority="high"
            className="aspect-[16/10] w-full rounded-lg border object-cover"
          />
        ) : (
          <div className="flex aspect-[16/10] w-full items-center justify-center rounded-lg border bg-muted text-muted-foreground">
            <FileText className="h-12 w-12" aria-hidden="true" />
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{toolkit.category.name}</Badge>
          {toolkit.is_featured && <Badge variant="outline">Featured</Badge>}
        </div>
        <h2 className="mt-4 text-2xl font-semibold">About this toolkit</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          {toolkit.short_description}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Intended for:{" "}
          <span className="text-foreground">{toolkit.intended_audience}</span>
        </p>
      </div>
      <aside className="rounded-lg border bg-card p-5 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold">Toolkit details</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-muted-foreground">File type</dt>
            <dd className="mt-1 font-medium">
              {toolkitFileTypeLabel(toolkit.version.file_type)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">File size</dt>
            <dd className="mt-1 font-medium">
              {formatToolkitFileSize(toolkit.version.file_size_bytes)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Version</dt>
            <dd className="mt-1 font-medium">
              {toolkit.version.version_number}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Published</dt>
            <dd className="mt-1 font-medium">
              {formatToolkitDate(toolkit.published_at)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Last updated</dt>
            <dd className="mt-1 font-medium">
              {formatToolkitDate(toolkit.updated_at)}
            </dd>
          </div>
        </dl>
        {showActions && (
          <div className="mt-6">
            <ToolkitActions toolkit={toolkit} />
          </div>
        )}
      </aside>
    </article>
  );
}
