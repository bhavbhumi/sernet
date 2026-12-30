import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";
import { macroDashboardQuery } from "@/lib/macroDashboard";
import { marketsDashboardQuery } from "@/lib/marketsDashboard";
import { fundsDashboardQuery } from "@/lib/fundsDashboard";

function observation(value: Json) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return {} as Record<string, Json | undefined>;
  return value;
}
export function DashboardCollectionReview() {
  const qc = useQueryClient();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [source, setSource] = useState("amfi-mf"),
    [period, setPeriod] = useState(""),
    [release, setRelease] = useState(""),
    [url, setUrl] = useState(""),
    [note, setNote] = useState("");
  const query = useQuery({
    queryKey: ["dashboard-collection-review"],
    queryFn: async () => {
      const [sources, runs, candidates, portfolios] = await Promise.all([
        supabase
          .from("dashboard_collection_sources")
          .select("id,title,dashboard,status,detail,checked_at")
          .order("dashboard")
          .order("id"),
        supabase
          .from("dashboard_collection_runs")
          .select("id,started_at,completed_at,summary")
          .order("started_at", { ascending: false })
          .limit(10),
        supabase
          .from("dashboard_collection_candidates")
          .select(
            "id,source_id,observation,previous_observation,reason,created_at",
          )
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("dashboard_fund_portfolio_candidates")
          .select(
            "id,scheme_key,period_end,source_url,checked_at,old_snapshot,proposed_snapshot",
          )
          .order("checked_at", { ascending: false })
          .limit(10),
      ]);
      for (const result of [sources, runs, candidates, portfolios])
        if (result.error) throw result.error;
      return {
        sources: sources.data ?? [],
        runs: runs.data ?? [],
        candidates: candidates.data ?? [],
        portfolios: portfolios.data ?? [],
      };
    },
  });
  const decide = useMutation({
    mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
      const { error } = await supabase.rpc("review_dashboard_candidate", {
        _id: id,
        _approve: approve,
        _note: notes[id] ?? "",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dashboard-collection-review"] });
      qc.invalidateQueries({ queryKey: macroDashboardQuery.queryKey });
      qc.invalidateQueries({ queryKey: marketsDashboardQuery.queryKey });
      qc.invalidateQueries({ queryKey: fundsDashboardQuery.queryKey });
      toast.success("Review decision saved; approved figures are public.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const saveDate = useMutation({
    mutationFn: async () => {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Administrator sign-in required");
      const { error } = await supabase
        .from("dashboard_collection_release_dates")
        .upsert({
          source_id: source,
          period_end: period,
          release_date: release,
          evidence_url: url,
          review_note: note,
          reviewed_by: user.id,
        });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(
        "Official publication date registered for the next collection.",
      );
      setNote("");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  if (query.isPending)
    return <p role="status">Loading dashboard collection review…</p>;
  if (query.isError)
    return (
      <div role="alert">
        Collection details unavailable.{" "}
        <Button variant="outline" onClick={() => query.refetch()}>
          Retry collection review
        </Button>
      </div>
    );
  const data = query.data;
  return (
    <div className="space-y-6 min-w-0">
      <Card>
        <CardHeader>
          <CardTitle>Dashboard collection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            One coordinated collection every Monday, 09:00–09:05 UTC
            (14:30–14:35 IST), on the published app.
          </p>
          <p>
            Only reconciled source data becomes public. Conflicting values stay
            here for review; invalid or missing dates remain pending. Articles
            are never archived by collection.
          </p>
          <p>
            Test and inspect the workflow in Lovable → More → Workflows →
            refresh-dashboards.
          </p>
        </CardContent>
      </Card>
      <section aria-labelledby="collection-sources">
        <h2 id="collection-sources" className="text-lg font-semibold mb-3">
          Official source status
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {data.sources.map((s) => (
            <Card key={s.id}>
              <CardContent className="pt-5 space-y-2">
                <div className="flex flex-wrap gap-2 items-center">
                  <h3 className="font-medium min-w-0">{s.title}</h3>
                  <Badge variant="outline">{s.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground break-words">
                  {s.detail ||
                    "Awaiting first collection; no successful run is implied."}
                </p>
                {s.checked_at && (
                  <p className="text-xs text-muted-foreground">
                    Checked {new Date(s.checked_at).toLocaleString()}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <section aria-labelledby="collection-revisions">
        <h2 id="collection-revisions" className="text-lg font-semibold mb-3">
          Source revisions awaiting review
        </h2>
        <p className="text-sm text-muted-foreground mb-3">
          Latest 20 pending candidates. Check the source, reporting period and
          original value before deciding. A changed original requires
          recollection.
        </p>
        {data.candidates.length === 0 ? (
          <p className="text-sm">No source revisions awaiting review.</p>
        ) : (
          data.candidates.map((c) => {
            const row = observation(c.observation),
              old = observation(c.previous_observation);
            return (
              <Card key={c.id} className="mb-3">
                <CardContent className="pt-5 space-y-3">
                  <h3 className="font-semibold break-words">
                    {String(row["metric"])} · {String(row["period_end"])}
                  </h3>
                  <p className="text-sm">
                    Published: {String(old["value"])} {String(old["unit"])} ·
                    Source candidate: {String(row["value"])}{" "}
                    {String(row["unit"])}
                  </p>
                  <p className="text-sm text-muted-foreground">{c.reason}</p>
                  <a
                    className="text-primary underline break-all"
                    href={String(row["source_url"])}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open official source
                  </a>
                  <p className="text-sm">
                    Source release: {String(row["release_date"])} ·{" "}
                    {String(row["note"])}
                  </p>
                  <Label htmlFor={`note-${c.id}`}>Reconciliation note</Label>
                  <Textarea
                    id={`note-${c.id}`}
                    value={notes[c.id] ?? ""}
                    onChange={(e) =>
                      setNotes({ ...notes, [c.id]: e.target.value })
                    }
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      disabled={
                        decide.isPending ||
                        (notes[c.id]?.trim().length ?? 0) < 10
                      }
                      onClick={() => decide.mutate({ id: c.id, approve: true })}
                    >
                      Approve verified revision
                    </Button>
                    <Button
                      variant="outline"
                      disabled={
                        decide.isPending ||
                        (notes[c.id]?.trim().length ?? 0) < 10
                      }
                      onClick={() =>
                        decide.mutate({ id: c.id, approve: false })
                      }
                    >
                      Reject candidate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </section>
      <section aria-labelledby="portfolio-revisions">
        <h2 id="portfolio-revisions" className="text-lg font-semibold mb-3">
          Portfolio revisions held for reconciliation
        </h2>
        <p className="text-sm text-muted-foreground mb-3">
          Latest ten official portfolio changes. Published snapshots remain
          unchanged. Reconcile the complete equity section and corporate actions
          before requesting a correction; these are not approved by the
          numeric-observation controls above.
        </p>
        {data.portfolios.length === 0 ? (
          <p className="text-sm">
            No portfolio revisions awaiting reconciliation.
          </p>
        ) : (
          data.portfolios.map((p) => (
            <Card key={p.id} className="mb-3">
              <CardContent className="pt-5 space-y-3">
                <h3 className="font-medium">
                  {p.scheme_key} · {p.period_end}
                </h3>
                <a
                  href={p.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline break-all"
                >
                  Open official portfolio source
                </a>
                <details>
                  <summary className="cursor-pointer text-sm">
                    Inspect published and proposed snapshots
                  </summary>
                  <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">
                    {JSON.stringify(
                      {
                        published: p.old_snapshot,
                        proposed: p.proposed_snapshot,
                      },
                      null,
                      2,
                    )}
                  </pre>
                </details>
              </CardContent>
            </Card>
          ))
        )}
      </section>
      <Card>
        <CardHeader>
          <CardTitle>Register official publication date</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            For reports without a machine-readable release date, record dated
            official evidence. Never substitute the download date or website
            footer. This enables the next collection; it does not publish an
            unverified value.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Source</Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger aria-label="Publication date source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {data.sources
                    .filter((s) =>
                      ["amfi-mf", "amfi-sif", "cga"].includes(s.id),
                    )
                    .map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="report-period">Reporting period end</Label>
              <Input
                id="report-period"
                type="date"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="source-release">Official publication date</Label>
              <Input
                id="source-release"
                type="date"
                value={release}
                onChange={(e) => setRelease(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="source-evidence">
                Official dated evidence URL
              </Label>
              <Input
                id="source-evidence"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>
          <Label htmlFor="date-review">Evidence and review note</Label>
          <Textarea
            id="date-review"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button
            disabled={
              saveDate.isPending ||
              !period ||
              !release ||
              !url.startsWith("https://") ||
              note.trim().length < 10
            }
            onClick={() => saveDate.mutate()}
          >
            Register verified date
          </Button>
        </CardContent>
      </Card>
      <section aria-labelledby="collection-runs">
        <h2 id="collection-runs" className="text-lg font-semibold mb-3">
          Recent collection runs
        </h2>
        {data.runs.length === 0 ? (
          <p className="text-sm">No collection has run yet.</p>
        ) : (
          data.runs.map((r) => (
            <Card key={r.id} className="mb-2">
              <CardContent className="pt-4">
                <p className="text-sm">
                  {new Date(r.started_at).toLocaleString()} ·{" "}
                  {r.completed_at ? "Completed" : "In progress / interrupted"}
                </p>
                <pre className="text-xs whitespace-pre-wrap break-words mt-2">
                  {JSON.stringify(r.summary, null, 2)}
                </pre>
              </CardContent>
            </Card>
          ))
        )}
      </section>
    </div>
  );
}
