import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WaitlistForm } from "@/components/landing/waitlist-form";

const submit = (email: string) => {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.click(screen.getByRole("button", { name: "Join the waitlist" }));
};
const answer = (status: number, body: object) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

afterEach(() => vi.unstubAllGlobals());

describe("waitlist form", () => {
  it("does not send an empty or malformed address", () => {
    const spy = vi.fn();
    vi.stubGlobal("fetch", spy);
    render(<WaitlistForm />);
    submit("not-an-email");
    expect(screen.getByLabelText("Email").getAttribute("aria-invalid")).toBe("true");
    expect(spy).not.toHaveBeenCalled();
  });

  it("confirms only after the server accepts", async () => {
    answer(200, { ok: true });
    render(<WaitlistForm />);
    submit("a@college.edu");
    expect(await screen.findByRole("status")).toBeTruthy();
    expect(screen.queryByRole("form", { name: "Join the waitlist" })).toBeNull();
  });

  it("shows the server's refusal and keeps what was typed", async () => {
    answer(429, { ok: false, error: "Too many tries." });
    render(<WaitlistForm />);
    submit("a@college.edu");
    expect(await screen.findByText("Too many tries.")).toBeTruthy();
    expect((screen.getByLabelText("Email") as HTMLInputElement).value).toBe("a@college.edu");
  });

  it("says so when the network fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("offline"))));
    render(<WaitlistForm />);
    submit("a@college.edu");
    await vi.waitFor(() => expect(screen.getAllByRole("alert").some((a) => a.textContent)).toBe(true));
  });
});
