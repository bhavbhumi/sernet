/** Read-only aggregation of recorded payroll taxes; never changes settled payroll. */
export function sumStatutoryTaxes(
  entries: { professional_tax: number; tds: number }[],
) {
  return entries.reduce(
    (totals, entry) => ({
      pt: totals.pt + Number(entry.professional_tax),
      tds: totals.tds + Number(entry.tds),
    }),
    { pt: 0, tds: 0 },
  );
}
