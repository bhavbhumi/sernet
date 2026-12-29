import { createServerFn } from "@tanstack/react-start";

/** Public read-only endpoint: the publishable client retains verified-only RLS. */
export const getMacroDashboard = createServerFn({ method: "GET" }).handler(
  async () => {
    const { readMacroDashboard } = await import("./macroDashboard.server");
    return readMacroDashboard();
  },
);
