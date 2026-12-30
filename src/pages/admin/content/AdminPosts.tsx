import { prepareMediaUpload } from "@/lib/prepareMediaUpload";
import { useCallback } from "react";
import type { Insert } from "@/lib/dataTypes";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useMISAutoRefresh } from "@/hooks/useMISAutoRefresh";
import { readAllMISRows } from "@/lib/misRefresh";
import {
  POST_TYPES,
  MEDIA_GROUPS,
  MEDIA_KINDS,
  kindsFor,
  mediaGroupOf,
  categoriesFor,
  subCategoriesFor,
  isValidPostClassification,
  type MediaGroup,
} from "@/lib/insightsTaxonomy";
import { Fragment, useEffect, useState, useRef } from "react";
import { formatLabel, groupStaffStories } from "@/lib/insightsCompanions";
import { useSearchParams } from "@/lib/router-compat";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Upload,
  X,
  Loader2,
  Heart,
  Share2,
  ChevronRight,
  Star,
  ClipboardCheck,
} from "lucide-react";
import { RowActions } from "@/components/admin/RowActions";
import { FieldInfoTooltip } from "@/components/admin/FieldInfoTooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { createTablePasteHandler } from "@/lib/tableUtils";
import { resolvePublishedAt } from "@/lib/publishedAt";
import {
  extractToc,
  ArticleBodyRenderer,
} from "@/components/shared/ArticleBodyRenderer";
import {
  activeEditorPickCount,
  adminCounterFilters,
  adminPostCounts,
  editorPickRejection,
  matchesAdminPostFilter,
  matchesAdminPostSearch,
  MAX_EDITOR_PICKS,
} from "@/lib/insightsEditorial";
import {
  isSifReadingOrder,
  orderAdminPosts,
  sifUpdateLabel,
} from "@/lib/sifPlaybook";
import {
  publicationLabel,
  collectionMatchesPost,
  collectionMembershipError,
  hasDuplicateCollectionPart,
  type CollectionClassification,
  lessonLabel,
  topicLabel,
  courseTopicError,
  comparePublicationMembers,
} from "@/lib/insightCollections";
import { EditorialReviewDialog } from "@/components/admin/EditorialReviewDialog";
import { Link } from "@tanstack/react-router";
import {
  EDITORIAL_REVIEW_STATUS_LABELS,
  editorialReviewCounts,
  editorialReviewStatusOf,
  matchesEditorialReviewFilter,
  type EditorialReviewFilter,
  type EditorialReviewRecord,
} from "@/lib/editorialReview";

const PAGE_SIZE = 25;

const CONTENT_TYPES = [
  { value: "article", label: "Article" },
  { value: "analysis", label: "Analysis" },
  { value: "awareness", label: "Awareness" },
  { value: "report", label: "Report" },
] as const;

type ContentType = (typeof CONTENT_TYPES)[number]["value"];

interface Post {
  id: string;
  title: string;
  excerpt: string | null;
  author: string;
  category: string;
  sub_category: string | null;
  content_type: ContentType;
  read_time: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  updated_at: string | null;
  body: string | null;
  media_url: string | null;
  thumbnail_url: string | null;
  item_date: string | null;
  file_url: string | null;
  source_url: string | null;
  post_type: string | null;
  tags: string[] | null;
  media_kind: string | null;
  is_featured?: boolean | null;
  collection_id: string | null;
  collection_part: number | null;
  topic_number: number | null;
  topic_title: string | null;
  lesson_number: number | null;
  lesson_title: string | null;
  meta_title: string | null;
  meta_description: string | null;
  companion_of: string | null;
}

type CollectionOption = CollectionClassification & {
  title: string;
  slug: string;
};

const emptyForm = {
  title: "",
  excerpt: "",
  body: "",
  author: "Research Desk",
  content_type: "article" as ContentType,
  category: "",
  sub_category: "",
  media_url: "",
  status: "draft",
  item_date: "",
  file_url: "",
  source_url: "",
  post_type: "",
  tags: "",
  media_kind: "image_text",
  is_featured: false,
  collection_id: "",
  collection_part: "",
  topic_number: "",
  topic_title: "",
  lesson_title: "",
  meta_title: "",
  meta_description: "",
  read_time: "",
  companion_of: "",
};

