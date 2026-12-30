import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileEditor } from "@/components/profiles/profile-editor";

const api = vi.hoisted(() => ({ update: vi.fn(), achievements: vi.fn(async () => ({ live: true, items: [] })) }));
vi.mock("@/lib/profile/actions", () => ({ updateProfileAction: api.update, getMyAchievementsAction: api.achievements }));

const profile = {
  displayName: "Asha K", slug: "asha-k", bio: "I build sensor hardware.", programme: "ECE", studyYear: 3,
  skills: ["IoT"], interests: [], visibility: "private" as const, githubUrl: "", linkedinUrl: "", websiteUrl: "",
};
const save = () => act(async () => { fireEvent.submit(document.querySelector("form")!); });

// Braces matter: a function returned from beforeEach is run by Vitest as a cleanup.
beforeEach(() => {
  api.update.mockReset().mockResolvedValue({ success: true });
});

describe("profile editor", () => {
  it("saves a skill and an interest that were typed but not added", async () => {
    render(<ProfileEditor initialProfile={profile} />);
    fireEvent.change(screen.getByPlaceholderText(/type skill/i), { target: { value: " LoRa " } });
    fireEvent.change(screen.getByLabelText("Add an interest"), { target: { value: "Robotics" } });
    await save();
    expect(api.update.mock.calls[0]![0]).toMatchObject({ skills: ["IoT", "LoRa"], interests: ["Robotics"] });
    expect(screen.getByText("Profile updated successfully.")).toBeTruthy();
  });

  it("shows why a save was refused and keeps the entries", async () => {
    api.update.mockResolvedValue({ success: false, error: "That profile address is taken." });
    render(<ProfileEditor initialProfile={profile} />);
    await save();
    expect(screen.getByText("That profile address is taken.")).toBeTruthy();
    expect(screen.getByText("IoT")).toBeTruthy();
  });

  it("says so and frees the button when the save request itself fails", async () => {
    api.update.mockImplementation(async () => {
      throw new Error("offline");
    });
    render(<ProfileEditor initialProfile={profile} />);
    await save();
    expect(screen.getByText("An unexpected error occurred.")).toBeTruthy();
    expect((screen.getByRole("button", { name: /save/i }) as HTMLButtonElement).disabled).toBe(false);
  });
});
