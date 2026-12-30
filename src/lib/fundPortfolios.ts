import { queryOptions } from "@tanstack/react-query";
import { getFundPortfolios } from "./fundPortfolios.functions";

export type EquityHolding = {
  isin: string;
  name: string;
  sector: string;
  quantity: number;
  weight: number;
};
export type FundPortfolio = {
  scheme_key: string;
  scheme_name: string;
  amc: string;
  period_end: string;
  source_url: string;
  source_name: string;
  published_on: string | null;
  verified_on: string;
  note: string;
  holdings: EquityHolding[];
};
export const fundPortfolioQuery = (scheme = "") =>
  queryOptions({
    queryKey: ["fund-portfolio-history", scheme],
    staleTime: 5 * 60_000,
    queryFn: () => getFundPortfolios({ data: { scheme } }),
  });

/** Comparable month ends only: snapshots cannot identify gross purchases or sales. */
export function portfolioChanges(
  current: FundPortfolio,
  previous?: FundPortfolio,
) {
  if (!previous || current.scheme_key !== previous.scheme_key) return null;
  const expected = new Date(`${current.period_end}T00:00:00Z`);
  expected.setUTCDate(0);
  if (expected.toISOString().slice(0, 10) !== previous.period_end) return null;
  const before = new Map(previous.holdings.map((h) => [h.isin, h]));
  const after = new Map(current.holdings.map((h) => [h.isin, h]));
  return [...new Set([...before.keys(), ...after.keys()])].map((isin) => {
    const old = before.get(isin);
    const now = after.get(isin);
    const quantity = now?.quantity ?? 0;
    const oldQuantity = old?.quantity ?? 0;
    return {
      isin,
      name: now?.name ?? old!.name,
      sector: now?.sector ?? old!.sector,
      quantity,
      previousQuantity: oldQuantity,
      change: quantity - oldQuantity,
      weight: now?.weight ?? 0,
      weightChange: (now?.weight ?? 0) - (old?.weight ?? 0),
      status: !old
        ? "New holding"
        : !now
          ? "Exited"
          : quantity > oldQuantity
            ? "Increased"
            : quantity < oldQuantity
              ? "Reduced"
              : "Unchanged",
    };
  });
}

/** Published weights use total scheme NAV, not a renormalised equity-only total. */
export function portfolioSectors(portfolio: FundPortfolio) {
  const sectors = new Map<string, number>();
  for (const h of portfolio.holdings)
    sectors.set(h.sector, (sectors.get(h.sector) ?? 0) + h.weight);
  return [...sectors]
    .map(([sector, weight]) => ({ sector, weight }))
    .sort((a, b) => b.weight - a.weight || a.sector.localeCompare(b.sector));
}
