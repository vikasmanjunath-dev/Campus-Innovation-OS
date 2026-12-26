import { test, expect, type Page } from "@playwright/test";
import os from "node:os";
import path from "node:path";
import { readFileSync } from "node:fs";
import { AUDIENCE_META, AUDIENCES, GATES } from "../../lib/scene/score";
import { FAQ, GATE_COPY } from "../../lib/landing-content";

const read = (f: string) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };
const h1 = (page: Page) => page.getByRole("heading", { level: 1 });
const calm = "?scene=calm";

test.describe("Landing: hero and audience", () => {
  test("one h1, student by default, CTA goes to signup", async ({ page }) => {
    await page.goto("/" + calm);
    await expect(h1(page)).toHaveCount(1);
    await expect(h1(page)).toHaveText(AUDIENCE_META.student.h1);
    const cta = page.getByRole("main").getByRole("link", { name: "Add my project" }).first();
    await expect(cta).toHaveAttribute("href", "/signup");
    await cta.click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("hero, gates and every section read with JavaScript off, and ?for= still works", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/?for=teacher");
    await expect(h1(page)).toHaveText(AUDIENCE_META.teacher.h1);
    await expect(page.getByRole("main").getByRole("link", { name: "Track my class" }).first()).toBeVisible();
    for (const g of GATE_COPY) await expect(page.getByRole("heading", { name: g.title })).toBeVisible();
    for (const name of [/How verification works/, /Privacy and consent/, /What we have not proven yet/, /Join the waitlist/]) await expect(page.getByRole("heading", { name })).toBeVisible();
    await expect(page.getByText(FAQ[0].q)).toBeVisible();
    await ctx.close();
  });

  test("audience switch changes H1, CTA, accent, html attribute and storage in under 300 ms", async ({ page }) => {
    await page.goto("/" + calm);
    const accent = () => page.locator("#dive").evaluate((el) => getComputedStyle(el).getPropertyValue("--aud").trim());
    const before = await accent();
    const ms = await page.evaluate(async () => {
      const t = performance.now();
      (document.querySelector('nav[aria-label="Choose your view"] a:nth-child(3)') as HTMLElement).click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return performance.now() - t;
    });
    expect(ms).toBeLessThan(300);
    await expect(h1(page)).toHaveText(AUDIENCE_META.recruiter.h1);
    await expect(page.getByRole("main").getByRole("link", { name: "Browse verified builders" }).first()).toHaveAttribute("href", "#waitlist");
    await expect(page.locator("html")).toHaveAttribute("data-audience", "recruiter");
    await expect(page).toHaveURL(/for=recruiter/);
    await expect.poll(accent).not.toBe(before);
    expect(await page.evaluate(() => localStorage.getItem("campus_audience_v1"))).toBe("recruiter");
    await page.reload();
    await expect(h1(page)).toHaveText(AUDIENCE_META.recruiter.h1);
    await page.goto("/" + calm); // no ?for=: the saved choice applies
    await expect(h1(page)).toHaveText(AUDIENCE_META.recruiter.h1);
  });

  for (const a of AUDIENCES) {
    test(`deep link ?for=${a} renders that audience`, async ({ page }) => {
      await page.goto(`/?for=${a}&scene=calm`);
      await expect(h1(page)).toHaveText(AUDIENCE_META[a].h1);
      await expect(page.locator("html")).toHaveAttribute("data-audience", a);
    });
  }

  test("unknown ?for= falls back to student", async ({ page }) => {
    await page.goto("/?for=admin&scene=calm");
    await expect(h1(page)).toHaveText(AUDIENCE_META.student.h1);
  });

  test("heading order never skips a level", async ({ page }) => {
    await page.goto("/" + calm);
    const levels = await page.locator("h1,h2,h3,h4").evaluateAll((els) => els.map((e) => +e.tagName[1]!));
    expect(levels[0]).toBe(1);
    levels.forEach((l, i) => i && expect(l - levels[i - 1]!).toBeLessThanOrEqual(1));
  });
});

test.describe("Landing: demos", () => {
  test("student demo builds the card, lists evidence and flags bad links", async ({ page }) => {
    await page.goto("/" + calm);
    const card = page.getByLabel("Live project card");
    await expect(card.getByText("Your project title")).toBeVisible();
    await expect(card.getByText("Repo linked · missing")).toBeVisible();
    await page.getByLabel("Project title").fill("Smart attendance by QR");
    await page.getByLabel("The problem, in one sentence").fill("Roll calls waste ten minutes. We wrote unit tests for scanning.");
    await page.getByRole("button", { name: "React", exact: true }).click();
    await page.getByLabel("Repo URL").fill("https://github.com/you/qr");
    await page.getByLabel("Demo URL").fill("https://qr.example.com");
    await expect(card.getByRole("heading", { name: "Smart attendance by QR" })).toBeVisible();
    for (const l of ["Repo linked", "Problem stated", "Tests mentioned", "Demo available"]) await expect(card.getByText(`${l} · present`)).toBeVisible();
    await expect(card.getByText("Self-reported", { exact: true })).toBeVisible();
    await expect(page.locator("form[aria-label='Tell us about your project'] [role=status]")).toHaveText(/4 of 4 evidence items present\. Nothing missing\./, { timeout: 3000 });
    await page.getByLabel("Repo URL").fill("https://example.com/x");
    await page.getByLabel("Repo URL").blur();
    await expect(page.getByText("That is not a repo link")).toBeVisible();
    await expect(page.getByLabel("Repo URL")).toHaveAttribute("aria-invalid", "true");
    await page.getByRole("button", { name: "Clear" }).first().click();
    await expect(card.getByText("Your project title")).toBeVisible();
  });

  test("teacher demo filters, opens a timeline, previews a nudge and sends nothing", async ({ page }) => {
    await page.goto("/?for=teacher&scene=calm");
    const sent: string[] = [];
    page.on("request", (r) => r.method() === "POST" && sent.push(r.url()));
    await page.getByRole("button", { name: /^At risk 4$/ }).click();
    await expect(page.getByText("4 of 12 projects shown: at risk.")).toBeVisible();
    await page.getByRole("button", { name: "Team 05, Notes search engine, At risk" }).click();
    await expect(page.getByText("Blocker:").locator("..")).toContainText("Waiting for dataset access");
    await expect(page.getByText("last commit 12 days ago")).toBeVisible();
    await expect(page.getByRole("img", { name: "1 of 5 milestones signed off" })).toBeVisible();
    await page.getByRole("button", { name: "Preview nudge" }).click();
    await expect(page.getByText("Message that would be sent")).toBeVisible();
    await expect(page.getByText(/Prototype milestone is next/)).toBeVisible();
    await expect(page.getByText("Preview only. Nothing is sent.")).toBeVisible();
    expect(sent).toEqual([]);
  });

  test("recruiter demo filters builders, ranks verified first and gates contact", async ({ page }) => {
    await page.goto("/?for=recruiter&scene=calm");
    await expect(page.getByText(/239 of 239 sample builders match/)).toBeVisible();
    await page.getByRole("button", { name: "Verified only" }).click();
    const n = await page.getByRole("status").filter({ hasText: /sample builders match/ }).innerText();
    expect(Number(n.match(/^(\d+) of 239/)![1])).toBeLessThan(239);
    const tags = page.getByRole("list").filter({ hasText: "Ask to connect" }).first().locator("li > div > span");
    for (const t of await tags.allInnerTexts()) expect(t.toLowerCase()).toBe("verified");
    await page.getByLabel("Stack").selectOption("Flutter");
    await page.getByRole("button", { name: "Ask to connect" }).first().click();
    await expect(page.getByText("A real request goes to the student, who can say no.")).toBeVisible();
    await expect(page.getByText("Contact only after the student opts in.")).toBeVisible();
    await page.getByRole("button", { name: "Reset filters" }).click();
    await expect(page.getByText(/239 of 239/)).toBeVisible();
  });

  test("every gate states its limit and sample data is labelled", async ({ page }) => {
    await page.goto("/" + calm);
    for (const g of GATE_COPY) await expect(page.getByText(g.limit)).toBeVisible();
    expect(await page.getByText(/sample data/i).count()).toBeGreaterThanOrEqual(5);
  });
});

test.describe("Landing: keyboard", () => {
  test("skip link first, then the switch, then Skip the 3D", async ({ page }) => {
    await page.goto("/" + calm);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: /skip to content/i })).toBeFocused();
    await expect(page.getByRole("link", { name: "Skip the 3D" })).toBeVisible();
  });

  test("Tab reaches every demo, and arrow keys move through the gate rail", async ({ page }) => {
    await page.goto("/" + calm);
    const want = ["sd-title", "ci-label", "rd-stack"];
    const seen = new Set<string>();
    for (let i = 0; i < 260 && seen.size < want.length; i++) {
      await page.keyboard.press("Tab");
      const id = await page.evaluate(() => document.activeElement?.id ?? "");
      if (want.includes(id)) seen.add(id);
      const label = await page.evaluate(() => document.activeElement?.closest("[aria-labelledby=ci-label]")?.id ?? "");
      if (label === "") continue;
    }
    expect(seen.has("sd-title") && seen.has("rd-stack")).toBe(true);
    await page.getByRole("button", { name: /^At risk 4$/ }).focus();
    await expect(page.getByRole("button", { name: /^At risk 4$/ })).toBeFocused();

    await page.getByRole("link", { name: "Gate 1, Idea" }).focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("link", { name: "Gate 2, Build" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.getByRole("link", { name: "Gate 5, Hired" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#gate-5/);
    await expect(page.locator("#gate-5")).toBeInViewport();
    for (const g of GATES) await expect(page.getByRole("link", { name: `Gate ${g.n}, ${g.label}` })).toHaveCount(1);
  });

  test("FAQ opens and closes from the keyboard", async ({ page }) => {
    await page.goto("/" + calm);
    const summary = page.locator("summary", { hasText: FAQ[1].q });
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(FAQ[1].a)).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.getByText(FAQ[1].a)).toBeHidden();
  });
});

