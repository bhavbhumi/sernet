import { createServerFn } from "@tanstack/react-start";

/** Read only through the verified-history view and a publishable client (RLS). */
export const getMarketsDashboard = createServerFn({ method: "GET" }).handler(
  async () => {
    const { readMarketsDashboard } = await import("./marketsDashboard.server");
    return readMarketsDashboard();
  },
);
