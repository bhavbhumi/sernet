import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/routeHead";
import Calendars from "@/pages/Calendars";

export const Route = createFileRoute("/calendars")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => ({
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
  }),
  head: () =>
    pageHead({
      title: "Market Calendars",
      description:
        "Market holidays, trading hours, economic events and data release calendars for Indian markets.",
      path: "/calendars",
    }),
  component: Calendars,
});