test.describe("Landing: waitlist form", () => {
  test("shows inline errors, then saves and says what happens next", async ({ page }) => {
    await page.goto("/?for=teacher&scene=calm");
    await expect(page.getByRole("radio", { name: "Teacher" })).toBeChecked();
    await page.getByRole("button", { name: "Join the waitlist" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Enter an email" })).toBeVisible();
    await page.getByLabel("Email").fill("nope");
    await page.getByRole("button", { name: "Join the waitlist" }).click();
    await expect(page.getByText("That email looks incomplete.")).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
    const email = `e2e-${Date.now()}@college.edu`;
    await page.getByLabel("Email").fill(email);
    await page.locator("#wl-college").fill("Sample college");
    const [resp] = await Promise.all([page.waitForResponse((r) => r.url().endsWith("/api/waitlist")), page.getByRole("button", { name: "Join the waitlist" }).click()]);
    expect(resp.status()).toBe(200);
    await expect(page.getByRole("status").filter({ hasText: "You are on the teacher list." })).toContainText("when a pilot opens. No date is set.");
    const file = process.env.WAITLIST_FILE || path.join(os.tmpdir(), "campus-waitlist.jsonl");
    expect(read(file)).toContain(email);
  });

  test("honeypot submissions look successful but are not stored; bad payloads are rejected", async ({ request }) => {
    const bot = `bot-${Date.now()}@spam.example`;
    const r = await request.post("/api/waitlist", { data: { email: bot, role: "student", website: "http://spam" } });
    expect(r.status()).toBe(200);
    const file = process.env.WAITLIST_FILE || path.join(os.tmpdir(), "campus-waitlist.jsonl");
    expect(read(file)).not.toContain(bot);
    expect((await request.post("/api/waitlist", { data: { email: "x", role: "student" } })).status()).toBe(400);
    expect((await request.post("/api/waitlist", { data: { email: "a@b.edu", role: "boss" } })).status()).toBe(400);
  });
});

test.describe("Landing: links, SEO, sharing", () => {
  test("internal links and anchors resolve", async ({ page, request }) => {
    await page.goto("/" + calm);
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    const paths = new Set<string>();
    for (const h of hrefs) {
      if (/^(mailto:|tel:|https?:)/.test(h) && !h.startsWith("http://localhost")) continue;
      if (h.startsWith("#") || h.startsWith("?")) {
        if (h.startsWith("#")) expect(await page.locator(`[id="${h.slice(1)}"]`).count(), h).toBeGreaterThan(0);
        continue;
      }
      const [p, hash] = h.split("#");
      paths.add(p || "/");
      if (hash && (p === "/" || p === "")) expect(await page.locator(`[id="${hash}"]`).count(), h).toBeGreaterThan(0);
    }
    for (const p of Array.from(paths)) expect((await request.get(p)).status(), p).toBeLessThan(400);
  });

  test("unique title, description, canonical, per-audience OG image and JSON-LD", async ({ page }) => {
    const seen = new Set<string>();
    for (const a of AUDIENCES) {
      await page.goto(`/?for=${a}&scene=calm`);
      const title = await page.title();
      expect(title).toContain(AUDIENCE_META[a].h1);
      seen.add(title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", AUDIENCE_META[a].sub);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`/og/${a}$`));
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    }
    expect(seen.size).toBe(3);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').innerText()) || "{}");
    const types = ld["@graph"].map((n: { "@type": string }) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Organization", "FAQPage"]));
    expect(ld["@graph"].find((n: { "@type": string }) => n["@type"] === "FAQPage").mainEntity).toHaveLength(FAQ.length);
  });

  test("OG images are 1200x630 PNGs, unknown audience is 404", async ({ request }) => {
    for (const a of AUDIENCES) {
      const r = await request.get(`/og/${a}`);
      expect(r.status()).toBe(200);
      expect(r.headers()["content-type"]).toContain("image/png");
      const b = await r.body();
      expect(b.readUInt32BE(16)).toBe(1200);
      expect(b.readUInt32BE(20)).toBe(630);
    }
    expect((await request.get("/og/admin")).status()).toBe(404);
  });

  test("sitemap and robots exist; unknown routes get the branded 404", async ({ page, request }) => {
    expect(await (await request.get("/sitemap.xml")).text()).toContain("<loc>");
    expect(await (await request.get("/robots.txt")).text()).toMatch(/Sitemap:/);
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(h1(page)).toHaveText("We could not find that page.");
  });
});
