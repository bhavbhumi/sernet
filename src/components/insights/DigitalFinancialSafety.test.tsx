import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ArticleBodyRenderer } from "@/components/shared/ArticleBodyRenderer";
import {
  DigitalFinancialSafetyChecklist,
  SAFETY_CHECKLIST_MARKER,
} from "./DigitalFinancialSafety";

afterEach(cleanup);

describe("digital financial safety checklist", () => {
  it("counts all sixteen habits once and supports unchecking", () => {
    render(<DigitalFinancialSafetyChecklist />);
    const items = screen.getAllByRole("checkbox");
    expect(items).toHaveLength(16);
    for (const item of items) fireEvent.click(item);
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "16");
    fireEvent.click(
      screen.getByLabelText("Never disclose OTPs, PINs, passwords or CVVs."),
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "15");
  });
  it("resets all choices and starts a new open page with none selected", () => {
    const view = render(<DigitalFinancialSafetyChecklist />);
    fireEvent.click(
      screen.getByLabelText("Enable SMS and email transaction alerts."),
    );
    fireEvent.click(screen.getByRole("button", { name: "Reset checklist" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
    expect(
      screen
        .getAllByRole("checkbox")
        .every((item) => !(item as HTMLInputElement).checked),
    ).toBe(true);
    fireEvent.click(
      screen.getByLabelText("Enable SMS and email transaction alerts."),
    );
    view.unmount();
    render(<DigitalFinancialSafetyChecklist />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
  });
  it("renders the checklist within saved article content without losing adjacent paragraphs", () => {
    render(
      <ArticleBodyRenderer
        body={`## Protect your money\n\nBefore the checklist.\n${SAFETY_CHECKLIST_MARKER}\nAfter the checklist.`}
      />,
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(16);
    expect(screen.getByText("Before the checklist.")).toBeInTheDocument();
    expect(screen.getByText("After the checklist.")).toBeInTheDocument();
  });
});
