import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { motion, AnimatePresence } from "framer-motion";
import MarketHolidaysContent from "@/components/calendars/MarketHolidaysContent";
import EconomicCalendarContent from "@/components/calendars/EconomicCalendarContent";

const calendarTabs = ["Holiday Events", "Economic Events"] as const;
type CalendarTab = (typeof calendarTabs)[number];

const tabContent: Record<CalendarTab, React.ReactNode> = {
  "Holiday Events": <MarketHolidaysContent />,
  "Economic Events": <EconomicCalendarContent />,
};

const Calendars = () => {
  const [activeTab, setActiveTab] = useState<CalendarTab>("Holiday Events");

  return (
    <Layout>
      <SEOHead
        title="Market Calendars"
        description="Market holidays, economic events and data release calendars for Indian markets."
        path="/calendars"
      />
      <PageHero
        title="Important dates and"
        highlight="Events"
        description="Market holidays, economic events, and data releases — stay ahead of what moves the markets."
        breadcrumbLabel="Calendars"
      />

      <div className="border-b border-border sticky top-16 z-20 bg-background/95 backdrop-blur-xs">
        <div className="container-sernet">
          <div
            className="flex gap-8 overflow-x-auto"
            style={{ scrollbarWidth: "none" }}
          >
            {calendarTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3.5 pt-4 text-[1.0625rem] transition-colors relative whitespace-nowrap ${
                  activeTab === tab
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="calendar-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary"
                  />
                )}
              </button>
            ))}
          </div>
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
