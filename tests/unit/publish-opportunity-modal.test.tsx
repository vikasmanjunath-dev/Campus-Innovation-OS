import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PublishOpportunityModal } from "@/components/collaboration/publish-opportunity-modal";

const api = vi.hoisted(() => ({ publish: vi.fn() }));
vi.mock("@/lib/collaboration/actions", () => ({ publishOpportunityAction: api.publish }));

const onSuccess = vi.fn();
const set = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const open = (projects = [{ id: "p1", title: "Pump controller" }]) => {
  render(<PublishOpportunityModal projectOptions={projects} onCancel={vi.fn()} onSuccess={onSuccess} />);
  set(/role title/i, "  Embedded engineer  ");
  set(/description/i, "Write the firmware that reads the soil sensors and drives the pump.");
  set(/weekly contribution/i, "4-6 hours a week for 6 weeks");
};
const publish = () => act(async () => { fireEvent.submit(document.querySelector("form")!); });

beforeEach(() => {
  api.publish.mockReset().mockResolvedValue({ success: true });
  onSuccess.mockClear();
});

describe("publishing an opening", () => {
  it("includes a skill that was typed but not yet added", async () => {
    open();
    set(/required skills/i, "  LoRaWAN ");
    await publish();
    expect(api.publish.mock.calls[0]![0].requiredSkills).toEqual(["Next.js", "TypeScript", "LoRaWAN"]);
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it("lets the number of places be cleared and retyped", async () => {
    open();
    const spots = screen.getByLabelText(/spots/i) as HTMLInputElement;
    set(/spots/i, "");
    expect(spots.value).toBe("");
    set(/spots/i, "3");
    await publish();
    expect(api.publish.mock.calls[0]![0]).toMatchObject({ spotsAvailable: 3, title: "Embedded engineer", projectId: "p1" });
  });

  it("asks for a project before sending", async () => {
    open([]);
    await publish();
    expect(api.publish).not.toHaveBeenCalled();
    expect(screen.getByText(/create a project first/i)).toBeTruthy();
  });

  it("needs at least one skill", async () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Remove Next.js" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove TypeScript" }));
    await publish();
    expect(api.publish).not.toHaveBeenCalled();
    expect(screen.getByText(/at least one required skill/i)).toBeTruthy();
  });

  it("shows a refusal and can be sent again", async () => {
    api.publish.mockResolvedValueOnce({ success: false, error: "Daily limit reached." });
    open();
    await publish();
    expect(screen.getByText("Daily limit reached.")).toBeTruthy();
    expect(onSuccess).not.toHaveBeenCalled();
    await publish();
    expect(onSuccess).toHaveBeenCalledOnce();
  });
});
