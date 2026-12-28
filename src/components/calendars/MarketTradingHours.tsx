import { Clock, ExternalLink } from "lucide-react";

const nseSource =
  "https://nsearchives.nseindia.com/web/mediaattachment/2026-11/FAQs_for_CM_and_FO_FOR_CAS_2.0_20261109152618.pdf";
const bseSource =
  "https://www.bseindia.com/downloads/UploadDocs/Notices/20261125-25/20261125-25.pdf";

const segments = [
  { id: "cash", title: "1. Stocks — Cash Market (CM)" },
  { id: "equity-fo", title: "2. Stocks — Futures & Options (F&O)" },
  { id: "commodity-fo", title: "3. Commodities & Weather — Futures & Options" },
  { id: "international", title: "4. International Markets — GIFT IFSC" },
];

// Dated reference information, not a live market-status calculation.
const markets = [
  {
    segment: "cash",
    name: "NSE & BSE — Shares",
    sessions: ["Normal trading: 9:15 AM – 3:30 PM"],
    note: "Closing auction is separate and applies only to eligible stocks.",
    details: [
      "Revised closing-auction framework effective 7 December 2026. Normal cash trading does not extend to 3:45 PM.",
      "Closing auction: 3:30–3:40 PM, including transition at 3:30–3:31 PM and order entry from 3:31 PM. Random order-entry closure occurs in the final two minutes.",
      "Matching/confirmation: up to 3:45 PM; transition: 3:45–3:50 PM; post-close session: 3:50–4:00 PM. These are not continuous trading sessions.",
    ],
    sources: [
      { label: "NSE session guidance", url: nseSource },
      {
        label: "BSE cash-market guidance",
        url: "https://www.bseindia.com/downloads/UploadDocs/Notices/20261117-35/20261117-35.pdf",
      },
    ],
  },
  {
    segment: "cash",
    name: "MSEI — Shares",
    sessions: ["Normal trading: 9:15 AM – 3:30 PM"],
    note: "Metropolitan Stock Exchange of India. Normal trading is distinct from auction and post-close sessions.",
    details: [
      "The exchange equity timetable lists normal trading from 9:15 AM to 3:30 PM on weekdays, excluding exchange-declared holidays.",
      "Pre-open begins at 9:00 AM. Consult the latest capital-market circular for the applicable auction structure and eligible securities; the general timetable may retain older session details.",
      "Do not treat closing auctions, post-close activity or mock-trading schedules as an extension of continuous share trading. Special sessions follow separate exchange notices.",
    ],
    sources: [
      {
        label: "MSEI equity timetable",
        url: "https://www.msei.in/markets/equity/timetable/default",
      },
      {
        label: "MSEI circulars",
        url: "https://beta.msei.in/downloads/Circulars/default",
      },
    ],
  },
  {
    segment: "equity-fo",
    name: "NSE & BSE — Futures & Options",
    sessions: ["Normal trading: 9:15 AM – 3:45 PM"],
    note: "Expiring index contracts close at 3:30 PM on their expiry day.",
    details: [
      "Effective 7 December 2026. Stock derivatives trade until 3:45 PM, including on expiry days.",
      "Only the expiring index derivatives contracts cease trading at 3:30 PM on expiry day; other contracts follow their normal session.",
      "The futures pre-open session begins at 9:00 AM. Trade modification until 4:15 PM is not an extension of trading hours.",
    ],
    sources: [
      { label: "NSE derivatives guidance", url: nseSource },
      { label: "BSE derivatives guidance", url: bseSource },
    ],
  },
  {
    segment: "equity-fo",
    name: "MSEI — Futures & Options",
    sessions: ["Normal trading: 9:15 AM – 3:45 PM"],
    note: "Revised framework from 7 December 2026. Confirm available contracts and expiry-day restrictions with the exchange and broker.",
    details: [
      "MSE/TRD/20200/2026 requires the revised derivatives software for live trading from 7 December 2026 and references the revised SEBI market-timings framework. Its implementation schedule shows the 3:45 PM close.",
      "The exchange’s general derivatives timetable still lists the older 3:30 PM close; use the dated implementation notice rather than that older webpage. Mock-session schedules are not additional live trading sessions.",
      "Under the revised framework, expiring index contracts stop at 3:30 PM on expiry day; stock derivatives and non-expiring index contracts continue until 3:45 PM. Check the applicable MSEI contract notice before trading.",
      "A published product or timetable does not guarantee an actively traded contract, liquidity or broker access. Check the current contract list; the exchange product page reports index and stock futures/options separately.",
    ],
    sources: [
      {
        label: "MSEI derivatives implementation notice",
        url: "https://www.msei.in/SX-Content/Circulars/2026/December/Circular-20200.pdf",
      },
      {
        label: "MSEI derivatives products",
        url: "https://www.msei.in/products/equity-derivative/default",
      },
    ],
  },
  {
    segment: "international",
    name: "NSE IX — GIFT Nifty",
    sessions: [
      "Session 1: 6:30 AM – 3:40 PM",
      "Session 2: 4:05 PM – 2:45 AM (next day)",
    ],
    note: "Index futures (FUTIDX). The overnight session ends the following calendar day.",
    details: [
      "Session 1 pre-open: 6:15–6:25 AM; pre-close: 3:40–3:50 PM, ending at 3:55 PM.",
      "Session 2 pre-open: 3:58–4:03 PM. Random pre-open closure occurs in the final minute.",
      "These hours apply to index futures, not all products or exchanges in GIFT City. NSE IX has its own holiday schedule.",
    ],
    sources: [
      {
        label: "NSE IX index-futures hours",
        url: "https://www1.nseix.com/markets/trading/tradinghoursnew",
      },
    ],
  },
  {
    segment: "international",
    name: "India INX (BSE INX) — International markets",
    sessions: [
      "Session 1: 4:30 AM – 5:00 PM",
      "Session 2: 5:00:01 PM – 2:30 AM (next day)",
    ],
    note: "India International Exchange at GIFT IFSC. Separate from NSE IX and domestic BSE sessions.",
    details: [
      "The exchange timetable lists two sessions from Monday to Friday. Session 2 ends on the following calendar day.",
      "The second session starts one second after 5:00 PM, as published by the exchange; this is not the 4:05 PM restart used for GIFT Nifty on NSE IX.",
      "Confirm the relevant product specification, exchange holiday and any special-session circular before placing an order. Trading hours and settlement deadlines are different events.",
    ],
    sources: [
      {
        label: "India INX market timings",
        url: "https://www.indiainx.com/markets/market_timings.aspx",
      },
      {
        label: "India INX trading and settlement",
        url: "https://www.indiainx.com/static/trad_settle.aspx",
      },
    ],
  },
  {
    segment: "commodity-fo",
    name: "MCX — Commodities",
    sessions: [
      "Morning: 9:00 AM – 5:00 PM",
      "Evening: 5:00 PM – 11:30 / 11:55 PM",
    ],
    note: "Evening close varies with seasonal exchange timings and the commodity contract.",
    details: [
      "The exchange lists 11:30 PM / 11:55 PM evening closing times. Check the applicable seasonal circular and contract specification rather than assuming one closing time year-round.",
      "Internationally linked agricultural commodities: evening session 5:00–9:00 PM, as stated on the exchange holiday page. Other contract-specific hours may differ.",
      "MCX holidays may close only the morning or evening session; the NSE/BSE Holiday Events list does not determine MCX availability.",
    ],
    sources: [
      {
        label: "MCX sessions and holidays",
        url: "https://www.mcxindia.com/market-operations/trading-surveillance/trading-holidays",
      },
    ],
  },
  {
    segment: "commodity-fo",
    name: "NCDEX — Commodities",
    sessions: [
      "Other commodities: 10:00 AM – 5:00 PM",
      "Chennai Rainfall: 10:00 AM – 11:55 PM",
    ],
    note: "Current seasonal circular: 2 November 2026 – 12 March 2027, inclusive. Late trading is contract-specific, not for every commodity.",
    details: [
      "NCDEX/TRADING-044/2026 specifies 10:00 AM–5:00 PM for commodities other than Chennai Rainfall (RAINCHNNAI), which trades until 11:55 PM during the stated seasonal period.",
      "The underlying trading-hours circular retains a 9:45–10:00 AM pre-open session. Client-code modification deadlines are not additional trading time.",
      "Do not apply MCX evening hours or assume a general 9:00 PM NCDEX close. Check subsequent seasonal circulars after 12 March 2027 and the applicable contract specification.",
      "NCDEX has its own full-day and part-day holiday notices; NSE/BSE holiday dates do not determine commodity-session availability.",
    ],
    sources: [
      {
        label: "NCDEX seasonal trading hours",
        url: "https://www.ncdex.com/public/uploads/circulars/Trade%20Timings%20-%20Revised%20evening%20trading%20hours_1790768798.pdf",
      },
      {
        label: "NCDEX trading-hours circular",
        url: "https://www.ncdex.com/public/uploads/circulars/Trading_Hours_for_Commodity_Derivatives_Segment_1779452147.pdf",
      },
    ],
  },
];

