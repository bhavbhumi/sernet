import { useCallback, useEffect, useMemo, useState } from "react";
import { Archive, Eye, EyeOff, Plus, Search, Star } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { RowActions } from "@/components/admin/RowActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { logAudit } from "@/lib/auditLog";
import { readAllMISRows } from "@/lib/misRefresh";
import { prepareMediaUpload } from "@/lib/prepareMediaUpload";
import { ToolkitAdminPreview } from "@/components/toolkits/ToolkitAdminPreview";
import {
  privateToolkitCover,
  TOOLKIT_PRIVATE_BUCKET,
} from "@/lib/toolkitStorage";
import { canPublishToolkit, type Toolkit } from "@/lib/toolkits";
import type { Database } from "@/integrations/supabase/types";

type ToolkitRow = Database["public"]["Tables"]["toolkits"]["Row"];
type CategoryRow = Database["public"]["Tables"]["toolkit_categories"]["Row"];
type VersionRow = Database["public"]["Tables"]["toolkit_versions"]["Row"];
type ToolkitStatus = ToolkitRow["status"];

type ToolkitForm = {
  title: string;
  slug: string;
  short_description: string;
  category_id: string;
  intended_audience: string;
  cover_url: string;
  status: ToolkitStatus;
  is_featured: boolean;
  version_number: string;
};

type CategoryForm = {
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
};

const emptyForm: ToolkitForm = {
  title: "",
  slug: "",
  short_description: "",
  category_id: "",
  intended_audience: "",
  cover_url: "",
  status: "draft",
  is_featured: false,
  version_number: "1.0",
};

const emptyCategory: CategoryForm = {
  name: "",
  slug: "",
  sort_order: 0,
  is_active: true,
};
const allowedFileTypes = new Set([
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function safeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]/g, "-");
}

async function uploadToolkitFile(file: File, path: string) {
  const { file: prepared, error } = await prepareMediaUpload(file);
  if (error) throw new Error(error);
  const storedPath =
    path.slice(0, path.lastIndexOf("/") + 1) +
    `${Date.now()}-${safeFileName(prepared.name)}`;
  const { error: uploadError } = await supabase.storage
    .from(TOOLKIT_PRIVATE_BUCKET)
    .upload(storedPath, prepared, { upsert: false });
  if (uploadError) throw new Error(uploadError.message);
  return { file: prepared, path: storedPath };
}

