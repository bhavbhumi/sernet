import { getRouteApi, Link } from "@tanstack/react-router";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { motion, AnimatePresence } from "framer-motion";
import MarketHolidaysContent from "@/components/calendars/MarketHolidaysContent";
import EconomicCalendarContent from "@/components/calendars/EconomicCalendarContent";
import MarketTradingHours from "@/components/calendars/MarketTradingHours";

const calendarTabs = [
  { id: "holidays", label: "Holiday Events" },
  { id: "trading-hours", label: "Trading Hours" },
  { id: "economic", label: "Economic Events" },
] as const;
type CalendarTab = (typeof calendarTabs)[number]["id"];
const routeApi = getRouteApi("/calendars");

const tabContent: Record<CalendarTab, React.ReactNode> = {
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

const Calendars = () => {
  const { tab } = routeApi.useSearch();
  const activeTab =
    calendarTabs.find((item) => item.id === tab)?.id ?? "holidays";

  return (
    <Layout>
      <SEOHead
        title="Market Calendars"
        description="Market holidays, trading hours, economic events and data release calendars for Indian markets."
        path="/calendars"
      />
      <PageHero
        title="Important dates and"
        highlight="Events"
        description="Market holidays, trading hours, economic events, and data releases — stay ahead of what moves the markets."
        breadcrumbLabel="Calendars"
      />

      <div className="border-b border-border sticky top-16 z-20 bg-background/95 backdrop-blur-xs">
        <div className="container-sernet">
          <nav
            aria-label="Calendar sections"
            className="flex gap-6 sm:gap-8 overflow-x-auto"
            style={{ scrollbarWidth: "none" }}
          >
            {calendarTabs.map((tab) => (
              <Link
                key={tab.id}
                to="/calendars"
                search={(prev) => ({ ...prev, tab: tab.id })}
                resetScroll={false}
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={`pb-3.5 pt-4 text-[1.0625rem] transition-colors relative whitespace-nowrap ${
                  activeTab === tab.id
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="calendar-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary"
                  />
                )}
              </Link>
            ))}
          </nav>
        </div>
      </div>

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
};

export default Calendars;
