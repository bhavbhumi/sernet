const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ─── XML helpers ─────────────────────────────────────────────────────────────

function stripCdata(val: string): string {
  return val.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}

function extractTag(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = xml.match(re);
  return m ? stripCdata(m[1]).trim() : "";
}

function decodeEntities(val: string): string {
  return val
    .replace(/&nbsp;/g, " ")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&rsquo;/g, "\u2019")
    .replace(/&lsquo;/g, "\u2018")
    .replace(/&rdquo;/g, "\u201C")
    .replace(/&ldquo;/g, "\u201D")
    .replace(/&ndash;/g, "\u2013")
    .replace(/&mdash;/g, "\u2014")
    .replace(/&apos;/g, "'")
    .trim();
}

const MONTHS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

// Normalize feed dates to ISO. Handles RFC-822 plus SEBI's "16 Oct, 2026 +0530" style.
function normalizeDate(raw: string): string {
  if (!raw) return "";
  const direct = new Date(raw);
  if (!isNaN(direct.getTime())) return direct.toISOString();
  // "16 Oct, 2026 +0530" or "16 Oct 2026"
  const m = raw.match(
    /(\d{1,2})\s+([A-Za-z]{3,})\s*,?\s*(\d{4})(?:\s*([+-]\d{2}):?(\d{2}))?/,
  );
  if (m) {
    const mon = MONTHS[m[2].slice(0, 3).toLowerCase()];
    if (mon) {
      const day = m[1].padStart(2, "0");
      const tz = m[4] ? `${m[4]}:${m[5] ?? "00"}` : "+00:00";
      const d = new Date(`${m[3]}-${mon}-${day}T00:00:00${tz}`);
      if (!isNaN(d.getTime())) return d.toISOString();
    }
  }
  return raw;
}

function extractAtom(xml: string): RssItem[] {
  const items: RssItem[] = [];
  const entryRe = /<entry[^>]*>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = entryRe.exec(xml)) !== null) {
    const body = m[1];
    const title = extractTag(body, "title");
    const linkMatch =
      body.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/>/i) ||
      body.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
    const link = linkMatch ? linkMatch[1] : "";
    const summary = extractTag(body, "summary") || extractTag(body, "content");
    const pubDate = normalizeDate(
      extractTag(body, "published") || extractTag(body, "updated"),
    );
    const guid = extractTag(body, "id") || link;
    if (title && link)
      items.push({
        title,
        link,
        summary,
        pubDate,
        guid,
        categories: extractCategories(body),
      });
  }
  return items;
}

interface RssItem {
  title: string;
  link: string;
  summary: string;
  pubDate: string;
  guid: string;
  categories: string[];
}

function extractCategories(body: string): string[] {
  const cats: string[] = [];
  const re = /<category[^>]*>([\s\S]*?)<\/category>/gi;
  let m;
  while ((m = re.exec(body)) !== null) {
    const val = decodeEntities(stripCdata(m[1]).trim());
    if (val && !cats.includes(val)) cats.push(val);
  }
  // Atom-style: <category term="..."/>
  const termRe = /<category[^>]*term=["']([^"']+)["'][^>]*\/?>/gi;
  while ((m = termRe.exec(body)) !== null) {
    const val = decodeEntities(m[1].trim());
    if (val && !cats.includes(val)) cats.push(val);
  }
  return cats;
}

