/** Stable download links re-check publication and sign the private file on every click. */
export function supportFileUrl(url: string, id: string): string {
  const base = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/support-documents/`;
  if (!url.startsWith(base)) return url;
  return `/api/public/support-documents/${encodeURIComponent(id)}`;
}
