import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/support-documents/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          const { publishedSupportFile } =
            await import("@/lib/supportFiles.server");
          const url = await publishedSupportFile(params.id);
          return url
            ? new Response(null, {
                status: 302,
                headers: { Location: url, "Cache-Control": "no-store" },
              })
            : new Response("Document unavailable", {
                status: 404,
                headers: { "Cache-Control": "no-store" },
              });
        } catch {
          return new Response("Document temporarily unavailable", {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          });
        }
      },
    },
  },
});
