import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/toolkits/$slug/admin-file")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { deliverToolkitFile, toolkitStorageResponse } =
          await import("@/lib/toolkitDelivery.server");
        const { readAdminToolkitFile } = await import("@/lib/toolkits.server");
        const { requireAdmin } = await import("@/lib/edge/adminAuth.server");
        return deliverToolkitFile(request, params.slug, true, {
          authorize: (req) => requireAdmin(req, {}, "staff"),
          lookup: readAdminToolkitFile,
          upstream: toolkitStorageResponse,
        });
      },
    },
  },
});
