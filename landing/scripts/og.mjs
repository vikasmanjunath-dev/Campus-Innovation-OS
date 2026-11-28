// Generates 1200x630 OG images from the real page copy: node scripts/og.mjs (needs Chrome; run once after copy changes).
import { chromium } from '@playwright/test';
const A = { student: ['Show what you built, not just what you studied.', '#2997ff', 'For students'], teacher: ["See every project's progress before the viva.", '#30d158', 'For teachers'], recruiter: ['Hire developers whose work you can verify.', '#d58bff', 'For recruiters'] };
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [k, [h, c, l]] of Object.entries(A)) {
  await p.setContent(`<body style="margin:0;width:1200px;height:630px;background:#000;color:#F5F5F7;font-family:'New York','Times New Roman',Times,serif;position:relative;overflow:hidden">
  <div style="position:absolute;inset:0;background:radial-gradient(38% 42% at 82% 16%,#FF9F0A80,transparent 70%),radial-gradient(34% 40% at 96% 44%,#FF5E7E80,transparent 70%),radial-gradient(30% 34% at 66% 6%,#FFD60A80,transparent 70%),radial-gradient(34% 38% at 90% 78%,#FF7A4580,transparent 70%)"></div>
  <div style="position:absolute;left:70px;top:70px;font:600 24px ui-monospace,Menlo,monospace;color:${c};letter-spacing:.1em;text-transform:uppercase">Campus Innovation OS · ${l}</div>
  <div style="position:absolute;left:70px;top:190px;width:760px;font-size:84px;line-height:1.02;font-weight:600">${h}</div>
  <div style="position:absolute;left:70px;bottom:60px;font:24px -apple-system,system-ui,sans-serif;color:#A1A1A6">Demo build. Sample data. No pilot has run yet.</div></body>`);
  await p.screenshot({ path: `public/og-${k}.png` });
}
await b.close(); console.log('og images written');
