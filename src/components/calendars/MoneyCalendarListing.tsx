import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  MONEY_CALENDAR_DISCLAIMER,
  moneyCalendarsByYear,
} from "@/lib/moneyCalendars";

export function MoneyCalendarListing() {
  const years = moneyCalendarsByYear();

  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold text-foreground">
          Free calendars for money dates that matter
        </h2>
        <p className="mt-3 text-muted-foreground">
          Download the original SERNET artwork, open a full-size preview or
          share an individual annual or monthly calendar with your family and
          community.
        </p>
      </div>
      {years.map(({ year, calendars }) => (
        <section key={year} aria-labelledby={`money-calendar-year-${year}`}>
          <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2
              id={`money-calendar-year-${year}`}
              className="text-2xl font-semibold text-foreground"
            >
              {year}
            </h2>
            <p className="text-sm text-muted-foreground">
              {calendars.length}{" "}
              {calendars.length === 1 ? "calendar" : "calendars"}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {calendars.map((calendar) => (
              <article
                key={calendar.slug}
                className="editorial-card overflow-hidden rounded-lg border bg-card"
              >
                <Link
                  to="/calendars/money/$"
                  params={{ _splat: calendar.splat }}
                  className="group block h-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <div className="bg-muted/20 p-3 sm:p-4">
                    <img
                      src={calendar.imageUrl}
                      alt={calendar.alt}
                      width={calendar.width}
                      height={calendar.height}
                      loading="lazy"
                      className="aspect-[9/16] w-full object-contain"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                      {calendar.kind === "annual"
                        ? "Annual calendar"
                        : `${calendar.month} calendar`}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold leading-snug text-foreground">
                      {calendar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {calendar.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      View calendar
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      ))}
      <p className="max-w-3xl text-sm text-muted-foreground">
        {MONEY_CALENDAR_DISCLAIMER}
      </p>
    </div>
  );
}
