import * as React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WaitingBadge } from "@/components/mentor/waiting-badge";

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

describe("waiting badge", () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date("2027-01-20T12:00:00Z") }));
  afterEach(() => vi.useRealTimers());

  it("counts days and flags work past the review target", () => {
    const { rerender, container } = render(<WaitingBadge since={ago(0)} />);
    expect(screen.getByText("Submitted today")).toBeInTheDocument();
    rerender(<WaitingBadge since={ago(1)} />);
    expect(screen.getByText("Waiting 1 day")).toBeInTheDocument();
    rerender(<WaitingBadge since={ago(8)} />);
    expect(screen.getByText("Overdue · Waiting 8 days")).toBeInTheDocument();
    rerender(<WaitingBadge since={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
