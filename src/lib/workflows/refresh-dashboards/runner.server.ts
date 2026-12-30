import { collectSource, sourceIds } from "./collectors.server";
import type { Json } from "@/integrations/supabase/types";

export async function initializeCollection(id: string) {
  const { supabaseAdmin: db } =
    await import("@/integrations/supabase/client.server");
  const { error } = await db
    .from("dashboard_collection_runs")
    .upsert({ id }, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw error;
  return sourceIds;
}
export async function collectAndReconcile(sourceId: string, runId: string) {
  // Only reached from the SDK-authenticated workflow route; never exported as a public server function.
  const { supabaseAdmin: db } =
    await import("@/integrations/supabase/client.server");
  const today = new Date().toISOString().slice(0, 10);
  const { data: prior, error: priorError } = await db
    .from("dashboard_collection_batches")
    .select("status,inserted,skipped,held,detail")
    .eq("run_id", runId)
    .eq("source_id", sourceId)
    .maybeSingle();
  if (priorError) throw priorError;
  if (prior) return { sourceId, ...prior };
  try {
    const collected = await collectSource(
      sourceId,
      today,
      async (id, period, url) => {
        const { data: confirmed, error } = await db
          .from("dashboard_collection_release_dates")
          .select("release_date")
          .eq("source_id", id)
          .eq("period_end", period)
          .maybeSingle();
        if (error) throw error;
        if (confirmed) return confirmed.release_date;
        // Existing verified source metadata may be reused for exactly that report only.
        const { data: old, error: readError } = await db
          .from("dashboard_observations")
          .select("release_date")
          .eq("period_end", period)
          .eq("source_url", url)
          .not("verified_on", "is", null)
          .limit(2);
        if (readError) throw readError;
        return old?.length &&
          old.every((r) => r.release_date === old[0].release_date)
          ? old[0].release_date
          : null;
      },
    );
    let summary = { inserted: 0, skipped: 0, held: 0 };
    if (collected.rows.length) {
      if (collected.rows.length > 240)
        throw new Error("Source batch exceeds reconciliation limit");
      const { data, error } = await db.rpc("reconcile_dashboard_batch", {
        _run: runId,
        _source: sourceId,
        _rows: collected.rows as unknown as Json,
      });
      if (error) throw error;
      summary = data as unknown as typeof summary;
    }
    const status = summary.held
      ? "review"
      : collected.rows.length
        ? collected.detail.includes("needs official evidence") ||
          collected.detail.includes("source returned")
          ? "partial"
          : "reconciled"
        : "pending";
    const detail = collected.detail.slice(0, 2500);
    const { error: batchError } = await db
      .from("dashboard_collection_batches")
      .upsert({
        run_id: runId,
        source_id: sourceId,
        status,
        ...summary,
        detail,
      });
    if (batchError) throw batchError;
    const { error: stateError } = await db
      .from("dashboard_collection_sources")
      .update({
        status,
        detail,
        checked_at: new Date().toISOString(),
        content_hash: collected.hash || null,
      })
      .eq("id", sourceId);
    if (stateError) throw stateError;
    return { sourceId, status, ...summary, detail };
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message.slice(0, 2500)
        : "Official source collection failed";
    const { error: batchError } = await db
      .from("dashboard_collection_batches")
      .upsert({ run_id: runId, source_id: sourceId, status: "failed", detail });
    if (batchError) throw batchError;
    const { error: stateError } = await db
      .from("dashboard_collection_sources")
      .update({
        status: "failed",
        detail,
        checked_at: new Date().toISOString(),
      })
      .eq("id", sourceId);
    if (stateError) throw stateError;
    return {
      sourceId,
      status: "failed",
      inserted: 0,
      skipped: 0,
      held: 0,
      detail,
    };
  }
}
export async function finishCollection(id: string) {
  const { supabaseAdmin: db } =
    await import("@/integrations/supabase/client.server");
  const { data: batches, error } = await db
    .from("dashboard_collection_batches")
    .select("source_id,status,inserted,skipped,held,detail")
    .eq("run_id", id);
  if (error || !batches || batches.length !== sourceIds.length)
    throw error ?? new Error("Collection audit incomplete");
  const totals = batches.reduce(
    (a, b) => ({
      inserted: a.inserted + b.inserted,
      skipped: a.skipped + b.skipped,
      held: a.held + b.held,
      failed: a.failed + Number(b.status === "failed"),
      pending: a.pending + Number(b.status === "pending"),
    }),
    { inserted: 0, skipped: 0, held: 0, failed: 0, pending: 0 },
  );
  // Re-read the same public, bounded views; errors must not be reported as zero or success.
  for (const view of [
    "macro_dashboard_history",
    "markets_dashboard_history",
    "funds_dashboard_history",
  ] as const) {
    const { data: rows, error: readError } = await db
      .from(view)
      .select("metric,value,period_end,source_url,verified_on")
      .order("period_end", { ascending: false })
      .limit(3);
    if (
      readError ||
      !rows?.length ||
      rows.some(
        (r) =>
          r.value === null ||
          !r.verified_on ||
          !r.source_url?.startsWith("https://"),
      )
    )
      throw readError ?? new Error(`Public ${view} verification failed`);
  }
  const { error: writeError } = await db
    .from("dashboard_collection_runs")
    .update({
      completed_at: new Date().toISOString(),
      summary: {
        ...totals,
        public_views_checked: true,
        article_archiving: "not performed",
      },
    })
    .eq("id", id);
  if (writeError) throw writeError;
  const { error: pruneError } = await db.rpc(
    "prune_dashboard_collection_audits",
  );
  if (pruneError) throw pruneError;
  return { runId: id, ...totals };
}
