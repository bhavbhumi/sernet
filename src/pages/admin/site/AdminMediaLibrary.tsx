type FileObject = NonNullable<
  Awaited<ReturnType<ReturnType<typeof supabase.storage.from>["list"]>>["data"]
>[number];
import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { mediaNeedsOptimisation } from "@/lib/mediaUploadPolicy";
import { prepareMediaUpload } from "@/lib/prepareMediaUpload";
import {
  Upload,
  Copy,
  Search,
  Image,
  FileText,
  Film,
  Music,
  RefreshCw,
  ExternalLink,
  FolderOpen,
  CheckCircle2,
} from "lucide-react";
import { RowActions } from "@/components/admin/RowActions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BUCKET = "cms-media";

const SITE_IMAGES = Object.entries(
  import.meta.glob("/src/assets/**/*.{webp,jpg,jpeg,png,svg,gif}", {
    eager: true,
    query: "?url",
    import: "default",
  }) as Record<string, string>,
)
  .map(([path, url]) => ({ path, url, name: path.split("/").pop() ?? path }))
  .sort((a, b) => a.name.localeCompare(b.name));

type MediaFile = {
  name: string;
  id: string;
  updated_at: string;
  metadata?: { size?: number; mimetype?: string };
  publicUrl: string;
};

function fileIcon(mime?: string) {
  if (!mime) return <FileText className="h-8 w-8 text-muted-foreground" />;
  if (mime.startsWith("image/")) return null; // show thumbnail
  if (mime.startsWith("video/"))
    return <Film className="h-8 w-8 text-muted-foreground" />;
  if (mime.startsWith("audio/"))
    return <Music className="h-8 w-8 text-muted-foreground" />;
  return <FileText className="h-8 w-8 text-muted-foreground" />;
}

