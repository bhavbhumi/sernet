import sanitizeHtml from "sanitize-html";

/** Only the highest role can grant the highest role. Validate before creating an account. */
export function accountRoleError(
  role: unknown,
  callerRole: string | null,
): string | null {
  if (
    typeof role !== "string" ||
    !["super_admin", "admin", "editor"].includes(role)
  )
    return "Invalid role.";
  if (role === "super_admin" && callerRole !== "super_admin")
    return "Only super admins can grant the super admin role.";
  return null;
}

export function escapeLetterText(value: unknown): string {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ] ?? char,
  );
}

/** Apply again when printing stored letters, including letters saved before escaping was introduced. */
export function sanitizeSalaryLetter(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "div",
      "h2",
      "p",
      "strong",
      "br",
      "table",
      "tbody",
      "tr",
      "td",
    ],
    allowedAttributes: { "*": ["style"] },
    allowedStyles: {
      "*": {
        "font-family": [/^[\w\s,'-]+$/],
        "font-weight": [/^(bold|normal|[1-9]00)$/],
        "text-align": [/^(left|right|center)$/],
        color: [/^#[0-9a-fA-F]{3,6}$/],
        background: [/^#[0-9a-fA-F]{3,6}$/],
        "max-width": [/^\d+px$/],
        width: [/^\d+%$/],
        margin: [/^0 auto$/, /^\d+px 0$/],
        "margin-top": [/^\d+px$/],
        "margin-bottom": [/^\d+px$/],
        padding: [/^\d+px$/],
        "line-height": [/^\d+(\.\d+)?$/],
        "border-collapse": [/^collapse$/],
        border: [/^\d+px solid #[0-9a-fA-F]{3,6}$/],
      },
    },
  });
}
