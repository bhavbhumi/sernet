import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { calendarTabs, type CalendarTab } from "@/lib/calendarTabs";

export function CalendarTabs({ activeTab }: { activeTab: CalendarTab }) {
  return (
    <div className="border-b border-border sticky top-16 z-20 bg-background/95 backdrop-blur-xs">
      <div className="container-sernet">
        <nav
          aria-label="Calendar sections"
          className="flex gap-6 sm:gap-8 overflow-x-auto"
          style={{ scrollbarWidth: "none" }}
        >
          {calendarTabs.map((tab) => {
            const className = `pb-3.5 pt-4 text-[1.0625rem] transition-colors relative whitespace-nowrap ${
              activeTab === tab.id
                ? "text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`;
            const underline =
              activeTab === tab.id ? (
                <motion.div
                  layoutId="calendar-tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary"
                />
              ) : null;

            return tab.id === "money" ? (
              <Link
                key={tab.id}
                to="/calendars/money"
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={className}
              >
                {tab.label}
                {underline}
              </Link>
            ) : (
              <Link
                key={tab.id}
                to="/calendars"
                search={(prev) => ({ ...prev, tab: tab.id })}
                resetScroll={false}
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={className}
              >
                {tab.label}
                {underline}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
