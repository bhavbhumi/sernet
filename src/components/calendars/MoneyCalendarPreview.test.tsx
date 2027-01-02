import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { moneyCalendars } from "@/lib/moneyCalendars";
import { MoneyCalendarPreview } from "./MoneyCalendarPreview";

afterEach(cleanup);

describe("Money Calendar preview", () => {
  it("opens the zoom viewer, bounds zoom and resets the scroll position", () => {
    const calendar = moneyCalendars[0]!;
    const track = vi.fn();
    window.__lovableEvents = { track };
    render(<MoneyCalendarPreview calendar={calendar} />);

    fireEvent.click(screen.getByRole("button", { name: "Enlarge & zoom" }));
    expect(track).toHaveBeenCalledWith(
      "project.money_calendar_preview_clicked",
      {
        calendar_slug: calendar.slug,
        year: 2027,
        calendar_type: "annual",
      },
    );
    const viewer = within(screen.getByRole("dialog"));
    expect(viewer.getByRole("status")).toHaveTextContent("100%");
    expect(viewer.getByRole("button", { name: "Zoom out" })).toBeDisabled();
    for (let i = 0; i < 7; i++) {
      fireEvent.click(viewer.getByRole("button", { name: "Zoom in" }));
    }
    expect(viewer.getByRole("status")).toHaveTextContent("400%");
    expect(viewer.getByRole("button", { name: "Zoom in" })).toBeDisabled();

    const scroller = viewer.getByRole("region", {
      name: "Scrollable enlarged money calendar",
    });
    scroller.scrollLeft = 100;
    scroller.scrollTop = 200;
    fireEvent.click(viewer.getByRole("button", { name: "Reset zoom" }));
    expect(scroller.scrollLeft).toBe(0);
    expect(scroller.scrollTop).toBe(0);
    expect(viewer.getByRole("status")).toHaveTextContent("100%");
    delete window.__lovableEvents;
  });
});
