import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Modal } from "@/components/ui/modal";

function setup(extra: Partial<React.ComponentProps<typeof Modal>> = {}) {
  const onClose = vi.fn();
  render(
    <>
      <button>outside</button>
      <Modal open onClose={onClose} title="Edit thing" description="Details" {...extra}>
        <input aria-label="first" />
        <button>last</button>
      </Modal>
    </>
  );
  return onClose;
}

describe("Modal", () => {
  it("is a labelled modal dialog", () => {
    setup();
    const dialog = screen.getByRole("dialog", { name: "Edit thing" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Details");
  });
  it("closes on Escape", () => {
    const onClose = setup();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
  it("does not close while not dismissible", () => {
    const onClose = setup({ dismissible: false });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });
  it("keeps Tab inside the dialog", () => {
    setup();
    const dialog = screen.getByRole("dialog");
    const last = screen.getByText("last");
    last.focus();
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
