import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/toolkits/$slug/file")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { readPublishedToolkitFile } =
          await import("@/lib/toolkits.server");
        const { deliverToolkitFile, toolkitStorageResponse } =
          await import("@/lib/toolkitDelivery.server");
        return deliverToolkitFile(request, params.slug, false, {
          authorize: async () => null,
          lookup: (slug, _version, cover) =>
            readPublishedToolkitFile(slug, cover),
          upstream: toolkitStorageResponse,
        });
      },
    },
  },
});
