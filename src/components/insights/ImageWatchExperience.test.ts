import { describe, expect, it } from "vitest";
import { imageWatchBody } from "./ImageWatchExperience";

describe("Watch image body presentation", () => {
  const image = "https://example.com/infographic.png";

  it("removes the featured inline image while keeping source notes and the full-resolution link", () => {
    const body = `## At a glance\n\n![Funding infographic](${image})\n\n[Open the full-resolution infographic](${image})\n\n## Sources\n\nDated evidence and disclaimer.`;
    const displayed = imageWatchBody(body, image);
    expect(displayed).not.toContain("![Funding infographic]");
    expect(displayed).toContain(
      `[Open the full-resolution infographic](${image})`,
    );
    expect(displayed).toContain("## At a glance");
    expect(displayed).toContain("## Sources\n\nDated evidence and disclaimer.");
    expect(body).toContain(`![Funding infographic](${image})`);
  });

  it("preserves other article images and all ordinary text", () => {
    const body = `## Context\n\nExplanation.\n\n![Chart](https://example.com/chart.png)`;
    expect(imageWatchBody(body, image)).toBe(body);
  });

  it("handles featured images in imported HTML without dropping surrounding content", () => {
    const body = `<h2>Sources</h2><p>Evidence.</p><p><img src="${image}" alt="Funding infographic"></p><p>Disclaimer.</p>`;
    const displayed = imageWatchBody(body, image);
    expect(displayed).not.toContain("![Funding infographic]");
    expect(displayed).toContain("Evidence.");
    expect(displayed).toContain("Disclaimer.");
  });
});
