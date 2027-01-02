import { createFileRoute } from "@tanstack/react-router";
import { AdminToolkits } from "@/pages/admin/website/AdminToolkits";

export const Route = createFileRoute("/admin/marketing/resources/toolkits")({
  component: AdminToolkits,
});
