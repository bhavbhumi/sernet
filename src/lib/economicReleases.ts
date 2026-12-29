import { queryOptions } from "@tanstack/react-query";
import { getUpcomingEconomicReleases } from "./economicReleases.functions";

export interface EconomicRelease {
  id: string;
  event_date: string;
  event_time: string | null;
  event_name: string;
  country: string;
  category: string;
}

export const upcomingEconomicReleasesQuery = queryOptions({
  queryKey: ["economic-releases", "upcoming"],
  staleTime: 5 * 60_000,
  queryFn: () => getUpcomingEconomicReleases(),
});
