import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AchievementModal } from "@/components/profiles/achievement-modal";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/lib/profile/actions", () => ({ submitAchievementAction: vi.fn() }));

describe("the achievement date", () => {
  afterEach(() => vi.useRealTimers());

  it("allows today in India before the UTC day has caught up", () => {
    // 01:30 on 15 December in India, still 14 December in UTC.
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-14T20:00:00Z") });
    render(<AchievementModal onSuccess={vi.fn()} onCancel={vi.fn()} />);
    const input = document.querySelector<HTMLInputElement>('input[type="date"]')!;
    expect(input.max).toBe("2026-12-15");
    expect(input.value).toBe("2026-12-15");
  });
});
