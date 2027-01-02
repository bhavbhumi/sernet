import { createFileRoute, notFound } from "@tanstack/react-router";
import { MoneyCalendarDetail } from "@/components/calendars/MoneyCalendarDetail";
import {
  MoneyCalendarNotFound,
  MoneyCalendarRouteError,
} from "@/components/calendars/MoneyCalendarRouteStates";
import {
  moneyCalendarFromSplat,
  moneyCalendarHead,
} from "@/lib/moneyCalendars";

export const Route = createFileRoute("/calendars/money/$")({
  loader: ({ params }) => {
    const calendar = moneyCalendarFromSplat(params["_splat"]);
    if (!calendar) throw notFound();
    return calendar;
  },
  head: ({ loaderData }) => moneyCalendarHead(loaderData),
  component: MoneyCalendarDetailRoute,
  errorComponent: MoneyCalendarRouteError,
  notFoundComponent: MoneyCalendarNotFound,
});

function MoneyCalendarDetailRoute() {
  const calendar = Route.useLoaderData();
  return <MoneyCalendarDetail calendar={calendar} />;
}
