import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WatchExperience } from "./WatchExperience";
afterEach(cleanup);
describe("portrait Watch video", () => {
  it("does not overlay captions already embedded in the video", () => {
    const { container } = render(
      <WatchExperience
        title="Secure Your Wealth"
        videoUrl="https://example.com/wealth.mp4"
        posterUrl={null}
        body={"Video format: vertical (9:16).\nEnglish captions: embedded."}
      />,
    );
    expect(container.querySelector("track")).toBeNull();
    expect(
      screen.getByText("English captions included in video"),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Download captions" }),
    ).toHaveAttribute("href", "https://example.com/wealth.en.vtt");
  });
  it("retains portrait proportions, controls and captions without autoplay", () => {
    const { container } = render(
      <WatchExperience
        title="Cyber response"
        videoUrl="https://example.com/response.mp4"
        posterUrl={null}
        body="Video format: vertical (9:16)."
      />,
    );
    const video = container.querySelector("video")!;
    expect(video.style.aspectRatio).toBe(String(9 / 16));
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("preload", "none");
    expect(video).not.toHaveAttribute("autoplay");
    expect(video.querySelector("track")).toHaveAttribute(
      "src",
      "https://example.com/response.en.vtt",
    );
    expect(video.querySelector("track")).toHaveAttribute("default");
    expect(
      screen.getByRole("region", { name: "Watch Cyber response" }),
    ).toContainElement(video);
  });
});
