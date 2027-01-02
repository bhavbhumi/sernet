import { describe, expect, it } from "vitest";
import {
  normalizeToolkitEmail,
  normalizeToolkitPhone,
  toolkitAssistanceSchema,
} from "./toolkitAssistance";

describe("Toolkit assistance", () => {
  it("normalizes contact values for duplicate review", () => {
    expect(normalizeToolkitEmail(" Person@Example.com ")).toBe(
      "person@example.com",
    );
    expect(normalizeToolkitPhone("+91 98765 43210")).toBe("+919876543210");
  });

  it("requires explicit consent and rejects unexpected attribution fields", () => {
    const input = {
      toolkitSlug: "family-emergency-kit",
      name: "A Person",
      email: "person@example.com",
      phone: "+919876543210",
      serviceInterest: "Investment Planning",
      consent: false,
    };
    expect(toolkitAssistanceSchema.safeParse(input).success).toBe(false);
    expect(
      toolkitAssistanceSchema.safeParse({
        ...input,
        consent: true,
        attribution: { private_note: "do not store" },
      }).success,
    ).toBe(false);
  });
});
