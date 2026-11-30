import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AddDepartment } from "@/components/mentor/add-department";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/admin/actions", () => ({ createDepartmentAction: vi.fn().mockRejectedValue(new Error("offline")) }));

describe("a save that cannot reach the server", () => {
  it("says so next to the form instead of failing silently", async () => {
    render(<AddDepartment />);
    fireEvent.click(screen.getByRole("button", { name: /add department/i }));
    fireEvent.submit(document.querySelector("form")!);
    expect(await screen.findByText(/could not reach the server/i)).toBeTruthy();
  });
});
