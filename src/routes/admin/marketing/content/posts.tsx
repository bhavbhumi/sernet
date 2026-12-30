import { createFileRoute } from "@tanstack/react-router";
import AdminPosts from "@/pages/admin/content/AdminPosts";

export const Route = createFileRoute("/admin/marketing/content/posts")({
  validateSearch: (search: Record<string, unknown>) => ({
    preview:
      typeof search["preview"] === "string" ? search["preview"] : undefined,
  }),
  component: AdminPosts,
});
