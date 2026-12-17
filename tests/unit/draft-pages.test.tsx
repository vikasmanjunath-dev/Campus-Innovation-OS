import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import PrivacyPage, { metadata as privacy } from "@/app/privacy/page";
import TermsPage, { metadata as terms } from "@/app/terms/page";

it.each([["privacy", PrivacyPage, privacy], ["terms", TermsPage, terms]] as const)("%s draft: not indexed, not in sitemap, marked draft, one h1, link home", (_n, Page, meta) => {
  expect(meta.robots).toEqual({ index: false, follow: true });
  render(<Page />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByRole("note")).toHaveTextContent(/Draft/);
  expect(screen.getByRole("link", { name: /Back to Campus Innovation OS/ })).toHaveAttribute("href", "/");
  expect(screen.getByRole("main")).toHaveAttribute("id", "main");
});

it("draft legal pages stay out of the sitemap", () => {
  const urls = sitemap().map((e) => new URL(e.url).pathname);
  expect(urls).not.toContain("/terms");
  expect(urls).not.toContain("/privacy");
});
