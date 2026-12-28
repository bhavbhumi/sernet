/** A single forward pass, including hostile runs of blank lines. */
export function removeLeadingToc(text: string): string {
  const lines = text.split("\n");
  let end = 0;
  let itemCount = 0;
  let allShort = true;
  while (end < lines.length) {
    const line = (lines[end] ?? "").trim();
    if (!line) {
      end++;
      continue;
    }
    if (!line.startsWith("- ") || line.length < 3) break;
    itemCount++;
    if (line.length >= 100) allShort = false;
    end++;
  }
  return itemCount >= 3 && allShort ? lines.slice(end).join("\n") : text;
}
