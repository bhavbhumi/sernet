import { createServerFn } from "@tanstack/react-start";

/** Public read-only endpoint: the publishable client retains verified-only RLS. */
export const getFundsDashboard = createServerFn({ method: "GET" }).handler(
  async () => {
    const { readFundsDashboard } = await import("./fundsDashboard.server");
    return readFundsDashboard();
  },
);
