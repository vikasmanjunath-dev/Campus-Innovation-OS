// Read-only load test (blueprint N1, N7). Run against local or staging only, never production without agreement.
//   APP_URL=... NEXT_PUBLIC_SUPABASE_URL=... NEXT_PUBLIC_SUPABASE_ANON_KEY=... LOAD_EMAIL=... LOAD_PASSWORD=... node scripts/load-test.mjs
// LOAD_USERS (200) people each make one request, wait 1-3 s, and repeat for LOAD_SECONDS (60).
const env = (name) => process.env[name] || (console.error(`set ${name}`), process.exit(2));
const app = env("APP_URL");
const api = env("NEXT_PUBLIC_SUPABASE_URL");
const key = env("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const users = Number(process.env.LOAD_USERS || 200);
const seconds = Number(process.env.LOAD_SECONDS || 60);

const login = await fetch(`${api}/auth/v1/token?grant_type=password`, {
  method: "POST",
  headers: { apikey: key, "content-type": "application/json" },
  body: JSON.stringify({ email: env("LOAD_EMAIL"), password: env("LOAD_PASSWORD") }),
});
if (!login.ok) throw new Error(`sign-in failed: ${login.status}`);
const headers = { apikey: key, authorization: `Bearer ${(await login.json()).access_token}` };

const rest = (path) => [`data ${path.split("?")[0]}`, `${api}/rest/v1/${path}`, headers];
const targets = [
  ["page /", `${app}/`],
  ["page /login", `${app}/login`],
  rest("profiles?select=*&limit=20"),
  rest("projects?select=*,project_members(*)&order=created_at.desc&limit=50"),
  rest("achievements?select=*,evidence_files(id,file_name)&limit=50"),
  rest("stage_requests?select=*&limit=50"),
  rest("notifications?select=*&order=created_at.desc&limit=20"),
];

const timings = new Map(targets.map(([name]) => [name, { ms: [], errors: 0 }]));
const end = Date.now() + seconds * 1000;
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
async function person() {
  await pause(Math.random() * 3000);
  while (Date.now() < end) {
    const [name, url, h] = targets[Math.floor(Math.random() * targets.length)];
    const start = performance.now();
    try {
      const res = await fetch(url, { headers: h, signal: AbortSignal.timeout(10_000) });
      await res.arrayBuffer();
      if (!res.ok) timings.get(name).errors++;
    } catch {
      timings.get(name).errors++;
    }
    timings.get(name).ms.push(performance.now() - start);
    await pause(1000 + Math.random() * 2000);
  }
}
await Promise.all(Array.from({ length: users }, person));

const at = (sorted, q) => Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0);
const row = (name, ms, errors) => {
  ms.sort((a, b) => a - b);
  console.log(`${name.padEnd(28)} n=${String(ms.length).padStart(5)} p50=${at(ms, 0.5)} ms p95=${at(ms, 0.95)} ms errors=${errors}`);
};
for (const [name, t] of timings) row(name, t.ms, t.errors);
const all = [...timings.values()];
row("all", all.flatMap((t) => t.ms), all.reduce((sum, t) => sum + t.errors, 0));
