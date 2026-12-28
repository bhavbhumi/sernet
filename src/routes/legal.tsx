import { createFileRoute } from "@tanstack/react-router";
import Legal from "@/pages/Legal";
import { legalPagesQuery } from "@/lib/legalPagesQuery";
import { pageHead } from "@/lib/routeHead";

export const Route = createFileRoute("/legal")({
  loader: async ({ context }) => {
    await context.queryClient
      .ensureQueryData(legalPagesQuery)
      .catch(() => undefined);
  },
  head: () =>
    pageHead({
      title: "Legal & Compliance",
      description:
        "SERNET terms, privacy, IT & HR policies, disclosures and grievance redressal — AMFI mutual fund and APMI PMS distributor.",
      path: "/legal",
    }),
  component: Legal,
});
