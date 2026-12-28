export const SIF_CATEGORY = "Specialized Investment Funds (SIF)";
export const SIF_PLAYBOOK = "SIF Investor Playbook";
export const SIF_COLLECTION_SLUG = "sif-investor-playbook";

export function isSifPlaybook(title: string) {
  return /^SIF Investor Playbook — Part \d{2}:/.test(title);
}

export function sifPartNumber(title: string): number | null {
  const match = /^SIF Investor Playbook — Part (\d{2}):/.exec(title);
  return match?.[1] ? Number(match[1]) : null;
}

export function isSifReadingOrder(search: {
  category?: string;
  tag?: string;
  q?: string;
}) {
  return (
    search.category === SIF_CATEGORY ||
    search.tag === SIF_PLAYBOOK ||
    /^sif (investor )?playbook/i.test(search.q?.trim() ?? "")
  );
}

/** Keep the course together at its newest creation position, without altering publication history. */
export function orderAdminPosts<
  T extends { id: string; title: string; created_at: string },
>(posts: T[], courseOnly = false): T[] {
  const courseDate = posts
    .filter((p) => isSifPlaybook(p.title))
    .reduce((latest, p) => (p.created_at > latest ? p.created_at : latest), "");
  return [...posts].sort((a, b) => {
    if (courseOnly || (isSifPlaybook(a.title) && isSifPlaybook(b.title)))
      return b.title.localeCompare(a.title) || a.id.localeCompare(b.id);
    const aDate = isSifPlaybook(a.title) ? courseDate : a.created_at;
    const bDate = isSifPlaybook(b.title) ? courseDate : b.created_at;
    return (
      bDate.localeCompare(aDate) ||
      Number(isSifPlaybook(b.title)) - Number(isSifPlaybook(a.title)) ||
      a.id.localeCompare(b.id)
    );
  });
}

export function sifUpdateLabel(title: string, updatedAt?: string | null) {
  if (!isSifPlaybook(title) || !updatedAt) return null;
  const date = new Date(updatedAt);
  if (!Number.isFinite(date.getTime())) return null;
  return `Updated ${date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true })} IST`;
}
