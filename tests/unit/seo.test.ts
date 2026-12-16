import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

describe("sitemap and robots", () => {
  const urls = sitemap().map((e) => new URL(e.url).pathname);
  const rule = (robots().rules as { disallow: string[] }[])[0];

  it("lists the public pages and the three audience pages once", () => {
    for (const p of ["/", "/for/student", "/for/teacher", "/for/recruiter", "/login", "/signup", "/privacy", "/terms"]) expect(urls).toContain(p);
    expect(new Set(urls).size).toBe(urls.length);
  });
  it("never lists a private route", () => {
    expect(urls.filter((p) => /^\/(dashboard|auth|api)\b/.test(p))).toEqual([]);
  });
  it("tells crawlers to skip private areas and where the sitemap is", () => {
    expect(rule.disallow).toEqual(expect.arrayContaining(["/dashboard/", "/auth/", "/api/"]));
    expect(robots().sitemap).toMatch(/\/sitemap\.xml$/);
  });
});
