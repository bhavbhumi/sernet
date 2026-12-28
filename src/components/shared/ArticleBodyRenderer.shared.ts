export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export interface TocEntry {
  level: 1 | 2 | 3;
  text: string;
  slug: string;
}

export function isArtifactLine(line: string): boolean {
  const t = line.trim();
  if (!t) return false;
  if (/^[-–—.·•]{1,3}$/.test(t)) return true;
  if (/^<!--.*-->$/.test(t)) return true;
  if (t === "-->" || t === "<!--" || t === "->") return true;
  return false;
}

export function reconstructFlattenedTables(text: string): string {
  // First: remove broken pipe-table headers that precede flattened data
  // Pattern: a small pipe table (2-4 rows) followed by a bold standalone line, then flattened data
  text = text.replace(
    /(\| [^|\n]+ \|[^\n]*\n){2,4}\n?\*\*\([^)]+\)\*\*\n/g,
    "",
  );

  const lines = text.split("\n");
  const result: string[] = [];
  let i = 0;

  while (i < lines.length) {
    // === Pattern 1: Bold header group ===
    const headers: string[] = [];
    let j = i;

    while (j < lines.length) {
      const t = lines[j].trim();
      const boldMatch = t.match(/^\*\*(.+)\*\*$/);
      if (boldMatch) {
        headers.push(boldMatch[1].trim());
        j++;
      } else if (t === "" && headers.length > 0) {
        break;
      } else {
        break;
      }
    }

    if (headers.length >= 2) {
      if (j < lines.length && lines[j].trim() === "") j++;
      const colCount = headers.length;
      const dataRows: string[][] = [];
      let k = j;

      while (k < lines.length) {
        const group: string[] = [];
        while (k < lines.length && lines[k].trim() !== "") {
          group.push(lines[k].trim());
          k++;
        }
        if (group.length === colCount) {
          dataRows.push(group);
          while (k < lines.length && lines[k].trim() === "") k++;
        } else if (group.length === 0) {
          break;
        } else {
          k -= group.length;
          break;
        }
      }

      if (dataRows.length >= 2) {
        result.push("| " + headers.join(" | ") + " |");
        result.push("| " + headers.map(() => "---").join(" | ") + " |");
        for (const row of dataRows) {
          result.push("| " + row.join(" | ") + " |");
        }
        result.push("");
        i = k;
        continue;
      }
    }

    // === Pattern 2: Alternating label/value groups (no bold headers) ===
    // Detect groups of even-numbered lines where odd lines are text, even lines are numbers
    // E.g.: "Sector Name\n123\nSector2\n-456\n\nSector3\n789\n..."
    if (i < lines.length) {
      const t = lines[i].trim();
      // Start detection: non-empty text line followed by a number line
      if (
        t &&
        !t.startsWith("#") &&
        !t.startsWith("|") &&
        !t.startsWith("-") &&
        !t.startsWith("*") &&
        !/^\d+\./.test(t)
      ) {
        const nextLine = i + 1 < lines.length ? lines[i + 1].trim() : "";
        const isValueLine = /^[*]*-?[\d,]+[*]*$/.test(
          nextLine.replace(/\*\*/g, ""),
        );

        if (isValueLine) {
          // Try to collect all groups
          const allLabels: string[] = [];
          const allValues: string[] = [];
          let k = i;
          let groupSize = -1;
          const groups: string[][] = [];

          while (k < lines.length) {
            const group: string[] = [];
            while (k < lines.length && lines[k].trim() !== "") {
              group.push(lines[k].trim());
              k++;
            }

            if (group.length === 0) break;
            if (group.length % 2 !== 0) {
              k -= group.length;
              break;
            }

            // Verify alternating label/value pattern
            let valid = true;
            for (let g = 0; g < group.length; g += 2) {
              const label = group[g].replace(/\*\*/g, "");
              const value = group[g + 1].replace(/\*\*/g, "");
              if (/^-?[\d,]+$/.test(value) || value === "0") {
                // valid
              } else {
                valid = false;
                break;
              }
            }

            if (!valid) {
              k -= group.length;
              break;
            }
            if (groupSize === -1) groupSize = group.length;
            if (group.length !== groupSize) {
              k -= group.length;
              break;
            }

            groups.push(group);
            while (k < lines.length && lines[k].trim() === "") k++;
          }

          if (groups.length >= 3 && groupSize >= 2) {
            // Build table: each group has N/2 column pairs
            const pairsPerGroup = groupSize / 2;
            const tableHeaders: string[] = [];
            for (let p = 0; p < pairsPerGroup; p++) {
              tableHeaders.push("Sector", "Flow");
            }

            result.push("| " + tableHeaders.join(" | ") + " |");
            result.push(
              "| " + tableHeaders.map(() => "---").join(" | ") + " |",
            );
            for (const group of groups) {
              result.push("| " + group.join(" | ") + " |");
            }
            result.push("");
            i = k;
            continue;
          }
        }
      }
    }

    result.push(lines[i]);
    i++;
  }

  return result.join("\n");
}

