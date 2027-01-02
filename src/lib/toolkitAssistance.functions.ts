import { createServerFn } from "@tanstack/react-start";
import { toolkitAssistanceSchema } from "./toolkitAssistance";

export const submitToolkitAssistance = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => toolkitAssistanceSchema.parse(data))
  .handler(async ({ data }) => {
    const { submitToolkitAssistance: submit } =
      await import("./toolkitAssistance.server");
    return submit(data);
  });
