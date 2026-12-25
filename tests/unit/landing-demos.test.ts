import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";
import { CHECKS, EMPTY_INPUT, evidenceOf, isRepoUrl, summary, urlError } from "@/lib/landing/student-evidence";
import { CLASS, counts, nudgeText, statusOf } from "@/lib/landing/class-sample";
import { WaitlistSchema, _resetRateLimit, rateLimited, saveSignup } from "@/lib/waitlist";
import { CLAIMS, FAQ, GATE_COPY, NOT_PROVEN } from "@/lib/landing-content";

describe("student evidence", () => {
  it("starts with everything missing and scores nothing", () => {
    expect(Object.values(evidenceOf(EMPTY_INPUT)).every((v) => v === false)).toBe(true);
    expect(summary(EMPTY_INPUT)).toMatch(/^0 of 4 evidence items present\. Missing: Repo linked/);
  });
  it("checks each item on its own rule", () => {
    const e = evidenceOf({ title: "QR attendance", problem: "Roll calls waste ten minutes. We added unit tests.", stacks: [], repo: "https://github.com/you/qr", demo: "https://qr.example.com" });
    expect(e).toEqual({ repo: true, problem: true, tests: true, demo: true });
    expect(summary({ title: "x", problem: "short", stacks: ["Jest"], repo: "", demo: "" })).toMatch(/1 of 4.*Missing: Repo linked, Problem stated, Demo available/);
  });
  it("accepts only real repo hosts with owner and name", () => {
    expect(isRepoUrl("https://github.com/you/repo")).toBe(true);
    expect(isRepoUrl("https://www.gitlab.com/a/b/c")).toBe(true);
    expect(isRepoUrl("https://github.com/you")).toBe(false);
    expect(isRepoUrl("https://example.com/a/b")).toBe(false);
    expect(isRepoUrl("not a url")).toBe(false);
  });
  it("shows an inline error only for non-empty bad input", () => {
    expect(urlError("repo", "")).toBeNull();
    expect(urlError("repo", "hello")).toMatch(/not a repo link/);
    expect(urlError("demo", "hello")).toMatch(/not a web link/);
    expect(urlError("demo", "https://a.example.com")).toBeNull();
  });
  it("checklist labels match the brief", () => {
    expect(CHECKS.map((c) => c.label)).toEqual(["Repo linked", "Problem stated", "Tests mentioned", "Demo available"]);
  });
});

describe("teacher class", () => {
  it("has 12 projects across all three statuses", () => {
    expect(CLASS).toHaveLength(12);
    const c = counts();
    expect(c["on-track"] + c["at-risk"] + c.done).toBe(12);
    expect(c["on-track"]).toBeGreaterThan(0);
    expect(c["at-risk"]).toBeGreaterThan(0);
    expect(c.done).toBeGreaterThan(0);
  });
  it("derives status from milestones, commit age and blockers", () => {
    expect(statusOf({ id: 0, title: "t", done: 5, lastCommitDays: 30, blocker: "x" })).toBe("done");
    expect(statusOf({ id: 0, title: "t", done: 2, lastCommitDays: 7, blocker: null })).toBe("at-risk");
    expect(statusOf({ id: 0, title: "t", done: 2, lastCommitDays: 1, blocker: "stuck" })).toBe("at-risk");
    expect(statusOf({ id: 0, title: "t", done: 2, lastCommitDays: 1, blocker: null })).toBe("on-track");
  });
  it("nudge text names the next milestone and keeps sentences short", () => {
    const t = nudgeText(CLASS[2]!);
    expect(t).toContain("Review 1");
    expect(t).toContain("9 days ago");
    for (const s of t.split(/(?<=[.?])\s/)) expect(s.split(/\s+/).length).toBeLessThanOrEqual(18);
  });
});

describe("landing copy rules", () => {
  const sentences = (s: string) => s.split(/(?<=[.?!])\s+/);
  it("keeps every sentence at 18 words or fewer and avoids banned words", () => {
    const all = [...GATE_COPY.flatMap((g) => [g.text, g.limit]), ...FAQ.flatMap((f) => [f.q, f.a]), ...NOT_PROVEN.items.flatMap((i) => [i.status, i.closes])];
    for (const t of all) {
      for (const s of sentences(t)) expect(s.split(/\s+/).length, s).toBeLessThanOrEqual(18);
      expect(t).not.toMatch(/revolutionary|seamless|cutting-edge|game-changing/i);
    }
  });
  it("answers the two named objections", () => {
    expect(FAQ.map((f) => f.q)).toEqual(expect.arrayContaining(["Will recruiters see my unfinished work?", "Can a teacher grade by this?"]));
  });
  it("states zero users and the verification limit", () => {
    expect(CLAIMS.find((c) => c.id === "users")?.value).toBe("0");
    expect(FAQ.find((f) => /Verified/.test(f.q))?.a).toContain("not code quality");
  });
});

describe("waitlist", () => {
  beforeEach(() => {
    _resetRateLimit();
    process.env.WAITLIST_FILE = path.join(mkdtempSync(path.join(tmpdir(), "wl-")), "list.jsonl");
  });
  it("validates email and role, normalises case", () => {
    expect(WaitlistSchema.safeParse({ email: "A@B.EDU", role: "student" }).data?.email).toBe("a@b.edu");
    expect(WaitlistSchema.safeParse({ email: "nope", role: "student" }).success).toBe(false);
    expect(WaitlistSchema.safeParse({ email: "a@b.edu", role: "admin" }).success).toBe(false);
  });
  it("saves once and reports duplicates", async () => {
    expect(await saveSignup({ email: "a@b.edu", role: "teacher", college: "X" })).toBe("saved");
    expect(await saveSignup({ email: "a@b.edu", role: "teacher" })).toBe("duplicate");
    expect(await saveSignup({ email: "a@b.edu", role: "student" })).toBe("saved");
    const lines = readFileSync(process.env.WAITLIST_FILE!, "utf8").trim().split("\n");
    expect(lines).toHaveLength(2);
  });
  it("rate-limits the sixth try inside the window", () => {
    for (let i = 0; i < 5; i++) expect(rateLimited("ip", 1000 + i)).toBe(false);
    expect(rateLimited("ip", 2000)).toBe(true);
    expect(rateLimited("ip", 1000 + 700_000)).toBe(false);
  });
});
