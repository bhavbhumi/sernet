import { useState } from "react";
import { ClipboardCheck, Columns2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ArticleBodyRenderer } from "@/components/shared/ArticleBodyRenderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  EDITORIAL_CHECKLIST_ITEMS,
  EDITORIAL_REVIEW_STATUS_LABELS,
  EDITORIAL_REVIEW_STATUSES,
  editorialReviewValidation,
  emptyEditorialChecklist,
  normaliseEditorialChecklist,
  type EditorialChecklist,
  type EditorialReviewRecord,
  type EditorialReviewStatus,
} from "@/lib/editorialReview";

export interface EditorialReviewPost {
  id: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  category: string;
  sub_category: string | null;
  collection_id: string | null;
  status: string;
}

interface EditorialReviewDialogProps {
  item: EditorialReviewPost | null;
  items: EditorialReviewPost[];
  review: EditorialReviewRecord | undefined;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}

function ArticleComparison({
  title,
  post,
}: {
  title: string;
  post: EditorialReviewPost;
}) {
  return (
    <section
      className="min-w-0 rounded-lg border border-border bg-card p-4"
      aria-label={title}
    >
      <div className="mb-4 border-b border-border pb-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {title}
        </p>
        <h3 className="mt-1 break-words text-base font-semibold text-foreground">
          {post.title}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {[post.category, post.sub_category].filter(Boolean).join(" › ")}
        </p>
        <Badge variant="secondary" className="mt-2">
          {post.status}
        </Badge>
      </div>
      {post.excerpt && (
        <p className="mb-4 text-sm italic text-muted-foreground">
          {post.excerpt}
        </p>
      )}
      <div className="max-h-[32rem] overflow-y-auto pr-2 text-sm">
        <ArticleBodyRenderer body={post.body ?? ""} />
      </div>
    </section>
  );
}

export function EditorialReviewDialog({
  item,
  items,
  review,
  onClose,
  onSaved,
}: EditorialReviewDialogProps) {
  const { toast } = useToast();
  const [status, setStatus] = useState<EditorialReviewStatus>(
    EDITORIAL_REVIEW_STATUSES.includes(review?.status as EditorialReviewStatus)
      ? (review?.status as EditorialReviewStatus)
      : "not_reviewed",
  );
  const [readerQuestion, setReaderQuestion] = useState(
    review?.reader_question ?? "",
  );
  const [checklist, setChecklist] = useState<EditorialChecklist>(() =>
    normaliseEditorialChecklist(review?.checklist),
  );
  const [notes, setNotes] = useState(review?.notes ?? "");
  const [compareId, setCompareId] = useState("none");
  const [saving, setSaving] = useState(false);

  const candidates = item
    ? items
        .filter(
          (candidate) =>
            candidate.id !== item.id &&
            (candidate.category === item.category ||
              (item.collection_id !== null &&
                candidate.collection_id === item.collection_id)),
        )
        .sort((a, b) => a.title.localeCompare(b.title))
    : [];
  const comparison =
    candidates.find((candidate) => candidate.id === compareId) ?? null;

  const saveReview = async () => {
    if (!item) return;
    const validation = editorialReviewValidation(
      status,
      readerQuestion,
      checklist,
    );
    if (validation) {
      toast({
        title: "Review is not ready for approval",
        description: validation,
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const { data: authData, error: authError } = await supabase.auth.getUser();
    const user = authData.user;
    if (authError || !user) {
      toast({
        title: "Your staff session could not be verified",
        description: "Sign in again before saving the review.",
        variant: "destructive",
      });
      setSaving(false);
      return;
    }

    const metadata = user.user_metadata as Record<string, unknown>;
    const suppliedName = metadata["full_name"] ?? metadata["name"];
    const reviewerName =
      typeof suppliedName === "string" && suppliedName.trim()
        ? suppliedName.trim()
        : (user.email ?? "Staff reviewer");
    const reviewedAt =
      status === "not_reviewed" ? null : new Date().toISOString();
    const { error } = await supabase.from("article_editorial_reviews").upsert(
      {
        article_id: item.id,
        status,
        reader_question: readerQuestion.trim() || null,
        checklist,
        notes: notes.trim() || null,
        reviewed_by: reviewedAt ? user.id : null,
        reviewer_name: reviewedAt ? reviewerName : null,
        reviewed_at: reviewedAt,
      },
      { onConflict: "article_id" },
    );

    if (error) {
      toast({
        title: "Editorial review could not be saved",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title:
          status === "approved"
            ? "Article review approved"
            : "Editorial review saved",
      });
      await onSaved();
      onClose();
    }
    setSaving(false);
  };

  return (
    <Dialog
      open={item !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-6xl">
        {item && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-start gap-2 break-words pr-6">
                <ClipboardCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
                Editorial review: {item.title}
              </DialogTitle>
              <DialogDescription>
                Private staff checks and notes. Approval requires a reader
                question and every checklist confirmation.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 rounded-lg border border-border bg-muted/20 p-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Review status</Label>
                <Select
                  value={status}
                  onValueChange={(value) =>
                    setStatus(value as EditorialReviewStatus)
                  }
                >
                  <SelectTrigger aria-label="Editorial review status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EDITORIAL_REVIEW_STATUSES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {EDITORIAL_REVIEW_STATUS_LABELS[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end text-xs text-muted-foreground">
                {review?.reviewed_at ? (
                  <p>
                    Last reviewed by{" "}
                    {review.reviewer_name ?? "a staff reviewer"} on{" "}
                    {new Date(review.reviewed_at).toLocaleString("en-IN")}.
                  </p>
                ) : (
                  <p>No completed review has been recorded for this article.</p>
                )}
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label>Reader question</Label>
                <Textarea
                  aria-label="Reader question"
                  rows={2}
                  placeholder="What specific question should this article answer for its intended reader?"
                  value={readerQuestion}
                  onChange={(event) => setReaderQuestion(event.target.value)}
                />
              </div>
              <fieldset className="space-y-2 md:col-span-2">
                <legend className="mb-2 text-sm font-medium text-foreground">
                  Approval checklist
                </legend>
                {EDITORIAL_CHECKLIST_ITEMS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-start gap-2 text-sm text-foreground"
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                      checked={checklist[key]}
                      onChange={(event) =>
                        setChecklist((current) => ({
                          ...current,
                          [key]: event.target.checked,
                        }))
                      }
                    />
                    {label}
                  </label>
                ))}
              </fieldset>
              <div className="space-y-1.5 md:col-span-2">
                <Label>Private editorial notes</Label>
                <Textarea
                  aria-label="Private editorial notes"
                  rows={4}
                  placeholder="Evidence follow-ups, corrections, overlap decisions or reasons for approval…"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Columns2 className="h-4 w-4 text-primary" />
                <Label>Side-by-side comparison</Label>
              </div>
              <Select value={compareId} onValueChange={setCompareId}>
                <SelectTrigger
                  aria-label="Compare with another post"
                  className="max-w-xl"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-[50vh]">
                  <SelectItem value="none">
                    Choose a related post to compare
                  </SelectItem>
                  {candidates.map((candidate) => (
                    <SelectItem key={candidate.id} value={candidate.id}>
                      {candidate.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {comparison ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  <ArticleComparison title="Current article" post={item} />
                  <ArticleComparison
                    title="Comparison article"
                    post={comparison}
                  />
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                  Select a post from the same category or collection to compare
                  purpose, overlap and coverage.
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={saveReview} disabled={saving}>
                {saving && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Save editorial review
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
