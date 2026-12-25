import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

let since: string | null = "2026-12-01";
let reply: { success: boolean; error?: string } = { success: true };
vi.mock("@/lib/profile/deletion", () => ({
  getMyDeletionRequestAction: async () => since,
  setDeletionRequestAction: async () => {
    if (reply.success) since = null;
    return reply;
  },
}));

import { DeletionRequest } from "@/components/profiles/deletion-request";

beforeEach(() => {
  since = "2026-12-01";
  reply = { success: true };
});

describe("DeletionRequest", () => {
  it("returns to the request button after withdrawing", async () => {
    render(<DeletionRequest />);
    fireEvent.click(await screen.findByRole("button", { name: "Withdraw request" }));
    expect(await screen.findByRole("button", { name: "Request deletion" })).toBeInTheDocument();
  });

  it("explains a refused withdrawal and keeps the request", async () => {
    reply = { success: false, error: "Could not save your request." };
    render(<DeletionRequest />);
    fireEvent.click(await screen.findByRole("button", { name: "Withdraw request" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save your request.");
    expect(screen.getByRole("button", { name: "Withdraw request" })).toBeInTheDocument();
  });
});
