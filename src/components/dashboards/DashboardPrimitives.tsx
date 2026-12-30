import { ChevronRight, Maximize2, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { DialogTrigger } from "@/components/ui/dialog";
import { dashboardSeriesStyle } from "@/lib/dashboardPresentation";

export function DashboardTileContent({
  icon: Icon,
  title,
  value,
  label,
  period,
  change,
  valueClassName = "text-xl sm:text-2xl",
}: {
  icon: LucideIcon;
  title: string;
  value: ReactNode;
  label: string;
  period: string;
  change: ReactNode;
  valueClassName?: string;
}) {
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="editorial-card-title min-w-0 text-xs font-semibold">
          {title}
        </h3>
        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      </div>
      <div
        className={`mt-3 break-words font-semibold tracking-tight tabular-nums ${valueClassName}`}
      >
        {value}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-2 text-[11px]">{period}</p>
      <div
        className={`mt-3 flex items-end justify-end gap-2 ${change ? "border-t border-border pt-2" : ""}`}
      >
        {change && (
          <span className="mr-auto min-w-0 text-[11px] text-muted-foreground">
            {change}
          </span>
        )}
        <ChevronRight
          className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </>
  );
}

/**
 * A solid triangle reads at a glance where a thin arrow glyph does not.
 * Colour comes from the parent's direction class; the shape carries the
 * meaning, so the icon stays decorative for screen readers.
 */
export function DashboardTrendIcon({
  value,
  className = "h-3 w-3",
}: {
  value: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`${className} shrink-0 self-center fill-current`}
      aria-hidden="true"
      focusable="false"
    >
      {value > 0 ? (
        <path d="M6 1.5 11 10.5H1Z" />
      ) : value < 0 ? (
        <path d="M6 10.5 1 1.5h10Z" />
      ) : (
        <path d="M2 5h8v2H2Z" />
      )}
    </svg>
  );
}

/** A factual interpretation belongs here; the KPI already carries the number. */
export function DashboardChangeNote({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 border-t border-border pt-4">
      <h3 className="text-xs font-semibold">What changed?</h3>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {children}
      </p>
    </div>
  );
}

/** Colour, line pattern and a text label together distinguish every series. */
export function DashboardSeriesLegend({
  items,
}: {
  items: { key: string; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
      {items.map((item, index) => {
        const style = dashboardSeriesStyle(index);
        return (
          <span
            key={item.key}
            className="min-w-0 inline-flex items-start gap-1.5"
          >
            <svg
              width="20"
              height="8"
              className="mt-1 shrink-0"
              aria-hidden="true"
            >
              <line
                x1="0"
                x2="20"
                y1="4"
                y2="4"
                stroke={style.color}
                strokeWidth="2.5"
                strokeDasharray={style.dash}
              />
            </svg>
            <span className="min-w-0">{item.label}</span>
          </span>
        );
      })}
    </div>
  );
}

/** One accessible, touch-sized expand action for every dashboard chart. */
export function DashboardExpandTrigger({ title }: { title: string }) {
  return (
    <DialogTrigger
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      aria-label={`Expand chart: ${title}`}
      title={`Expand chart: ${title}`}
    >
      <Maximize2 className="h-4 w-4" aria-hidden="true" />
    </DialogTrigger>
  );
}
