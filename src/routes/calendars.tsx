import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/calendars")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => ({
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
  }),
  beforeLoad: ({ search }) => {
    if (search.tab === "money") {
      throw redirect({ to: "/calendars/money", replace: true });
    }
  },
  component: CalendarsLayout,
});

function CalendarsLayout() {
  return <Outlet />;
}
