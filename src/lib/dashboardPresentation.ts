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

/** Direction is not a recommendation: green up, red down, muted unchanged. */
export function dashboardDirectionClass(value: number) {
  return value > 0
    ? "text-dashboard-positive"
    : value < 0
      ? "text-dashboard-negative"
      : "text-muted-foreground";
}

/** Signed SVG bars use the same direction colours as text indicators. */
export function dashboardDirectionColor(value: number) {
  return value > 0
    ? "hsl(var(--dashboard-positive))"
    : value < 0
      ? "hsl(var(--dashboard-negative))"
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

/** Human-readable dates preserve reporting labels while replacing ISO dates. */
export function dashboardFullDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(parsed);
}
export function dashboardPeriodLabel(label: string) {
  return label.replace(/\b\d{4}-\d{2}-\d{2}\b/g, dashboardFullDate);
}

/** Currency comes first, units last; presentation rounding never changes observations. */
export function dashboardValue(value: number, unit: string) {
  const absolute = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  const digits = (
    maximumFractionDigits = 2,
    minimumFractionDigits = maximumFractionDigits,
  ) =>
    absolute.toLocaleString("en-IN", {
      maximumFractionDigits,
      minimumFractionDigits,
    });
  if (unit === "₹ crore")
    return absolute >= 100000
      ? `${sign}₹${(absolute / 100000).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lakh crore`
      : `${sign}₹${digits(0)} crore`;
  if (unit === "%") return `${sign}${digits()}%`;
  if (unit === "bp") return `${sign}${digits(0)} bp`;
  if (/^US\$/.test(unit))
    return `${sign}$${digits()}${unit.replace(/^US\$\s*/, "") === "" ? "" : ` ${unit.replace(/^US\$\s*/, "")}`}`;
  if (unit.startsWith("₹ /"))
    return `${sign}₹${digits()} ${unit.slice(2).trim()}`;
  if (/^index points$/i.test(unit)) return `${sign}${digits()} · Index level`;
  if (/^index \(/i.test(unit))
    return `${sign}${digits()} · ${unit.replace(/^index/i, "Index level")}`;
  return `${sign}${digits()}${unit ? ` ${unit}` : ""}`;
}

/** Round ticks stay within the labelled domain; no observations are interpolated. */
export function dashboardTicks(low: number, high: number) {
  if (!Number.isFinite(low) || !Number.isFinite(high) || high <= low) return [];
  const rough = (high - low) / 5;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const factor =
    [1, 2, 2.5, 5, 10].find((value) => value * magnitude >= rough) ?? 10;
  const step = factor * magnitude;
  const ticks: number[] = [];
  for (
    let value = Math.ceil(low / step) * step;
    value <= high && ticks.length < 8;
    value += step
  )
    ticks.push(Number(value.toPrecision(12)));
  return ticks;
}
