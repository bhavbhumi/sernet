export const calendarTabs = [
  { id: "money", label: "Money Calendars" },
  { id: "holidays", label: "Holiday Events" },
  { id: "trading-hours", label: "Trading Hours" },
  { id: "economic", label: "Economic Events" },
] as const;

export type CalendarTab = (typeof calendarTabs)[number]["id"];
