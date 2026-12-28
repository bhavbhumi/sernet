import {
  type CollectionKind,
  comparePublicationMembers,
  lessonLabel,
  topicLabel,
} from "@/lib/insightCollections";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, GraduationCap, Layers } from "lucide-react";
import {
  extractToc,
  ArticleBodyRenderer,
} from "@/components/shared/ArticleBodyRenderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface CoursePreviewCollection {
  id: string;
  title: string;
  description: string;
  kind: CollectionKind;
  status: string;
  cover_url: string | null;
  learning_path?: string | null;
  estimated_learning_time?: string | null;
  prerequisites?: string | null;
  learning_outcomes?: string | null;
}

export interface CoursePreviewPost {
  id: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  status: string;
  collection_part: number | null;
  topic_number?: number | null;
  topic_title?: string | null;
  lesson_number?: number | null;
  lesson_title?: string | null;
  thumbnail_url: string | null;
  post_type: string | null;
  category: string;
  sub_category: string | null;
  item_date?: string | null;
  published_at?: string | null;
}

interface CoursePreviewDialogProps {
  collection: CoursePreviewCollection | null;
  articles: CoursePreviewPost[];
  onClose: () => void;
}

export function CoursePreviewDialog({
  collection,
  articles,
  onClose,
}: CoursePreviewDialogProps) {
  const lessons = useMemo(
    () =>
      [...articles].sort((a, b) =>
        collection
          ? comparePublicationMembers(collection.kind, a, b)
          : a.title.localeCompare(b.title),
      ),
    [articles, collection],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedIndex = Math.max(
    0,
    lessons.findIndex(
      (article) => article.id === (selectedId ?? lessons[0]?.id),
    ),
  );
  const selected = lessons[selectedIndex] ?? null;

  return (
    <Dialog
      open={collection !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[94vh] overflow-y-auto sm:max-w-7xl">
        {collection && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-start gap-2 break-words pr-6">
                {collection.kind === "course" ? (
                  <GraduationCap className="mt-1 h-5 w-5 shrink-0 text-primary" />
                ) : (
                  <Layers className="mt-1 h-5 w-5 shrink-0 text-primary" />
                )}
                {collection.title}
              </DialogTitle>
              <DialogDescription>{collection.description}</DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  collection.status === "published" ? "default" : "secondary"
                }
              >
                {collection.status}
              </Badge>
              <Badge variant="outline">
                {lessons.length}{" "}
                {collection.kind === "course" ? "lessons" : "articles"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Authorised staff preview. Unpublished content remains private.
              </span>
            </div>
            {collection.kind === "course" && (
              <dl className="grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-2">
                {[
                  ["Learning path", collection.learning_path],
                  [
                    "Estimated learning time",
                    collection.estimated_learning_time,
                  ],
                  ["Prerequisites", collection.prerequisites],
                  ["Learning outcomes", collection.learning_outcomes],
                ].map(
                  ([name, value]) =>
                    value && (
                      <div key={name}>
                        <dt className="text-sm font-semibold">{name}</dt>
                        <dd className="mt-1 text-sm text-muted-foreground">
                          {value}
                        </dd>
                      </div>
                    ),
                )}
              </dl>
            )}
            {collection.cover_url && (
              <img
                src={collection.cover_url}
                alt={`${collection.title} course cover`}
                width={1600}
                height={900}
                className="max-h-64 w-full rounded-md bg-muted object-contain"
              />
            )}
            {lessons.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
                No lessons have been assigned yet.
              </p>
            ) : (
              <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                <nav
                  aria-label={`${collection.title} lessons`}
                  className="max-h-64 space-y-2 overflow-y-auto rounded-lg border border-border bg-muted/20 p-3 lg:max-h-[70vh]"
                >
                  {lessons.map((article, index) => {
                    const topic =
                      collection.kind === "course"
                        ? topicLabel(article.topic_number, article.topic_title)
                        : undefined;
                    const previous = lessons[index - 1];
                    const previousTopic = previous
                      ? topicLabel(previous.topic_number, previous.topic_title)
                      : undefined;
                    return (
                      <div key={article.id}>
                        {topic && topic !== previousTopic && (
                          <h3 className="mb-2 mt-3 text-xs font-semibold text-primary">
                            {topic}
                          </h3>
                        )}
                        <button
                          key={article.id}
                          type="button"
                          aria-current={
                            selected?.id === article.id ? "page" : undefined
                          }
                          onClick={() => setSelectedId(article.id)}
                          className={`w-full rounded-md border p-3 text-left text-sm ${selected?.id === article.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"}`}
                        >
                          <span className="mb-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {article.collection_part !== null && (
                              <span className="font-medium text-primary">
                                {collection.kind === "course"
                                  ? lessonLabel(article)
                                  : `Part ${String(article.collection_part ?? index + 1).padStart(2, "0")}`}
                              </span>
                            )}
                            <span>{article.status}</span>
                          </span>
                          <span className="block break-words font-medium text-foreground">
                            {article.lesson_title || article.title}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </nav>
                {selected && (
                  <article className="min-w-0 rounded-lg border border-border bg-card p-4 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary">{selected.status}</Badge>
                      <span>
                        {[
                          selected.post_type,
                          selected.category,
                          selected.sub_category,
                        ]
                          .filter(Boolean)
                          .join(" › ")}
                      </span>
                    </div>
                    <h2 className="break-words text-2xl font-semibold text-foreground">
                      {selected.lesson_title || selected.title}
                    </h2>
                    {selected.excerpt && (
                      <p className="mt-3 text-muted-foreground">
                        {selected.excerpt}
                      </p>
                    )}
                    {selected.thumbnail_url && (
                      <img
                        src={selected.thumbnail_url}
                        alt={selected.title}
                        width={1600}
                        height={900}
                        loading="lazy"
                        className="mt-5 aspect-video w-full rounded-md bg-muted object-contain"
                      />
                    )}
                    <p className="mt-2 text-xs text-primary">
                      {collection.kind === "course"
                        ? [
                            collection.title,
                            topicLabel(
                              selected.topic_number,
                              selected.topic_title,
                            ),
                            [
                              lessonLabel(selected),
                              selected.lesson_title || selected.title,
                            ]
                              .filter(Boolean)
                              .join(" · "),
                          ].join(" → ")
                        : collection.title}
                    </p>
                    <div className="mt-6 grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)]">
                      <nav
                        aria-label="Lesson Section Index"
                        className="max-h-80 overflow-y-auto rounded-md border border-border bg-muted/20 p-3 xl:sticky xl:top-0 xl:self-start"
                      >
                        <h3 className="mb-2 text-sm font-semibold">
                          Section Index
                        </h3>
                        {extractToc(selected.body ?? "")
                          .filter((entry) =>
                            collection.kind === "course" &&
                            (selected.topic_number || selected.topic_title)
                              ? /^Section /i.test(entry.text)
                              : true,
                          )
                          .map((entry) => (
                            <a
                              key={entry.slug}
                              href={`#${entry.slug}`}
                              className="block py-2 text-xs text-muted-foreground hover:text-primary"
                            >
                              {entry.text}
                            </a>
                          ))}
                      </nav>
                      <div className="min-w-0">
                        <ArticleBodyRenderer body={selected.body ?? ""} />
                      </div>
                    </div>
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <Button
                        variant="outline"
                        disabled={selectedIndex === 0}
                        onClick={() =>
                          setSelectedId(lessons[selectedIndex - 1]?.id ?? null)
                        }
                      >
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        Previous lesson
                      </Button>
                      <span className="text-xs text-muted-foreground">
                        {selectedIndex + 1} of {lessons.length}
                      </span>
                      <Button
                        variant="outline"
                        disabled={selectedIndex >= lessons.length - 1}
                        onClick={() =>
                          setSelectedId(lessons[selectedIndex + 1]?.id ?? null)
                        }
                      >
                        Next lesson
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Button>
                    </div>
                  </article>
                )}
              </div>
            )}
            <div className="flex justify-end border-t border-border pt-4">
              <Button variant="outline" onClick={onClose}>
                Close preview
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
