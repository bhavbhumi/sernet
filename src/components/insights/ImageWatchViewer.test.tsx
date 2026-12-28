import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ImageWatchExperience } from "./ImageWatchExperience";

afterEach(cleanup);

describe("infographic viewing controls", () => {
  const props = {
    title: "Cybersecurity infographic",
    imageUrl: "https://example.com/infographic.webp",
  };

  it("starts at fit width and allows a whole-image overview without losing full-size access", () => {
    render(<ImageWatchExperience {...props} />);
    expect(screen.getByRole("button", { name: "Fit width" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("img")).toHaveClass("h-auto", "w-full");
    fireEvent.click(screen.getByRole("button", { name: "Fit whole image" }));
    expect(
      screen.getByRole("button", { name: "Fit whole image" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img")).toHaveClass("object-contain");
    fireEvent.click(screen.getByRole("button", { name: "Fit width" }));
    expect(screen.getByRole("img")).toHaveClass("h-auto");
    expect(
      screen.getByRole("link", { name: "Open full-size image" }),
    ).toHaveAttribute("href", props.imageUrl);
  });

  it("enlarges, bounds zoom between 100 and 400 percent, and resets", () => {
    render(<ImageWatchExperience {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge & zoom" }));
    const viewer = within(screen.getByRole("dialog"));
    expect(viewer.getByRole("status")).toHaveTextContent("100%");
    expect(viewer.getByRole("button", { name: "Zoom out" })).toBeDisabled();
    for (let i = 0; i < 7; i++)
      fireEvent.click(viewer.getByRole("button", { name: "Zoom in" }));
    expect(viewer.getByRole("status")).toHaveTextContent("400%");
    expect(viewer.getByRole("button", { name: "Zoom in" })).toBeDisabled();
    expect(viewer.getByRole("img").parentElement).toHaveStyle({
      width: "400%",
    });
    fireEvent.click(viewer.getByRole("button", { name: "Zoom out" }));
    expect(viewer.getByRole("status")).toHaveTextContent("350%");
    const scroller = viewer.getByRole("region", {
      name: "Scrollable enlarged infographic",
    });
    scroller.scrollLeft = 100;
    scroller.scrollTop = 200;
    fireEvent.click(viewer.getByRole("button", { name: "Reset zoom" }));
    expect(scroller.scrollLeft).toBe(0);
    expect(scroller.scrollTop).toBe(0);
    expect(viewer.getByRole("status")).toHaveTextContent("100%");
    expect(viewer.getByRole("img").parentElement).toHaveStyle({
      width: "100%",
    });
  });
});
