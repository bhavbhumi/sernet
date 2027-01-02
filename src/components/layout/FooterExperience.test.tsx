import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import i18n, { languageOptions } from "@/i18n";
import { FooterExperience } from "./FooterExperience";
import { menuSections } from "./headerNavigation";

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
afterEach(async () => {
  cleanup();
  await i18n.changeLanguage("en");
});

describe("Footer Experience navigation", () => {
  it("opens real shared destinations and preserves the separate Awareness hub", () => {
    render(<FooterExperience />);
    expect(
      screen.getByRole("link", { name: "Insights Help me understand." }),
    ).toHaveAttribute("href", "/insights");
    expect(
      screen.queryByRole("link", { name: "Toolkits" }),
    ).not.toBeInTheDocument();
    for (const name of ["Resources Help me do.", "Updates Keep me informed."]) {
      const trigger = screen.getByRole("button", { name });
      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(
        document.getElementById(trigger.getAttribute("aria-controls")!),
      ).toBeVisible();
    }
    for (const section of menuSections.filter(
      (s) => s.titleKey !== "menu.signupLogin",
    )) {
      for (const link of section.links)
        expect(
          screen.getByRole("link", {
            name: link.name || i18n.t(link.nameKey || ""),
          }),
        ).toHaveAttribute("href", link.href);
    }
    expect(screen.getByRole("link", { name: "Awareness hub" })).toHaveAttribute(
      "href",
      "/awareness",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Resources Help me do." }),
    );
    expect(
      screen.queryByRole("link", { name: "Toolkits" }),
    ).not.toBeInTheDocument();
  });
  it("gives Toolkits the same shared NEW flag as DataSense", () => {
    const links = menuSections.flatMap((s) => s.links);
    expect(links.find((l) => l.href === "/toolkits")?.isNew).toBe(true);
    expect(links.find((l) => l.href === "/dashboards")?.isNew).toBe(true);
  });
  it.each(languageOptions.map((l) => l.code))(
    "renders translated group labels and subtitles in %s",
    async (code) => {
      await i18n.changeLanguage(code);
      render(<FooterExperience />);
      for (const key of [
        "experience",
        "understand",
        "do",
        "informed",
        "awarenessHub",
      ])
        expect(
          i18n.exists(`footer.${key}`, { lng: code, fallbackLng: false }),
        ).toBe(true);
      expect(
        screen.getByRole("heading", { name: i18n.t("footer.experience") }),
      ).toBeVisible();
      expect(
        screen.getByRole("button", {
          name: `${i18n.t("menu.resources")} ${i18n.t("footer.do")}`,
        }),
      ).toBeVisible();
      expect(
        screen.getByRole("button", {
          name: `${i18n.t("menu.updates")} ${i18n.t("footer.informed")}`,
        }),
      ).toBeVisible();
    },
  );
});
