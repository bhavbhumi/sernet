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

/** Inline SVG bars use the same neutral direction colours as text indicators. */
export function dashboardDirectionColor(value: number) {
  return value > 0
    ? "hsl(var(--primary))"
    : value < 0
      ? "hsl(var(--stat-purple))"
      : "hsl(var(--muted-foreground))";
}

/** Short axis labels keep monthly and weekly observations readable on phones. */
export function dashboardDateLabel(date: string, periodLabel?: string) {
  const label = periodLabel?.trim() ?? "";
  if (/^(Q[1-4]|H[12]|FY)/i.test(label)) return label;
  const monthOnly = /^([A-Za-z]+)\s+(\d{4})$/.exec(label);
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return label || date;
  const month = new Intl.DateTimeFormat("en-IN", {
    month: "short",
    timeZone: "UTC",
  }).format(parsed);
  const year = String(parsed.getUTCFullYear()).slice(-2);
  if (monthOnly) return `${month} '${year}`;
  return `${parsed.getUTCDate()} ${month} '${year}`;
}
