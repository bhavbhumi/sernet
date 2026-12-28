// Server-only registry of backend tools that previously ran as separate edge functions.
// Each handler keeps its original request/response contract (including its own
// admin authorization), so behaviour is unchanged after moving into the site.
import type { BackendTool } from "../backendTools.functions";

export type EdgeHandler = (req: Request) => Promise<Response>;

// Every validated tool name must have a lazy server handler; keep auth inside each handler.
export const EDGE_HANDLERS = {
  "health-check": async () => (await import("./healthCheck.server")).handle,
  "bootstrap-admin": async () =>
    (await import("./bootstrapAdmin.server")).handle,
  "manage-users": async () => (await import("./manageUsers.server")).handle,
  "seo-generate": async () => (await import("./seoGenerate.server")).handle,
  "summarize-content": async () =>
    (await import("./summarizeContent.server")).handle,
  "wp-import": async () => (await import("./wpImport.server")).handle,
  "support-close-ticket": async () =>
    (await import("./closeTicket.server")).handle,
} satisfies Record<BackendTool, () => Promise<EdgeHandler>>;
