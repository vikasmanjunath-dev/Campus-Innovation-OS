// Timing at 5,000 projects on a local, throwaway Supabase. Run alone:
//   LIVE_PERF=1 LIVE_DB_CONTAINER=<db container> npx playwright test -c playwright.live.config.ts perf
import { execFileSync } from "node:child_process";
import { test, expect } from "@playwright/test";

const run = Date.now().toString(36);
const email = `perf.${run}@example.edu`;
const tag = `perf-${run}`;
const sql = (statement: string) =>
  execFileSync("docker", ["exec", process.env.LIVE_DB_CONTAINER!, "psql", "-U", "postgres", "-tAc", statement]).toString().trim();

test("pages with 5,000 department projects", async ({ page }) => {
  test.skip(!process.env.LIVE_PERF, "set LIVE_PERF=1");
  test.setTimeout(300_000);
  await page.goto("/signup");
  await page.getByLabel(/Full name/).fill(`Perf ${run}`);
  await page.getByLabel(/Institutional email/).fill(email);
  await page.getByLabel(/^Password/).fill(`Perf-${run}-pass!`);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard|verify-email/);
  const id = sql(`select id from auth.users where email='${email}'`);
  sql(`update public.memberships set role='department_admin', status='active' where user_id='${id}'`);
  sql(`insert into public.projects(institution_id,department_id,created_by,title,problem_statement,solution_description,status,current_stage)
       select m.institution_id, m.department_id, '${id}', '${tag} '||g, 'p', 's', 'active',
              (array['idea','prototype','validation','pilot','launched'])[1 + g % 5]
       from public.memberships m, generate_series(1,5000) g where m.user_id='${id}'`);
  try {
    for (const [path, ready] of [
      ["/dashboard/department", /Total Projects|Active Projects/i],
      ["/dashboard/department/pipeline", new RegExp(`${tag} `)],
      ["/dashboard/department/reports", /Export|Download/i],
      ["/dashboard/student/explore", /Explore/i],
    ] as const) {
      const times: number[] = [];
      for (let i = 0; i < 5; i++) {
        const start = Date.now();
        await page.goto(path);
        await expect(page.getByText(ready).first()).toBeVisible({ timeout: 60_000 });
        await page.waitForLoadState("networkidle");
        times.push(Date.now() - start);
      }
      times.sort((a, b) => a - b);
      console.log(`PERF ${path} median=${times[2]}ms max=${times[4]}ms`);
    }
  } finally {
    sql(`delete from public.projects where title like '${tag} %'`);
  }
});
