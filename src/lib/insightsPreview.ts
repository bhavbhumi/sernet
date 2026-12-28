import type { InsightsSearch } from "./insightsPosts";

export function isInsightsOverview(search: InsightsSearch) {
  return (
    !search.kind &&
    !search.view &&
    !search.q?.trim() &&
    !search.tag &&
    !search.date &&
    Number(search.page ?? 1) === 1
  );
}

export function insightsSectionSearch(
  search: InsightsSearch,
  section: "picks" | "course" | "collection" | "series" | "article",
): InsightsSearch {
  const next = { ...search };
  delete next.page;
  delete next.kind;
  delete next.view;
  if (section === "picks") next.view = "picks";
  else next.kind = section;
  return next;
}
