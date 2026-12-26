import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

describe("Skeleton", () => {
  it("is hidden from assistive technology", () => {
    const { container } = render(<Skeleton />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe("SkeletonCard", () => {
  it("announces loading once as a status, with the requested number of lines plus a title", () => {
    const { container } = render(<SkeletonCard lines={4} />);
    expect(screen.getByRole("status", { name: "Loading" })).toHaveTextContent("Loading…");
    expect(container.querySelectorAll("[aria-hidden]")).toHaveLength(5);
  });
});

describe("EmptyState", () => {
  it("shows the title, optional description and action", () => {
    render(<EmptyState icon={Inbox} title="Nothing here" description="Add one to start." action={<button>Add</button>} />);
    expect(screen.getByRole("heading", { name: "Nothing here" })).toBeInTheDocument();
    expect(screen.getByText("Add one to start.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("omits the description and action when not given, and hides the icon", () => {
    const { container } = render(<EmptyState icon={Inbox} title="Empty" />);
    expect(container.querySelectorAll("p")).toHaveLength(0);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
