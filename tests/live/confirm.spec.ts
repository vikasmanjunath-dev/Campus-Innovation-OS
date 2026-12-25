// Sign-up with email confirmation switched ON. Run alone, with LIVE_CONFIRM=1 and LIVE_MAIL_URL.
import { test, expect } from "@playwright/test";

test("confirm the email address, then sign in", async ({ page, request }) => {
  const mail = process.env.LIVE_MAIL_URL!;
  test.skip(!process.env.LIVE_CONFIRM || !mail, "confirmation not enabled");
  const run = Date.now().toString(36);
  const email = `confirm.${run}@example.edu`;
  const password = `Confirm-${run}-pass!`;

  await page.goto("/signup");
  await page.getByLabel(/Full name/).fill(`Confirm ${run}`);
  await page.getByLabel(/Institutional email/).fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/verify-email/);

  await page.goto("/login");
  await page.getByLabel(/Institutional email/).fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText(/not confirmed/i)).toBeVisible();

  let link = "";
  await expect
    .poll(async () => {
      const list = await (await request.get(`${mail}/api/v1/search?query=to:${email}`)).json();
      if (!list.messages?.length) return "";
      const message = await (await request.get(`${mail}/api/v1/message/${list.messages[0].ID}`)).json();
      link = String(message.HTML).match(/href="([^"]*verify[^"]*)"/)?.[1]!.replace(/&amp;/g, "&") ?? "";
      return link;
    })
    .not.toBe("");
  await page.goto(link);
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByText(`Confirm ${run}`).first()).toBeVisible();
});
