/** Shared visual tokens keep related dashboard series distinguishable. */
export const dashboardTileClass =
  "group min-w-0 rounded-lg border border-border bg-card p-3 sm:p-4 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 transition-colors";

export type DashboardSeriesStyle = {
  color: string;
  dash: string | undefined;
};

const seriesStyles: readonly DashboardSeriesStyle[] = [
  { color: "hsl(var(--primary))", dash: undefined },
  { color: "hsl(var(--success))", dash: "7 4" },
  { color: "hsl(var(--sernet-red))", dash: "2 4" },
  { color: "hsl(var(--stat-purple))", dash: "10 3 2 3" },
  { color: "hsl(var(--warning))", dash: "1 3" },
  { color: "hsl(var(--foreground))", dash: "8 2" },
];

export function dashboardSeriesStyle(index: number): DashboardSeriesStyle {
  const safeIndex = Math.max(0, index) % seriesStyles.length;
  return seriesStyles[safeIndex] ?? seriesStyles[0]!;
}

/** Direction is not a recommendation: blue up, purple down, muted unchanged. */
export function dashboardDirectionClass(value: number) {
  return value > 0
    ? "text-primary"
    : value < 0
      ? "text-stat-purple"
      : "text-muted-foreground";
}
