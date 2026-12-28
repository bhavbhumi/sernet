import { createFileRoute } from "@tanstack/react-router";
import AdminCoursesCollections from "@/pages/admin/content/AdminCoursesCollections";

export const Route = createFileRoute(
  "/admin/marketing/content/courses-collections",
)({
  component: AdminCoursesCollections,
});
