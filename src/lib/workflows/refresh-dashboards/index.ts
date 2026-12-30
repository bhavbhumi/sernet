import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import {
  initializeCollection,
  collectAndReconcile,
  finishCollection,
} from "./runner.server";
import { refreshDashboardsV1 } from "./v1";
import { collectPortfolios } from "./portfolio-collector.server";

export const refreshDashboards = createWorkflow({
  id: "refresh-dashboards",
  version: "v2",
  description:
    "Collects official Macro, Markets and Funds releases, publishes reconciled observations and holds conflicting or uncertified data for administrator review. Never archives articles.",
  input: z.object({}),
})
  .previousVersions([refreshDashboardsV1])
  .handler(async (ctx) => {
    const runId = await ctx.uuid({
      id: "collection-id",
      meta: {
        title: "Identify collection run",
        description:
          "Assigns one stable identifier to this collection and its audit.",
      },
    });
    const sources = await ctx.step(
      "load-sources",
      () => initializeCollection(runId),
      {
        meta: {
          title: "Load official sources",
          description:
            "Loads the approved Macro, Markets and Funds source registry and starts a private collection audit.",
        },
      },
    );
    for (const sourceId of sources)
      await ctx.step(
        `collect-${sourceId}`,
        () =>
          sourceId === "fund-portfolios"
            ? collectPortfolios(runId)
            : collectAndReconcile(sourceId, runId),
        {
          timeout: 120000,
          retry: { maxAttempts: 2, backoff: "exponential", baseMs: 1000 },
          meta: {
            title: "Reconcile official source",
            description: `Checks one approved official source and reconciles its dated figures.
- Publishes only complete, source-backed observations with verified units and dates.
- Holds conflicting stored values for administrator review and preserves the published original.
- Never guesses missing values, publication dates, incomplete weekly totals or unavailable SWP/STP statistics.
- Checks six DSP/PPFAS schemes using original monthly disclosures; stores domestic equity quantities and NAV weights, never whole-industry trade claims.
- Holds changed portfolio snapshots privately without overwriting published history.
- Retains source failures in the private audit; does not archive articles.`,
            group: {
              id: "official-sources",
              label: "Official dashboard sources",
            },
          },
        },
      );
    return await ctx.step("verify-and-report", () => finishCollection(runId), {
      meta: {
        title: "Verify public dashboards",
        description: `Checks the public dashboard views and records inserted, unchanged, held, pending and failed counts.
- Keeps source and revision evidence private to administrators.
- Retains ninety days of routine run audits and preserves audits associated with review candidates.
- Publishes no articles and archives nothing.`,
      },
    });
  });
