import React from "react";
import {
  CYBER_HELP_MARKER,
  SAFETY_CHECKLIST_MARKER,
  DigitalFinancialSafetyChecklist,
  FinancialCyberFraudHelp,
} from "@/components/insights/DigitalFinancialSafety";
import {
  slugify,
  normalizeBody,
  isArtifactLine,
  headingSlug,
} from "./ArticleBodyRenderer.shared";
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
