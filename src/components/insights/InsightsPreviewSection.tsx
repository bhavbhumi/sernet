import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { InsightsSearch } from "@/lib/insightsPosts";

export function InsightsPreviewSection({
  id,
  title,
  children,
  moreSearch,
  swipe = false,
  className = "",
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
  moreSearch?: InsightsSearch;
  swipe?: boolean;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2
          id={id}
          className="flex min-w-0 items-center gap-2 text-xl font-semibold text-foreground"
        >
          {title}
        </h2>
        {moreSearch && (
          <Link
            to="/insights"
            search={moreSearch}
            className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View All
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      <div
        className={
          swipe
            ? "grid auto-cols-[88%] grid-flow-col snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3 md:auto-cols-auto md:grid-flow-row md:grid-cols-2 md:gap-6 md:overflow-visible lg:grid-cols-3 [&>article]:snap-start"
            : "grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        }
      >
        {children}
      </div>
      {swipe && (
        <p className="mt-1 text-xs text-muted-foreground md:hidden">
          Swipe to explore →
        </p>
      )}
    </section>
  );
}
