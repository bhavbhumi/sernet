import { queryOptions } from "@tanstack/react-query";
import { getPublicToolkit, getPublicToolkits } from "./toolkits.functions";

const SITE_URL = "https://sernetindia.com";

export type ToolkitCategory = {
  id: string;
  name: string;
  slug: string;
};

export type ToolkitVersion = {
  id: string;
  version_number: string;
  file_type: string;
  file_name: string;
  file_size_bytes: number;
};

export type Toolkit = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  cover_url: string | null;
  intended_audience: string;
  status: "draft" | "published" | "archived";
  is_featured: boolean;
  published_at: string | null;
  updated_at: string;
  category: ToolkitCategory;
  version: ToolkitVersion;
};

export function toolkitPath(slug: string) {
  return `/toolkits/${encodeURIComponent(slug)}`;
}

export function toolkitUrl(slug: string) {
  return `${SITE_URL}${toolkitPath(slug)}`;
}

export function toolkitFileUrl(slug: string, download = false) {
  return `/api/toolkits/${encodeURIComponent(slug)}/file${download ? "?download=1" : ""}`;
}

export function toolkitFileTypeLabel(fileType: string) {
  const labels: Record<string, string> = {
    "application/pdf": "PDF",
    "application/vnd.ms-excel": "XLS",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
  };
  return labels[fileType] ?? "Document";
}

export function formatToolkitDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatToolkitFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  const kb = 1024;
  const mb = kb * 1024;
  if (bytes >= mb) return `${(bytes / mb).toFixed(1)} MB`;
  if (bytes >= kb) return `${Math.round(bytes / kb)} KB`;
  return `${bytes} B`;
}

export function filterToolkits(
  toolkits: Toolkit[],
  query: string,
  category: string,
) {
  const normalized = query.trim().toLowerCase();
  return toolkits.filter((toolkit) => {
    const matchesCategory = !category || toolkit.category.slug === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    return [
      toolkit.title,
      toolkit.short_description,
      toolkit.intended_audience,
      toolkit.category.name,
    ].some((value) => value.toLowerCase().includes(normalized));
  });
}

export function canPublishToolkit(toolkit: {
  current_version_id: string | null;
}) {
  return Boolean(toolkit.current_version_id);
}

export const toolkitsQueryOptions = () =>
  queryOptions({
    queryKey: ["toolkits", "public"],
    queryFn: () => getPublicToolkits(),
  });

export const toolkitDetailQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["toolkits", "public", slug],
    queryFn: () => getPublicToolkit({ data: { slug } }),
  });
