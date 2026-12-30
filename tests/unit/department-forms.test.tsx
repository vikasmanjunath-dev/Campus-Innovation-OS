import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AddDepartment } from "@/components/mentor/add-department";
import { DepartmentList } from "@/components/mentor/department-list";

const api = vi.hoisted(() => ({ create: vi.fn(), rename: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/admin/actions", () => ({ createDepartmentAction: api.create, renameDepartmentAction: api.rename, deleteDepartmentAction: vi.fn() }));

describe("department forms", () => {
  it("creates a department once however often Save is pressed", async () => {
    let finish: (v: unknown) => void = () => {};
    api.create.mockReturnValue(new Promise((r) => (finish = r)));
    render(<AddDepartment />);
    fireEvent.click(screen.getByRole("button", { name: /add department/i }));
    fireEvent.change(screen.getByLabelText("Department name"), { target: { value: "Electronics" } });
    const save = screen.getByRole("button", { name: "Save" });
    fireEvent.click(save);
    fireEvent.click(save);
    expect(api.create).toHaveBeenCalledOnce();
    await act(async () => finish({ success: true }));
    expect(screen.getByRole("status").textContent).toBe("Department added.");
  });

  it("drops unsaved changes on cancel", () => {
    render(<DepartmentList departments={[{ id: "d1", name: "Civil", code: "CIV" } as never]} />);
    fireEvent.click(screen.getByRole("button", { name: "Rename Civil" }));
    fireEvent.change(screen.getByLabelText("Department name"), { target: { value: "Oops" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Rename Civil" }));
    expect((screen.getByLabelText("Department name") as HTMLInputElement).value).toBe("Civil");
  });
});