export function stripWordPressHtml(text: string): string {
  // If body doesn't contain HTML markers, return as-is
  if (!text.includes("<!--") && !text.includes("<")) return text;

  // Remove everything before "<!-- Tab Content -->" marker (sidebar nav section)
  const tabContentIdx = text.indexOf("<!-- Tab Content -->");
  if (tabContentIdx !== -1) {
    text = text.substring(tabContentIdx + "<!-- Tab Content -->".length);
  }

  // Remove HTML comments
  text = text.replace(/<!--[\s\S]*?-->/g, "");

  // Remove HTML tags but preserve content (except script/style)
  text = text.replace(/<script[\s\S]*?<\/script>/gi, "");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, "");

  // Convert <br> to newlines
  text = text.replace(/<br\s*\/?>/gi, "\n");

  // Convert <p> tags to double newlines
  text = text.replace(/<\/p>/gi, "\n\n");
  text = text.replace(/<p[^>]*>/gi, "");

  // Convert <li> to markdown list items
  text = text.replace(/<li[^>]*>/gi, "- ");
  text = text.replace(/<\/li>/gi, "\n");

  // Convert header tags to markdown
  text = text.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "# $1\n");
  text = text.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "## $1\n");
  text = text.replace(/<h[3-6][^>]*>([\s\S]*?)<\/h[3-6]>/gi, "### $1\n");

  // Convert <strong>/<b> to markdown bold
  text = text.replace(
    /<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi,
    "**$1**",
  );

  // Convert <em>/<i> to markdown italic
  text = text.replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, "*$1*");

  // Convert <a href="...">text</a> to markdown links
  text = text.replace(
    /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    "[$2]($1)",
  );

  // Convert <img> to markdown images
  text = text.replace(
    /<img\s+[^>]*src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*\/?>/gi,
    "![$2]($1)",
  );
  text = text.replace(
    /<img\s+[^>]*src=["']([^"']+)["'][^>]*\/?>/gi,
    "![image]($1)",
  );

  // Strip all remaining HTML tags
  text = text.replace(/<[^>]+>/g, "");

  // Decode common HTML entities
  text = text.replace(/&amp;/g, "&");
  text = text.replace(/&lt;/g, "<");
  text = text.replace(/&gt;/g, ">");
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&nbsp;/g, " ");
  text = text.replace(/&#8211;/g, "–");
  text = text.replace(/&#8212;/g, "—");
  text = text.replace(/&#8216;/g, "\u2018");
  text = text.replace(/&#8217;/g, "\u2019");
  text = text.replace(/&#8220;/g, "\u201C");
  text = text.replace(/&#8221;/g, "\u201D");
  text = text.replace(/&rsquo;/g, "\u2019");
  text = text.replace(/&lsquo;/g, "\u2018");
  text = text.replace(/&rdquo;/g, "\u201D");
  text = text.replace(/&ldquo;/g, "\u201C");
  text = text.replace(/&mdash;/g, "—");
  text = text.replace(/&ndash;/g, "–");
  text = text.replace(/&hellip;/g, "…");
  text = text.replace(/&#?\w+;/g, ""); // catch remaining entities

  return text;
}

export function recoverCollapsedTriggers(body: string): string {
  const head = /^#{0,6}\s*Trigger for the WeekHow will it impact\?/;
  const trimmed = body.trim();
  if (!head.test(trimmed)) return body;
  let s = trimmed.replace(head, "");
  let note = "";
  const m = s.match(/#\s*([A-Z][A-Za-z-]{1,}\s*[:–-]\s.*)$/);
  if (m && m.index !== undefined) {
    note = m[1].replace(/\s*\\?\|\s*/g, " · ");
    s = s.slice(0, m.index);
  }
  const parts = s
    .split(/(?<=[a-z0-9%)?.])(?=[A-Z₹])|(?<=[A-Z]{2})(?=[A-Z][a-z]{2})/)
    .map((p) => p.trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const p of parts) {
    const prev = out[out.length - 1];
    if (
      prev !== undefined &&
      (/(\bQ\d|\bCan)$/.test(prev) ||
        (/\d$/.test(prev) && /^X\b/.test(p)) ||
        prev.length <= 3)
    ) {
      out[out.length - 1] = prev + (/\bQ\d$|\bCan$/.test(prev) ? " " : "") + p;
    } else out.push(p);
  }
  const list = out
    .map(
      (x) => "- " + x.replace(/\s#\s*/g, ": ").replace(/\s*\\?\|\s*/g, " · "),
    )
    .join("\n");
  return `## Triggers for the Week and How They May Impact Markets\n\n${list}${note ? `\n\nAbbreviations — ${note}` : ""}`;
}

export function recoverCollapsedArticle(body: string): string {
  body = recoverCollapsedTriggers(body);
  const lines = body.trim().split(/\r?\n/);
  if (lines.length < 3 || !/^\|\s*---\s*\|$/.test(lines[1].trim())) return body;
  if (!/^\|[^|]+\|$/.test(lines[0].trim())) return body;

  const unwrap = (line: string) =>
    line
      .trim()
      .replace(/^\|\s?/, "")
      .replace(/\s?\|$/, "");
  const title = unwrap(lines[0]);
  const content = lines
    .slice(2)
    .map((line) => (/^\|[^|]+\|$/.test(line.trim()) ? unwrap(line) : line))
    .join("\n");
  // Heading endings are unambiguous when ALL-CAPS text is immediately
  // followed by a Title-case sentence ("...GROWTHMutual fund...").
  const separated = content
    .replace(
      /(Data Source:\s*(?:AMFI|NSDL|NSE|BSE|RBI))(?=[A-Z]{4})/g,
      "$1\n\n",
    )
    .replace(
      /([a-z.!?])([A-Z](?:[A-Z /&(),–—:?-]|20\d{2}|\d-YEAR){8,}[A-Z0-9?)])(?=[A-Z][a-z])/g,
      "$1\n\n## $2\n\n",
    )
    .replace(
      /^([A-Z](?:[A-Z /&(),–—:?-]|20\d{2}|\d-YEAR){8,}[A-Z0-9?)])(?=[A-Z][a-z])/gm,
      "## $1\n\n",
    )
    .replace(/([.!?])(?=[A-Z][a-z])/g, "$1\n\n");
  return `## ${title}\n\n${separated}`;
}

export function normalizeBody(body: string): string {
  // First: strip any raw WordPress HTML structures
  let text = stripWordPressHtml(recoverCollapsedArticle(body));

  // Collapse excessive inline whitespace
  text = text
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      return trimmed.replace(/\s{2,}/g, " ");
    })
    .join("\n");

  // Drop stray HTML comment markers left by WordPress imports
  text = text.replace(/^\s*(?:<!--|-->)\s*$/gm, "");

  // Merge orphaned list markers: "-" on its own line followed by text
  text = text.replace(/^(-|\*)\s*\n+([^\n-*#|>])/gm, "$1 $2");

  // Retain subsections; cap deeper legacy headings at H3.
  text = text.replace(/^#{4,6}\s+/gm, "### ");
  // Older imports often use H3 for every section, with no parent heading.
  if (!/^#{1,2}\s+/m.test(text)) text = text.replace(/^###\s+/gm, "## ");

  // Remove "Table of Contents" / "Table of Content" section
  text = text.replace(
    /^##\s+(?:Table\s+of\s+Contents?|TOC|Contents)\s*\n((?:[ \t]*(?:[-*\d.]|\[)[^\n]*\n?)*)/gim,
    "",
  );
  text = text.replace(/^(?:Table\s+of\s+Contents?|TOC|Contents)\s*$/gim, "");

  // Reconstruct flattened tables before other processing
  text = reconstructFlattenedTables(text);

  // Collect all ## heading texts
  const lines = text.split("\n");
  const headingTexts = new Set<string>();
  for (const line of lines) {
    const m = line.trim().match(/^#{1,3}\s+(.+)/);
    if (m) headingTexts.add(m[1].trim().toLowerCase());
  }

  // Remove plain lines that exactly duplicate a ## heading title
  const filtered = lines.filter((line) => {
    const t = line.trim();
    if (!t) return true; // keep blank lines
    if (t.startsWith("#")) return true; // keep actual headings
    if (t.startsWith("-") || t.startsWith("*") || /^\d+\./.test(t)) return true; // keep lists
    if (t.startsWith(">") || t.startsWith("|") || t.includes("\t")) return true; // keep quotes/tables
    // If this plain line matches a heading title exactly, remove it
    if (headingTexts.has(t.toLowerCase())) return false;
    // Also check bold wrapped: **Title**
    const boldMatch = t.match(/^\*\*(.+)\*\*$/);
    if (boldMatch && headingTexts.has(boldMatch[1].trim().toLowerCase()))
      return false;
    return true;
  });

  text = filtered.join("\n");

  // Collapse 3+ consecutive blank lines into 1
  text = text.replace(/\n{3,}/g, "\n\n");

  // Remove lines that are only whitespace
  text = text.replace(/^[ \t]+$/gm, "");

  // Final collapse after cleanup
  text = text.replace(/\n{3,}/g, "\n\n");

  return text.trim();
}

export function headingSlug(text: string, used: Map<string, number>): string {
  const base = slugify(text) || "section";
  const count = (used.get(base) ?? 0) + 1;
  used.set(base, count);
  return count === 1 ? base : `${base}-${count}`;
}

export function extractToc(body: string): TocEntry[] {
  const normalized = normalizeBody(body);
  const lines = normalized.split("\n");
  const entries: TocEntry[] = [];
  const used = new Map<string, number>();
  for (const line of lines) {
    const trimmed = line.trim();
    if (isArtifactLine(trimmed)) continue;
    const heading = trimmed.match(/^(#{1,3})\s+(.+)/);
    if (heading) {
      const text = heading[2].trim();
      entries.push({
        level: heading[1].length as 1 | 2 | 3,
        text,
        slug: headingSlug(text, used),
      });
    }
  }
  return entries;
}
