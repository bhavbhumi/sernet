import { describe, expect, it } from "vitest";
import { supportFileUrl } from "./supportFiles";
describe("support document delivery", () => {
  it("leaves external provider downloads unchanged", () => {
    expect(supportFileUrl("https://provider.example/form.pdf", "doc")).toBe(
      "https://provider.example/form.pdf",
    );
  });
  it("uses a stable document link rather than expiring URLs for stored files", () => {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/support-documents/form.pdf`;
    expect(supportFileUrl(url, "abc")).toBe(
      "/api/public/support-documents/abc",
    );
  });
});
