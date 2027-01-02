import { createFileRoute } from "@tanstack/react-router";

const headers = {
  "Content-Type": "image/jpeg",
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Content-Type-Options": "nosniff",
};

export const Route = createFileRoute("/api/public/social/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const splat = params["_splat"] ?? "";
        if (!splat.endsWith(".jpg") || splat.includes("..")) {
          return new Response("Not found", {
            status: 404,
            headers: { "Cache-Control": "no-store" },
          });
        }
        try {
          const { renderResourceSocialImage } =
            await import("@/lib/socialCards.server");
          const image = await renderResourceSocialImage(request, splat);
          if (!image) {
            return new Response("Not found", {
              status: 404,
              headers: { "Cache-Control": "no-store" },
            });
          }
          return new Response(image, { headers });
        } catch {
          return new Response("Social image unavailable", {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          });
        }
      },
    },
  },
});
