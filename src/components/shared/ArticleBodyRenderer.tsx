import React from "react";
import {
  CYBER_HELP_MARKER,
  SAFETY_CHECKLIST_MARKER,
  DigitalFinancialSafetyChecklist,
  FinancialCyberFraudHelp,
} from "@/components/insights/DigitalFinancialSafety";

// Slugify a heading text to use as anchor id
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

// Detect artifact/junk lines from HTML-to-markdown conversion
function isArtifactLine(line: string): boolean {
  const t = line.trim();
  if (!t) return false;
  if (/^[-–—.·•]{1,3}$/.test(t)) return true;
  if (/^<!--.*-->$/.test(t)) return true;
  if (t === "-->" || t === "<!--" || t === "->") return true;
  return false;
}

// Detect and reconstruct flattened HTML tables (plain text with repeating column groups)
function reconstructFlattenedTables(text: string): string {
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

// Strip raw WordPress HTML structures and extract clean content
function stripWordPressHtml(text: string): string {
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

// Some legacy imports converted an outer, single-cell layout table before
// its nested headings/paragraphs. Recover only textual boundaries: numeric
// table cells that were concatenated cannot safely be inferred here.
// Weekly Market Triggers imports collapsed a two-column table into one line
// ("Trigger for the WeekHow will it impact?Nifty ..."). Split fragments at
// glued sentence boundaries and present them as a list (no guessed pairing).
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

// Normalize legacy content without flattening section hierarchy or dropping reader checklists.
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

function headingSlug(text: string, used: Map<string, number>): string {
  const base = slugify(text) || "section";
  const count = (used.get(base) ?? 0) + 1;
  used.set(base, count);
  return count === 1 ? base : `${base}-${count}`;
}

// Shared, deterministic anchors for both the Topic Index and rendered body.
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

// Render inline formatting: **bold**, *italic*, `code`, [links](url), <a href="url">, bare URLs
function renderInline(text: string): React.ReactNode[] {
  // Split on bold, code, markdown images, markdown links, HTML <a> tags, and bare URLs
  const parts = text.split(
    /(!\[[^\]]*\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|<a\s[^>]*>.*?<\/a>|https?:\/\/[^\s<>\])"']+)/g,
  );
  return parts.map((part, i) => {
    // Markdown image: ![alt](url)
    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch)
      return (
        <img
          key={i}
          src={imgMatch[2]}
          alt={imgMatch[1] || "image"}
          className="rounded-lg max-w-full h-auto my-4 border border-border"
          loading="lazy"
        />
      );
    const bold = part.match(/^\*\*(.+)\*\*$/);
    if (bold)
      return (
        <strong key={i} className="font-semibold text-foreground">
          {bold[1]}
        </strong>
      );
    const code = part.match(/^`(.+)`$/);
    if (code)
      return (
        <code
          key={i}
          className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono"
        >
          {code[1]}
        </code>
      );
    // Markdown link: [text](url)
    const mdLink = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (mdLink)
      return (
        <a
          key={i}
          href={mdLink[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors"
        >
          {mdLink[1]}
        </a>
      );
    // HTML <a> tag
    const htmlLink = part.match(
      /^<a\s+href=["']([^"']+)["'][^>]*>(.*?)<\/a>$/i,
    );
    if (htmlLink)
      return (
        <a
          key={i}
          href={htmlLink[1]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors"
        >
          {htmlLink[2]}
        </a>
      );
    // Bare URL
    if (/^https?:\/\//.test(part))
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors break-all"
        >
          {part}
        </a>
      );
    return part;
  });
}

// Parse a markdown pipe-table OR tab-separated table block
function parseTable(
  lines: string[],
): { headers: string[]; rows: string[][] } | null {
  if (lines.length < 1) return null;

  // Try pipe-delimited first
  if (lines[0].includes("|")) {
    const parsePipeRow = (line: string) =>
      line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim());
    const headers = parsePipeRow(lines[0]);
    if (headers.length < 2) return null;
    // Check for separator row (|---|---|) — allow it to be missing for pasted tables
    let dataStart = 1;
    if (lines.length > 1 && /^[\s|:-]+$/.test(lines[1])) {
      dataStart = 2;
    }
    const rows = lines
      .slice(dataStart)
      .filter((l) => !/^[\s|:-]+$/.test(l))
      .map(parsePipeRow)
      .map((r) =>
        r.length < headers.length
          ? [...r, ...Array(headers.length - r.length).fill("")]
          : r,
      );
    return { headers, rows };
  }

  // Try tab-separated (common when pasting from Excel/web)
  if (lines[0].includes("\t")) {
    const headers = lines[0].split("\t").map((c) => c.trim());
    if (headers.length < 2) return null;
    const rows = lines.slice(1).map((l) => l.split("\t").map((c) => c.trim()));
    return { headers, rows };
  }

  return null;
}

// Render a single line as a React node
function renderLine(
  line: string,
  index: number,
  anchor?: string,
): React.ReactNode {
  const trimmed = line.trim();

  // Skip artifact lines
  if (isArtifactLine(trimmed)) return null;

  // Standalone markdown image on its own line: ![alt](url)
  const imgLine = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if (imgLine) {
    return (
      <figure key={index} className="my-6">
        <img
          src={imgLine[2]}
          alt={imgLine[1] || "image"}
          className="rounded-lg max-w-full h-auto border border-border"
          loading="lazy"
        />
        {imgLine[1] && imgLine[1] !== "image" && (
          <figcaption className="text-xs text-muted-foreground mt-2 text-center">
            {imgLine[1]}
          </figcaption>
        )}
      </figure>
    );
  }

  const m3 = trimmed.match(/^###\s+(.+)/);
  if (m3) {
    return (
      <h3
        key={index}
        id={anchor ?? slugify(m3[1])}
        className="text-lg font-semibold text-foreground mt-6 mb-2 scroll-mt-28"
      >
        {renderInline(m3[1])}
      </h3>
    );
  }
  // H2
  const m2 = trimmed.match(/^##\s+(.+)/);
  if (m2) {
    const text = m2[1].trim();
    return (
      <h2
        key={index}
        id={anchor ?? slugify(text)}
        className="text-xl font-semibold text-foreground mt-8 mb-3 border-b border-border/60 pb-2 scroll-mt-28"
      >
        {renderInline(text)}
      </h2>
    );
  }
  // H1
  const m1 = trimmed.match(/^#\s+(.+)/);
  if (m1) {
    const text = m1[1].trim();
    return (
      <h2
        key={index}
        id={anchor ?? slugify(text)}
        className="text-xl font-semibold text-foreground mt-8 mb-3 scroll-mt-28"
      >
        {renderInline(text)}
      </h2>
    );
  }
  // Blockquote
  const mq = trimmed.match(/^>\s+(.+)/);
  if (mq) {
    return (
      <blockquote
        key={index}
        className="border-l-4 border-primary/50 pl-4 italic text-muted-foreground my-4"
      >
        {renderInline(mq[1])}
      </blockquote>
    );
  }
  // Horizontal rule
  if (/^---+$/.test(trimmed)) {
    return <hr key={index} className="border-border my-6" />;
  }
  // Bullet list items
  const mb = trimmed.match(/^[-*]\s+(.+)/);
  if (mb) {
    return (
      <li key={index} className="list-disc text-foreground/90 leading-7">
        {renderInline(mb[1])}
      </li>
    );
  }
  // Numbered list items
  const mn = trimmed.match(/^\d+\.\s+(.+)/);
  if (mn) {
    return (
      <li key={index} className="list-decimal text-foreground/90 leading-7">
        {renderInline(mn[1])}
      </li>
    );
  }
  // Paragraph margins own the spacing; blank source lines must not add visual breaks.
  if (trimmed === "") {
    return null;
  }
  // Regular paragraph with inline formatting
  return (
    <p key={index} className="text-foreground/90 leading-7 my-3">
      {renderInline(trimmed)}
    </p>
  );
}

// Render a table block
function renderTable(
  tableLines: string[],
  startIndex: number,
): React.ReactNode {
  const parsed = parseTable(tableLines);
  if (!parsed) return null;
  const { headers, rows } = parsed;
  return (
    <div
      key={`table-${startIndex}`}
      className="my-6 overflow-x-auto rounded-lg border border-border"
    >
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/40 border-b border-border">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-4 py-2.5 text-left font-semibold text-foreground whitespace-nowrap"
              >
                {renderInline(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, ri) => (
            <tr key={ri} className="hover:bg-muted/20 transition-colors">
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-2 text-foreground/90">
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Props {
  body: string;
}

export function ArticleBodyRenderer({ body }: Props) {
  const normalized = normalizeBody(body);
  const lines = normalized.split("\n");
  const elements: React.ReactNode[] = [];
  const used = new Map<string, number>();
  let i = 0;

  while (i < lines.length) {
    // Detect table block: line contains pipes or tabs (potential table)
    const lineT = lines[i].trim();
    if (lineT === SAFETY_CHECKLIST_MARKER || lineT === CYBER_HELP_MARKER) {
      elements.push(
        lineT === SAFETY_CHECKLIST_MARKER ? (
          <DigitalFinancialSafetyChecklist key={`safety-${i}`} />
        ) : (
          <FinancialCyberFraudHelp key={`cyber-help-${i}`} />
        ),
      );
      i++;
      continue;
    }
    const isPipeRow =
      lineT.startsWith("|") ||
      (lineT.includes("|") && lineT.split("|").length >= 3);
    const isTabRow = lineT.includes("\t") && lineT.split("\t").length >= 2;

    if (isPipeRow || isTabRow) {
      const tableStart = i;
      const tableLines: string[] = [];
      while (i < lines.length) {
        const lt = lines[i].trim();
        const matchesPipe =
          isPipeRow &&
          (lt.startsWith("|") ||
            (lt.includes("|") && lt.split("|").length >= 3) ||
            /^[\s|:-]+$/.test(lt));
        const matchesTab = isTabRow && lt.includes("\t");
        if (matchesPipe || matchesTab) {
          tableLines.push(lines[i]);
          i++;
        } else {
          break;
        }
      }
      const table = renderTable(tableLines, tableStart);
      if (table) {
        elements.push(table);
      } else {
        // Single-column layout tables (e.g. chart captions): show cell text only, never raw pipes
        tableLines.forEach((line, idx) => {
          const cell = line.trim().replace(/^\|/, "").replace(/\|$/, "").trim();
          if (!cell || /^[\s|:-]+$/.test(cell)) return;
          elements.push(
            renderLine(
              idx === 0 && !cell.startsWith("*") ? `**${cell}**` : cell,
              tableStart + idx,
            ),
          );
        });
      }
    } else {
      const heading = lines[i].trim().match(/^#{1,3}\s+(.+)/);
      if (heading) {
        elements.push(
          renderLine(lines[i], i, headingSlug(heading[1].trim(), used)),
        );
        i++;
      } else if (
        lineT &&
        !/^(?:#|[-*]\s|\d+\.\s|>|!\[|---+$)/.test(lineT) &&
        !isArtifactLine(lineT)
      ) {
        // Soft line wraps belong to one paragraph, not separate visual blocks.
        const start = i;
        const paragraph = [lines[i].trim()];
        i++;
        while (i < lines.length) {
          const next = lines[i].trim();
          if (
            !next ||
            next === SAFETY_CHECKLIST_MARKER ||
            next === CYBER_HELP_MARKER ||
            /^(?:#|[-*]\s|\d+\.\s|>|!\[|---+$)/.test(next) ||
            next.includes("|") ||
            next.includes("\t") ||
            isArtifactLine(next)
          )
            break;
          paragraph.push(next);
          i++;
        }
        elements.push(renderLine(paragraph.join(" "), start));
      } else {
        elements.push(renderLine(lines[i], i));
        i++;
      }
    }
  }

  // Post-process: wrap consecutive <li> items in <ul> or <ol>
  const wrapped: React.ReactNode[] = [];
  let listBuffer: React.ReactElement[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushList = () => {
    if (listBuffer.length > 0 && listType) {
      const Tag = listType;
      wrapped.push(
        <Tag
          key={`list-${listBuffer[0].key}`}
          className={
            listType === "ol"
              ? "list-decimal pl-5 my-4 space-y-1"
              : "list-disc pl-5 my-4 space-y-1"
          }
        >
          {listBuffer}
        </Tag>,
      );
      listBuffer = [];
      listType = null;
    }
  };

  for (const el of elements) {
    if (el === null) continue;
    if (React.isValidElement(el) && el.type === "li") {
      const cls = (el.props as { className?: string }).className || "";
      const currentType = cls.includes("list-decimal") ? "ol" : "ul";
      if (listType && listType !== currentType) flushList();
      listType = currentType;
      listBuffer.push(el);
    } else {
      flushList();
      wrapped.push(el);
    }
  }
  flushList();

  return (
    <div className="text-base [overflow-wrap:anywhere] [&>h2:first-child]:mt-0 [&>h3:first-child]:mt-0">
      {wrapped}
    </div>
  );
}
