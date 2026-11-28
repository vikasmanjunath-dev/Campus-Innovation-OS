// Re-derives every number in the landing proof ledger (lib/landing-content.ts CLAIMS) from its source.
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const content = readFileSync("lib/landing-content.ts", "utf8");
const claims = Object.fromEntries(
  [...content.matchAll(/id: "(\w+)", value: "([^"]+)"/g)].map((m) => [m[1], m[2]])
);

const stagesSrc = readFileSync("lib/stages.ts", "utf8");
const stageBlock = stagesSrc.match(/STAGES_ORDER[^=]*=\s*\[([\s\S]*?)\]/)?.[1] ?? "";
const roleSrc = readFileSync("components/navigation/nav-config.ts", "utf8");
const roleUnion = roleSrc.match(/export type RoleKey = ([^;]+);/)?.[1] ?? "";
const contrast = execSync("node scripts/contrast.mjs", { encoding: "utf8" }).match(/(\d+)\/(\d+) pairs pass, (\d+) fail/);

const actual = {
  stages: String((stageBlock.match(/"/g) ?? []).length / 2),
  roles: String((roleUnion.match(/"/g) ?? []).length / 2),
  contrast: contrast && contrast[3] === "0" ? `${contrast[1]}/${contrast[2]}` : "FAIL",
  users: "0", // self-reported: no pilot has run. Update when that changes.
};

let bad = 0;
for (const [id, shown] of Object.entries(claims)) {
  const ok = actual[id] === shown;
  console.log(`${ok ? "PASS" : "FAIL"} ${id}: page says ${shown}, source says ${actual[id]}`);
  if (!ok) bad++;
}
const unmapped = Object.keys(actual).filter((k) => !(k in claims));
if (unmapped.length) console.log("note: sources without a page claim:", unmapped.join(", "));
process.exit(bad ? 1 : 0);