function formatBytes(bytes?: number) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminMediaLibrary() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaFile | null>(null);
  const [filter, setFilter] = useState<"all" | "image" | "document" | "video">(
    "all",
  );
  const [folder, setFolder] = useState("");

  const {
    data: listing,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["media_library", folder],
    queryFn: async () => {
      const listAll = async (dir: string) => {
        const all: FileObject[] = [];
        for (let offset = 0; ; offset += 1000) {
          const { data, error } = await supabase.storage
            .from(BUCKET)
            .list(dir, {
              limit: 1000,
              offset,
              sortBy: { column: "updated_at", order: "desc" },
            });
          if (error) throw error;
          all.push(...(data ?? []));
          if (!data || data.length < 1000) break;
        }
        return all;
      };
      const toFiles = (dir: string, items: FileObject[]) =>
        items
          .filter((f) => f.id !== null && f.name !== ".emptyFolderPlaceholder")
          .map((f) => {
            const path = dir ? `${dir}/${f.name}` : f.name;
            return {
              ...f,
              name: path,
              publicUrl: supabase.storage.from(BUCKET).getPublicUrl(path).data
                .publicUrl,
            };
          }) as MediaFile[];
      const all = await listAll(folder);
      const folders = all
        .filter((f) => f.id === null)
        .map((f) => f.name as string);
      let files = toFiles(folder, all);
      // Include every nested directory so totals never silently omit Watch assets.
      if (!folder) {
        const visit = async (dir: string): Promise<MediaFile[]> => {
          const items = await listAll(dir);
          const result = toFiles(dir, items);
          for (const child of items.filter((item) => item.id === null)) {
            result.push(...(await visit(`${dir}/${child.name}`)));
          }
          return result;
        };
        for (const dir of folders) files.push(...(await visit(dir)));
        files = files.sort((a, b) =>
          String(b.updated_at ?? "").localeCompare(String(a.updated_at ?? "")),
        );
      }
      return { folders, files };
    },
  });
  const files = listing?.files ?? [];
  const folders = listing?.folders ?? [];

  const deleteMutation = useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase.storage.from(BUCKET).remove([name]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media_library"] });
      toast.success("File deleted");
      setDeleteTarget(null);
    },
    onError: () => toast.error("Failed to delete"),
  });

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let success = 0;
    for (const source of Array.from(files)) {
      const { file, error: issue } = await prepareMediaUpload(source);
      if (issue) {
        toast.error(`${file.name}: ${issue}`);
        continue;
      }
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(folder ? `${folder}/${safeName}` : safeName, file, {
          upsert: false,
        });
      if (error) {
        toast.error(`Failed to upload ${file.name}`);
        continue;
      }
      success++;
    }
    setUploading(false);
    if (success > 0) {
      toast.success(`${success} file(s) uploaded`);
      refetch();
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(url);
    toast.success("URL copied!");
    setTimeout(() => setCopied(null), 2000);
  };

  const mimeType = (f: MediaFile) => f.metadata?.mimetype ?? "";

  const filtered = files.filter((f) => {
    const mime = mimeType(f);
    const matchFilter =
      filter === "all" ||
      (filter === "image" && mime.startsWith("image/")) ||
      (filter === "document" &&
        (mime.includes("pdf") ||
          mime.includes("word") ||
          mime.includes("sheet") ||
          mime.includes("text"))) ||
      (filter === "video" &&
        (mime.startsWith("video/") || mime.startsWith("audio/")));
    const matchSearch =
      search === "" || f.name.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  // Stats
  const total = files.length;
  const images = files.filter((f) => mimeType(f).startsWith("image/")).length;
  const docs = files.filter((f) => {
    const m = mimeType(f);
    return m.includes("pdf") || m.includes("word") || m.includes("sheet");
  }).length;
  const totalSize = files.reduce((acc, f) => acc + (f.metadata?.size ?? 0), 0);

  return (
    <AdminLayout
      title="Media Library"
      subtitle="Upload, browse and manage all site media assets"
    >
      <p className="text-sm text-muted-foreground mb-4">
        Internet-ready upload checks: images ≤1MB, video ≤60MB, audio ≤20MB,
        documents ≤5MB.{" "}
        {
          files.filter((file) => mediaNeedsOptimisation(file.metadata ?? {}))
            .length
        }{" "}
        stored files exceed these budgets. PNG/JPEG uploads automatically become
        smaller WebP copies at 80% quality without cropping or resizing.
        Animation and vector formats are preserved. Existing files and
        social-media editions are not automatically replaced.
      </p>
      {/* Stat chips */}
      <div className="flex flex-wrap gap-2 mb-5">
        {[
          {
            label: "Total Files",
            value: total,
            color: "bg-muted/60 text-foreground border-border",
          },
          {
            label: "Images",
            value: images,
            color:
              "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200",
          },
          {
            label: "Documents",
            value: docs,
            color:
              "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200",
          },
          {
            label: "Storage Used",
            value: formatBytes(totalSize),
            color: "bg-muted text-muted-foreground border-border",
          },
        ].map((chip) => (
          <span
            key={chip.label}
            className={`text-xs font-medium px-3 py-1 rounded-full border ${chip.color}`}
          >
            {chip.label}: <span className="font-bold">{chip.value}</span>
          </span>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search files…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>

        {/* Filter pills */}
        <div className="flex gap-1">
          {(["all", "image", "document", "video"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                filter === f
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="h-8 gap-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="h-8 gap-1.5 text-xs"
          >
            {uploading ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            Upload Files
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,video/*,audio/*"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </div>
      </div>

      {/* Folders */}
      <div className="flex flex-wrap items-center gap-1.5 mb-5 text-xs">
        <span className="text-muted-foreground mr-1">Folder:</span>
        <button
          onClick={() => setFolder("")}
          className={`px-3 py-1.5 rounded-full border font-medium ${folder === "" ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"}`}
        >
          All uploads
        </button>
        {(folder ? [folder, ...folders.map((f) => `${folder}/${f}`)] : folders)
          .filter(Boolean)
          .map((f) => (
            <button
              key={f}
              onClick={() => setFolder(f)}
              className={`px-3 py-1.5 rounded-full border font-medium ${folder === f ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"}`}
            >
              {f === "posts" ? "Insights covers (posts)" : f}
            </button>
          ))}
      </div>

      {/* Drop zone hint */}
      <div
        className="mb-5 border-2 border-dashed border-border rounded-xl p-6 text-center text-sm text-muted-foreground bg-muted/20 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleUpload(e.dataTransfer.files);
        }}
      >
        <FolderOpen className="h-8 w-8 mx-auto mb-2 opacity-40" />
        <p>
          Drag & drop files here or{" "}
          <span className="text-primary underline">browse</span>
        </p>
        <p className="text-xs mt-1">
          Images ≤1MB · Video ≤60MB · Audio ≤20MB · Documents ≤5MB
        </p>
      </div>

      {/* Grid */}
      {isLoading ? (
        <p className="text-sm text-muted-foreground py-12 text-center">
          Loading media…
        </p>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <Image className="h-12 w-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm">No files found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filtered.map((file) => {
            const mime = mimeType(file);
            const isImage = mime.startsWith("image/");
            const isCopied = copied === file.publicUrl;
            return (
              <div
                key={file.id}
                className="group relative bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-all"
              >
                {/* Preview */}
                <div className="aspect-square bg-muted/30 flex items-center justify-center overflow-hidden">
                  {isImage ? (
                    <img
                      src={file.publicUrl}
                      alt={file.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 p-2">
                      {fileIcon(mime)}
                      <span className="text-xs text-muted-foreground uppercase font-mono">
                        {file.name.split(".").pop()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-2">
                  <p
                    className="text-xs text-foreground font-medium truncate"
                    title={file.name}
                  >
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(file.metadata?.size)}
                  </p>
                  {mediaNeedsOptimisation(file.metadata ?? {}) && (
                    <Badge variant="outline" className="text-xs">
                      Optimisation needed
                    </Badge>
                  )}
                </div>

                {/* Actions – shown on hover */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-7 w-full text-xs gap-1"
                    onClick={() => copyUrl(file.publicUrl)}
                  >
                    {isCopied ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy URL
                      </>
                    )}
                  </Button>
                  <div className="mt-1">
                    <RowActions
                      actions={[
                        {
                          label: "Open",
                          icon: <ExternalLink className="h-3.5 w-3.5" />,
                          onClick: () => window.open(file.publicUrl, "_blank"),
                        },
                        {
                          label: "Delete",
                          onClick: () => setDeleteTarget(file),
                          variant: "destructive",
                          separator: true,
                        },
                      ]}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Website images bundled with the site (read-only) */}
      <div className="mt-10">
        <h2 className="text-base font-semibold text-foreground">
          Website images ({SITE_IMAGES.length})
        </h2>
        <p className="text-xs text-muted-foreground mb-4">
          Built into the website pages. Shown for reference; they are changed
          with site updates, not uploaded here.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {SITE_IMAGES.map((img) => (
            <a
              key={img.path}
              href={img.url}
              target="_blank"
              rel="noreferrer"
              className="block border border-border rounded-lg overflow-hidden bg-muted/20 hover:shadow-sm"
            >
              <div className="aspect-video bg-background flex items-center justify-center">
                <img
                  src={img.url}
                  alt={img.name}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <p
                className="px-2 py-1.5 text-[11px] text-muted-foreground truncate"
                title={img.path}
              >
                {img.name}
              </p>
            </a>
          ))}
        </div>
      </div>

      {/* Delete confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete file?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-mono text-xs break-all">
                {deleteTarget?.name}
              </span>{" "}
              will be permanently removed from the media library. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.name)
              }
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
