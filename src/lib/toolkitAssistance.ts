import { z } from "zod";

const attributionSchema = z
  .object({
    utm_source: z.string().max(200).optional(),
    utm_medium: z.string().max(200).optional(),
    utm_campaign: z.string().max(200).optional(),
    utm_content: z.string().max(200).optional(),
    utm_term: z.string().max(200).optional(),
    referrer: z.string().max(200).optional(),
    landing_page: z.string().max(300).optional(),
    first_seen_at: z.string().max(60).optional(),
    submitted_from: z.string().max(300).optional(),
  })
  .strict();

export const toolkitAssistanceSchema = z.object({
  toolkitSlug: z.string().trim().min(1).max(160),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(8).max(32),
  serviceInterest: z.string().trim().min(2).max(120),
  consent: z.literal(true),
  attribution: attributionSchema.optional(),
});

export type ToolkitAssistanceInput = z.infer<typeof toolkitAssistanceSchema>;

export function normalizeToolkitEmail(value: string) {
  return value.trim().toLowerCase();
}

export function normalizeToolkitPhone(value: string) {
  return value.trim().replace(/[^\d+]/g, "");
}
