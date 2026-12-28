/** Quote CSV fields and prevent spreadsheet formula execution, including whitespace prefixes. */
export function csvCell(value: string | null | undefined): string {
  const text = value ?? "";
  const safe =
    /^[\s\uFEFF]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)
      ? `'${text}`
      : text;
  return `"${safe.replace(/"/g, '""')}"`;
}
