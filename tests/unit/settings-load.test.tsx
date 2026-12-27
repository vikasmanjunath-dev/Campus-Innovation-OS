import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Settings from "@/app/dashboard/student/settings/page";

const { load } = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/components/profiles/export-data", () => ({ ExportData: () => null }));
vi.mock("@/components/profiles/deletion-request", () => ({ DeletionRequest: () => null }));
vi.mock("@/lib/profile/actions", () => ({ getDemoStateAction: load, updateProfileAction: vi.fn(), getMyAchievementsAction: vi.fn(async () => ({ live: true, items: [] })) }));

const saved = { displayName: "Asha Rao", slug: "asha-rao", bio: "", programme: "", studyYear: 2, skills: [], interests: [], visibility: "private", githubUrl: "", linkedinUrl: "", websiteUrl: "" };

describe("settings profile loading", { timeout: 30_000 }, () => {
  beforeEach(() => load.mockReset());

  it("shows no editable form until the saved profile arrives", async () => {
    let release!: (v: unknown) => void;
    load.mockReturnValue(new Promise((r) => (release = r)));
    const { unmount } = render(<Settings />);
    expect(screen.getByLabelText("Loading your profile")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Save Profile/ })).toBeNull();
    unmount();
    release({ profile: null });
  });

  it("fills the form with the saved values", async () => {
    load.mockResolvedValue({ profile: saved, achievements: [] });
    render(<Settings />);
    await waitFor(() => expect(screen.getByDisplayValue("Asha Rao")).toBeTruthy());
  });

  it("offers a retry instead of a blank form when the load fails, then recovers", async () => {
    load.mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce({ profile: saved, achievements: [] });
    render(<Settings />);
    expect((await screen.findByRole("alert")).textContent).toMatch(/could not be loaded/);
    expect(screen.queryByRole("button", { name: /Save Profile/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByDisplayValue("Asha Rao")).toBeTruthy());
  });
});
