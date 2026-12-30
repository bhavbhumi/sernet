import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getFundPortfolios = createServerFn({ method: "GET" })
  .inputValidator(z.object({ scheme: z.string() }))
  .handler(async ({ data }) => {
    const { readFundPortfolios } = await import("./fundPortfolios.server");
    return readFundPortfolios(data.scheme);
  });
