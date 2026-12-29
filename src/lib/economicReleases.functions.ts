import { createServerFn } from "@tanstack/react-start";

/** Public read-only calendar dates; published CMS rows are the only source. */
export const getUpcomingEconomicReleases = createServerFn({
  method: "GET",
}).handler(async () => {
  const { readUpcomingEconomicReleases } =
    await import("./economicReleases.server");
  return readUpcomingEconomicReleases();
});
