import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WatchExperience } from "./WatchExperience";
afterEach(cleanup);
describe("portrait Watch video", () => {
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
    expect(
      screen.getByRole("region", { name: "Watch Cyber response" }),
    ).toContainElement(video);
  });
});
