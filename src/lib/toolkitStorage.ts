/** Originals and uploaded covers never use the shared public CMS bucket. */
export const TOOLKIT_PRIVATE_BUCKET = "toolkit-private";
const COVER_PREFIX = "toolkit-private:";

export function privateToolkitCover(path: string) {
  return `${COVER_PREFIX}${path}`;
}

export function privateToolkitCoverPath(value: string | null) {
  return value?.startsWith(COVER_PREFIX)
    ? value.slice(COVER_PREFIX.length)
    : null;
}

export function toolkitCoverUrl(slug: string, value: string | null) {
  return privateToolkitCoverPath(value)
    ? `/api/toolkits/${encodeURIComponent(slug)}/file?cover=1`
    : value;
}

export function toolkitAdminFileUrl(
  slug: string,
  versionId: string,
  cover = false,
) {
  const query = new URLSearchParams({ version: versionId });
  if (cover) query.set("cover", "1");
  return `/api/toolkits/${encodeURIComponent(slug)}/admin-file?${query}`;
}

export function validToolkitStoragePath(
  slug: string,
  path: string,
  cover: boolean,
) {
  return (
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) &&
    new RegExp(
      `^toolkits/[a-z0-9]+(?:-[a-z0-9]+)*/${cover ? "cover" : "versions"}/`,
    ).test(path) &&
    !path.split("/").some((part) => !part || part === "." || part === "..") &&
    !path.includes("\\") &&
    Array.from(path).every((character) => character.charCodeAt(0) >= 32)
  );
}
