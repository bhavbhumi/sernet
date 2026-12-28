import { errorMessage } from "@/lib/dataTypes";
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { logAudit } from "@/lib/auditLog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, BookOpen } from "lucide-react";

export default function AdminInvestorCharter() {
  const [body, setBody] = useState("");
  const [reviewedOn, setReviewedOn] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("legal_pages")
        .select("body, last_reviewed_on")
        .eq("slug", "investor-charter")
        .single();
      setBody(data?.body || "");
      setReviewedOn(data?.last_reviewed_on || "");
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("legal_pages")
        .update({
          body,
          last_reviewed_on: reviewedOn || null,
          updated_at: new Date().toISOString(),
        })
        .eq("slug", "investor-charter");
      if (error) throw error;
      await logAudit({
        action: "update",
        entity_type: "legal_page",
        entity_id: "investor-charter",
        details: { slug: "investor-charter" },
      });
      toast.success("Investor Charter saved successfully");
    } catch (err) {
      toast.error(errorMessage(err) || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminGuard>
      <AdminLayout
        title="Investor Charter"
        subtitle="Manage investor guidance for mutual fund and PMS distribution"
      >
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="w-5 h-5" />
              <span className="text-sm">
                Investor guidance and links to the applicable product provider’s
                charter.
              </span>
            </div>
            <Button
              onClick={handleSave}
              disabled={saving || loading}
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </div>

          <div className="max-w-xs space-y-2">
            <Label htmlFor="charter-reviewed-on">Last reviewed</Label>
            <Input
              id="charter-reviewed-on"
              type="date"
              value={reviewedOn}
              onChange={(event) => setReviewedOn(event.target.value)}
              disabled={loading || saving}
            />
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                Investor Charter — Content (HTML)
              </span>
              <span className="text-xs text-muted-foreground">
                Supports HTML tags: &lt;h2&gt;, &lt;p&gt;, &lt;ul&gt;,
                &lt;ol&gt;, &lt;table&gt;, &lt;a&gt;, etc.
              </span>
            </div>
            {loading ? (
              <div className="h-[400px] bg-muted rounded animate-pulse" />
            ) : (
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="min-h-[500px] font-mono text-sm"
                placeholder="Enter HTML content for the Investor Charter page..."
              />
            )}
          </div>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}
