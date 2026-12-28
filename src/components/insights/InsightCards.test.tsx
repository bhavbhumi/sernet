import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AnchorHTMLAttributes } from "react";
import { InsightArticleCard, InsightCollectionCard } from "./InsightCards";
import type { InsightsPost } from "@/lib/insightsPosts";

vi.mock("@/lib/router-compat", () => ({
  Link: ({
    to,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props} />
  ),
}));
afterEach(cleanup);

const post: InsightsPost = {
  id: "primary",
  title: "One investor story",
  excerpt: "An explanation.",
  category: "Markets",
  sub_category: "Outlook",
  tags: [],
  post_type: "Macro & Markets",
  content_type: "article",
  thumbnail_url: "https://example.com/cover.webp",
  media_url: null,
  media_kind: "text",
  is_featured: false,
  item_date: null,
  published_at: null,
  updated_at: null,
  read_time: null,
  collection_id: null,
  collection_part: null,
  collection: null,
};
const companion = {
  id: "graphic",
  title: "Companion infographic",
  content_type: "article",
  media_kind: "image",
};

describe("format-aware story cards", () => {
  it("shows one story with distinct article and infographic actions and original destinations", () => {
    render(<InsightArticleCard post={{ ...post, companions: [companion] }} />);
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("link", { name: "Read article: One investor story" }),
    ).toHaveAttribute("href", "/insights/articles/primary");
    expect(
      screen.getByRole("link", {
        name: "View infographic: Companion infographic",
      }),
    ).toHaveAttribute("href", "/insights/articles/graphic");
    expect(screen.queryByText("Watch video")).not.toBeInTheDocument();
  });
  it("keeps standalone image content independent without inventing a Read action", () => {
    render(<InsightArticleCard post={{ ...post, media_kind: "image" }} />);
    expect(
      screen.getByRole("link", {
        name: "View infographic: One investor story",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Read article")).not.toBeInTheDocument();
  });
  it("retains Watch-only actions and a Watch destination when filtered", () => {
    render(
      <InsightArticleCard
        post={{ ...post, companions: [companion] }}
        activeFormat="Watch"
      />,
    );
    expect(screen.queryByText("Read article")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "One investor story" }).closest("a"),
    ).toHaveAttribute("href", "/insights/articles/graphic");
    expect(
      screen.getByRole("link", {
        name: "View infographic: Companion infographic",
      }),
    ).toBeInTheDocument();
  });
  it("shows only formats available in a published parent", () => {
    render(
      <InsightCollectionCard
        collection={{
          id: "course",
          slug: "learning",
          title: "Learning",
          description: "Guided lessons",
          kind: "course",
          post_type: null,
          category: null,
          sub_category: null,
          cover_url: null,
          format: "Mixed",
          availableFormats: ["Read", "Watch"],
          parts: 2,
        }}
      />,
    );
    expect(screen.getByText("Read")).toBeInTheDocument();
    expect(screen.getByText("Watch")).toBeInTheDocument();
    expect(screen.queryByText("Listen")).not.toBeInTheDocument();
  });
  it("keeps four available choices on one compact action row with descriptive names", () => {
    render(
      <InsightArticleCard
        post={{
          ...post,
          companions: [
            companion,
            {
              id: "video",
              title: "Video edition",
              content_type: "article",
              media_kind: "video",
            },
            {
              id: "audio",
              title: "Podcast edition",
              content_type: "article",
              media_kind: "audio",
            },
          ],
        }}
      />,
    );
    const actions = screen.getByRole("navigation", {
      name: "Available story formats",
    });
    expect(actions.querySelectorAll("a")).toHaveLength(4);
    expect(
      screen.getByRole("link", { name: "Listen podcast: Podcast edition" }),
    ).toHaveAttribute("href", "/insights/articles/audio");
    expect(actions.textContent).toBe("ReadInfographicVideoPodcast");
    for (const link of actions.querySelectorAll("a"))
      expect(link).toHaveAttribute("aria-label");
  });
});
