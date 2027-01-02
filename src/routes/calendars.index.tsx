import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { CalendarTabs } from "@/components/calendars/CalendarTabs";
import { calendarTabs, type CalendarTab } from "@/lib/calendarTabs";
import { MoneyCalendarListing } from "@/components/calendars/MoneyCalendarListing";
import MarketHolidaysContent from "@/components/calendars/MarketHolidaysContent";
import EconomicCalendarContent from "@/components/calendars/EconomicCalendarContent";
import MarketTradingHours from "@/components/calendars/MarketTradingHours";
import { pageHead } from "@/lib/routeHead";
import {
  collectionSocialImage,
  withResourceSocialImage,
} from "@/lib/resourceSocial";

const routeApi = getRouteApi("/calendars");

const calendarsSocialImage = collectionSocialImage("calendars");

const tabContent: Record<CalendarTab, React.ReactNode> = {
  money: (
    <div className="section-padding">
      <div className="container-sernet">
        <MoneyCalendarListing />
      </div>
    </div>
  ),
  holidays: <MarketHolidaysContent />,
  "trading-hours": (
    <div className="section-padding">
      <div className="container-sernet">
        <MarketTradingHours />
      </div>
    </div>
  ),
  economic: <EconomicCalendarContent />,
};

export const Route = createFileRoute("/calendars/")({
  head: () =>
    withResourceSocialImage(
      pageHead({
        title: "Market Calendars",
        description:
          "Money calendars, market holidays, trading hours, economic events and data release calendars for Indian markets.",
        path: "/calendars",
      }),
      calendarsSocialImage,
    ),
  component: CalendarsRoute,
});

function CalendarsRoute() {
  const { tab } = routeApi.useSearch();
  const activeTab =
    calendarTabs.find((item) => item.id === tab)?.id ?? "holidays";

  return (
    <Layout>
      <SEOHead
        title="Market Calendars"
        description="Money calendars, market holidays, trading hours, economic events and data release calendars for Indian markets."
        path="/calendars"
        image={calendarsSocialImage.url}
      />
      <PageHero
        title="Important dates and"
        highlight="Events"
        description="Money calendars, market holidays, trading hours, economic events, and data releases — stay ahead of what moves the markets."
        breadcrumbLabel="Calendars"
      />
      <CalendarTabs activeTab={activeTab} />
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          {tabContent[activeTab]}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
