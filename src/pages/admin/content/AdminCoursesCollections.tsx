import { prepareMediaUpload } from "@/lib/prepareMediaUpload";
import { useCallback } from "react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { RowActions } from "@/components/admin/RowActions";
import { FieldInfoTooltip } from "@/components/admin/FieldInfoTooltip";
import { CoursePreviewDialog } from "@/components/admin/CoursePreviewDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMISAutoRefresh } from "@/hooks/useMISAutoRefresh";
import { supabase } from "@/integrations/supabase/client";
import {
  comparePublicationMembers,
  publicationLabel,
  isOrderedPublication,
  collectionMatchesPost,
  collectionSlug,
  isValidCollectionClassification,
  summariseCollectionFormats,
  type CollectionKind,
  lessonLabel,
  topicLabel,
} from "@/lib/insightCollections";
import {
  POST_TYPES,
  categoriesFor,
  mediaGroupOf,
  subCategoriesFor,
} from "@/lib/insightsTaxonomy";
import { readAllMISRows } from "@/lib/misRefresh";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Loader2,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";

interface CollectionRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  learning_path: string | null;
  estimated_learning_time: string | null;
  prerequisites: string | null;
  learning_outcomes: string | null;
  meta_title: string | null;
  meta_description: string | null;

  kind: CollectionKind;
  post_type: string | null;
  category: string | null;
  sub_category: string | null;
  cover_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  related_publication_ids: string[];
}

interface ArticleRow {
  id: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  thumbnail_url: string | null;
  status: string;
  post_type: string | null;
  category: string;
  sub_category: string | null;
  media_kind: string | null;
  collection_id: string | null;
  collection_part: number | null;
  topic_number: number | null;
  topic_title: string | null;
  lesson_number: number | null;
  lesson_title: string | null;
  item_date: string | null;
  published_at: string | null;
}

const emptyForm = {
  title: "",
  slug: "",
  description: "",
  learning_path: "",
  estimated_learning_time: "",
  prerequisites: "",
  learning_outcomes: "",
  meta_title: "",
  meta_description: "",

  kind: "collection" as CollectionKind,
  post_type: "",
  category: "",
  sub_category: "",
  cover_url: "",
  status: "draft",
  related_publication_ids: [] as string[],
};

