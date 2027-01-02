import {
  TOOLKIT_PRIVATE_BUCKET,
  validToolkitStoragePath,
} from "./toolkitStorage";

export type ToolkitDeliveryFile = {
  storage_bucket: string;
  file_path: string;
  file_name: string;
  file_type: string;
  file_size_bytes: number | null;
};

type DeliveryDependencies = {
  authorize: (request: Request) => Promise<Response | null>;
  lookup: (
    slug: string,
    version: string | null,
    cover: boolean,
  ) => Promise<ToolkitDeliveryFile | null>;
  upstream: (file: ToolkitDeliveryFile) => Promise<Response>;
};

/** Authorization precedes private lookups; public lookup resolves only the current published version. */
export async function deliverToolkitFile(
  request: Request,
  slug: string,
  admin: boolean,
  dependencies: DeliveryDependencies,
) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  try {
    if (admin) {
      const denied = await dependencies.authorize(request);
      if (denied)
        return new Response(denied.body, { status: denied.status, headers });
    }
    const url = new URL(request.url);
    const version = url.searchParams.get("version");
    if (!admin && version)
      return new Response("Not found", { status: 404, headers });
    if (admin && (!version || !/^[0-9a-f-]{36}$/i.test(version)))
      return new Response("Not found", { status: 404, headers });
    const cover = url.searchParams.get("cover") === "1";
    const file = await dependencies.lookup(slug, admin ? version : null, cover);
    if (
      !file ||
      ![TOOLKIT_PRIVATE_BUCKET, "cms-media"].includes(file.storage_bucket) ||
      !validToolkitStoragePath(slug, file.file_path, cover)
    )
      return new Response("Not found", { status: 404, headers });
    const upstream = await dependencies.upstream(file);
    if (!upstream.ok || !upstream.body)
      return new Response("File unavailable", {
        status: upstream.status === 404 ? 404 : 502,
        headers,
      });
    return new Response(upstream.body, {
      headers: {
        ...headers,
        "Content-Type": file.file_type,
        "Content-Disposition": `${url.searchParams.get("download") === "1" || (!cover && file.file_type !== "application/pdf") ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(file.file_name)}`,
      },
    });
  } catch {
    return new Response("File unavailable", { status: 503, headers });
  }
}

export async function toolkitStorageResponse(file: ToolkitDeliveryFile) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) throw new Error("Toolkit storage unavailable");
  const headers = new Headers({ apikey: key });
  if (!key.startsWith("sb_")) headers.set("Authorization", `Bearer ${key}`);
  const path = file.file_path.split("/").map(encodeURIComponent).join("/");
  // Stream through the app: no signed URLs or raw private storage links are returned.
  return fetch(
    `${url}/storage/v1/object/authenticated/${file.storage_bucket}/${path}`,
    { headers },
  );
}
