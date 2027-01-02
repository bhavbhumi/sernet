import { useState } from "react";
import { Copy, Download, Eye, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatToolkitDate,
  formatToolkitFileSize,
  toolkitFileTypeLabel,
  toolkitFileUrl,
  toolkitUrl,
  type Toolkit,
} from "@/lib/toolkits";
import { ToolkitAssistanceDialog } from "./ToolkitAssistanceDialog";

export function ToolkitActions({ toolkit }: { toolkit: Toolkit }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [assistanceOpen, setAssistanceOpen] = useState(false);
  const isPdf = toolkit.version.file_type === "application/pdf";
  const shareUrl = toolkitUrl(toolkit.slug);
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${toolkit.title} — ${shareUrl}`)}`;

  const track = (event: string) => {
    window.__lovableEvents?.track?.(event, {
      toolkit_slug: toolkit.slug,
      category: toolkit.category.slug,
      file_type: toolkit.version.file_type,
    });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      track("project.toolkit_link_copied");
      toast.success("Toolkit link copied");
    } catch {
      toast.error("Copy the link from your browser address bar instead.");
    }
  };

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setPreviewOpen(true);
            track("project.toolkit_preview_clicked");
          }}
        >
          <Eye className="h-4 w-4" /> Preview
        </Button>
        <a
          href={toolkitFileUrl(toolkit.slug, true)}
          className="btn-primary inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium"
          onClick={() => track("project.toolkit_download_clicked")}
        >
          <Download className="h-4 w-4" /> Download
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          onClick={() => track("project.toolkit_whatsapp_share_clicked")}
        >
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
        <Button type="button" variant="outline" onClick={copyLink}>
          <Copy className="h-4 w-4" /> Copy link
        </Button>
      </div>
      <Button
        type="button"
        variant="ghost"
        className="mt-3 w-full"
        onClick={() => setAssistanceOpen(true)}
      >
        <Share2 className="h-4 w-4" /> Request assistance
      </Button>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{toolkit.title}</DialogTitle>
            <DialogDescription>{toolkit.short_description}</DialogDescription>
          </DialogHeader>
          {toolkit.cover_url && (
            <img
              src={toolkit.cover_url}
              alt=""
              width={800}
              height={500}
              loading="lazy"
              className="aspect-[16/10] w-full rounded-md object-cover"
            />
          )}
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Audience</dt>
              <dd className="mt-1">{toolkit.intended_audience}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Category</dt>
              <dd className="mt-1">{toolkit.category.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">File</dt>
              <dd className="mt-1">
                {toolkitFileTypeLabel(toolkit.version.file_type)} ·{" "}
                {formatToolkitFileSize(toolkit.version.file_size_bytes)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Version</dt>
              <dd className="mt-1">{toolkit.version.version_number}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Published</dt>
              <dd className="mt-1">
                {formatToolkitDate(toolkit.published_at)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last updated</dt>
              <dd className="mt-1">{formatToolkitDate(toolkit.updated_at)}</dd>
            </div>
          </dl>
          {isPdf ? (
            <a
              href={toolkitFileUrl(toolkit.slug)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium"
            >
              <Eye className="h-4 w-4" /> Open PDF in a new tab
            </a>
          ) : (
            <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
              This spreadsheet preview shows its details and cover. Download the
              file to open and use it in your spreadsheet application.
            </p>
          )}
        </DialogContent>
      </Dialog>
      <ToolkitAssistanceDialog
        toolkit={toolkit}
        open={assistanceOpen}
        onOpenChange={setAssistanceOpen}
      />
    </>
  );
}
