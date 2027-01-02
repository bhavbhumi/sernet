import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import {
  privateToolkitCoverPath,
  toolkitAdminFileUrl,
} from "@/lib/toolkitStorage";
import type { Toolkit } from "@/lib/toolkits";
import { ToolkitDetailContent } from "./ToolkitDetailContent";

type Version = Toolkit["version"];

export function ToolkitAdminPreview({
  toolkit,
  versions,
}: {
  toolkit: Toolkit;
  versions: Version[];
}) {
  const [versionId, setVersionId] = useState(toolkit.version.id);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const version =
    versions.find((entry) => entry.id === versionId) ?? toolkit.version;

  useEffect(() => {
    const abort = new AbortController();
    const urls: string[] = [];
    setFileUrl(null);
    setCoverUrl(null);
    setError("");
    async function load() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session)
        throw new Error(
          "Sign in as an authorized administrator to preview this version.",
        );
      const getBlob = async (cover: boolean) => {
        const response = await fetch(
          toolkitAdminFileUrl(toolkit.slug, versionId, cover),
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
            signal: abort.signal,
            cache: "no-store",
          },
        );
        if (!response.ok)
          throw new Error(
            response.status === 401 || response.status === 403
              ? "An authorized administrator session is required."
              : "This private file is unavailable. Confirm private Toolkit storage is configured.",
          );
        const blob = await response.blob();
        if (abort.signal.aborted) return null;
        const url = URL.createObjectURL(blob);
        urls.push(url);
        return url;
      };
      const file = await getBlob(false);
      if (!abort.signal.aborted) setFileUrl(file);
      if (privateToolkitCoverPath(toolkit.cover_url)) {
        const cover = await getBlob(true);
        if (!abort.signal.aborted) setCoverUrl(cover);
      }
    }
    void load().catch((cause: unknown) => {
      if (!abort.signal.aborted)
        setError(
          cause instanceof Error ? cause.message : "Private file unavailable.",
        );
    });
    return () => {
      abort.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [toolkit.slug, toolkit.cover_url, versionId]);

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Private administrator preview. This does not publish the toolkit.
      </p>
      <div className="space-y-2">
        <Label htmlFor="toolkit-preview-version">Preview version</Label>
        <Select value={versionId} onValueChange={setVersionId}>
          <SelectTrigger id="toolkit-preview-version">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {versions.map((entry) => (
              <SelectItem key={entry.id} value={entry.id}>
                v{entry.version_number} · {entry.file_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {fileUrl ? (
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <a href={fileUrl} target="_blank" rel="noopener noreferrer">
              Open private PDF or file
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={fileUrl} download={version.file_name}>
              Download original
            </a>
          </Button>
        </div>
      ) : (
        !error && <p role="status">Loading private version…</p>
      )}
      <ToolkitDetailContent
        toolkit={{
          ...toolkit,
          version,
          cover_url: privateToolkitCoverPath(toolkit.cover_url)
            ? coverUrl
            : toolkit.cover_url,
        }}
        showActions={false}
      />
    </div>
  );
}
