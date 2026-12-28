import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminPagination } from "./AdminPagination";

describe("shared admin pagination", () => {
  it("hides controls for a single page", () => {
    const { container } = render(
      <AdminPagination
        page={1}
        totalPages={1}
        total={10}
        pageSize={25}
        onPage={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
  it("keeps first, current and last pages and calls the requested page", () => {
    const onPage = vi.fn();
    render(
      <AdminPagination
        page={4}
        totalPages={8}
        total={200}
        pageSize={25}
        onPage={onPage}
      />,
    );
    expect(screen.getByText("76–100 of 200")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onPage).toHaveBeenCalledWith(5);
  });
  it("preserves the partial final-page range and disables Next", () => {
    render(
      <AdminPagination
        page={3}
        totalPages={3}
        total={52}
        pageSize={25}
        onPage={vi.fn()}
      />,
    );
    expect(screen.getByText("51–52 of 52")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});
