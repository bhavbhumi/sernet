import { describe, expect, it } from "vitest";
import {
  accountRoleError,
  escapeLetterText,
  sanitizeSalaryLetter,
} from "./securityCorrections";

describe("selected security corrections", () => {
  it("rejects an admin granting the highest role before account creation", () => {
    expect(accountRoleError("super_admin", "admin")).toBeTruthy();
    expect(accountRoleError("super_admin", "super_admin")).toBeNull();
    expect(accountRoleError("editor", "admin")).toBeNull();
    expect(accountRoleError("made_up", "super_admin")).toBe("Invalid role.");
  });
  it("escapes profile text before saving a salary letter", () => {
    expect(escapeLetterText('<img src=x onerror="attack()">')).toBe(
      "&lt;img src=x onerror=&quot;attack()&quot;&gt;",
    );
  });
  it("blocks executable saved letters while retaining printable tables and styling", () => {
    const output = sanitizeSalaryLetter(
      '<div style="padding:40px;background:url(https://bad.example)"><p onclick="attack()">Employee</p><script>attack()</script><iframe src="/admin"></iframe><table><tr><td>₹100</td></tr></table></div>',
    );
    expect(output).not.toMatch(/onclick|script|iframe|bad\.example/);
    expect(output).toContain("padding:40px");
    expect(output).toContain("<td>₹100</td>");
  });
});
