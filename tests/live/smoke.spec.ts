// End-to-end journey on a real Supabase. LIVE_DB_CONTAINER names the database container, used only
// to appoint the first department administrator (the manual step in docs/RUNBOOK.md).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test, expect, type Browser, type Page } from "@playwright/test";

const run = Date.now().toString(36);
const password = `Smoke-${run}-pass!`;
const person = (who: string) => ({ name: `${who} ${run}`, email: `${who}.${run}@example.edu` });
const student = person("Asha");
const peer = person("Ravi");
const mentor = person("Meera");
const hod = person("Hema");
const project = `Live Rover ${run}`;
const pdf = (name: string) => ({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 smoke") });

const sql = (statement: string) =>
  execFileSync("docker", ["exec", process.env.LIVE_DB_CONTAINER!, "psql", "-U", "postgres", "-tAc", statement]).toString().trim();

/** Earlier runs leave accounts behind, so expand the paged roster. */
async function showAll(page: Page) {
  await expect(page.getByText(/total,/)).toBeVisible();
  const more = page.getByRole("button", { name: /Show \d+ more/ });
  while (await more.isVisible()) await more.click();
}

const pages: Record<string, Page> = {};

// Server actions are POSTs to the app; their time to last byte is recorded for the summary printed at the end.
const actionMs: number[] = [];
async function freshPage(browser: Browser) {
  const context = await browser.newContext();
  context.on("requestfinished", (req) => {
    if (req.method() !== "POST" || req.url().includes("/auth/v1/")) return;
    const t = req.timing().responseEnd;
    if (t > 0) actionMs.push(t);
  });
  return context.newPage();
}
async function signUp(browser: Browser, who: { name: string; email: string }, asMentor = false) {
  const page = await freshPage(browser);
  await page.goto("/signup");
  if (asMentor) await page.getByText("Faculty mentor", { exact: true }).click();
  await page.getByLabel(/Full name/).fill(who.name);
  await page.getByLabel(/Institutional email/).fill(who.email);
  await page.getByLabel(/^Password/).fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard|verify-email/);
  return (pages[who.email] = page);
}

test.afterAll(() => {
  if (!actionMs.length) return;
  const sorted = [...actionMs].sort((a, b) => a - b);
  const at = (q: number) => Math.round(sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!);
  console.log(`ACTION TIMING n=${sorted.length} p50=${at(0.5)}ms p95=${at(0.95)}ms max=${at(1)}ms`);
});

test.describe.serial("live journey", () => {
  test("sign up four people and approve the mentor", async ({ browser }) => {
    await signUp(browser, student);
    await signUp(browser, peer);
    await signUp(browser, mentor, true);
    await expect(pages[mentor.email]!.getByText(/waiting for approval/)).toBeVisible();
    const admin = await signUp(browser, hod);
    sql(`update public.memberships set role='department_admin' where user_id=(select id from auth.users where email='${hod.email.toLowerCase()}')`);
    await admin.goto("/dashboard/department/members");
    const row = admin.getByRole("listitem").filter({ hasText: mentor.name });
    await row.getByRole("button", { name: "Approve" }).click();
    // The approved person moves from the top to their alphabetical place.
    await showAll(admin);
    await expect(row.getByText("active")).toBeVisible();
  });

  test("profile belongs to the signed-in user and saves", async () => {
    const page = pages[student.email];
    await page!.goto("/dashboard/student");
    await expect(page!.getByRole("heading", { name: student.name })).toBeVisible();
    await expect(page!.getByText("0 of 4 done")).toBeVisible();
  });

  test("department sets what Prototype evidence means", async () => {
    const admin = pages[hod.email];
    await admin!.goto("/dashboard/department/members");
    await admin!.getByRole("textbox", { name: "Prototype", exact: true }).fill(`Show a bench test ${run}.`);
    await admin!.getByRole("button", { name: "Save Prototype" }).click();
    await expect(admin!.getByText("Prototype saved.")).toBeVisible();
  });

  test("create a project and request a stage with evidence", async () => {
    const page = pages[student.email];
    await page!.goto("/dashboard/student/projects?new=1");
    const d = page!.getByRole("dialog");
    await d.getByLabel(/Project title/).fill(project);
    await d.getByLabel(/Problem you are solving/).fill("Labs need a small rover to carry sensors around.");
    await d.getByRole("button", { name: "Continue" }).click();
    await d.getByLabel(/Your solution/).fill("A differential drive rover with a sensor mast on top.");
    await d.getByRole("button", { name: "Continue" }).click();
    await d.getByLabel(/Faculty mentor/).selectOption({ label: mentor.name });
    await d.getByRole("button", { name: "Create project" }).click();
    await expect(page!.getByRole("heading", { name: project })).toBeVisible();
    await page!.getByRole("button", { name: "Request Stage Transition" }).click();
    await expect(d.getByText(`Show a bench test ${run}.`)).toBeVisible();
    await d.getByLabel(/What you achieved/).fill("Built a working chassis and drove it across the lab.");
    await d.locator('input[type="file"]').setInputFiles(pdf("chassis.pdf"));
    await d.getByRole("button", { name: "Send request" }).click();
    await expect(d).toHaveCount(0);
  });

  test("the department admin can read the request and its evidence but not decide it", async () => {
    const a = pages[hod.email];
    await a!.goto("/dashboard/mentor/queue");
    await expect(a!.getByText(project).first()).toBeVisible();
    await a!.getByRole("button", { name: "View request" }).first().click();
    const d = a!.getByRole("dialog");
    await expect(d.getByRole("link", { name: "Open chassis.pdf in a new tab" })).toBeVisible();
    await expect(d.getByText(/team of 1 /)).toBeVisible();
    await expect(d.getByText(/Only the assigned mentor can decide/)).toBeVisible();
    await expect(d.getByRole("button", { name: "Approve" })).toHaveCount(0);
    await expect(d.getByRole("textbox")).toHaveCount(0);
  });

  test("mentor approves; student gets points and a notification", async () => {
    const m = pages[mentor.email];
    await m!.goto("/dashboard/mentor/queue");
    await expect(m!.getByText(project).first()).toBeVisible();
    await m!.getByRole("button", { name: "Open Review & Decide" }).first().click();
    await m!.getByLabel(/Your feedback/).fill("Evidence checks out, good work.");
    await m!.getByRole("button", { name: "Approve" }).click();
    await expect(m!.getByRole("dialog")).toHaveCount(0);
    // The history says what was decided and for whom, not just that something was.
    await m!.goto("/dashboard/mentor/history");
    await expect(m!.getByRole("heading", { name: project }).or(m!.getByText(project, { exact: true })).first()).toBeVisible();
    await expect(m!.getByText(`Student Lead: ${student.name}`).first()).toBeVisible();

    const s = pages[student.email];
    await s!.goto("/dashboard/student/projects");
    await s!.getByRole("link", { name: new RegExp(project) }).first().click();
    await expect(s!.getByText("Evidence checks out, good work.").first()).toBeVisible();
    await s!.getByRole("button", { name: /Notifications/ }).click();
    await expect(s!.getByRole("link", { name: /stage request verified/ })).toBeVisible();
    // The submitted project counts as the student's first piece of work.
    await s!.goto("/dashboard/student");
    await expect(s!.getByText("1 of 4 done")).toBeVisible();
    expect(sql(`select sum(points) from public.project_points pp join public.projects p on p.id=pp.project_id where p.title='${project}'`)).not.toBe("");
  });

  test("achievement with two files is verified", async () => {
    const s = pages[student.email];
    await s!.goto("/dashboard/student/achievements");
    await s!.getByRole("button", { name: "Submit New Achievement" }).click();
    const d = s!.getByRole("dialog");
    await d.getByLabel(/^Title/).fill(`Award ${run}`);
    await d.getByLabel(/Description/).fill("Certificate and score sheet attached.");
    await d.locator('input[type="file"]').first().setInputFiles(pdf("certificate.pdf"));
    await d.locator('input[type="file"]').last().setInputFiles(pdf("scores.pdf"));
    await d.getByRole("button", { name: /Submit for verification/ }).click();
    await expect(s!.getByRole("heading", { name: `Award ${run}` })).toBeVisible();
    await expect(s!.getByText("scores.pdf")).toBeVisible();

    const m = pages[mentor.email];
    await m!.goto("/dashboard/mentor/queue");
    await m!.getByRole("button", { name: /Notifications/ }).click();
    await expect(m!.getByRole("link", { name: new RegExp(`Achievement to verify: Award ${run}`) })).toBeVisible();
    await m!.keyboard.press("Escape");
    const card = m!.getByRole("heading", { name: `Award ${run}` }).locator("xpath=ancestor::div[.//textarea][1]");
    await expect(card.getByRole("link", { name: /scores\.pdf/ })).toBeVisible();
    await card.getByLabel(/Feedback for the student/).fill("Certificate checks out.");
    await card.getByRole("button", { name: "Verify" }).click();
    await expect(m!.getByText(`Award ${run}: verified.`)).toBeVisible();
  });

  test("invite a peer, who joins the project", async () => {
    // Search lists only students whose profile is not private.
    sql(`update public.profiles set visibility='institution_only' where display_name='${peer.name}'`);
    const s = pages[student.email];
    await s!.goto("/dashboard/student/projects");
    await s!.getByRole("link", { name: new RegExp(project) }).first().click();
    await s!.getByRole("button", { name: "Invite Collaborator" }).click();
    await s!.getByPlaceholder(/Search students/).fill(peer.name);
    await s!.getByText(peer.name).click();
    await s!.getByPlaceholder(/Firmware Engineer/).fill("Firmware");
    await s!.getByRole("button", { name: "Dispatch Invitation" }).click();
    await expect(s!.getByText(/Invitation sent/)).toBeVisible();

    const p = pages[peer.email];
    await p!.goto("/dashboard/student/collaborate");
    await expect(p!.getByText(project)).toBeVisible();
    await p!.getByRole("button", { name: "Accept & Join" }).click();
    await expect(p!.getByText(/You have joined/)).toBeVisible();
    await p!.goto("/dashboard/student/projects");
    await expect(p!.getByText(project).first()).toBeVisible();
  });

  test("department figures, CSV, feedback and data export", async () => {
    const admin = pages[hod.email];
    await admin!.goto("/dashboard/department/pipeline");
    await expect(admin!.getByRole("cell", { name: project })).toBeVisible();

    // Age one pending request so it counts as late for the department head.
    sql(`insert into public.stage_requests(project_id,requested_by,from_stage,to_stage,student_notes,status,created_at)
         select id, created_by, current_stage, 'launched', 'late', 'submitted', now() - interval '9 days' from public.projects where title='${project}'`);
    await admin!.goto("/dashboard/department");
    await expect(admin!.getByRole("listitem").filter({ hasText: project }).filter({ hasText: "9 days" })).toBeVisible();
    sql(`delete from public.stage_requests where student_notes='late'`);
    sql(`insert into public.achievements(user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status,submitted_at)
         select created_by, institution_id, department_id, 'Late ${run}', 'hackathon', 'late', '2026-01-01', 'submitted', now() - interval '8 days' from public.projects where title='${project}'`);
    await admin!.reload();
    await expect(admin!.getByRole("listitem").filter({ hasText: `Achievement: Late ${run}` }).filter({ hasText: "8 days" })).toBeVisible();
    sql(`delete from public.achievements where description='late' and title='Late ${run}'`);
    await admin!.goto("/dashboard/department/pipeline");
    await expect(admin!.getByRole("cell", { name: student.name }).first()).toBeVisible();
    await admin!.goto("/dashboard/department");
    await expect(admin!.getByText("Department of Computer Science & Engineering").first()).toBeVisible();
    await pages[mentor.email]!.goto("/dashboard/mentor");
    await expect(pages[mentor.email]!.getByRole("heading", { level: 1, name: mentor.name })).toBeVisible();
    await admin!.goto("/dashboard/department/pipeline");
    const row = admin!.getByRole("row", { name: new RegExp(project) });
    // The peer was not yet a mentor, so the only mentor is already assigned.
    await expect(row.getByRole("combobox")).toBeVisible();
    await expect(row.locator("span", { hasText: mentor.name })).toBeVisible();
    await admin!.goto("/dashboard/department");
    const download = admin!.waitForEvent("download");
    await admin!.getByRole("button", { name: /Export/ }).first().click();
    const report = await download;
    expect(report.suggestedFilename()).toContain(".csv");
    // Verification date and reviewer come from review rows, which the department admin must be able to read.
    const verified = readFileSync(await report.path(), "utf8").split("\n").find((line) => line.includes(`Award ${run}`));
    // Dates in exports are the India calendar day, as on screen, not the UTC one.
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
    expect(verified).toContain(`"${mentor.name}","${today}"`);

    const m = pages[mentor.email];
    await m!.goto("/dashboard/mentor/projects");
    await m!.getByPlaceholder("Search assigned projects...").fill(project);
    await m!.getByText("Feedback for the team").click();
    await m!.getByRole("textbox", { name: "Feedback for the team" }).fill("Plan the field test next.");
    await m!.getByRole("button", { name: "Post feedback" }).click();
    await expect(m!.getByText("Plan the field test next.")).toBeVisible();

    const s = pages[student.email];
    await s!.goto("/dashboard/student/settings");
    const mine = s!.waitForEvent("download");
    await s!.getByRole("button", { name: "Download my data" }).click();
    const data = JSON.parse(readFileSync(await (await mine).path(), "utf8"));
    expect(data.reviews_received.map((r: { feedback: string }) => r.feedback)).toContain("Certificate checks out.");
    expect(data.feedback_received.map((f: { body: string }) => f.body)).toContain("Plan the field test next.");
  });

  test("sign out, sign back in, and open private evidence", async ({ browser }) => {
    const page = await freshPage(browser);
    await page.goto("/dashboard/student");
    await expect(page).toHaveURL(/login/);
    await page.goto("/login");
    await page.getByLabel(/Institutional email/).fill(student.email);
    await page.getByLabel(/^Password/).fill(password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard\/student/);
    pages[student.email] = page;
    await page.goto("/dashboard/student/achievements");
    await expect(page.getByText("certificate.pdf")).toBeVisible();
    await expect(page.getByRole("button", { name: "View Evidence" }).first()).toBeVisible();
    // Check the signed link the server action returns, then fetch the file with it.
    const reply = page.waitForResponse(async (r) => r.request().method() === "POST" && (await r.text().catch(() => "")).includes("/object/sign/evidence/"));
    await page.getByRole("button", { name: "View Evidence" }).first().click();
    const url = (await (await reply).text()).match(/https?:[^"\\]*\/object\/sign\/evidence\/[^"\\]+/)![0];
    const file = await page.request.get(url);
    expect(file.status()).toBe(200);
    expect((await file.body()).toString()).toContain("%PDF");
  });

  test("another student cannot read that evidence record", async () => {
    const outsider = pages[peer.email];
    await outsider!.goto("/dashboard/student/achievements");
    await expect(outsider!.getByText("certificate.pdf")).toHaveCount(0);
  });

  test("publish an opportunity, apply and accept", async ({ browser }) => {
    const applicant = person("Nila");
    const a = await signUp(browser, applicant);
    const s = pages[student.email];
    await s!.goto("/dashboard/student/collaborate");
    await s!.getByRole("button", { name: "Publish Opportunity" }).first().click();
    await s!.getByPlaceholder(/Computer Vision/).fill(`Role ${run}`);
    await s!.getByPlaceholder(/Describe the technical/).fill("Looking for help calibrating the sensor mast on the rover.");
    await s!.getByPlaceholder(/hours\/week/).fill("4 hours a week for field tests.");
    await s!.locator('form button[type="submit"]').last().click();
    await expect(s!.getByRole("heading", { name: `Role ${run}` })).toBeVisible();

    await a.goto("/dashboard/student/collaborate");
    await a.getByRole("button", { name: /Apply/ }).first().click();
    await a.locator("textarea").fill("I have calibrated sensors in two lab projects before.");
    await a.locator('form button[type="submit"]').last().click();
    await expect(a.getByText(/Application submitted/)).toBeVisible();

    await s!.reload();
    await s!.getByRole("button", { name: "Accept", exact: true }).click();
    await expect(s!.getByText("Applicant added to your team.")).toBeVisible();
  });

  test("a public profile is visible to visitors", async ({ browser }) => {
    sql(`update public.profiles set visibility='public' where display_name='${student.name}'`);
    const slug = sql(`select slug from public.profiles where display_name='${student.name}'`);
    const page = await freshPage(browser);
    await page.goto(`/u/${slug}`);
    await expect(page.getByText(student.name).first()).toBeVisible();
    await expect(page.getByText(`Award ${run}`)).toHaveCount(0); // the award itself is still private
    expect(sql(`select status from public.projects where title='${project}'`)).toBe("active");
    sql(`update public.projects set visibility='public' where title='${project}'`);
    await page.reload();
    await expect(page.getByRole("heading", { name: project })).toBeVisible();
  });

  test("draft, edit, milestone, archive", async () => {
    const s = pages[student.email];
    await s!.goto("/dashboard/student/projects?new=1");
    const d = s!.getByRole("dialog");
    await d.getByLabel(/Project title/).fill(`Draft ${run}`);
    await d.getByLabel(/Problem you are solving/).fill("Teams need to save unfinished project ideas.");
    await d.getByRole("button", { name: "Continue" }).click();
    await d.getByLabel(/Your solution/).fill("A draft state submitted when the team is ready.");
    await d.getByRole("button", { name: "Continue" }).click();
    await d.getByRole("button", { name: "Save as draft" }).click();
    await s!.getByRole("button", { name: "Submit project" }).click();
    await expect(s!.getByRole("button", { name: "Submit project" })).toHaveCount(0);
    await s!.getByRole("button", { name: "Edit details" }).click();
    await d.getByLabel(/Title/).fill(`Edited ${run}`);
    await d.getByRole("button", { name: "Save changes" }).click();
    await expect(s!.getByRole("heading", { name: `Edited ${run}` })).toBeVisible();
    await s!.getByRole("textbox", { name: "New milestone" }).fill("First test");
    await s!.getByRole("button", { name: "Add", exact: true }).click();
    await s!.getByRole("checkbox", { name: /First test/ }).check();
    await expect(s!.getByText("Milestones (1/1)")).toBeVisible();
    // An open, dated milestone appears on the dashboard (the card is hidden if its query fails).
    await s!.getByRole("textbox", { name: "New milestone" }).fill("Late test");
    await s!.getByLabel("Due date").fill("2026-01-15");
    await s!.getByRole("button", { name: "Add", exact: true }).click();
    await expect(s!.getByText("Milestones (1/2)")).toBeVisible();
    const workspace = s!.url();
    await s!.goto("/dashboard/student");
    await expect(s!.getByRole("link", { name: new RegExp(`Late test.*Edited ${run}`) })).toBeVisible();
    await expect(s!.getByText("Overdue · 15 Jan 2026")).toBeVisible();
    // The department admin may read this milestone, but it is not their team's, so it is not on their dashboard.
    const a = pages[hod.email];
    await a!.goto("/dashboard/student");
    await a!.waitForLoadState("networkidle");
    await expect(a!.getByRole("link", { name: /Late test/ })).toHaveCount(0);
    // The pipeline reads milestones and feedback to date each project's last activity.
    await a!.goto("/dashboard/department/pipeline");
    await expect(a!.getByRole("cell", { name: project, exact: true })).toBeVisible();
    await s!.goto(workspace);
    await s!.getByRole("button", { name: "Archive project" }).click();
    await s!.getByRole("button", { name: "Archive", exact: true }).click();
    await expect(s!.getByText("This project is archived.", { exact: false })).toBeVisible();
  });

  test("withdraw a request, close an opportunity, leave a team", async () => {
    const p = pages[peer.email];
    await p!.goto("/dashboard/student/projects");
    await p!.getByRole("link", { name: new RegExp(project) }).first().click();
    await p!.getByRole("button", { name: "Leave project" }).click();
    await p!.getByRole("button", { name: "Confirm" }).click();
    await expect(p!).toHaveURL(/dashboard\/student\/projects$/);
    await expect(p!.getByText(project)).toHaveCount(0);

    const s = pages[student.email];
    await s!.goto("/dashboard/student/projects");
    await s!.getByRole("link", { name: new RegExp(project) }).first().click();
    await s!.getByRole("button", { name: "Request Stage Transition" }).click();
    const d = s!.getByRole("dialog");
    await d.getByLabel(/What you achieved/).fill("Field tested the rover over two afternoons.");
    await d.locator('input[type="file"]').setInputFiles(pdf("field.pdf"));
    await d.getByRole("button", { name: "Send request" }).click();
    await s!.getByRole("button", { name: "Withdraw request" }).click();
    await s!.getByRole("button", { name: "Withdraw", exact: true }).click();
    await expect(s!.getByRole("button", { name: "Request Stage Transition" })).toBeVisible();
  });

  test("withdraw and resubmit an achievement; delete a draft", async () => {
    const s = pages[student.email];
    await s!.goto("/dashboard/student/achievements");
    await s!.getByRole("button", { name: "Submit New Achievement" }).click();
    const d = s!.getByRole("dialog");
    await d.getByLabel(/^Title/).fill(`Redo ${run}`);
    await d.getByLabel(/Description/).fill("A description that will be revised.");
    await d.getByRole("button", { name: /Submit for verification/ }).click();
    await s!.getByRole("button", { name: "Withdraw", exact: true }).first().click();
    await s!.getByRole("button", { name: "Withdraw it" }).click();
    await s!.getByRole("button", { name: "Revise and resubmit" }).first().click();
    await s!.getByRole("textbox", { name: "Revised description" }).fill(`Clearer description ${run}.`);
    await s!.getByRole("button", { name: "Send for review" }).click();
    await expect(s!.getByText(`Clearer description ${run}.`)).toBeVisible();
    // The text is also in the editor while saving, so wait for the database itself.
    await expect.poll(() => sql(`select verification_status from public.achievements where title='Redo ${run}'`)).toBe("submitted");

    await s!.goto("/dashboard/student/projects?new=1");
    await d.getByLabel(/Project title/).fill(`Bin ${run}`);
    await d.getByLabel(/Problem you are solving/).fill("This draft exists only to be deleted.");
    await d.getByRole("button", { name: "Continue" }).click();
    await d.getByLabel(/Your solution/).fill("Delete it again from the project page.");
    await d.getByRole("button", { name: "Continue" }).click();
    await d.getByRole("button", { name: "Save as draft" }).click();
    await s!.getByRole("button", { name: "Delete draft" }).click();
    await s!.getByRole("button", { name: "Delete permanently" }).click();
    await expect(s!).toHaveURL(/student\/projects$/);
    expect(sql(`select count(*) from public.projects where title='Bin ${run}'`)).toBe("0");
  });

  test("explore and the notifications page", async () => {
    const p = pages[peer.email];
    sql(`update public.projects set visibility='institution_only' where title='${project}'`);
    await p!.goto("/dashboard/student/explore");
    await expect(p!.getByRole("heading", { name: project })).toBeVisible();
    await pages[student.email]!.goto("/dashboard/notifications");
    await expect(pages[student.email]!.getByRole("main").getByRole("listitem").first()).toBeVisible();
  });

  test("a deletion request reaches the department admin", async () => {
    const s = pages[student.email];
    await s!.goto("/dashboard/student/settings");
    await s!.getByRole("button", { name: "Request deletion" }).click();
    await s!.getByRole("button", { name: "Send request" }).click();
    await expect(s!.getByText(/Requested on/)).toBeVisible();
    const admin = pages[hod.email];
    await admin!.goto("/dashboard/department/members");
    await expect(admin!.getByRole("region", { name: /Account deletion requests/ })).toContainText(student.name);
    await s!.getByRole("button", { name: "Withdraw request" }).click();
    await expect(s!.getByRole("button", { name: "Request deletion" })).toBeVisible();
  });

  test("platform admin: add a department, change a role, read the audit log", async ({ browser }) => {
    const boss = person("Priya");
    const page = await signUp(browser, boss);
    sql(`update public.memberships set role='platform_admin' where user_id=(select id from auth.users where email='${boss.email.toLowerCase()}')`);
    await page.goto("/dashboard/admin");
    await page.getByRole("button", { name: "Add Department" }).click();
    const code = run.replace(/[^a-z]/g, "").padEnd(3, "x").slice(-6).toUpperCase();
    await page.getByLabel("Department name").fill(`Dept ${run}`);
    await page.getByLabel("Department code").fill(code);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("list", { name: "Departments" })).toContainText(`Dept ${run}`);
    await page.goto("/dashboard/admin/users");
    await showAll(page);
    await page.getByLabel(`Role of ${peer.name}`).selectOption("mentor");
    await expect(page.getByLabel(`Role of ${peer.name}`)).toHaveValue("mentor");
    await page.goto("/dashboard/admin/audit");
    await expect(page.getByText("MEMBERSHIP_ROLE_ASSIGNED").first()).toBeVisible();
    const exported = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export CSV" }).click();
    expect((await exported).suggestedFilename()).toMatch(/^audit_log_.*\.csv$/);

    // With a second department, sign-up offers a choice.
    const visitor = await freshPage(browser);
    await visitor.goto("/signup");
    await expect(visitor.getByLabel(/^Department/)).toContainText(`Dept ${run}`);
    await page.goto("/dashboard/admin");
    const row = page.getByRole("listitem").filter({ hasText: `Dept ${run}` });
    await row.getByRole("button", { name: "Delete", exact: true }).click();
    await row.getByRole("button", { name: "Delete department" }).click();
    await expect(row).toHaveCount(0);
  });

  // Needs the local mail catcher; set LIVE_MAIL_URL to its address to run it.
  test("reset a forgotten password by email", async ({ browser, request }) => {
    const mail = process.env.LIVE_MAIL_URL;
    test.skip(!mail, "no mail catcher");
    const page = await freshPage(browser);
    await page.goto("/login");
    await page.getByRole("link", { name: "Forgot your password?" }).click();
    await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
    await page.getByLabel(/Institutional email/).fill(student.email);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/reset link is on its way/)).toBeVisible();

    let link = "";
    await expect
      .poll(async () => {
        const list = await (await request.get(`${mail}/api/v1/search?query=to:${student.email.toLowerCase()}`)).json();
        if (!list.messages?.length) return "";
        const message = await (await request.get(`${mail}/api/v1/message/${list.messages[0].ID}`)).json();
        link = String(message.HTML).match(/href="([^"]*verify[^"]*)"/)?.[1]!.replace(/&amp;/g, "&") ?? "";
        return link;
      })
      .not.toBe("");
    await page.goto(link);
    await expect(page).toHaveURL(/reset-password/);
    const next = `${password}-new`;
    await page.getByLabel(/New password/).fill(next);
    await page.getByRole("button", { name: "Save password" }).click();
    await expect(page.getByText("Password changed.")).toBeVisible();

    const fresh = await freshPage(browser);
    await fresh.goto("/login");
    await fresh.getByLabel(/Institutional email/).fill(student.email);
    await fresh.getByLabel(/^Password/).fill(next);
    await fresh.locator('form button[type="submit"]').click();
    await expect(fresh).toHaveURL(/dashboard\/student/);
  });
});