export default function AdminPosts({
  initialType,
}: { initialType?: ContentType } = {}) {
  const freshForm = {
    ...emptyForm,
    content_type: initialType ?? emptyForm.content_type,
  };
  void CONTENT_TYPES;
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [items, setItems] = useState<Post[]>([]);
  const [collections, setCollections] = useState<CollectionOption[]>([]);
  const [editorialReviews, setEditorialReviews] = useState<
    EditorialReviewRecord[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterContentType, setFilterContentType] = useState<string>(
    searchParams.get("format") ?? "all",
  );
  const [filterPublicationType, setFilterPublicationType] = useState("all");
  const [filterPostType, setFilterPostType] = useState<string>(
    searchParams.get("type") ?? "all",
  );
  const [editorPicksOnly, setEditorPicksOnly] = useState(false);
  const [filterEditorialReview, setFilterEditorialReview] =
    useState<EditorialReviewFilter>("all");
  const [editorialReviewItem, setEditorialReviewItem] = useState<Post | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [expandedStories, setExpandedStories] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(
    searchParams.get("action") === "new",
  );
  const [editItem, setEditItem] = useState<Post | null>(null);
  const [previewItem, setPreviewItem] = useState<Post | null>(null);
  const openedPreviewId = useRef<string | null>(null);
  const requestedPreviewId = searchParams.get("preview");
  const [form, setForm] = useState(freshForm);
  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const mediaInputRef = useRef<HTMLInputElement>(null);

  const { data: likeCounts = {} } = useQuery({
    queryKey: ["admin-post-likes"],
    queryFn: async () => {
      const { data } = await supabase
        .from("article_likes")
        .select("article_id");
      const counts: Record<string, number> = {};
      (data ?? []).forEach((r) => {
        counts[r.article_id] = (counts[r.article_id] ?? 0) + 1;
      });
      return counts;
    },
  });

  const { data: shareCounts = {} } = useQuery({
    queryKey: ["admin-post-shares"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("article_share_totals")
        .select("article_id, share_count");
      if (error) throw error;
      const counts: Record<string, number> = {};
      (data ?? []).forEach((row) => {
        if (row.article_id) counts[row.article_id] = row.share_count ?? 0;
      });
      return counts;
    },
  });

  const uploadFile = async (source: File) => {
    const { file, error: issue } = await prepareMediaUpload(source);
    if (issue) {
      toast({
        title: "Optimisation needed",
        description: issue,
        variant: "destructive",
      });
      return;
    }

    setUploadingMedia(true);
    const ext = file.name.split(".").pop();
    const path = `posts/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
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
      setForm((f) => ({ ...f, media_url: data.publicUrl }));
      toast({ title: "File uploaded" });
    }
    setUploadingMedia(false);
  };

  const fetchItems = useCallback(
    async (initial = false) => {
      if (initial) setLoading(true);
      try {
        const [data, collectionData, reviewData] = await Promise.all([
          readAllMISRows((from, to) =>
            supabase
              .from("articles")
              .select("*")
              .order("created_at", { ascending: false })
              .order("id")
              .range(from, to),
          ),
          readAllMISRows((from, to) =>
            supabase
              .from("content_collections")
              .select("id,slug,title,kind,post_type,category,sub_category")
              .order("title")
              .range(from, to),
          ),
          readAllMISRows((from, to) =>
            supabase
              .from("article_editorial_reviews")
              .select("*")
              .order("article_id")
              .range(from, to),
          ),
        ]);
        setItems(data as Post[]);
        setCollections(collectionData as CollectionOption[]);
        setEditorialReviews(reviewData as EditorialReviewRecord[]);
      } catch {
        toast({
          title: "Content could not be refreshed",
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

  // Resolve only from the staff-authorised list; public routes remain published-only.
  useEffect(() => {
    if (!requestedPreviewId || openedPreviewId.current === requestedPreviewId)
      return;
    const requestedPost = items.find((item) => item.id === requestedPreviewId);
    if (requestedPost) {
      openedPreviewId.current = requestedPreviewId;
      setPreviewItem(requestedPost);
    }
  }, [items, requestedPreviewId]);

  const openNew = () => {
    setEditItem(null);
    setForm(freshForm);
    setDialogOpen(true);
  };
  const openEdit = (item: Post) => {
    setEditItem(item);
    setForm({
      title: item.title,
      excerpt: item.excerpt ?? "",
      body: item.body ?? "",
      author: item.author,
      content_type: item.content_type,
      category: item.category,
      sub_category: item.sub_category ?? "",
      media_url: item.media_url ?? item.thumbnail_url ?? "",
      status: item.status,
      item_date: item.item_date ?? "",
      file_url: item.file_url ?? "",
      source_url: item.source_url ?? "",
      post_type: item.post_type ?? "",
      tags: (item.tags ?? []).join(", "),
      media_kind: item.media_kind ?? "image_text",
      is_featured: !!item.is_featured,
      collection_id: item.collection_id ?? "",
      collection_part: item.collection_part?.toString() ?? "",
      topic_number: item.topic_number?.toString() ?? "",
      topic_title: item.topic_title ?? "",
      lesson_title: item.lesson_title ?? "",
      meta_title: item.meta_title ?? "",
      meta_description: item.meta_description ?? "",
      read_time: item.read_time ?? "",
      companion_of: item.companion_of ?? "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (
      !form.title ||
      !isValidPostClassification(
        form.post_type,
        form.category,
        form.sub_category,
      )
    ) {
      toast({
        title: "Check article classification",
        description:
          "Enter a title and choose a valid Subject, Category and Sub Category combination.",
        variant: "destructive",
      });
      return;
    }
    const selectedCollection =
      collections.find((collection) => collection.id === form.collection_id) ??
      null;
    const companionParent = form.companion_of
      ? items.find(
          (item) =>
            item.id === form.companion_of &&
            !item.companion_of &&
            item.id !== editItem?.id,
        )
      : null;
    if (
      form.companion_of &&
      (!companionParent ||
        companionParent.collection_id !== (form.collection_id || null) ||
        companionParent.post_type !== (form.post_type || null) ||
        companionParent.category !== form.category ||
        companionParent.sub_category !== (form.sub_category || null))
    ) {
      toast({
        title: "Check companion link",
        description:
          "Choose a primary post with the same publication, subject, category and subcategory.",
        variant: "destructive",
      });
      return;
    }
    const collectionPart = form.collection_part.trim()
      ? Number(form.collection_part)
      : null;
    const membershipError = companionParent
      ? null
      : collectionMembershipError(selectedCollection, collectionPart);
    if ((form.collection_id && !selectedCollection) || membershipError) {
      toast({
        title: "Check publication membership",
        description:
          membershipError ?? "Choose an available parent collection.",
        variant: "destructive",
      });
      return;
    }
    if (
      selectedCollection &&
      !collectionMatchesPost(selectedCollection, {
        post_type: form.post_type || null,
        category: form.category,
        sub_category: form.sub_category || null,
      })
    ) {
      toast({
        title: "Collection classification mismatch",
        description:
          "Choose a collection matching this post’s Subject, Category and Subcategory.",
        variant: "destructive",
      });
      return;
    }
    if (
      !companionParent &&
      selectedCollection &&
      hasDuplicateCollectionPart(
        items,
        selectedCollection.id,
        collectionPart,
        editItem?.id,
      )
    ) {
      toast({
        title: "Duplicate part number",
        description:
          "Choose another part number or reorder the course from Courses, Collections & Series.",
        variant: "destructive",
      });
      return;
    }
    const isCourseLesson = selectedCollection?.kind === "course";
    const topicNumber =
      isCourseLesson && form.topic_number.trim()
        ? Number(form.topic_number)
        : null;
    if (isCourseLesson && selectedCollection) {
      const courseUsesTopics = items.some(
        (post) =>
          post.collection_id === selectedCollection.id &&
          post.id !== editItem?.id &&
          post.topic_number !== null,
      );
      const topicError = courseTopicError(
        topicNumber,
        form.topic_title,
        courseUsesTopics,
      );
      if (topicError) {
        toast({
          title: "Check the course Topic",
          description: topicError,
          variant: "destructive",
        });
        return;
      }
    }
    const requestedEditorPick =
      form.is_featured &&
      form.status === "published" &&
      !selectedCollection &&
      !companionParent;
    if (requestedEditorPick) {
      const rejection = editorPickRejection(
        {
          id: editItem?.id,
          title: form.title,
          status: form.status as NonNullable<Insert<"articles">["status"]>,
          is_featured: editItem?.is_featured ?? false,
          collection_id: null,
        },
        items,
      );
      if (rejection) {
        toast({
          title: "Editor’s Pick could not be saved",
          description: rejection,
          variant: "destructive",
        });
        return;
      }
    }
    const clearsEditorPick = form.is_featured && !requestedEditorPick;
    setSaving(true);
    const payload: Insert<"articles"> = {
      title: form.title,
      excerpt: form.excerpt || null,
      body: form.body || null,
      author: form.author,
      content_type: form.content_type,
      category: form.category,
      sub_category: form.sub_category || null,
      post_type: form.post_type || null,
      media_kind: form.media_kind,
      is_featured: requestedEditorPick,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      media_url: form.media_url || null,
      thumbnail_url:
        editItem &&
        form.media_url === (editItem.media_url ?? editItem.thumbnail_url ?? "")
          ? editItem.thumbnail_url
          : ["audio", "video"].includes(form.media_kind)
            ? (editItem?.thumbnail_url ?? null)
            : form.media_url || null,
      status: form.status as NonNullable<Insert<"articles">["status"]>,
      item_date: form.item_date || null,
      file_url: form.file_url || null,
      source_url: form.source_url || null,
      collection_id: selectedCollection?.id ?? null,
      collection_part: companionParent
        ? null
        : selectedCollection
          ? collectionPart
          : null,
      companion_of: form.companion_of || null,
      topic_number: topicNumber,
      topic_title:
        selectedCollection?.kind === "course"
          ? form.topic_title.trim() || null
          : null,
      lesson_title:
        selectedCollection?.kind === "course"
          ? form.lesson_title.trim() || null
          : null,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      read_time: form.read_time.trim() || null,
      published_at: resolvePublishedAt({
        status: form.status as NonNullable<Insert<"articles">["status"]>,
        itemDate: form.item_date,
        existingPublishedAt: editItem?.published_at,
      }),
    };
    const { error } = editItem
      ? await supabase.from("articles").update(payload).eq("id", editItem.id)
      : await supabase.from("articles").insert([payload]);
    if (error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    else {
      // A Topic has one title: renaming it on one lesson renames it for every lesson in that Topic.
      if (
        selectedCollection &&
        topicNumber !== null &&
        form.topic_title.trim()
      ) {
        const { error: topicError } = await supabase
          .from("articles")
          .update({ topic_title: form.topic_title.trim() })
          .eq("collection_id", selectedCollection.id)
          .eq("topic_number", topicNumber)
          .neq("topic_title", form.topic_title.trim());
        if (topicError)
          toast({
            title: "Topic title was not updated on its other lessons",
            description: topicError.message,
            variant: "destructive",
          });
      }
      toast({
        title: editItem ? "Post updated" : "Post created",
        description: clearsEditorPick
          ? "Editor’s Pick was removed because only published standalone articles are eligible."
          : undefined,
      });
      await fetchItems();
      setDialogOpen(false);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    await supabase.from("articles").delete().eq("id", id);
    fetchItems();
  };

  const toggleStatus = async (item: Post) => {
    const newStatus = item.status === "published" ? "draft" : "published";
    const { error } = await supabase
      .from("articles")
      .update({
        status: newStatus,
        is_featured:
          newStatus === "published" ? (item.is_featured ?? false) : false,
        published_at: resolvePublishedAt({
          status: newStatus,
          itemDate: item.item_date,
          existingPublishedAt: item.published_at,
        }),
      })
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
          newStatus === "published" ? "Post published" : "Post unpublished",
        description:
          newStatus !== "published" && item.is_featured
            ? "Editor’s Pick was also removed."
            : undefined,
      });
      fetchItems();
    }
  };

  const toggleEditorPick = async (item: Post) => {
    if (item.companion_of) {
      toast({
        title: "Feature the primary story",
        description:
          "Companion versions appear with their primary story in Editor’s Picks.",
        variant: "destructive",
      });
      return;
    }
    if (!item.is_featured) {
      const rejection = editorPickRejection(item, items);
      if (rejection) {
        toast({
          title: "Cannot add Editor’s Pick",
          description: rejection,
          variant: "destructive",
        });
        return;
      }
    }
    const next = !item.is_featured;
    const { error } = await supabase
      .from("articles")
      .update({ is_featured: next })
      .eq("id", item.id);
    if (error)
      toast({
        title: "Editor’s Pick could not be changed",
        description: error.message,
        variant: "destructive",
      });
    else {
      toast({
        title: next ? "Added to Editor’s Picks" : "Removed from Editor’s Picks",
      });
      await fetchItems();
    }
  };

  const filteredByDate = orderAdminPosts(
    items.filter((a) => {
      const matchSearch = matchesAdminPostSearch(a, search);
      const matchStatus = matchesAdminPostFilter(a, filterStatus);
      const matchCat =
        filterCategory === "all" || a.category === filterCategory;
      const matchType =
        filterContentType === "all" ||
        mediaGroupOf(a.media_kind).toLowerCase() === filterContentType;
      const matchPostType =
        filterPostType === "all" || a.post_type === filterPostType;
      const parentKind = collections.find(
        (collection) => collection.id === a.collection_id,
      )?.kind;
      const matchPublicationType =
        filterPublicationType === "all" ||
        (filterPublicationType === "article"
          ? !a.collection_id
          : parentKind === filterPublicationType);
      const matchEditorPick = !editorPicksOnly || !!a.is_featured;
      const matchEditorialReview = matchesEditorialReviewFilter(
        a.id,
        filterEditorialReview,
        editorialReviews,
      );
      return (
        matchPublicationType &&
        matchSearch &&
        matchStatus &&
        matchCat &&
        matchType &&
        matchPostType &&
        matchEditorPick &&
        matchEditorialReview
      );
    }),
    isSifReadingOrder({ category: filterCategory, q: search.trim() }),
  );
  // The Courses view reads in learning order: Course, then Topic, then Lesson.
  const filtered =
    filterPublicationType === "course"
      ? [...filteredByDate].sort(
          (a, b) =>
            (
              collections.find(
                (collection) => collection.id === a.collection_id,
              )?.title ?? ""
            ).localeCompare(
              collections.find(
                (collection) => collection.id === b.collection_id,
              )?.title ?? "",
            ) || comparePublicationMembers("course", a, b),
        )
      : filteredByDate;

  const categoryOptions = [
    "all",
    ...(filterPostType === "all"
      ? Array.from(new Set(items.map((a) => a.category).filter(Boolean))).sort()
      : categoriesFor(filterPostType)),
  ];
  const stories = groupStaffStories(filtered, items);
  const totalPages = Math.ceil(stories.length / PAGE_SIZE);
  const editorPickCount = activeEditorPickCount(items);
  const paginated = stories.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    const lastPage = Math.max(1, totalPages);
    if (page > lastPage) setPage(lastPage);
  }, [page, totalPages]);

  const handlePage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleFilterStatus = (v: string) => {
    setFilterStatus(v);
    setPage(1);
  };
  const handleSearch = (v: string) => {
    setSearch(v);
    setPage(1);
  };
  const handleFilterCategory = (v: string) => {
    setFilterCategory(v);
    setPage(1);
  };
  const handleFilterContentType = (v: string) => {
    setFilterContentType(v);
    setPage(1);
  };
  const openCounter = (counter: Parameters<typeof adminCounterFilters>[0]) => {
    const filters = adminCounterFilters(counter);
    setFilterPublicationType("all");
    setSearch(filters.search);
    setFilterStatus(filters.status);
    setFilterCategory(filters.category);
    setFilterContentType(filters.format);
    setFilterPostType(filters.postType);
    setEditorPicksOnly(filters.editorPicksOnly);
    setFilterEditorialReview(filters.editorialReview);
    setPage(filters.page);
  };

  const statusCounts = adminPostCounts(items);
  const reviewCounts = editorialReviewCounts(
    items.map((item) => item.id),
    editorialReviews,
  );

  const kindLabel = formatLabel;
  const formGroup = mediaGroupOf(form.media_kind);
  const selectedFormCollection =
    collections.find((collection) => collection.id === form.collection_id) ??
    null;
  const availableCollections = collections.filter((collection) =>
    collectionMatchesPost(collection, {
      post_type: form.post_type || null,
      category: form.category,
      sub_category: form.sub_category || null,
    }),
  );
  const catOpts = categoriesFor(form.post_type);
  const subOpts = subCategoriesFor(form.post_type, form.category);
  const mediaAccept =
    form.media_kind === "audio"
      ? "audio/*"
      : form.media_kind === "video"
        ? "video/*"
        : form.media_kind === "gif"
          ? "image/gif"
          : "image/*";
  const companionOptions = items.filter(
    (item) =>
      item.id !== editItem?.id &&
      !item.companion_of &&
      item.collection_id === (form.collection_id || null) &&
      item.post_type === (form.post_type || null) &&
      item.category === form.category &&
      item.sub_category === (form.sub_category || null),
  );

  return (
    <AdminLayout
      title="Posts"
      subtitle="Insights posts — Read, Watch and Listen"
      actions={
        <Button onClick={openNew} size="sm">
          <Plus className="h-4 w-4 mr-1.5" /> New Post
        </Button>
      }
    >
      <div
        className="mb-4 flex flex-wrap items-center gap-2"
        aria-label="Publication types"
      >
        {(
          [
            ["all", "All types"],
            ["course", "Courses"],
            ["collection", "Collections"],
            ["series", "Series"],
            ["article", "Articles"],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={filterPublicationType === value ? "default" : "outline"}
            aria-pressed={filterPublicationType === value}
            onClick={() => {
              openCounter("all");
              setFilterPublicationType(value);
            }}
          >
            {label}
          </Button>
        ))}
        <Button asChild variant="link" size="sm">
          <Link to="/admin/marketing/content/courses-collections">
            Manage Courses, Collections & Series
          </Link>
        </Button>
      </div>
      {/* Stat chips */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-3">
        {(
          [
            { key: "all", label: "Total" },
            { key: "published", label: "Published" },
            { key: "draft", label: "Draft" },
            { key: "archived", label: "Archived" },
          ] as const
        ).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => openCounter(key)}
            className={`border rounded-lg p-3 text-left transition-colors ${filterStatus === key && !editorPicksOnly && filterEditorialReview === "all" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
          >
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold text-foreground">
              {loading ? "…" : statusCounts[key]}
            </p>
          </button>
        ))}
        <button
          onClick={() => openCounter("picks")}
          aria-pressed={editorPicksOnly}
          className={`border rounded-lg p-3 text-left transition-colors ${editorPicksOnly ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
        >
          <p className="text-xs text-muted-foreground">Editor’s Picks</p>
          <p className="text-2xl font-semibold text-foreground">
            {loading ? "…" : `${editorPickCount}/${MAX_EDITOR_PICKS}`}
          </p>
        </button>
        <button
          onClick={() => openCounter("reviews")}
          aria-pressed={filterEditorialReview === "pending"}
          className={`border rounded-lg p-3 text-left transition-colors ${filterEditorialReview === "pending" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
        >
          <p className="text-xs text-muted-foreground">
            Open editorial reviews
          </p>
          <p className="text-2xl font-semibold text-foreground">
            {loading ? "…" : reviewCounts.pending}
          </p>
          <p className="text-xs text-muted-foreground">
            In review + Needs follow-up
          </p>
        </button>
      </div>
      {!loading && (
        <p className="text-xs text-muted-foreground mb-2">
          Editorial states across all posts: {reviewCounts.in_review} In review
          · {reviewCounts.needs_follow_up} Needs follow-up ·{" "}
          {reviewCounts.not_reviewed} Not reviewed · {reviewCounts.approved}{" "}
          Approved. Not reviewed posts are not in the open review queue.
        </p>
      )}
      <p className="text-xs text-muted-foreground mb-5">
        Archived posts are hidden from public view. Use Publish in a row’s
        actions to make an archived post visible again. Editor’s Picks are
        published standalone articles only. Editorial reviews and notes are
        staff-only.
      </p>
      <p className="mb-4 text-xs text-muted-foreground">
        Explicit companion versions are grouped by story. Expand a story to
        review or edit each matching version. Counters above count individual
        posts; pagination counts stories.
      </p>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search posts"
            placeholder="Search posts..."
            className="pl-9"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <Select
          value={filterPublicationType}
          onValueChange={(value) => {
            setFilterPublicationType(value);
            setPage(1);
          }}
        >
          <SelectTrigger aria-label="Filter publication type" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All publication types</SelectItem>
            <SelectItem value="course">Course lessons</SelectItem>
            <SelectItem value="collection">Collection members</SelectItem>
            <SelectItem value="series">Series editions</SelectItem>
            <SelectItem value="article">Standalone articles</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filterContentType}
          onValueChange={handleFilterContentType}
        >
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Formats</SelectItem>
            {MEDIA_GROUPS.map((g) => (
              <SelectItem key={g} value={g.toLowerCase()}>
                {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterPostType}
          onValueChange={(v) => {
            setFilterPostType(v);
            setFilterCategory("all");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {POST_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={handleFilterStatus}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterCategory} onValueChange={handleFilterCategory}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterEditorialReview}
          onValueChange={(value) => {
            setFilterEditorialReview(value as EditorialReviewFilter);
            setPage(1);
          }}
        >
          <SelectTrigger
            aria-label="Filter by editorial review"
            className="w-44"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All review states</SelectItem>
            <SelectItem value="pending">Open editorial reviews</SelectItem>
            <SelectItem value="not_reviewed">Not reviewed</SelectItem>
            <SelectItem value="in_review">In review</SelectItem>
            <SelectItem value="needs_follow_up">Needs follow-up</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto">
          <AdminPagination
            pageSize={PAGE_SIZE}
            page={page}
            totalPages={totalPages}
            total={stories.length}
            onPage={handlePage}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground min-w-[240px]">
                  Course / Topic
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground min-w-[300px]">
                  {filterPublicationType === "course"
                    ? "Lesson title"
                    : "Title"}
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground w-32">
                  Format
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground w-28">
                  Date
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground w-40">
                  Subject / Category
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground w-24">
                  Author
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground w-24">
                  Status
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground w-28">
                  Engagement
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i}>
                      <td colSpan={8} className="px-4 py-3">
                        <div className="h-4 bg-muted animate-pulse rounded" />
                      </td>
                    </tr>
                  ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No posts found
                  </td>
                </tr>
              ) : (
                paginated.map((story) => (
                  <Fragment key={story.id}>
                    {story.versions.length > 1 && (
                      <tr className="bg-muted/30">
                        <td colSpan={8} className="px-4 py-3">
                          <button
                            className="flex min-h-9 w-full flex-wrap items-center gap-2 text-left"
                            aria-expanded={expandedStories.includes(story.id)}
                            aria-label={`Show companion versions: ${story.primary.title}`}
                            onClick={() =>
                              setExpandedStories((current) =>
                                current.includes(story.id)
                                  ? current.filter((id) => id !== story.id)
                                  : [...current, story.id],
                              )
                            }
                          >
                            <ChevronRight
                              className={`h-4 w-4 shrink-0 ${expandedStories.includes(story.id) ? "rotate-90" : ""}`}
                            />
                            <span className="font-semibold">
                              {story.primary.title}
                            </span>
                            <Badge variant="outline">
                              {story.versions.length} matching versions
                            </Badge>
                            {[
                              ...new Set(
                                story.versions.map((version) =>
                                  formatLabel(version.media_kind),
                                ),
                              ),
                            ].map((label) => (
                              <Badge key={label} variant="secondary">
                                {label}
                              </Badge>
                            ))}
                          </button>
                        </td>
                      </tr>
                    )}
                    {(story.versions.length === 1 ||
                      expandedStories.includes(story.id)) &&
                      story.versions.map((item) => (
                        <tr key={item.id} className="hover:bg-muted/20">
                          <td className="px-4 py-3 align-top text-xs">
                            {collections.find(
                              (collection) =>
                                collection.id === item.collection_id,
                            )?.kind === "course" ? (
                              <>
                                <p className="font-medium">
                                  {
                                    collections.find(
                                      (collection) =>
                                        collection.id === item.collection_id,
                                    )?.title
                                  }
                                </p>
                                <p className="mt-1 text-primary">
                                  {topicLabel(
                                    item.topic_number,
                                    item.topic_title,
                                  )}
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {lessonLabel(item) ?? "Lesson not numbered"}
                                </p>
                              </>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-4 py-3 align-top">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-foreground break-words">
                                {item.lesson_title || item.title}
                              </p>
                              {item.is_featured && (
                                <Badge variant="secondary" className="gap-1">
                                  <Star className="h-3 w-3 fill-current text-primary" />
                                  Editor’s Pick
                                </Badge>
                              )}
                              {editorialReviewStatusOf(
                                item.id,
                                editorialReviews,
                              ) !== "not_reviewed" && (
                                <Badge
                                  variant={
                                    editorialReviewStatusOf(
                                      item.id,
                                      editorialReviews,
                                    ) === "approved"
                                      ? "default"
                                      : "outline"
                                  }
                                >
                                  {
                                    EDITORIAL_REVIEW_STATUS_LABELS[
                                      editorialReviewStatusOf(
                                        item.id,
                                        editorialReviews,
                                      )
                                    ]
                                  }
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                              {item.excerpt}
                            </p>
                            {item.collection_id && (
                              <p className="mt-1 text-xs font-medium text-primary">
                                {collections.find(
                                  (collection) =>
                                    collection.id === item.collection_id,
                                )?.title ?? "Assigned collection"}
                                {collections.find(
                                  (collection) =>
                                    collection.id === item.collection_id,
                                )?.kind === "course"
                                  ? ` → ${topicLabel(item.topic_number, item.topic_title)} → ${[lessonLabel(item), item.lesson_title || item.title].filter(Boolean).join(" · ")}`
                                  : item.collection_part
                                    ? ` · Part ${String(item.collection_part).padStart(2, "0")}`
                                    : ""}
                              </p>
                            )}
                            <div className="flex items-center gap-0.5 mt-1.5 flex-nowrap">
                              <RowActions
                                actions={[
                                  {
                                    label: "Review",
                                    icon: <Eye className="h-3.5 w-3.5" />,
                                    onClick: () => setPreviewItem(item),
                                  },
                                  {
                                    label: "Editorial review",
                                    icon: (
                                      <ClipboardCheck className="h-3.5 w-3.5" />
                                    ),
                                    onClick: () => setEditorialReviewItem(item),
                                  },
                                  {
                                    label: item.is_featured
                                      ? "Unfeature"
                                      : "Feature",
                                    icon: (
                                      <Star
                                        className={`h-3.5 w-3.5 ${item.is_featured ? "fill-current text-primary" : ""}`}
                                      />
                                    ),
                                    onClick: () => toggleEditorPick(item),
                                  },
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
                                  {
                                    label: "Edit",
                                    onClick: () => openEdit(item),
                                  },
                                  {
                                    label: "Delete",
                                    onClick: () => handleDelete(item.id),
                                    variant: "destructive",
                                    separator: true,
                                  },
                                ]}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top">
                            <Badge
                              variant="outline"
                              className="text-xs whitespace-nowrap"
                            >
                              {kindLabel(item.media_kind)}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground text-xs align-top">
                            {item.item_date || item.published_at
                              ? new Date(
                                  item.item_date ?? item.published_at!,
                                ).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "—"}
                            {sifUpdateLabel(item.title, item.updated_at) && (
                              <span className="block mt-1 whitespace-nowrap">
                                {sifUpdateLabel(item.title, item.updated_at)}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground align-top text-xs">
                            <span className="text-foreground">
                              {item.post_type ?? "—"}
                            </span>
                            <br />
                            {item.category}
                            {item.sub_category ? ` › ${item.sub_category}` : ""}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground align-top">
                            {item.author}
                          </td>
                          <td className="px-4 py-3 align-top">
                            <Badge
                              variant={
                                item.status === "published"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {item.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 align-top">
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Heart className="h-3.5 w-3.5 text-rose-400" />
                                {likeCounts[item.id] ?? 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <Share2 className="h-3.5 w-3.5 text-sky-400" />
                                {shareCounts[item.id] ?? 0}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <AdminPagination
          pageSize={PAGE_SIZE}
          page={page}
          totalPages={totalPages}
          total={stories.length}
          onPage={handlePage}
        />
      </div>

      <EditorialReviewDialog
        key={editorialReviewItem?.id ?? "no-editorial-review"}
        item={editorialReviewItem}
        items={items}
        review={
          editorialReviewItem
            ? editorialReviews.find(
                (review) => review.article_id === editorialReviewItem.id,
              )
            : undefined
        }
        onClose={() => setEditorialReviewItem(null)}
        onSaved={fetchItems}
      />

      {/* Create/Edit Dialog */}
      <Dialog
        open={previewItem !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
      >
        <DialogContent className="w-[calc(100vw-1rem)] min-w-0 grid-cols-[minmax(0,1fr)] sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          {previewItem && (
            <>
              <DialogHeader>
                <DialogTitle className="break-words pr-6">
                  {previewItem.title}
                </DialogTitle>
              </DialogHeader>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">{previewItem.status}</Badge>
                <span>
                  {[
                    previewItem.post_type,
                    previewItem.category,
                    previewItem.sub_category,
                  ]
                    .filter(Boolean)
                    .join(" › ")}
                </span>
              </div>
              {(previewItem.thumbnail_url ||
                (mediaGroupOf(previewItem.media_kind) !== "Listen" &&
                  previewItem.media_kind !== "video" &&
                  previewItem.media_url)) && (
                <img
                  src={
                    previewItem.thumbnail_url ||
                    previewItem.media_url ||
                    undefined
                  }
                  alt={previewItem.title}
                  className="w-full max-h-80 object-contain"
                />
              )}
              {previewItem.media_kind === "video" && previewItem.media_url && (
                <video
                  src={previewItem.media_url}
                  controls
                  className="w-full max-h-80"
                />
              )}
              {previewItem.media_kind === "audio" && previewItem.media_url && (
                <audio
                  src={previewItem.media_url}
                  controls
                  className="w-full"
                />
              )}
              {previewItem.excerpt && (
                <p className="text-muted-foreground">{previewItem.excerpt}</p>
              )}
              <p className="text-xs text-primary">
                {collections.find(
                  (collection) => collection.id === previewItem.collection_id,
                )?.kind === "course"
                  ? [
                      collections.find(
                        (collection) =>
                          collection.id === previewItem.collection_id,
                      )?.title,
                      topicLabel(
                        previewItem.topic_number,
                        previewItem.topic_title,
                      ),
                      [
                        lessonLabel(previewItem),
                        previewItem.lesson_title || previewItem.title,
                      ]
                        .filter(Boolean)
                        .join(" · "),
                    ].join(" → ")
                  : ""}
              </p>
              <div
                className={
                  previewItem.topic_number || previewItem.topic_title
                    ? "grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]"
                    : ""
                }
              >
                {(previewItem.topic_number || previewItem.topic_title) && (
                  <nav
                    aria-label="Lesson Section Index"
                    className="max-h-80 overflow-y-auto rounded-md border border-border p-3 lg:sticky lg:top-0 lg:self-start"
                  >
                    <h3 className="mb-2 text-sm font-semibold">
                      Section Index
                    </h3>
                    {extractToc(previewItem.body || "")
                      .filter((entry) => /^Section /i.test(entry.text))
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
                )}
                <div className="min-w-0">
                  <ArticleBodyRenderer body={previewItem.body || ""} />
                </div>
              </div>
              {previewItem.file_url && (
                <a
                  href={previewItem.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Open attachment
                </a>
              )}
              <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                <Button variant="outline" onClick={() => setPreviewItem(null)}>
                  Close
                </Button>
                <Button
                  onClick={() => {
                    const item = previewItem;
                    setPreviewItem(null);
                    openEdit(item);
                  }}
                >
                  Edit Post
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Post" : "New Post"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="col-span-2 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>
                  Title <span className="text-destructive">*</span>
                </Label>
                <FieldInfoTooltip tip="The main headline. Keep it concise and descriptive for SEO." />
              </div>
              <Input
                aria-label="Title"
                placeholder="Post title"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>SEO title</Label>
              <Input
                aria-label="Post SEO title"
                value={form.meta_title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, meta_title: e.target.value }))
                }
              />
              <Label>SEO description</Label>
              <Textarea
                aria-label="Post SEO description"
                value={form.meta_description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, meta_description: e.target.value }))
                }
              />
              <Label>Estimated lesson time</Label>
              <Input
                aria-label="Estimated lesson time"
                value={form.read_time}
                onChange={(e) =>
                  setForm((f) => ({ ...f, read_time: e.target.value }))
                }
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Companion of (optional)</Label>
              <Select
                value={form.companion_of || "standalone"}
                disabled={items.some(
                  (item) => item.companion_of === editItem?.id,
                )}
                onValueChange={(value) => {
                  const parent = items.find((item) => item.id === value);
                  setForm((current) => ({
                    ...current,
                    companion_of: value === "standalone" ? "" : value,
                    ...(parent
                      ? {
                          collection_part: "",
                          topic_number: parent.topic_number?.toString() ?? "",
                          topic_title: parent.topic_title ?? "",
                        }
                      : {}),
                  }));
                }}
              >
                <SelectTrigger aria-label="Companion of">
                  <SelectValue placeholder="Standalone story" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standalone">Standalone story</SelectItem>
                  {companionOptions.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Link only deliberate versions of the same story. Choose
                classification and publication first. Original URLs and statuses
                stay separate; never link by similar titles alone.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>
                  Format <span className="text-destructive">*</span>
                </Label>
                <FieldInfoTooltip tip="Read: text or image + text. Watch: picture-only, GIF or video. Listen: audio." />
              </div>
              <Select
                value={formGroup}
                onValueChange={(g: MediaGroup) =>
                  setForm((f) => ({
                    ...f,
                    media_kind: kindsFor(g)[g === "Read" ? 1 : 0].value,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEDIA_GROUPS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>
                {formGroup} as <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.media_kind}
                onValueChange={(v) => setForm((f) => ({ ...f, media_kind: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kindsFor(formGroup).map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>
                Subject <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.post_type || undefined}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    post_type: v,
                    category: "",
                    sub_category: "",
                    collection_id: "",
                    collection_part: "",
                    companion_of: "",
                  }))
                }
              >
                <SelectTrigger aria-label="Subject">
                  <SelectValue placeholder="Choose Insights tab" />
                </SelectTrigger>
                <SelectContent>
                  {POST_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>
                Category <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.category || undefined}
                disabled={!form.post_type}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    category: v,
                    sub_category: "",
                    collection_id: "",
                    collection_part: "",
                    companion_of: "",
                  }))
                }
              >
                <SelectTrigger aria-label="Category">
                  <SelectValue
                    placeholder={
                      form.post_type
                        ? "Choose category"
                        : "Choose Subject first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {form.category && !catOpts.includes(form.category) && (
                    <SelectItem value={form.category}>
                      {form.category} (old)
                    </SelectItem>
                  )}
                  {catOpts.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>
                Sub Category{" "}
                {subOpts.length > 0 && (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <Select
                value={form.sub_category || undefined}
                disabled={subOpts.length === 0}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    sub_category: v,
                    collection_id: "",
                    collection_part: "",
                    companion_of: "",
                  }))
                }
              >
                <SelectTrigger aria-label="Sub Category">
                  <SelectValue
                    placeholder={
                      subOpts.length
                        ? "Choose sub category"
                        : "None for this category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {form.sub_category &&
                    !subOpts.includes(form.sub_category) && (
                      <SelectItem value={form.sub_category}>
                        {form.sub_category} (old)
                      </SelectItem>
                    )}
                  {subOpts.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Publication Type / Parent</Label>
                <FieldInfoTooltip tip="Standalone is the default. Members disappear from ordinary browsing but remain available through their parent page, direct URLs and search." />
              </div>
              <Select
                value={form.collection_id || "standalone"}
                onValueChange={(value) =>
                  setForm((f) => ({
                    ...f,
                    collection_id: value === "standalone" ? "" : value,
                    collection_part: "",
                    companion_of: "",
                    is_featured: value === "standalone" ? f.is_featured : false,
                  }))
                }
              >
                <SelectTrigger aria-label="Parent publication">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-[50vh]">
                  <SelectItem value="standalone">Standalone article</SelectItem>
                  {availableCollections.map((collection) => (
                    <SelectItem key={collection.id} value={collection.id}>
                      {collection.title} · {publicationLabel(collection.kind)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>
                  {selectedFormCollection?.kind === "course"
                    ? "Position in course"
                    : "Part number"}{" "}
                  {selectedFormCollection?.kind === "course" && (
                    <span className="text-destructive">*</span>
                  )}
                </Label>
                <FieldInfoTooltip tip="For a course, this is the lesson’s place in the whole course; its number under the Topic (for example Lesson 2.1) is worked out automatically from it. Courses require unique positive positions. Collections can keep a chapter sequence; Series follow dates. Use Courses, Collections & Series to reorder a course safely." />
              </div>
              {selectedFormCollection?.kind === "course" && (
                <div className="mb-3 grid gap-3">
                  <div>
                    <Label>Topic number (within the course)</Label>
                    <Input
                      aria-label="Topic number"
                      type="number"
                      min={1}
                      step={1}
                      value={form.topic_number}
                      onChange={(e) => {
                        const value = e.target.value;
                        const existing = items.find(
                          (post) =>
                            post.collection_id === form.collection_id &&
                            post.topic_number === Number(value) &&
                            post.topic_title,
                        );
                        setForm((f) => ({
                          ...f,
                          topic_number: value,
                          topic_title: existing?.topic_title ?? f.topic_title,
                        }));
                      }}
                      placeholder="1"
                    />
                  </div>
                  <div>
                    <Label>Topic title</Label>
                    <Input
                      aria-label="Topic title"
                      value={form.topic_title}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, topic_title: e.target.value }))
                      }
                      placeholder="Understand the exposure"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Renaming a Topic here renames it for every lesson in that
                      Topic.
                    </p>
                  </div>
                  <div>
                    <Label>Lesson title</Label>
                    <Input
                      aria-label="Lesson title"
                      value={form.lesson_title}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, lesson_title: e.target.value }))
                      }
                    />
                  </div>
                </div>
              )}
              <Input
                type="number"
                min={1}
                step={1}
                disabled={!selectedFormCollection}
                placeholder={
                  selectedFormCollection?.kind === "course"
                    ? "Required course part"
                    : "Optional"
                }
                value={form.collection_part}
                onChange={(e) =>
                  setForm((f) => ({ ...f, collection_part: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tags</Label>
              <Input
                aria-label="Tags"
                placeholder="Comma separated, e.g. Nifty, RBI Policy"
                value={form.tags}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tags: e.target.value }))
                }
              />
            </div>
            <label
              className={`flex items-center gap-2 text-sm ${form.status === "published" && !selectedFormCollection ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
            >
              <input
                type="checkbox"
                checked={form.is_featured}
                disabled={
                  (form.status !== "published" || !!selectedFormCollection) &&
                  !form.is_featured
                }
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_featured: e.target.checked }))
                }
                className="h-4 w-4 accent-primary"
              />
              Editor’s Pick ({editorPickCount}/{MAX_EDITOR_PICKS}; published
              standalone articles only)
            </label>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Post Date</Label>
                <FieldInfoTooltip tip="The publication date shown on the card. If blank, the publish timestamp is used." />
              </div>
              <Input
                type="date"
                value={form.item_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, item_date: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Author</Label>
                <FieldInfoTooltip tip="Author name displayed on the card. Defaults to 'Research Desk'." />
              </div>
              <Input
                placeholder="Research Desk"
                value={form.author}
                onChange={(e) =>
                  setForm((f) => ({ ...f, author: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Status</Label>
                <FieldInfoTooltip tip="Draft keeps the post hidden. Published makes it live. Archived removes from public view." />
              </div>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    status: v,
                    is_featured: v === "published" ? f.is_featured : false,
                  }))
                }
              >
                <SelectTrigger aria-label="Status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(form.content_type === "report" || form.file_url) && (
              <div className="col-span-2 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>PDF File URL</Label>
                  <FieldInfoTooltip tip="Publicly accessible download URL for the report PDF." />
                </div>
                <Input
                  placeholder="https://..."
                  value={form.file_url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, file_url: e.target.value }))
                  }
                />
              </div>
            )}

            <div className="col-span-2 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Excerpt</Label>
                <FieldInfoTooltip tip="A short 2–3 sentence summary shown on the card." />
              </div>
              <Textarea
                aria-label="Excerpt"
                placeholder="Short summary..."
                rows={2}
                value={form.excerpt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, excerpt: e.target.value }))
                }
              />
            </div>

            {form.content_type !== "report" && (
              <div className="col-span-2 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>Body Content</Label>
                  <FieldInfoTooltip tip="Markdown body. Use # headings, **bold**, > blockquotes, - lists, [text](url). Read time is auto-calculated." />
                </div>
                <Textarea
                  placeholder="Write your content in Markdown..."
                  rows={12}
                  className="font-mono text-sm"
                  value={form.body}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, body: e.target.value }))
                  }
                  onPaste={createTablePasteHandler(setForm)}
                />
              </div>
            )}

            {/* Media upload */}
            <div className="col-span-2 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>
                  {form.media_kind === "audio"
                    ? "Audio file"
                    : form.media_kind === "video"
                      ? "Video file or link"
                      : form.media_kind === "gif"
                        ? "GIF"
                        : form.media_kind === "text"
                          ? "Cover image (optional)"
                          : "Image"}
                </Label>
                <FieldInfoTooltip tip="Upload an image, audio, or video file. Also used as the listing thumbnail." />
              </div>
              {form.media_url ? (
                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border">
                  {!["audio", "video"].includes(form.media_kind) && (
                    <img
                      src={form.media_url}
                      alt="Cover preview"
                      className="w-32 h-20 object-contain rounded bg-background border border-border"
                    />
                  )}
                  <span className="flex-1 text-xs text-muted-foreground truncate">
                    {form.media_url}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setForm((f) => ({ ...f, media_url: "" }))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Paste URL or upload..."
                    value={form.media_url}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, media_url: e.target.value }))
                    }
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => mediaInputRef.current?.click()}
                    disabled={uploadingMedia}
                  >
                    {uploadingMedia ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                  </Button>
                  <input
                    ref={mediaInputRef}
                    type="file"
                    className="hidden"
                    accept={mediaAccept}
                    onChange={(e) =>
                      e.target.files?.[0] && uploadFile(e.target.files[0])
                    }
                  />
                </div>
              )}
            </div>

            {form.content_type !== "report" && (
              <div className="col-span-2 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>Source URL</Label>
                  <FieldInfoTooltip tip="Original source URL if this content was imported or syndicated." />
                </div>
                <Input
                  placeholder="https://..."
                  value={form.source_url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, source_url: e.target.value }))
                  }
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
              {editItem ? "Update" : "Create"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
