import { describe, expect, it } from "vitest";
import {
  moneyCalendarFromSplat,
  moneyCalendarHead,
  moneyCalendars,
  moneyCalendarsByYear,
  moneyCalendarsHead,
} from "./moneyCalendars";

describe("Money Calendars manifest", () => {
  it("keeps the approved original file details and durable paths", () => {
    expect(moneyCalendars).toHaveLength(2);
    expect(moneyCalendars.map((calendar) => calendar.path)).toEqual([
      "/calendars/money/2027",
      "/calendars/money/2027/january",
    ]);
    expect(moneyCalendars.map((calendar) => calendar.sha256)).toEqual([
      "2d58dd467c1d4c5674f589bea6a3c8b12bbb3e189153ad2f05fccb5f22579951",
      "11e92e8a7b168a2cf6a479ea68f08cc35b444258b8111110e1a49758d9ca1596",
    ]);
    expect(
      moneyCalendars.map((calendar) => [calendar.width, calendar.height]),
    ).toEqual([
      [1080, 1920],
      [2160, 3840],
    ]);
  });

  it("groups only available calendars by descending year", () => {
    const groups = moneyCalendarsByYear();
    expect(groups).toHaveLength(1);
    expect(groups[0]?.year).toBe(2027);
    expect(groups[0]?.calendars).toHaveLength(2);
  });

  it("resolves annual and monthly deep links and rejects unknown paths", () => {
    expect(moneyCalendarFromSplat("2027")?.slug).toBe("2027-annual");
    expect(moneyCalendarFromSplat("2027/january")?.slug).toBe("2027-january");
    expect(moneyCalendarFromSplat("2027/february")).toBeUndefined();
    expect(moneyCalendarFromSplat(undefined)).toBeUndefined();
  });

  it("sets canonical and landscape social-card metadata", () => {
    const calendar = moneyCalendars[0]!;
    const head = moneyCalendarHead(calendar);
    expect(head.links).toContainEqual({
      rel: "canonical",
      href: "https://sernetindia.com/calendars/money/2027",
    });
    expect(head.meta).toContainEqual({
      property: "og:image",
      content:
        "https://sernetindia.com/api/public/social/money-calendars/2027/2d58dd467c1d4c56.jpg",
    });
    expect(head.meta).toContainEqual({
      property: "og:image:width",
      content: "1200",
    });
    expect(head.meta).toContainEqual({
      property: "og:image:height",
      content: "630",
    });
    expect(head.meta).toContainEqual({
      name: "twitter:card",
      content: "summary_large_image",
    });
    const collectionHead = moneyCalendarsHead();
    expect(collectionHead.links).toContainEqual({
      rel: "canonical",
      href: "https://sernetindia.com/calendars/money",
    });
    expect(collectionHead.meta).toContainEqual({
      property: "og:image",
      content:
        "https://sernetindia.com/api/public/social/collections/money-calendars/2d58dd467c1d4c56.jpg",
    });
  });
});
