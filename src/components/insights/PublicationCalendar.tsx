import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { calendarDays, shiftCalendarMonth } from "@/lib/insightsCalendar";
import {
  insightsCalendarQueryOptions,
  type InsightsSearch,
} from "@/lib/insightsPosts";

export function PublicationCalendar({
  search,
  onSelect,
}: {
  search: InsightsSearch;
  onSelect: (date: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(search.date?.slice(0, 7) ?? "");
  useEffect(() => {
    if (!month)
      setMonth(
        new Date()
          .toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
          .slice(0, 7),
      );
  }, [month]);
  const query = useQuery({
    ...insightsCalendarQueryOptions(search, month),
    enabled: open && Boolean(month),
  });
  const counts = new Map<string, number>();
  for (const entry of query.data ?? [])
    counts.set(
      entry.day,
      (counts.get(entry.day) ?? 0) + Number(entry.article_count),
    );
  const title = month
    ? new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="h-11 w-11 shrink-0"
          aria-label="Browse publication dates"
        >
          <CalendarDays className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(320px,calc(100vw-24px))]"
        aria-label="Publication calendar"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous month"
            onClick={() => setMonth(shiftCalendarMonth(month, -1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h3 className="text-sm font-semibold" aria-live="polite">
            {title}
          </h3>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next month"
            onClick={() => setMonth(shiftCalendarMonth(month, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">
          Dots mark dates with matching published content.
        </p>
        {query.isError ? (
          <div role="alert" className="text-sm">
            Dates could not be loaded.{" "}
            <button
              onClick={() => void query.refetch()}
              className="text-primary underline"
            >
              Retry
            </button>
          </div>
        ) : query.isFetching ? (
          <p role="status" className="py-4 text-sm">
            Loading publication dates…
          </p>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1">
              {month &&
                calendarDays(month).map((date, index) =>
                  date ? (
                    <button
                      key={date}
                      type="button"
                      disabled={!counts.get(date)}
                      aria-pressed={search.date === date}
                      aria-label={`${date}: ${counts.get(date) ?? 0} publications`}
                      onClick={() => {
                        onSelect(date);
                        setOpen(false);
                      }}
                      className="flex h-9 flex-col items-center justify-center rounded-md text-sm hover:bg-accent disabled:opacity-30 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                    >
                      {Number(date.slice(-2))}
                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${counts.get(date) ? "bg-current" : ""}`}
                      />
                    </button>
                  ) : (
                    <span key={`blank-${index}`} />
                  ),
                )}
            </div>
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="mt-3 w-full"
          onClick={() => {
            onSelect(null);
            setOpen(false);
          }}
        >
          Clear date
        </Button>
      </PopoverContent>
    </Popover>
  );
}