export function AdminToolkits() {
  const { toast } = useToast();
  const [toolkits, setToolkits] = useState<ToolkitRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ToolkitRow | null>(null);
  const [form, setForm] = useState<ToolkitForm>(emptyForm);
  const [resourceFile, setResourceFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<ToolkitRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryEditing, setCategoryEditing] = useState<CategoryRow | null>(
    null,
  );
  const [categoryForm, setCategoryForm] = useState<CategoryForm>(emptyCategory);
  const [categorySaving, setCategorySaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [categoryResult, toolkitRows, versionRows] = await Promise.all([
        supabase
          .from("toolkit_categories")
          .select("*")
          .order("sort_order")
          .order("name"),
        readAllMISRows<ToolkitRow>((from, to) =>
          supabase
            .from("toolkits")
            .select("*")
            .order("updated_at", { ascending: false })
            .order("id")
            .range(from, to),
        ),
        readAllMISRows<VersionRow>((from, to) =>
          supabase
            .from("toolkit_versions")
            .select("*")
            .order("created_at", { ascending: false })
            .order("id")
            .range(from, to),
        ),
      ]);
      if (categoryResult.error) throw new Error(categoryResult.error.message);
      setCategories(categoryResult.data ?? []);
      setToolkits(toolkitRows);
      setVersions(versionRows);
    } catch (error) {
      toast({
        title: "Could not load toolkits",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );
  const versionMap = useMemo(
    () => new Map(versions.map((version) => [version.id, version])),
    [versions],
  );
  const filtered = toolkits.filter((toolkit) => {
    const matchesStatus =
      statusFilter === "all" || toolkit.status === statusFilter;
    const text =
      `${toolkit.title} ${toolkit.slug} ${toolkit.short_description}`.toLowerCase();
    return matchesStatus && text.includes(search.trim().toLowerCase());
  });
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const openEditor = (toolkit?: ToolkitRow) => {
    setEditing(toolkit ?? null);
    setResourceFile(null);
    setCoverFile(null);
    if (toolkit) {
      const current = toolkit.current_version_id
        ? versionMap.get(toolkit.current_version_id)
        : undefined;
      setForm({
        title: toolkit.title,
        slug: toolkit.slug,
        short_description: toolkit.short_description,
        category_id: toolkit.category_id,
        intended_audience: toolkit.intended_audience,
        cover_url: toolkit.cover_url ?? "",
        status: toolkit.status,
        is_featured: toolkit.is_featured,
        version_number: current?.version_number ?? "1.0",
      });
    } else {
      setForm({ ...emptyForm, category_id: categories[0]?.id ?? "" });
    }
    setEditorOpen(true);
  };

  const toolkitForPreview = (toolkit: ToolkitRow): Toolkit | null => {
    const category = categoryMap.get(toolkit.category_id);
    const version = toolkit.current_version_id
      ? versionMap.get(toolkit.current_version_id)
      : undefined;
    if (!category || !version) return null;
    return {
      id: toolkit.id,
      slug: toolkit.slug,
      title: toolkit.title,
      short_description: toolkit.short_description,
      cover_url: toolkit.cover_url,
      intended_audience: toolkit.intended_audience,
      status: toolkit.status,
      is_featured: toolkit.is_featured,
      published_at: toolkit.published_at,
      updated_at: toolkit.updated_at,
      category: { id: category.id, name: category.name, slug: category.slug },
      version: {
        id: version.id,
        version_number: version.version_number,
        file_type: version.file_type,
        file_name: version.file_name,
        file_size_bytes: version.file_size_bytes,
      },
    };
  };

  const saveToolkit = async () => {
    if (
      !form.title.trim() ||
      !form.slug.trim() ||
      !form.category_id ||
      !form.short_description.trim() ||
      !form.intended_audience.trim()
    ) {
      toast({
        title: "Complete the required fields",
        description:
          "Title, link slug, category, description and audience are required.",
        variant: "destructive",
      });
      return;
    }
    if (
      form.status === "published" &&
      !editing?.current_version_id &&
      !resourceFile
    ) {
      toast({
        title: "Add a file before publishing",
        description:
          "Save a draft first, or upload a PDF or spreadsheet version.",
        variant: "destructive",
      });
      return;
    }
    if (resourceFile && !allowedFileTypes.has(resourceFile.type)) {
      toast({
        title: "Unsupported file",
        description: "Choose a PDF, XLS or XLSX file.",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    try {
      if (!editing) {
        const { data: duplicate, error } = await supabase
          .from("toolkits")
          .select("id")
          .eq("slug", form.slug.trim())
          .maybeSingle();
        if (error) throw new Error(error.message);
        if (duplicate)
          throw new Error(
            "A toolkit with this slug already exists. Edit that toolkit instead.",
          );
      }
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session)
        throw new Error(
          "Your admin session has expired. Please sign in again.",
        );
      const now = new Date().toISOString();
      let coverUrl = form.cover_url.trim() || null;
      if (!coverFile && coverUrl && coverUrl !== editing?.cover_url) {
        throw new Error(
          "Upload a cover to private Toolkit storage instead of entering a public cover URL.",
        );
      }
      if (coverFile) {
        const uploaded = await uploadToolkitFile(
          coverFile,
          `toolkits/${form.slug}/cover/${Date.now()}-${safeFileName(coverFile.name)}`,
        );
        coverUrl = privateToolkitCover(uploaded.path);
      }
      let uploadedResource: { file: File; path: string } | null = null;
      if (resourceFile) {
        if (!form.version_number.trim())
          throw new Error("Enter a version number for the replacement file.");
        uploadedResource = await uploadToolkitFile(
          resourceFile,
          `toolkits/${form.slug}/versions/${Date.now()}-${safeFileName(resourceFile.name)}`,
        );
      }
      const requestedStatus = form.status;
      const initialStatus: ToolkitStatus =
        requestedStatus === "published" && !editing?.current_version_id
          ? "draft"
          : requestedStatus;
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        short_description: form.short_description.trim(),
        category_id: form.category_id,
        intended_audience: form.intended_audience.trim(),
        cover_url: coverUrl,
        status: initialStatus,
        is_featured: form.is_featured,
        updated_by: session.user.id,
        published_at:
          requestedStatus === "published"
            ? (editing?.published_at ?? now)
            : (editing?.published_at ?? null),
      };
      let toolkitId = editing?.id;
      if (editing) {
        const { error } = await supabase
          .from("toolkits")
          .update(payload)
          .eq("id", editing.id);
        if (error) throw new Error(error.message);
      } else {
        const { data, error } = await supabase
          .from("toolkits")
          .insert({ ...payload, created_by: session.user.id })
          .select("id")
          .single();
        if (error) throw new Error(error.message);
        toolkitId = data.id;
      }
      if (!toolkitId) throw new Error("Toolkit could not be saved.");
      if (uploadedResource) {
        const { data: version, error } = await supabase
          .from("toolkit_versions")
          .insert({
            toolkit_id: toolkitId,
            version_number: form.version_number.trim(),
            storage_bucket: TOOLKIT_PRIVATE_BUCKET,
            file_path: uploadedResource.path,
            file_name: uploadedResource.file.name,
            file_type: uploadedResource.file.type,
            file_size_bytes: uploadedResource.file.size,
            created_by: session.user.id,
          })
          .select("id")
          .single();
        if (error) throw new Error(error.message);
        const { error: currentError } = await supabase
          .from("toolkits")
          .update({
            current_version_id: version.id,
            status: requestedStatus,
            published_at:
              requestedStatus === "published"
                ? (editing?.published_at ?? now)
                : (editing?.published_at ?? null),
            updated_by: session.user.id,
          })
          .eq("id", toolkitId);
        if (currentError) throw new Error(currentError.message);
      }
      await logAudit({
        action: editing ? "update" : "create",
        entity_type: "toolkits",
        entity_id: toolkitId,
        details: { title: form.title, status: requestedStatus },
      });
      toast({ title: editing ? "Toolkit updated" : "Toolkit created" });
      setEditorOpen(false);
      await load();
    } catch (error) {
      toast({
        title: "Toolkit could not be saved",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateToolkit = async (
    toolkit: ToolkitRow,
    patch: { status?: ToolkitStatus; is_featured?: boolean },
    action: "publish" | "unpublish" | "feature" | "unfeature" | "status_change",
  ) => {
    if (patch.status === "published" && !canPublishToolkit(toolkit)) {
      toast({ title: "Add a file before publishing", variant: "destructive" });
      return;
    }
    setBusyId(toolkit.id);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Your admin session has expired.");
      const { error } = await supabase
        .from("toolkits")
        .update({
          ...patch,
          ...(patch.status === "published"
            ? { published_at: toolkit.published_at ?? new Date().toISOString() }
            : {}),
          updated_by: session.user.id,
        })
        .eq("id", toolkit.id);
      if (error) throw new Error(error.message);
      await logAudit({
        action,
        entity_type: "toolkits",
        entity_id: toolkit.id,
        details: patch,
      });
      toast({ title: "Toolkit updated" });
      await load();
    } catch (error) {
      toast({
        title: "Update failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  const openCategory = (category?: CategoryRow) => {
    setCategoryEditing(category ?? null);
    setCategoryForm(
      category
        ? {
            name: category.name,
            slug: category.slug,
            sort_order: category.sort_order,
            is_active: category.is_active,
          }
        : emptyCategory,
    );
  };

  const saveCategory = async () => {
    if (!categoryForm.name.trim() || !categoryForm.slug.trim()) {
      toast({
        title: "Category name and slug are required",
        variant: "destructive",
      });
      return;
    }
    setCategorySaving(true);
    try {
      const payload = {
        name: categoryForm.name.trim(),
        slug: categoryForm.slug.trim(),
        sort_order: categoryForm.sort_order,
        is_active: categoryForm.is_active,
      };
      const { error } = categoryEditing
        ? await supabase
            .from("toolkit_categories")
            .update(payload)
            .eq("id", categoryEditing.id)
        : await supabase.from("toolkit_categories").insert(payload);
      if (error) throw new Error(error.message);
      await logAudit({
        action: categoryEditing ? "update" : "create",
        entity_type: "toolkit_categories",
        entity_id: categoryEditing?.id,
        details: payload,
      });
      toast({ title: "Category saved" });
      openCategory();
      await load();
    } catch (error) {
      toast({
        title: "Category could not be saved",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setCategorySaving(false);
    }
  };

  const toggleCategory = async (category: CategoryRow) => {
    const { error } = await supabase
      .from("toolkit_categories")
      .update({ is_active: !category.is_active })
      .eq("id", category.id);
    if (error) {
      toast({
        title: "Category could not be updated",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    await logAudit({
      action: "update",
      entity_type: "toolkit_categories",
      entity_id: category.id,
      details: { is_active: !category.is_active },
    });
    await load();
  };

  return (
    <AdminLayout
      title="Financial Toolkits"
      subtitle="Manage practical resources, publication and file versions."
      actions={
        <Button onClick={() => openEditor()}>
          <Plus className="mr-2 h-4 w-4" />
          New toolkit
        </Button>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search toolkits"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={() => {
            setCategoryOpen(true);
            openCategory();
          }}
        >
          Manage categories
        </Button>
      </div>

      {loading ? (
        <p className="py-12 text-center text-muted-foreground">
          Loading toolkits…
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full min-w-[850px] text-sm">
              <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="p-3">Toolkit</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">File</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Updated</th>
                  <th className="w-12 p-3" />
                </tr>
              </thead>
              <tbody>
                {visible.map((toolkit) => {
                  const category = categoryMap.get(toolkit.category_id);
                  const version = toolkit.current_version_id
                    ? versionMap.get(toolkit.current_version_id)
                    : undefined;
                  return (
                    <tr key={toolkit.id} className="border-b last:border-0">
                      <td className="max-w-xs p-3">
                        <div className="font-medium text-foreground">
                          {toolkit.title}
                        </div>
                        <div className="mt-1 truncate text-xs text-muted-foreground">
                          /toolkits/{toolkit.slug}
                        </div>
                        {toolkit.is_featured && (
                          <Badge variant="outline" className="mt-2">
                            Featured
                          </Badge>
                        )}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {category?.name ?? "—"}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {version
                          ? `${version.file_name} · v${version.version_number}`
                          : "No file"}
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={
                            toolkit.status === "published"
                              ? "default"
                              : toolkit.status === "archived"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {toolkit.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {new Date(toolkit.updated_at).toLocaleDateString(
                          "en-IN",
                        )}
                      </td>
                      <td className="p-3">
                        <RowActions
                          actions={[
                            {
                              label: "View",
                              onClick: () => setPreview(toolkit),
                              disabled: busyId === toolkit.id,
                            },
                            {
                              label: "Edit",
                              onClick: () => openEditor(toolkit),
                              disabled: busyId === toolkit.id,
                            },
                            {
                              label:
                                toolkit.status === "published"
                                  ? "Unpublish"
                                  : "Publish",
                              icon:
                                toolkit.status === "published" ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                ),
                              onClick: () =>
                                void updateToolkit(
                                  toolkit,
                                  {
                                    status:
                                      toolkit.status === "published"
                                        ? "draft"
                                        : "published",
                                  },
                                  toolkit.status === "published"
                                    ? "unpublish"
                                    : "publish",
                                ),
                              disabled:
                                busyId === toolkit.id ||
                                toolkit.status === "archived",
                            },
                            {
                              label: toolkit.is_featured
                                ? "Unfeature"
                                : "Feature",
                              icon: <Star className="h-3.5 w-3.5" />,
                              onClick: () =>
                                void updateToolkit(
                                  toolkit,
                                  { is_featured: !toolkit.is_featured },
                                  toolkit.is_featured ? "unfeature" : "feature",
                                ),
                              disabled: busyId === toolkit.id,
                            },
                            {
                              label: "Archive",
                              icon: <Archive className="h-3.5 w-3.5" />,
                              onClick: () =>
                                void updateToolkit(
                                  toolkit,
                                  { status: "archived" },
                                  "status_change",
                                ),
                              disabled:
                                busyId === toolkit.id ||
                                toolkit.status === "archived",
                              separator: true,
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-10 text-center text-muted-foreground"
                    >
                      No toolkits match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <AdminPagination
              page={currentPage}
              totalPages={totalPages}
              total={filtered.length}
              pageSize={pageSize}
              onPage={setPage}
            />
          </div>
        </>
      )}

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit toolkit" : "New toolkit"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void saveToolkit();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="toolkit-title">Title</Label>
                <Input
                  id="toolkit-title"
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                      slug: editing ? form.slug : slugify(event.target.value),
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="toolkit-slug">Shareable URL slug</Label>
                <Input
                  id="toolkit-slug"
                  value={form.slug}
                  onChange={(event) =>
                    setForm({ ...form, slug: slugify(event.target.value) })
                  }
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="toolkit-description">Short description</Label>
              <Textarea
                id="toolkit-description"
                value={form.short_description}
                onChange={(event) =>
                  setForm({ ...form, short_description: event.target.value })
                }
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="toolkit-category-select">Category</Label>
                <Select
                  value={form.category_id}
                  onValueChange={(value) =>
                    setForm({ ...form, category_id: value })
                  }
                >
                  <SelectTrigger id="toolkit-category-select">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="toolkit-audience">Intended audience</Label>
                <Input
                  id="toolkit-audience"
                  value={form.intended_audience}
                  onChange={(event) =>
                    setForm({ ...form, intended_audience: event.target.value })
                  }
                  placeholder="e.g. First-time investors"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="toolkit-cover-url">
                Cover image URL (optional)
              </Label>
              <Input
                id="toolkit-cover-url"
                type="url"
                value={form.cover_url}
                onChange={(event) =>
                  setForm({ ...form, cover_url: event.target.value })
                }
                placeholder="Or upload a cover below"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="toolkit-cover-file">
                Upload cover image (optional)
              </Label>
              <Input
                id="toolkit-cover-file"
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setCoverFile(event.target.files?.[0] ?? null)
                }
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="toolkit-version">File version</Label>
                <Input
                  id="toolkit-version"
                  value={form.version_number}
                  onChange={(event) =>
                    setForm({ ...form, version_number: event.target.value })
                  }
                  placeholder="1.0"
                />
                <p className="text-xs text-muted-foreground">
                  Use a new version number when replacing a file.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="toolkit-file">PDF or spreadsheet file</Label>
                <Input
                  id="toolkit-file"
                  type="file"
                  accept=".pdf,.xls,.xlsx,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  onChange={(event) =>
                    setResourceFile(event.target.files?.[0] ?? null)
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Maximum 5MB. Drafts can be saved before a file is added.
                </p>
              </div>
            </div>
            {editing && (
              <div className="rounded-md border bg-muted/30 p-3 text-sm">
                <p className="font-medium">Version history</p>
                {versions.filter((version) => version.toolkit_id === editing.id)
                  .length === 0 ? (
                  <p className="mt-2 text-muted-foreground">
                    No file versions yet.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1 text-muted-foreground">
                    {versions
                      .filter((version) => version.toolkit_id === editing.id)
                      .map((version) => (
                        <li key={version.id}>
                          v{version.version_number} · {version.file_name} ·{" "}
                          {new Date(version.created_at).toLocaleDateString(
                            "en-IN",
                          )}
                          {version.id === editing.current_version_id
                            ? " · Current"
                            : ""}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="toolkit-status">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(value: ToolkitStatus) =>
                    setForm({ ...form, status: value })
                  }
                >
                  <SelectTrigger id="toolkit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3 pt-8">
                <Checkbox
                  id="toolkit-featured"
                  checked={form.is_featured}
                  onCheckedChange={(checked) =>
                    setForm({ ...form, is_featured: checked === true })
                  }
                />
                <Label htmlFor="toolkit-featured" className="font-normal">
                  Feature this toolkit
                </Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditorOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save toolkit"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>Toolkit preview</DialogTitle>
          </DialogHeader>
          {preview &&
            (() => {
              const toolkit = toolkitForPreview(preview);
              return toolkit ? (
                <ToolkitAdminPreview
                  toolkit={toolkit}
                  versions={versions.filter(
                    (version) => version.toolkit_id === preview.id,
                  )}
                />
              ) : (
                <div className="rounded-md border p-6 text-muted-foreground">
                  Add a current file version and category before previewing this
                  toolkit.
                </div>
              );
            })()}
        </DialogContent>
      </Dialog>

      <Dialog open={categoryOpen} onOpenChange={setCategoryOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Manage toolkit categories</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 rounded-md border p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm({
                    ...categoryForm,
                    name: event.target.value,
                    slug: categoryEditing
                      ? categoryForm.slug
                      : slugify(event.target.value),
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-slug">Slug</Label>
              <Input
                id="category-slug"
                value={categoryForm.slug}
                onChange={(event) =>
                  setCategoryForm({
                    ...categoryForm,
                    slug: slugify(event.target.value),
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-order">Sort order</Label>
              <Input
                id="category-order"
                type="number"
                value={categoryForm.sort_order}
                onChange={(event) =>
                  setCategoryForm({
                    ...categoryForm,
                    sort_order: Number(event.target.value),
                  })
                }
              />
            </div>
            <div className="flex items-center gap-3 pt-8">
              <Switch
                id="category-active"
                checked={categoryForm.is_active}
                onCheckedChange={(checked) =>
                  setCategoryForm({ ...categoryForm, is_active: checked })
                }
              />
              <Label htmlFor="category-active">Active</Label>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <Button
                onClick={() => void saveCategory()}
                disabled={categorySaving}
              >
                {categorySaving
                  ? "Saving…"
                  : categoryEditing
                    ? "Save category"
                    : "Add category"}
              </Button>
              <Button variant="outline" onClick={() => openCategory()}>
                New category
              </Button>
            </div>
          </div>
          <div className="divide-y rounded-md border">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between gap-3 p-3 text-sm"
              >
                <button
                  type="button"
                  className="text-left font-medium hover:text-primary"
                  onClick={() => openCategory(category)}
                >
                  {category.name}
                  <span className="ml-2 text-xs text-muted-foreground">
                    /{category.slug}
                  </span>
                </button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void toggleCategory(category)}
                >
                  {category.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="p-4 text-sm text-muted-foreground">
                No categories yet.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
