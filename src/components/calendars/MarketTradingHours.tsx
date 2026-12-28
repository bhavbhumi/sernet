import { Clock, ExternalLink } from "lucide-react";

const nseSource =
  "https://nsearchives.nseindia.com/web/mediaattachment/2026-11/FAQs_for_CM_and_FO_FOR_CAS_2.0_20261109152618.pdf";
const bseSource =
  "https://www.bseindia.com/downloads/UploadDocs/Notices/20261125-25/20261125-25.pdf";

// Dated reference information, not a live market-status calculation.
const markets = [
  {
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
      <div
        className="hidden lg:grid grid-cols-[1.05fr_1.3fr_1.65fr] gap-6 px-5 py-3 bg-muted/20 text-xs font-semibold text-muted-foreground"
        aria-hidden="true"
      >
        <span>Market / segment</span>
        <span>Trading sessions</span>
        <span>Exceptions & official sources</span>
      </div>
      {markets.map((market) => (
        <article
          key={market.name}
          aria-label={market.name}
          className="grid lg:grid-cols-[1.05fr_1.3fr_1.65fr] gap-3 lg:gap-6 p-5 border-t border-border"
        >
          <h3 className="font-semibold text-sm text-foreground">
            {market.name}
          </h3>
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
      <p className="px-5 py-4 border-t border-border bg-muted/20 text-xs text-muted-foreground leading-relaxed">
        Regular sessions are subject to exchange holidays, special sessions and
        later circulars. Confirm the relevant exchange and contract before
        placing an order; broker order cut-offs may differ.
      </p>
    </section>
  );
}