function parseRSS(xml: string): RssItem[] {
  if (xml.includes("<feed") && xml.includes("</feed>")) {
    return extractAtom(xml);
  }

  // Channel-level link used as fallback when an item has no link of its own
  const channelMatch = xml.match(
    /<channel[^>]*>([\s\S]*?)(?=<item|<\/channel)/i,
  );
  const channelLink = channelMatch ? extractTag(channelMatch[1], "link") : "";

  const items: RssItem[] = [];
  const itemRe = /<item[^>]*>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRe.exec(xml)) !== null) {
    const body = m[1];
    const title = decodeEntities(extractTag(body, "title"));

    let link = extractTag(body, "link");
    if (!link) {
      const bare = body.match(/<link\s*\/?>([\s\S]*?)(?=<)/i);
      link = bare ? bare[1].trim() : "";
    }
    if (!link) {
      const guidPerm = body.match(
        /<guid[^>]*isPermaLink=["']true["'][^>]*>([\s\S]*?)<\/guid>/i,
      );
      link = guidPerm ? stripCdata(guidPerm[1]).trim() : "";
    }
    if (!link) link = channelLink;

    const summary =
      extractTag(body, "description") ||
      extractTag(body, "summary") ||
      extractTag(body, "content:encoded");
    const cleanSummary = decodeEntities(summary.replace(/<[^>]+>/g, ""))
      .replace(/\s+/g, " ")
      .slice(0, 300);

    const pubDate = normalizeDate(
      extractTag(body, "pubDate") ||
        extractTag(body, "dc:date") ||
        extractTag(body, "published"),
    );
    const guid =
      extractTag(body, "guid") || (link ? `${link}#${title}` : title);

    if (title) {
      items.push({
        title,
        link,
        summary: cleanSummary,
        pubDate,
        guid,
        categories: extractCategories(body),
      });
    }
  }
  return items;
}

// ─── Handler ─────────────────────────────────────────────────────────────────

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { feedUrl, limit: rawLimit = 20 } = body ?? {};

    // ── Input validation ──
    if (typeof feedUrl !== "string" || feedUrl.length > 2000) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "feedUrl must be a string (<=2000 chars)",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(feedUrl);
    } catch {
      return new Response(
        JSON.stringify({ success: false, error: "feedUrl is not a valid URL" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Only http(s) URLs are allowed",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    // Block local/private hosts to prevent SSRF
    const host = parsedUrl.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "0.0.0.0" ||
      host.endsWith(".local") ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return new Response(
        JSON.stringify({ success: false, error: "Host not allowed" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    // Only fetch feeds that an admin has registered in the CMS
    const sbUrl = Deno.env.get("SUPABASE_URL")!;
    const sbKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const chk = await fetch(
      `${sbUrl}/rest/v1/feeds?select=id&status=eq.published&is_rss=eq.true&rss_feed_url=eq.${encodeURIComponent(feedUrl)}&limit=1`,
      {
        headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      },
    );
    const allowed = chk.ok ? await chk.json() : [];
    if (!Array.isArray(allowed) || allowed.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: "Feed not registered" }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    const limit = Math.min(Math.max(1, Number(rawLimit) || 20), 100);

    console.log("Fetching RSS feed:", feedUrl);

    // Try multiple User-Agent strings for sites that block bots
    const userAgents = [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
      "Mozilla/5.0 (compatible; SernetRSSReader/1.0; +https://sernet.in)",
      "Feedly/1.0 (+http://www.feedly.com/fetcher.html; like FeedFetcher-Google)",
    ];

    let response: Response | null = null;
    let lastStatus = 0;

    for (const ua of userAgents) {
      try {
        response = await fetch(feedUrl, {
          redirect: "follow",
          headers: {
            "User-Agent": ua,
            Accept:
              "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html, */*",
            "Accept-Language": "en-US,en;q=0.9",
            "Cache-Control": "no-cache",
          },
          signal: AbortSignal.timeout(15000),
        });
        lastStatus = response.status;
        if (response.ok) break;
      } catch (_) {
        // Try next UA
      }
    }

    if (!response || !response.ok) {
      const errorMsg = lastStatus
        ? `Feed URL returned HTTP ${lastStatus}. The URL may have changed or the source may be blocking automated requests.`
        : "Could not reach the feed URL. Please check the URL is correct and accessible.";
      return new Response(
        JSON.stringify({
          success: false,
          error: errorMsg,
          httpStatus: lastStatus,
        }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const xml = await response.text();

    // Sanity-check: must look like XML/RSS
    if (
      !xml.includes("<item") &&
      !xml.includes("<entry") &&
      !xml.includes("<rss") &&
      !xml.includes("<feed")
    ) {
      return new Response(
        JSON.stringify({
          success: false,
          error:
            "The URL did not return a valid RSS/Atom feed. It may require authentication or have moved.",
        }),
        {
          status: 422,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const items = parseRSS(xml).slice(0, limit);
    console.log(`Parsed ${items.length} items from feed`);

    return new Response(
      JSON.stringify({ success: true, items, finalUrl: response.url }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("RSS fetch error:", msg);
    return new Response(JSON.stringify({ success: false, error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
