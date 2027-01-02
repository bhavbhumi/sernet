import annual2027Asset from "@/assets/money-calendars/SERNET-2027-Annual-Money-Calendar.png.asset.json";
import january2027Asset from "@/assets/money-calendars/SERNET-January-2027-Money-Calendar.png.asset.json";
import { pageHead } from "./routeHead";

const SITE_URL = "https://sernetindia.com";

export const MONEY_CALENDARS_PATH = "/calendars/money";
export const MONEY_CALENDAR_DISCLAIMER =
  "Dates and deadlines can change. Check current official announcements and whether each date applies to you.";

export type MoneyCalendarKind = "annual" | "monthly";

export type MoneyCalendar = {
  slug: string;
  splat: string;
  path: string;
  year: number;
  month: string | null;
  kind: MoneyCalendarKind;
  title: string;
  description: string;
  imageUrl: string;
  downloadFilename: string;
  width: number;
  height: number;
  sha256: string;
  alt: string;
};

export const moneyCalendars: MoneyCalendar[] = [
  {
    slug: "2027-annual",
    splat: "2027",
    path: "/calendars/money/2027",
    year: 2027,
    month: null,
    kind: "annual",
    title: "2027 Annual Money Calendar",
    description:
      "The full year, market holidays and key money dates on one page.",
    imageUrl: annual2027Asset.url,
    downloadFilename: "SERNET-2027-Annual-Money-Calendar.png",
    width: 1080,
    height: 1920,
    sha256: "2d58dd467c1d4c5674f589bea6a3c8b12bbb3e189153ad2f05fccb5f22579951",
    alt: "SERNET 2027 Annual Money Calendar showing day-of-week dates, stock market holidays and key tax and money deadlines.",
  },
  {
    slug: "2027-january",
    splat: "2027/january",
    path: "/calendars/money/2027/january",
    year: 2027,
    month: "January",
    kind: "monthly",
    title: "January 2027 Money Calendar",
    description:
      "January dates for economic releases, the market closure, money tasks and planning ahead.",
    imageUrl: january2027Asset.url,
    downloadFilename: "SERNET-January-2027-Money-Calendar.png",
    width: 2160,
    height: 3840,
    sha256: "11e92e8a7b168a2cf6a479ea68f08cc35b444258b8111110e1a49758d9ca1596",
    alt: "SERNET January 2027 Money Calendar showing GDP, inflation, jobs, industry and Republic Day dates, plus money tasks and February and March planning dates.",
  },
];

export function moneyCalendarsByYear() {
  const groups = new Map<number, MoneyCalendar[]>();
  for (const calendar of moneyCalendars) {
    const existing = groups.get(calendar.year) ?? [];
    existing.push(calendar);
    groups.set(calendar.year, existing);
  }
  return [...groups.entries()]
    .sort(([yearA], [yearB]) => yearB - yearA)
    .map(([year, calendars]) => ({ year, calendars }));
}

export function moneyCalendarFromSplat(splat: string | undefined) {
  const normalized = splat?.replace(/^\/+|\/+$/g, "");
  return moneyCalendars.find((calendar) => calendar.splat === normalized);
}

export function moneyCalendarUrl(calendar: MoneyCalendar) {
  return `${SITE_URL}${calendar.path}`;
}

export function moneyCalendarImageUrl(calendar: MoneyCalendar) {
  return `${SITE_URL}${calendar.imageUrl}`;
}

function withCalendarShareMetadata(
  base: ReturnType<typeof pageHead>,
  calendar: MoneyCalendar,
) {
  const image = moneyCalendarImageUrl(calendar);
  return {
    ...base,
    meta: [
      ...base.meta,
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "SERNET Financial Services" },
      { property: "og:image", content: image },
      { property: "og:image:width", content: String(calendar.width) },
      { property: "og:image:height", content: String(calendar.height) },
      { property: "og:image:alt", content: calendar.alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: calendar.alt },
    ],
  };
}

export function moneyCalendarsHead() {
  const cover = moneyCalendars[0];
  const base = pageHead({
    title: "Money Calendars",
    description:
      "Free SERNET annual and monthly money calendars with market holidays, economic releases and financial planning dates.",
    path: MONEY_CALENDARS_PATH,
  });
  return cover ? withCalendarShareMetadata(base, cover) : base;
}

export function moneyCalendarHead(calendar: MoneyCalendar | undefined) {
  if (!calendar) {
    const base = pageHead({
      title: "Money Calendar",
      description: "This money calendar is unavailable.",
      path: MONEY_CALENDARS_PATH,
    });
    return {
      ...base,
      meta: [...base.meta, { name: "robots", content: "noindex, follow" }],
    };
  }
  const base = pageHead({
    title: calendar.title,
    description: calendar.description,
    path: calendar.path,
  });
  return withCalendarShareMetadata(base, calendar);
}
