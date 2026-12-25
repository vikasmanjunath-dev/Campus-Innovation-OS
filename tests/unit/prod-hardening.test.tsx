import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import GlobalError from "@/app/global-error";
import LoginPage from "@/app/(auth)/login/page";
import { CardTitle } from "@/components/ui/card";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/lib/auth/actions", () => ({ signInAction: vi.fn() }));

describe("root error page", () => {
  it("offers a retry and shows the reference", () => {
    const reset = vi.fn();
    render(<GlobalError error={Object.assign(new Error("x"), { digest: "abc123" })} reset={reset} />, { container: document.documentElement });
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText(/abc123/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(reset).toHaveBeenCalledOnce();
  });
});

describe("heading order", () => {
  it("a card title is an h2, so a page's h1 is followed by no skipped level", () => {
    render(<CardTitle>Title</CardTitle>);
    expect(screen.getByRole("heading", { name: "Title", level: 2 })).toBeTruthy();
  });
});

describe("sign in", () => {
  it("renders the form on the first pass, with no loading skeleton that later changes height", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText(/institutional email/i)).toBeTruthy();
    expect(screen.queryByRole("status", { name: /loading sign in/i })).toBeNull();
  });
});

describe("files crawlers and browsers ask for", () => {
  it("favicon.ico is a real icon, so /favicon.ico is not a 404", () => {
    const ico = readFileSync("app/favicon.ico");
    expect([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([0, 1, 1]); // icon, one image
    expect(ico.subarray(22, 26).toString("hex")).toBe("89504e47"); // PNG inside
  });

  it("security.txt names a contact and an expiry in the future", () => {
    const txt = readFileSync("public/.well-known/security.txt", "utf8");
    expect(txt).toMatch(/^Contact: https:\/\//m);
    const expires = txt.match(/^Expires: (.+)$/m)?.[1];
    expect(Date.parse(expires!)).toBeGreaterThan(Date.now());
  });
});
