import { useRef, useState } from "react";
import {
  ExternalLink,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MoneyCalendar } from "@/lib/moneyCalendars";

export function MoneyCalendarPreview({
  calendar,
}: {
  calendar: MoneyCalendar;
}) {
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const scrollArea = useRef<HTMLDivElement>(null);

  function resetZoom() {
    setZoom(1);
    if (scrollArea.current) {
      scrollArea.current.scrollLeft = 0;
      scrollArea.current.scrollTop = 0;
    }
  }

  return (
    <section aria-label={`Preview ${calendar.title}`} className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          onClick={() => {
            resetZoom();
            setExpanded(true);
            window.__lovableEvents?.track?.(
              "project.money_calendar_preview_clicked",
              {
                calendar_slug: calendar.slug,
                year: calendar.year,
                calendar_type: calendar.kind,
              },
            );
          }}
        >
          <Maximize2 className="mr-1.5 h-4 w-4" /> Enlarge &amp; zoom
        </Button>
        <a
          href={calendar.imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Open full-size PNG <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">
        The original artwork is shown without cropping. Enlarge and zoom for
        small labels.
      </p>
      <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
        <img
          src={calendar.imageUrl}
          alt={calendar.alt}
          width={calendar.width}
          height={calendar.height}
          fetchPriority="high"
          className="block h-auto w-full"
        />
      </div>
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="flex h-[94svh] w-[96vw] max-w-none flex-col gap-3 p-3 sm:p-5">
          <DialogTitle className="pr-8 text-base">{calendar.title}</DialogTitle>
          <DialogDescription>
            Zoom in for detail, then scroll vertically or sideways. Reset
            returns to fit width.
          </DialogDescription>
          <div
            role="group"
            aria-label="Zoom controls"
            className="flex flex-wrap items-center gap-2"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={() => setZoom((value) => Math.max(1, value - 0.5))}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span
              role="status"
              className="min-w-12 text-center text-sm tabular-nums"
            >
              {zoom * 100}%
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label="Zoom in"
              disabled={zoom >= 4}
              onClick={() => setZoom((value) => Math.min(4, value + 0.5))}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={resetZoom}
            >
              <RotateCcw className="mr-1.5 h-4 w-4" /> Reset zoom
            </Button>
          </div>
          <div
            ref={scrollArea}
            role="region"
            aria-label="Scrollable enlarged money calendar"
            tabIndex={0}
            className="min-h-0 flex-1 overflow-auto overscroll-contain rounded border border-border bg-background focus-visible:outline-2 focus-visible:outline-primary"
          >
            <div style={{ width: `${zoom * 100}%` }}>
              <img
                src={calendar.imageUrl}
                alt={calendar.alt}
                width={calendar.width}
                height={calendar.height}
                className="block h-auto w-full max-w-none"
              />
            </div>
          </div>
          <a
            href={calendar.imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="self-end text-xs font-medium text-primary hover:underline"
          >
            Open full-size PNG <ExternalLink className="inline h-3.5 w-3.5" />
          </a>
        </DialogContent>
      </Dialog>
    </section>
  );
}