export default function AdminCoursesCollections() {
  const { toast } = useToast();
  const [collections, setCollections] = useState<CollectionRow[]>([]);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterKind, setFilterKind] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<CollectionRow | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [manageItem, setManageItem] = useState<CollectionRow | null>(null);
  const [previewItem, setPreviewItem] = useState<CollectionRow | null>(null);
  const [selectedArticle, setSelectedArticle] = useState("");
  const [membershipSaving, setMembershipSaving] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const fetchItems = useCallback(
    async (initial = false) => {
      if (initial) setLoading(true);
      try {
        const [collectionRows, articleRows] = await Promise.all([
          readAllMISRows((from, to) =>
            supabase
              .from("content_collections")
              .select("*")
              .order("created_at", { ascending: false })
              .order("id")
              .range(from, to),
          ),
          readAllMISRows((from, to) =>
            supabase
              .from("articles")
              .select(
                "id,title,excerpt,body,thumbnail_url,status,post_type,category,sub_category,media_kind,collection_id,collection_part,topic_number,topic_title,lesson_number,lesson_title,item_date,published_at",
              )
              .order("created_at", { ascending: false })
              .order("id")
              .range(from, to),
          ),
        ]);
        setCollections(collectionRows as CollectionRow[]);
        setArticles(articleRows as ArticleRow[]);
      } catch {
        toast({
          title: "Courses and collections could not be refreshed",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void fetchItems(true);
  }, [fetchItems]);
  useMISAutoRefresh(fetchItems);

  const membersFor = useCallback(
    (collectionId: string) =>
      articles.filter((article) => article.collection_id === collectionId),
    [articles],
  );
  const manageMembers = useMemo(() => {
    if (!manageItem) return [];
    return membersFor(manageItem.id).sort((a, b) =>
      comparePublicationMembers(manageItem.kind, a, b),
    );
  }, [manageItem, membersFor]);

  const openNew = () => {
    setEditItem(null);
    setForm(emptyForm);
    setSlugTouched(false);
    setDialogOpen(true);
  };

  const openEdit = (item: CollectionRow) => {
    setEditItem(item);
    setForm({
      title: item.title,
      slug: item.slug,
      description: item.description,
      learning_path: item.learning_path ?? "",
      estimated_learning_time: item.estimated_learning_time ?? "",
      prerequisites: item.prerequisites ?? "",
      learning_outcomes: item.learning_outcomes ?? "",
      meta_title: item.meta_title ?? "",
      meta_description: item.meta_description ?? "",

      kind: item.kind,
      post_type: item.post_type ?? "",
      category: item.category ?? "",
      sub_category: item.sub_category ?? "",
      cover_url: item.cover_url ?? "",
      status: item.status,
      related_publication_ids: item.related_publication_ids ?? [],
    });
    setSlugTouched(true);
    setDialogOpen(true);
  };

  const uploadCover = async (source: File) => {
    const { file, error: issue } = await prepareMediaUpload(source);
    if (issue) {
      toast({
        title: "Optimisation needed",
        description: issue,
        variant: "destructive",
      });
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast({ title: "Choose an image file", variant: "destructive" });
      return;
    }
    setUploadingCover(true);
    const ext = file.name.split(".").pop() ?? "webp";
    const path = `collections/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage
      .from("cms-media")
      .upload(path, file, { upsert: false });
    if (error) {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      const { data } = supabase.storage.from("cms-media").getPublicUrl(path);
      setForm((current) => ({ ...current, cover_url: data.publicUrl }));
      toast({ title: "Cover uploaded" });
    }
    setUploadingCover(false);
  };

  const handleSave = async () => {
    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)
    ) {
      toast({
        title: "Complete the collection details",
        description: "Title, description and a readable URL slug are required.",
        variant: "destructive",
      });
      return;
    }
    if (
      !isValidCollectionClassification(
        form.post_type,
        form.category,
        form.sub_category || null,
      )
    ) {
      toast({
        title: "Check the classification",
        description:
          "Choose a valid Subject and Category, or all subjects, with an optional valid Subcategory.",
        variant: "destructive",
      });
      return;
    }
    if (
      editItem &&
      form.kind === "course" &&
      membersFor(editItem.id).some((article) => !article.collection_part)
    ) {
      toast({
        title: "Course parts required",
        description:
          "Give every lesson a positive part number before changing to Course.",
        variant: "destructive",
      });
      return;
    }
    if (editItem) {
      const incompatible = membersFor(editItem.id).find(
        (article) =>
          !collectionMatchesPost(
            {
              id: editItem.id,
              kind: form.kind,
              post_type: form.post_type || null,
              category: form.category || null,
              sub_category: form.sub_category || null,
            },
            article,
          ),
      );
      if (incompatible) {
        toast({
          title: "Classification still has members",
          description:
            "Remove or reassign incompatible articles before changing this collection’s classification.",
          variant: "destructive",
        });
        return;
      }
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      slug: form.slug,
      description: form.description.trim(),
      learning_path: form.learning_path.trim() || null,
      estimated_learning_time: form.estimated_learning_time.trim() || null,
      prerequisites: form.prerequisites.trim() || null,
      learning_outcomes: form.learning_outcomes.trim() || null,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,

      kind: form.kind,
      post_type: form.post_type || null,
      category: form.category || null,
      sub_category: form.sub_category || null,
      cover_url: form.cover_url.trim() || null,
      status: form.status,
      related_publication_ids: form.related_publication_ids.filter(
        (id) => id !== editItem?.id,
      ),
    };
    const { error } = editItem
      ? await supabase
          .from("content_collections")
          .update(payload)
          .eq("id", editItem.id)
      : await supabase.from("content_collections").insert([payload]);
    if (error) {
      toast({
        title: "Collection could not be saved",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: editItem ? "Collection updated" : "Collection created" });
      await fetchItems();
      setDialogOpen(false);
    }
    setSaving(false);
  };

  const toggleStatus = async (item: CollectionRow) => {
    const status = item.status === "published" ? "draft" : "published";
    const { error } = await supabase
      .from("content_collections")
      .update({ status })
      .eq("id", item.id);
    if (error)
      toast({
        title: "Status could not be changed",
        description: error.message,
        variant: "destructive",
      });
    else {
      toast({
        title:
          status === "published" ? "Collection published" : "Collection hidden",
      });
      await fetchItems();
    }
  };

  const openManage = (item: CollectionRow) => {
    setManageItem(item);
    setSelectedArticle("");
  };

  const availableArticles = manageItem
    ? articles.filter(
        (article) =>
          !article.collection_id &&
          article.status !== "archived" &&
          collectionMatchesPost(manageItem, article),
      )
    : [];

  const addMember = async () => {
    if (!manageItem || !selectedArticle) return;
    setMembershipSaving(true);
    const nextPart = isOrderedPublication(manageItem.kind)
      ? Math.max(
          0,
          ...manageMembers.map((article) => article.collection_part ?? 0),
        ) + 1
      : null;
    // A new course lesson joins the last Topic so it is never left outside the Course → Topic → Lesson structure.
    const lastTopic =
      manageItem.kind === "course"
        ? [...manageMembers]
            .reverse()
            .find((article) => article.topic_number !== null)
        : undefined;
    const { error } = await supabase
      .from("articles")
      .update({
        collection_id: manageItem.id,
        collection_part: nextPart,
        is_featured: false,
        ...(lastTopic
          ? {
              topic_number: lastTopic.topic_number,
              topic_title: lastTopic.topic_title,
            }
          : {}),
      })
      .eq("id", selectedArticle);
    if (error)
      toast({
        title: "Article could not be added",
        description: error.message,
        variant: "destructive",
      });
    else {
      toast({
        title: "Article added to collection",
        description:
          "Any Editor’s Pick selection was removed because picks are standalone articles.",
      });
      setSelectedArticle("");
      await fetchItems();
    }
    setMembershipSaving(false);
  };

  const removeMember = async (article: ArticleRow) => {
    if (!manageItem) return;
    setMembershipSaving(true);
    const { error } = await supabase
      .from("articles")
      .update({
        collection_id: null,
        collection_part: null,
        topic_number: null,
        topic_title: null,
        lesson_title: null,
      })
      .eq("id", article.id)
      .eq("collection_id", manageItem.id);
    if (error)
      toast({
        title: "Article could not be removed",
        description: error.message,
        variant: "destructive",
      });
    else {
      toast({ title: "Article is standalone again" });
      await fetchItems();
    }
    setMembershipSaving(false);
  };

  const moveMember = async (article: ArticleRow, direction: -1 | 1) => {
    if (!manageItem || !isOrderedPublication(manageItem.kind)) return;
    const index = manageMembers.findIndex((member) => member.id === article.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= manageMembers.length) return;
    const reordered = [...manageMembers];
    const targetArticle = reordered[target];
    if (!targetArticle) return;
    reordered[index] = targetArticle;
    reordered[target] = article;
    setMembershipSaving(true);
    const { error } = await supabase.rpc("reorder_content_collection", {
      _collection_id: manageItem.id,
      _article_ids: reordered.map((member) => member.id),
    });
    if (error)
      toast({
        title: "Chapter order could not be changed",
        description: error.message,
        variant: "destructive",
      });
    else {
      toast({ title: "Chapter order updated" });
      await fetchItems();
    }
    setMembershipSaving(false);
  };

  const filtered = collections.filter((item) => {
    const matchesSearch =
      `${item.title} ${item.description} ${item.learning_path ?? ""} ${item.learning_outcomes ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
    return (
      matchesSearch &&
      (filterKind === "all" || item.kind === filterKind) &&
      (filterStatus === "all" || item.status === filterStatus)
    );
  });
  const counts = {
    all: collections.length,
    course: collections.filter((item) => item.kind === "course").length,
    collection: collections.filter((item) => item.kind === "collection").length,
    series: collections.filter((item) => item.kind === "series").length,
    published: collections.filter((item) => item.status === "published").length,
  };
  const catOpts = categoriesFor(form.post_type);
  const subOpts = subCategoriesFor(form.post_type, form.category);

  return (
    <AdminLayout
      title="Courses, Collections & Series"
      subtitle="Organise skill-based courses, focused collections and dated series across Read, Watch and Listen formats"
      actions={
        <Button onClick={openNew} size="sm">
          <Plus className="mr-1.5 h-4 w-4" />
          New Publication
        </Button>
      }
    >
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(
          [
            ["all", "Total"],
            ["course", "Courses"],
            ["collection", "Collections"],
            ["series", "Series"],
            ["published", "Published"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => {
              setSearch("");
              setFilterKind(key === "published" ? "all" : key);
              setFilterStatus(key === "published" ? "published" : "all");
            }}
            className={`rounded-lg border p-3 text-left ${(key === "published" ? filterStatus === "published" : filterKind === key && filterStatus === "all") ? "border-primary bg-primary/5" : "border-border"}`}
          >
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold text-foreground">
              {loading ? "…" : counts[key]}
            </p>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search publications"
            placeholder="Search publications…"
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Select value={filterKind} onValueChange={setFilterKind}>
          <SelectTrigger
            aria-label="Filter by publication type"
            className="w-40"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All publication types</SelectItem>
            <SelectItem value="course">Courses</SelectItem>
            <SelectItem value="collection">Collections</SelectItem>
            <SelectItem value="series">Series</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger aria-label="Filter by status" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="min-w-[300px] px-4 py-3 text-left font-medium text-muted-foreground">
                  Title
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Publication Type
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Classification
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Members / formats
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    Loading publications…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No courses or collections found
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const members = membersFor(item.id);
                  const stats = summariseCollectionFormats(
                    members.map((member) => member.media_kind),
                  );
                  return (
                    <tr key={item.id} className="align-top hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                        {item.kind === "course" && (
                          <p className="mt-1 text-xs text-primary">
                            {[item.learning_path, item.estimated_learning_time]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                        <div className="mt-1.5">
                          <RowActions
                            actions={[
                              {
                                label: "Preview",
                                icon: <Eye className="h-3.5 w-3.5" />,
                                onClick: () => setPreviewItem(item),
                              },
                              {
                                label: "Manage articles",
                                icon: <Layers className="h-3.5 w-3.5" />,
                                onClick: () => openManage(item),
                              },
                              { label: "Edit", onClick: () => openEdit(item) },
                              {
                                label:
                                  item.status === "published"
                                    ? "Unpublish"
                                    : "Publish",
                                icon:
                                  item.status === "published" ? (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  ) : (
                                    <Eye className="h-3.5 w-3.5" />
                                  ),
                                onClick: () => toggleStatus(item),
                              },
                            ]}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="gap-1">
                          {item.kind === "course" ? (
                            <GraduationCap className="h-3 w-3" />
                          ) : (
                            <Layers className="h-3 w-3" />
                          )}
                          {publicationLabel(item.kind)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {[item.post_type, item.category, item.sub_category]
                          .filter(Boolean)
                          .join(" › ")}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <span className="text-foreground">
                          {members.length}
                        </span>{" "}
                        members
                        <br />
                        {stats.format ?? "No format yet"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            item.status === "published"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {item.status}
                        </Badge>
                        {item.status === "published" && (
                          <a
                            href={`/insights/collections/${item.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${item.title}`}
                            className="mt-2 flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            View public page
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CoursePreviewDialog
        key={previewItem?.id ?? "no-course-preview"}
        collection={previewItem}
        articles={previewItem ? membersFor(previewItem.id) : []}
        onClose={() => setPreviewItem(null)}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editItem
                ? `Edit ${publicationLabel(editItem.kind)}`
                : "New Publication"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>
                {form.kind === "course" ? "Course title" : "Title"} *
              </Label>
              <Input
                aria-label={
                  form.kind === "course" ? "Course title" : "Collection title"
                }
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                    slug:
                      slugTouched || editItem
                        ? current.slug
                        : collectionSlug(event.target.value),
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>URL slug *</Label>
              <Input
                value={form.slug}
                disabled={Boolean(editItem)}
                onChange={(event) => {
                  setSlugTouched(true);
                  setForm((current) => ({
                    ...current,
                    slug: collectionSlug(event.target.value),
                  }));
                }}
              />
              <p className="text-xs text-muted-foreground">
                The public address is /insights/collections/
                {form.slug || "your-slug"}. Existing slugs stay fixed to
                preserve links.
              </p>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>
                {form.kind === "course" ? "Course description" : "Description"}{" "}
                *
              </Label>
              <Textarea
                aria-label={
                  form.kind === "course"
                    ? "Course description"
                    : "Collection description"
                }
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Learning path</Label>
              <Textarea
                aria-label="Learning path"
                rows={2}
                value={form.learning_path}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    learning_path: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Estimated learning time</Label>
              <Textarea
                aria-label="Estimated learning time"
                rows={2}
                value={form.estimated_learning_time}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    estimated_learning_time: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Prerequisites</Label>
              <Textarea
                aria-label="Prerequisites"
                rows={2}
                value={form.prerequisites}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    prerequisites: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Learning outcomes</Label>
              <Textarea
                aria-label="Learning outcomes"
                rows={2}
                value={form.learning_outcomes}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    learning_outcomes: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>SEO title</Label>
              <Textarea
                aria-label="SEO title"
                rows={2}
                value={form.meta_title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    meta_title: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>SEO description</Label>
              <Textarea
                aria-label="SEO description"
                rows={2}
                value={form.meta_description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    meta_description: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Publication Type *</Label>
              <Select
                value={form.kind}
                onValueChange={(kind: CollectionKind) =>
                  setForm((current) => ({ ...current, kind }))
                }
              >
                <SelectTrigger aria-label="Publication type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="course">
                    Course — ordered learning
                  </SelectItem>
                  <SelectItem value="collection">
                    Collection — focused playbook or library
                  </SelectItem>
                  <SelectItem value="series">
                    Series — dated editions
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Courses need numbered lessons. Collections may be ordered;
                Series follow edition dates.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label>Status *</Label>
              <Select
                value={form.status}
                onValueChange={(status) =>
                  setForm((current) => ({ ...current, status }))
                }
              >
                <SelectTrigger aria-label="Collection status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select
                value={form.post_type || "all"}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    post_type: value === "all" ? "" : value,
                    category: "",
                    sub_category: "",
                  }))
                }
              >
                <SelectTrigger aria-label="Publication subject">
                  <SelectValue placeholder="All subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    All subjects — cross-asset learning
                  </SelectItem>
                  {POST_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={form.category || undefined}
                disabled={!form.post_type}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    category: value,
                    sub_category: "",
                  }))
                }
              >
                <SelectTrigger aria-label="Collection category">
                  <SelectValue placeholder="Choose Category" />
                </SelectTrigger>
                <SelectContent>
                  {catOpts.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>
                Subcategory{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Select
                value={form.sub_category || "all"}
                disabled={!subOpts.length}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    sub_category: value === "all" ? "" : value,
                  }))
                }
              >
                <SelectTrigger aria-label="Collection subcategory">
                  <SelectValue
                    placeholder={
                      subOpts.length
                        ? "All subcategories"
                        : "None for this category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {subOpts.length > 0 && (
                    <SelectItem value="all">All subcategories</SelectItem>
                  )}
                  {subOpts.map((subcategory) => (
                    <SelectItem key={subcategory} value={subcategory}>
                      {subcategory}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Use All subcategories for a category-wide course or collection.
              </p>
            </div>
            <fieldset className="space-y-2 sm:col-span-2">
              <legend className="text-sm font-medium">
                Related publications (optional)
              </legend>
              <p className="text-xs text-muted-foreground">
                Recommend another course, collection or series without copying
                its articles.
              </p>
              {collections
                .filter((item) => item.id !== editItem?.id)
                .map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={form.related_publication_ids.includes(item.id)}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          related_publication_ids: event.target.checked
                            ? [...current.related_publication_ids, item.id]
                            : current.related_publication_ids.filter(
                                (id) => id !== item.id,
                              ),
                        }))
                      }
                    />
                    {item.title} · {publicationLabel(item.kind)} · {item.status}
                  </label>
                ))}
            </fieldset>
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center gap-1.5">
                <Label>Cover image</Label>
                <FieldInfoTooltip tip="Used on the vertical collection card and public collection page. The parent format is derived from member articles." />
              </div>
              {form.cover_url ? (
                <div className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <img
                    src={form.cover_url}
                    alt="Collection cover preview"
                    className="h-20 w-32 rounded bg-muted object-contain"
                  />
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                    {form.cover_url}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Remove cover"
                    onClick={() =>
                      setForm((current) => ({ ...current, cover_url: "" }))
                    }
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Paste an image URL or upload…"
                    value={form.cover_url}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        cover_url: event.target.value,
                      }))
                    }
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Upload collection cover"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                  >
                    {uploadingCover ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                  </Button>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) =>
                      event.target.files?.[0] &&
                      uploadCover(event.target.files[0])
                    }
                  />
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              {editItem ? "Update" : "Create"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(manageItem)}
        onOpenChange={(open) => {
          if (!open) setManageItem(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          {manageItem && (
            <>
              <DialogHeader>
                <DialogTitle>Manage articles — {manageItem.title}</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                {manageItem.kind === "course"
                  ? "Arrange lessons in learning order. Topic and lesson titles are editable in Posts; the course outline groups lessons under their saved topics."
                  : isOrderedPublication(manageItem.kind)
                    ? "Arrange the chapter sequence below. Public cards show the highest part first; reading starts at Part 01 with ascending previous/next links."
                    : "Series editions follow their saved dates, newest first. Original dates and formats remain unchanged."}
              </p>
              <div className="mt-4 flex flex-col gap-2 rounded-lg border border-border p-3 sm:flex-row">
                <Select
                  value={selectedArticle || undefined}
                  onValueChange={setSelectedArticle}
                >
                  <SelectTrigger aria-label="Article to add" className="flex-1">
                    <SelectValue placeholder="Choose a compatible standalone article…" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[50vh]">
                    {availableArticles.map((article) => (
                      <SelectItem key={article.id} value={article.id}>
                        {article.title} · {article.status} ·{" "}
                        {mediaGroupOf(article.media_kind)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={addMember}
                  disabled={!selectedArticle || membershipSaving}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Add article
                </Button>
              </div>
              {availableArticles.length === 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  No unassigned, non-archived articles match this
                  classification. Create or edit one in Posts first.
                </p>
              )}
              <div className="mt-5 space-y-2">
                {manageMembers.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    No articles have been assigned yet.
                  </p>
                ) : (
                  manageMembers.map((article, index) => (
                    <Fragment key={article.id}>
                      {manageItem.kind === "course" &&
                        (index === 0 ||
                          manageMembers[index - 1]?.topic_number !==
                            article.topic_number) && (
                          <h3 className="pt-3 text-sm font-semibold text-primary">
                            {topicLabel(
                              article.topic_number,
                              article.topic_title,
                            )}
                          </h3>
                        )}
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border p-3">
                        <div className="min-w-0">
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <Badge variant="outline">
                              {isOrderedPublication(manageItem.kind) &&
                              article.collection_part
                                ? manageItem.kind === "course"
                                  ? (lessonLabel(article) ?? "Lesson")
                                  : `Part ${String(article.collection_part ?? index + 1).padStart(2, "0")}`
                                : "Article"}
                            </Badge>
                            <Badge variant="secondary">
                              {mediaGroupOf(article.media_kind)}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {article.status}
                            </span>
                          </div>
                          {manageItem.kind === "course" && (
                            <p className="mb-1 text-xs text-primary">
                              {manageItem.title} →{" "}
                              {topicLabel(
                                article.topic_number,
                                article.topic_title,
                              )}
                            </p>
                          )}
                          <p className="break-words text-sm font-medium text-foreground">
                            {article.lesson_title || article.title}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {isOrderedPublication(manageItem.kind) && (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Move ${article.title} earlier`}
                                disabled={
                                  index === 0 ||
                                  membershipSaving ||
                                  (manageItem.kind === "course" &&
                                    manageMembers[index - 1]?.topic_number !==
                                      article.topic_number)
                                }
                                onClick={() => moveMember(article, -1)}
                              >
                                <ArrowUp className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Move ${article.title} later`}
                                disabled={
                                  index === manageMembers.length - 1 ||
                                  membershipSaving ||
                                  (manageItem.kind === "course" &&
                                    manageMembers[index + 1]?.topic_number !==
                                      article.topic_number)
                                }
                                onClick={() => moveMember(article, 1)}
                              >
                                <ArrowDown className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove ${article.title}`}
                            disabled={membershipSaving}
                            onClick={() => removeMember(article)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Fragment>
                  ))
                )}
              </div>
              <div className="mt-5 flex justify-end">
                <Button variant="outline" onClick={() => setManageItem(null)}>
                  Done
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
