import { useCallback } from "react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useMISAutoRefresh } from "@/hooks/useMISAutoRefresh";
import { readAllMISRows } from "@/lib/misRefresh";
import {
  cmsOrderColumn,
  cmsPublicationPatch,
  matchesCMSRecord,
} from "@/lib/cmsRecords";
import { useQueryClient } from "@tanstack/react-query";

// Generic CMS table page factory for simple content types
// Used by: Reports, Bulletin, News, Circulars, Press

import { useEffect, useState } from "react";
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
import { Plus, Search, Eye, EyeOff, Star, RefreshCw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FieldInfoTooltip } from "@/components/admin/FieldInfoTooltip";
import { logAudit } from "@/lib/auditLog";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { RowActions } from "@/components/admin/RowActions";

export interface FieldDef {
  key: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "select"
    | "multiselect"
    | "number"
    | "url"
    | "html"
    | "checkbox"
    | "date";
  options?: string[];
  placeholder?: string;
  required?: boolean;
  colSpan?: number;
  tip?: string;
}

interface GenericCMSPageProps {
  title: string;
  subtitle: string;
  tableName: string;
  fields: FieldDef[];
  emptyForm: Record<string, string | number | boolean | string[]>;
  tableColumns: {
    key: string;
    label: string;
    width?: string;
    format?: "date";
  }[];
  wrapFirstColumn?: boolean;
  hasStatus?: boolean;
  hasFeatured?: boolean;
  categoryField?: string;
  extraFilterField?: string;
  extraFilterLabel?: string;
  headerActions?: React.ReactNode;
  orderBy?: { column: string; ascending: boolean };
  onRowAction?: (item: Record<string, unknown>) => React.ReactNode;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = (tableName: string) => supabase.from(tableName as any) as any;

const PAGE_SIZE = 25;

function formatCellDate(val: unknown): string {
  if (!val) return "—";
  const d = new Date(String(val));
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function GenericCMSPage({
  title,
  subtitle,
  tableName,
  fields,
  emptyForm: defaultForm,
  tableColumns,
  hasStatus = true,
  hasFeatured = false,
  categoryField,
  extraFilterField,
  extraFilterLabel = "All",
  headerActions,
  orderBy,
  onRowAction,
  wrapFirstColumn = false,
}: GenericCMSPageProps) {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const hasPublicationDate = fields.some(
    (field) => field.key === "published_at",
  );
  const [loadError, setLoadError] = useState("");
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterExtra, setFilterExtra] = useState("all");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(
    searchParams.get("action") === "new",
  );
  const [editItem, setEditItem] = useState<Record<string, unknown> | null>(
    null,
  );
  const [form, setForm] = useState<Record<string, unknown>>(defaultForm);
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(
    async (initial = false) => {
      if (initial) setLoading(true);
      try {
        const sortCol = cmsOrderColumn(fields, orderBy?.column);
        const sortAsc = orderBy?.ascending ?? false;
        const data = await readAllMISRows<Record<string, unknown>>((from, to) =>
          db(tableName)
            .select("*")
            .order(sortCol, { ascending: sortAsc, nullsFirst: false })
            .order("created_at", { ascending: false })
            .order("id")
            .range(from, to),
        );
        setItems(data);
        setLoadError("");
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? error.message
            : "Records could not be refreshed",
        );
        toast({
          title: "Records could not be refreshed",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    },
    [fields, orderBy?.column, orderBy?.ascending, tableName, toast],
  );
  useEffect(() => {
    void fetchItems(true);
  }, [fetchItems, tableName]);
  useMISAutoRefresh(fetchItems);

  const openNew = () => {
    setEditItem(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };
  const openEdit = (item: Record<string, unknown>) => {
    setEditItem(item);
    setForm({ ...item });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const adminEnteredDate = form.published_at
      ? String(form.published_at).trim()
      : "";
    // Convert empty strings to null for date fields to avoid Postgres type errors
    const cleanedForm = { ...form };
    fields.forEach((f) => {
      if (f.type === "date" && cleanedForm[f.key] === "") {
        cleanedForm[f.key] = null;
      }
    });
    // Convert newline-separated textarea values to arrays for known array columns
    const arrayColumns = [
      "documents_required",
      "search_keywords",
      "tags",
      "question_variants",
      "holiday_type",
    ];
    arrayColumns.forEach((col) => {
      if (col in cleanedForm && typeof cleanedForm[col] === "string") {
        const val = String(cleanedForm[col]).trim();
        cleanedForm[col] = val
          ? val
              .split(/[\n,]+/)
              .map((s: string) => s.trim())
              .filter(Boolean)
          : [];
      }
    });
    const payload = {
      ...cleanedForm,
      ...cmsPublicationPatch(
        hasPublicationDate,
        cleanedForm.status,
        adminEnteredDate,
      ),
    };
    const { error } = editItem
      ? await db(tableName)
          .update(payload)
          .eq("id", editItem.id as string)
      : await db(tableName).insert([payload]);

    if (error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    else {
      logAudit({
        action: editItem ? "update" : "create",
        entity_type: tableName,
        entity_id: editItem ? String(editItem.id) : undefined,
        details: { title: form.title || form.question || form.name || "" },
      });
      void queryClient.invalidateQueries({ queryKey: [tableName] });
      toast({
        title: editItem ? "Updated successfully" : "Created successfully",
      });
      setDialogOpen(false);
      fetchItems();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    const item = items.find((i) => String(i.id) === id);
    const { error } = await db(tableName).delete().eq("id", id);
    if (error) {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    void queryClient.invalidateQueries({ queryKey: [tableName] });
    logAudit({
      action: "delete",
      entity_type: tableName,
      entity_id: id,
      details: { title: item?.title || "" },
    });
    fetchItems();
  };

  const toggleFeatured = async (item: Record<string, unknown>) => {
    const newVal = !item.is_featured;
    await db(tableName)
      .update({ is_featured: newVal })
      .eq("id", item.id as string);
    logAudit({
      action: newVal ? "feature" : "unfeature",
      entity_type: tableName,
      entity_id: String(item.id),
    });
    fetchItems();
  };

  const toggleStatus = async (item: Record<string, unknown>) => {
    const newStatus = item.status === "published" ? "draft" : "published";
    const existingDate = item.published_at
      ? String(item.published_at).trim()
      : "";
    const { error } = await db(tableName)
      .update({
        status: newStatus,
        ...cmsPublicationPatch(hasPublicationDate, newStatus, existingDate),
      })
      .eq("id", item.id as string);
    if (error) {
      toast({
        title: "Status change failed",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    void queryClient.invalidateQueries({ queryKey: [tableName] });
    logAudit({
      action: newStatus === "published" ? "publish" : "unpublish",
      entity_type: tableName,
      entity_id: String(item.id),
      details: { title: item.title || "" },
    });
    fetchItems();
  };

  const filtered = items.filter((item) => {
    const matchSearch = matchesCMSRecord(
      item,
      tableColumns.map((column) => column.key),
      search,
    );
    const matchStatus =
      !hasStatus || filterStatus === "all" || item.status === filterStatus;
    const matchCat =
      !categoryField ||
      filterCategory === "all" ||
      String(item[categoryField] ?? "") === filterCategory;
    const matchExtra =
      !extraFilterField ||
      filterExtra === "all" ||
      String(item[extraFilterField] ?? "") === filterExtra;
    return matchSearch && matchStatus && matchCat && matchExtra;
  });

  const categoryOptions = categoryField
    ? [
        "all",
        ...Array.from(
          new Set(
            items.map((i) => String(i[categoryField] ?? "")).filter(Boolean),
          ),
        ).sort(),
      ]
    : [];

  const extraFilterOptions = extraFilterField
    ? [
        "all",
        ...Array.from(
          new Set(
            items
              .map((i) => String(i[extraFilterField] ?? ""))
              .filter((v) => Boolean(v) && v !== "all"),
          ),
        ).sort(),
      ]
    : [];

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handlePage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Reset page when filter changes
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
  const handleFilterExtra = (v: string) => {
    setFilterExtra(v);
    setPage(1);
  };

  // Status counts for stat chips
  const statusCounts = hasStatus
    ? {
        all: items.length,
        draft: items.filter((i) => i.status === "draft").length,
        published: items.filter((i) => i.status === "published").length,
        archived: items.filter((i) => i.status === "archived").length,
      }
    : null;

  const colSpan = tableColumns.length;

  return (
    <AdminLayout
      title={title}
      subtitle={subtitle}
      actions={
        <div className="flex items-center gap-2">
          {headerActions}
          <Button
            variant="outline"
            size="sm"
            aria-label="Refresh records"
            onClick={() => void fetchItems(true)}
            disabled={loading}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button onClick={openNew} size="sm">
            <Plus className="h-4 w-4 mr-1.5" /> New
          </Button>
        </div>
      }
    >
      {/* Status stat chips */}
      {statusCounts && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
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
              onClick={() => handleFilterStatus(key)}
              className={`border rounded-lg p-3 text-left transition-colors ${filterStatus === key ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
            >
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-2xl font-semibold text-foreground">
                {statusCounts[key]}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Search + filters */}
      <div className="flex gap-3 mb-4 flex-wrap items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="pl-9"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        {hasStatus && (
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
        )}
        {categoryField && categoryOptions.length > 1 && (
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
        )}
        {extraFilterField && extraFilterOptions.length > 1 && (
          <Select value={filterExtra} onValueChange={handleFilterExtra}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {extraFilterOptions.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt === "all" ? extraFilterLabel : opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {tableColumns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 text-left font-medium text-muted-foreground ${col.width ?? ""}`}
                  >
                    {col.label}
                  </th>
                ))}
                {/* Actions are rendered inline under the first column */}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i}>
                      <td colSpan={colSpan} className="px-4 py-3">
                        <div className="h-4 bg-muted animate-pulse rounded" />
                      </td>
                    </tr>
                  ))
              ) : loadError ? (
                <tr>
                  <td
                    colSpan={colSpan}
                    className="px-4 py-8 text-center text-destructive"
                    role="alert"
                  >
                    Records could not be loaded: {loadError}
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={colSpan}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No items found. Click "New" to add one.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => (
                  <tr key={String(item.id)} className="hover:bg-muted/20 group">
                    {tableColumns.map((col, colIdx) => (
                      <td
                        key={col.key}
                        className="px-4 py-3 text-muted-foreground align-top"
                      >
                        {colIdx === 0 ? (
                          <div className="flex items-center gap-2">
                            <p
                              className={
                                wrapFirstColumn
                                  ? "font-medium text-foreground whitespace-normal break-words min-w-48 flex-1"
                                  : "font-medium text-foreground line-clamp-1 flex-1"
                              }
                            >
                              {String(item[col.key] ?? "")}
                            </p>
                            <RowActions
                              actions={[
                                ...(hasStatus
                                  ? [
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
                                    ]
                                  : []),
                                ...(hasFeatured
                                  ? [
                                      {
                                        label: item.is_featured
                                          ? "Unfeature"
                                          : "Feature",
                                        icon: (
                                          <Star
                                            className={`h-3.5 w-3.5 ${item.is_featured ? "fill-yellow-400 text-yellow-500" : ""}`}
                                          />
                                        ),
                                        onClick: () => toggleFeatured(item),
                                      },
                                    ]
                                  : []),
                                {
                                  label: "Edit",
                                  onClick: () => openEdit(item),
                                },
                                {
                                  label: "Delete",
                                  onClick: () => handleDelete(String(item.id)),
                                  variant: "destructive" as const,
                                  separator: true,
                                },
                              ]}
                            />
                            {onRowAction?.(item)}
                          </div>
                        ) : col.key === "status" ? (
                          <Badge
                            variant={
                              item[col.key] === "published"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {String(item[col.key] ?? "")}
                          </Badge>
                        ) : col.format === "date" ? (
                          <span className="text-xs whitespace-nowrap">
                            {formatCellDate(item[col.key])}
                          </span>
                        ) : Array.isArray(item[col.key]) ? (
                          <span className="line-clamp-1">
                            {(item[col.key] as string[]).join(", ")}
                          </span>
                        ) : typeof item[col.key] === "boolean" ? (
                          <Badge
                            variant={item[col.key] ? "default" : "secondary"}
                          >
                            {item[col.key] ? "Yes" : "No"}
                          </Badge>
                        ) : (
                          <span className="line-clamp-1">
                            {String(item[col.key] ?? "")}
                          </span>
                        )}
                      </td>
                    ))}
                    {/* Actions rendered inline under first column */}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom pagination — right-aligned */}
      <div className="mt-4 flex justify-end">
        <AdminPagination
          pageSize={PAGE_SIZE}
          page={page}
          totalPages={totalPages}
          total={filtered.length}
          onPage={handlePage}
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editItem ? `Edit ${title}` : `New ${title}`}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-2">
            {fields.map((field) => (
              <div
                key={field.key}
                className={`space-y-1.5 ${field.colSpan === 2 ? "col-span-2" : ""}`}
              >
                <div className="flex items-center gap-1.5">
                  <Label>
                    {field.label}
                    {field.required ? (
                      <span className="text-destructive ml-0.5">*</span>
                    ) : (
                      ""
                    )}
                  </Label>
                  {field.tip && <FieldInfoTooltip tip={field.tip} />}
                </div>
                {field.type === "textarea" && (
                  <Textarea
                    placeholder={field.placeholder}
                    rows={3}
                    value={String(form[field.key] ?? "")}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, [field.key]: e.target.value }))
                    }
                  />
                )}
                {field.type === "html" && (
                  <RichTextEditor
                    value={String(form[field.key] ?? "")}
                    onChange={(html) =>
                      setForm((f) => ({ ...f, [field.key]: html }))
                    }
                  />
                )}
                {(field.type === "text" ||
                  field.type === "url" ||
                  field.type === "number") && (
                  <Input
                    type={field.type === "number" ? "number" : "text"}
                    placeholder={field.placeholder}
                    value={String(form[field.key] ?? "")}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, [field.key]: e.target.value }))
                    }
                  />
                )}
                {field.type === "date" && (
                  <Input
                    type="date"
                    placeholder={field.placeholder}
                    value={String(form[field.key] ?? "").slice(0, 10)}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, [field.key]: e.target.value }))
                    }
                  />
                )}
                {field.type === "select" && field.options && (
                  <Select
                    value={String(form[field.key] ?? "")}
                    onValueChange={(v) =>
                      setForm((f) => ({ ...f, [field.key]: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {field.type === "multiselect" && field.options && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {field.options.map((opt) => {
                      const raw = form[field.key];
                      const selected: string[] = Array.isArray(raw)
                        ? (raw as string[])
                        : raw
                          ? String(raw)
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean)
                          : [];
                      const isChecked = selected.includes(opt);
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer text-sm transition-colors ${isChecked ? "border-primary bg-primary/10 text-primary font-medium" : "border-border text-muted-foreground hover:border-primary/40"}`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const cur: string[] = Array.isArray(raw)
                                ? (raw as string[])
                                : raw
                                  ? String(raw)
                                      .split(",")
                                      .map((s) => s.trim())
                                      .filter(Boolean)
                                  : [];
                              const next = e.target.checked
                                ? [...cur, opt]
                                : cur.filter((v) => v !== opt);
                              setForm((f) => ({ ...f, [field.key]: next }));
                            }}
                            className="w-3.5 h-3.5 accent-primary"
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                )}
                {field.type === "checkbox" && (
                  <label className="flex items-center gap-2 cursor-pointer mt-1">
                    <input
                      type="checkbox"
                      checked={Boolean(form[field.key])}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          [field.key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-primary rounded"
                    />
                    <span className="text-sm text-muted-foreground">
                      {field.placeholder || `Enable ${field.label}`}
                    </span>
                  </label>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : editItem ? "Update" : "Create"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
