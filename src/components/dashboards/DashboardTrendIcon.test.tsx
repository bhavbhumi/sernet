import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DashboardTrendIcon } from "./DashboardPrimitives";

afterEach(cleanup);

function renderedPath(value: number) {
  const { container } = render(<DashboardTrendIcon value={value} />);
  const svg = container.querySelector("svg");
  expect(svg).not.toBeNull();
  expect(svg?.getAttribute("aria-hidden")).toBe("true");
  return svg?.querySelector("path")?.getAttribute("d");
}

describe("DashboardTrendIcon", () => {
  it("draws a solid up triangle for a positive comparison", () => {
    expect(renderedPath(1)).toBe("M6 1.5 11 10.5H1Z");
  });

  it("draws a solid down triangle for a negative comparison", () => {
    expect(renderedPath(-1)).toBe("M6 10.5 1 1.5h10Z");
  });

  it("draws a flat bar for an unchanged comparison", () => {
    expect(renderedPath(0)).toBe("M2 5h8v2H2Z");
  });
});
