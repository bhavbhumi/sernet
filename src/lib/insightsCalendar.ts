export function validInsightsDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
export function nextInsightsDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}
export function calendarDays(month: string): Array<string | null> {
  const first = new Date(`${month}-01T00:00:00Z`);
  const days: Array<string | null> = Array(first.getUTCDay()).fill(null);
  const count = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  for (let day = 1; day <= count; day++)
    days.push(`${month}-${String(day).padStart(2, "0")}`);
  return days;
}
export function shiftCalendarMonth(month: string, direction: number): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + direction);
  return date.toISOString().slice(0, 7);
}