export default function MarketTradingHours() {
  return (
    <section
      aria-labelledby="market-trading-hours"
      className="max-w-5xl mx-auto mb-8 rounded-lg border border-border bg-card overflow-hidden"
    >
      <div className="p-5 border-b border-border bg-muted/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="market-trading-hours"
            className="flex items-center gap-2 font-semibold text-foreground"
          >
            <Clock className="size-5 text-primary" aria-hidden="true" />
            Market Trading Hours
          </h2>
          <span className="text-xs font-medium text-primary">
            All times IST
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Last verified: 28 December 2026 · Current reference hours, independent
          of the year selected in Holiday Events. Not a live open/closed
          indicator.
        </p>
      </div>
      {segments.map((segment) => (
        <section key={segment.id} aria-labelledby={`hours-${segment.id}`}>
          <h3
            id={`hours-${segment.id}`}
            className="px-5 py-4 border-t border-border bg-muted/30 text-sm font-semibold text-foreground"
          >
            {segment.title}
          </h3>
          <div
            className="hidden lg:grid grid-cols-[1.05fr_1.3fr_1.65fr] gap-6 px-5 py-3 bg-muted/20 text-xs font-semibold text-muted-foreground"
            aria-hidden="true"
          >
            <span>Exchange / product</span>
            <span>Normal trading hours</span>
            <span>Important exceptions & official sources</span>
          </div>
          {markets
            .filter((market) => market.segment === segment.id)
            .map((market) => (
              <article
                key={market.name}
                aria-label={market.name}
                className="grid lg:grid-cols-[1.05fr_1.3fr_1.65fr] gap-3 lg:gap-6 p-5 border-t border-border"
              >
                <h4 className="font-semibold text-sm text-foreground">
                  {market.name}
                </h4>
                <div className="space-y-2 text-sm font-medium text-foreground">
                  {market.sessions.map((session) => (
                    <p key={session}>{session}</p>
                  ))}
                </div>
                <div className="min-w-0 text-xs text-muted-foreground">
                  <p className="leading-relaxed">{market.note}</p>
                  <details className="mt-3">
                    <summary className="cursor-pointer text-primary font-medium py-1 focus-visible:outline-2 focus-visible:outline-ring">
                      Session details — {market.name}
                    </summary>
                    <ul className="mt-2 space-y-2 list-disc pl-4 leading-relaxed">
                      {market.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  </details>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2">
                    {market.sources.map((source) => (
                      <a
                        key={source.label}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline underline-offset-4 text-primary py-1"
                      >
                        {source.label}
                        <ExternalLink
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
        </section>
      ))}
      <p className="px-5 py-4 border-t border-border bg-muted/20 text-xs text-muted-foreground leading-relaxed">
        Regular sessions are subject to exchange holidays, special sessions and
        later circulars. Confirm the relevant exchange and contract before
        placing an order; broker order cut-offs may differ.
      </p>
    </section>
  );
}
