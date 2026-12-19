import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useShowMore } from "@/components/ui/show-more";

function List({ n, size }: { n: number; size?: number }) {
  const { visible, more } = useShowMore(Array.from({ length: n }, (_, i) => i), size);
  return (
    <div>
      <ul>{visible.map((v) => <li key={v}>{v}</li>)}</ul>
      {more}
    </div>
  );
}

describe("useShowMore", () => {
  it("shows one page and a button naming how many more will appear", () => {
    render(<List n={50} size={20} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(20);
    expect(screen.getByRole("button", { name: "Show 20 more" })).toBeInTheDocument();
  });

  it("reveals a page per click and names the smaller final page", () => {
    render(<List n={50} size={20} />);
    fireEvent.click(screen.getByRole("button", { name: "Show 20 more" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(40);
    expect(screen.getByRole("button", { name: "Show 10 more" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show 10 more" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(50);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows no button when everything fits, including an exact page", () => {
    const { rerender } = render(<List n={5} size={20} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<List n={20} size={20} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("handles an empty list", () => {
    render(<List n={0} />);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
