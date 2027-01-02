import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getPublicToolkits = createServerFn({ method: "GET" }).handler(
  async () => {
    const { readPublicToolkits } = await import("./toolkits.server");
    return readPublicToolkits();
  },
);

export const getPublicToolkit = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ slug: z.string() }).parse(data))
  .handler(async ({ data }) => {
    const { readPublicToolkits } = await import("./toolkits.server");
    const [toolkit] = await readPublicToolkits(data.slug);
    return toolkit ?? null;
  });
