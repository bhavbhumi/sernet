import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/toolkits/$slug/file")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { readPublishedToolkitFile } =
          await import("@/lib/toolkits.server");
        const file = await readPublishedToolkitFile(params.slug);
        if (!file || file.storage_bucket !== "cms-media")
          return new Response("Not found", { status: 404 });
        const storageUrl = process.env["SUPABASE_URL"];
        if (!storageUrl)
          return new Response("File unavailable", { status: 503 });
        const path = file.file_path
          .split("/")
          .map(encodeURIComponent)
          .join("/");
        const upstream = await fetch(
          `${storageUrl}/storage/v1/object/public/${file.storage_bucket}/${path}`,
        );
        if (!upstream.ok || !upstream.body)
          return new Response("File unavailable", {
            status: upstream.status === 404 ? 404 : 502,
          });
        const download =
          new URL(request.url).searchParams.get("download") === "1";
        const disposition =
          download || file.file_type !== "application/pdf"
            ? "attachment"
            : "inline";
        return new Response(upstream.body, {
          headers: {
            "Content-Type": file.file_type,
            "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(file.file_name)}`,
            "Content-Length": String(file.file_size_bytes),
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
