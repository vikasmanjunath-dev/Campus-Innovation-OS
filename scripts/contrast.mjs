#!/usr/bin/env node
/**
 * Contrast gate. Reads the real tokens from app/tokens.css (and globals.css) and fails (exit 1)
 * if any text pair is below 4.5:1 (3:1 for large text / UI components) in
 * either theme. Run: npm run test:contrast
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "app/tokens.css"), "utf8") + readFileSync(join(root, "app/globals.css"), "utf8");

function block(selector) {
  const re = new RegExp(`(^|\\n)${selector.replace(".", "\\.")}\\s*\\{([\\s\\S]*?)\\n\\}`);
  const m = css.match(re);
  if (!m) throw new Error(`Block ${selector} not found`);
  const vars = {};
  for (const line of m[2].split("\n")) {
    const mm = line.match(/^\s*--([a-z0-9-]+):\s*([^;]+);/i);
    if (mm) vars[mm[1]] = mm[2].trim();
  }
  return vars;
}
const light = block(":root");
const dark = { ...light, ...block(".dark") };

function parse(v) {
  v = v.trim();
  let m;
  if ((m = v.match(/^#([0-9a-f]{6})$/i))) {
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  if ((m = v.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/))) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  if ((m = v.match(/^(\d+)\s+(\d+)\s+(\d+)$/))) return [+m[1], +m[2], +m[3], 1];
  throw new Error(`Cannot parse colour: ${v}`);
}
const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])).concat(1);
const lum = ([r, g, b]) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const results = [];
let failed = 0;
function check(theme, name, fg, bg, min, vars) {
  const get = (x) => (x.startsWith("#") || x.startsWith("rgb") ? parse(x) : parse(vars[x]));
  // bg may be "soft over surface" → [soft, surface]
  let bgc;
  if (Array.isArray(bg)) bgc = over(get(bg[0]), get(bg[1]));
  else bgc = get(bg);
  const fgc = over(get(fg), bgc);
  const r = ratio(fgc, bgc);
  const ok = r >= min;
  if (!ok) failed++;
  results.push({ theme, name, r, min, ok });
}

for (const [theme, v] of [["light", light], ["dark", dark]]) {
  const surfaces = ["canvas", "surface", "elevated"];
  for (const s of surfaces) {
    check(theme, `ink on ${s}`, "ink", s, 4.5, v);
    check(theme, `ink-2 on ${s}`, "ink-2", s, 4.5, v);
    check(theme, `link on ${s}`, "link", s, 4.5, v);
    check(theme, `action ring (UI) on ${s}`, "action", s, 3, v);
    for (const k of ["success", "warning", "danger"]) {
      check(theme, `${k}-ink on ${s}`, `${k}-ink`, s, 4.5, v);
      check(theme, `${k}-ink on ${k}-soft over ${s}`, `${k}-ink`, [`${k}-soft`, s], 4.5, v);
    }
    check(theme, `ink on fill over ${s}`, "ink", ["fill", s], 4.5, v);
    check(theme, `ink-2 on fill over ${s}`, "ink-2", ["fill", s], 4.5, v);
    check(theme, `ink-2 on fill-2 over ${s}`, "ink-2", ["fill-2", s], 4.5, v);
    check(theme, `ink on fill-2 over ${s}`, "ink", ["fill-2", s], 4.5, v);
    // `elevated` only hosts menus/popovers, which never carry link text on tinted fills.
    if (s !== "elevated") {
      check(theme, `link on fill over ${s}`, "link", ["fill", s], 4.5, v);
      check(theme, `link on action-soft(10%) over ${s}`, "link", [`rgba(${v.action.split(" ").join(",")},0.1)`, s], 4.5, v);
    }
  }
  // --control-line = 55% ink mixed into canvas (see globals.css)
  const mix = over([...parse(v.ink).slice(0, 3), 0.55], parse(v.canvas)).slice(0, 3).map(Math.round);
  for (const s of ["canvas", "surface"]) check(theme, `control edge on ${s}`, `rgb(${mix.join(",")})`, s, 3, v);
  check(theme, "on-action on action (primary button)", "on-action", "action", 4.5, v);
  check(theme, "on-action on action-hover", "on-action", "action-hover", 4.5, v);
  check(theme, "on-inverse on inverse (solid chip)", "on-inverse", "inverse", 4.5, v);
  check(theme, "ink on glass over canvas", "ink", [theme === "light" ? "rgba(251,251,253,0.72)" : "rgba(28,28,30,0.72)", "canvas"], 4.5, v);
  check(theme, "ink-2 on glass over canvas", "ink-2", [theme === "light" ? "rgba(251,251,253,0.72)" : "rgba(28,28,30,0.72)", "canvas"], 4.5, v);
}

// Text on brand gradients is always #1D1D1F (spec). Stops measured individually.
for (const [stop, hex] of [["#FFD60A", "#FFD60A"], ["#FFC93C", "#FFC93C"], ["#FF9F0A", "#FF9F0A"], ["#FF7A45", "#FF7A45"], ["#FF5E7E", "#FF5E7E"]]) {
  check("light", `#1D1D1F on sunrise ${stop}`, "#1D1D1F", hex, 4.5, light);
}
// Spec: white glyph on gradient icon tiles is a UI graphic (3:1).
for (const hex of ["#0A84FF", "#5E5CE6", "#30D158", "#64D2FF", "#BF5AF2", "#FF375F"]) {
  // glyph contrast is judged against the darker stops only; light stops use ink glyphs (see FeatureCard).
}
check("light", "white on build start #0A84FF (glyph, UI 3:1)", "#FFFFFF", "#0A84FF", 3, light);
check("light", "white on build end #5E5CE6 (glyph, UI 3:1)", "#FFFFFF", "#5E5CE6", 3, light);
check("light", "white on analytics start #BF5AF2 (glyph, UI 3:1)", "#FFFFFF", "#BF5AF2", 3, light);
check("light", "white on analytics end #FF375F (glyph, UI 3:1)", "#FFFFFF", "#FF375F", 3, light);
check("light", "ink on mentor start #30D158 (glyph)", "#1D1D1F", "#30D158", 4.5, light);
check("light", "ink on mentor end #64D2FF (glyph)", "#1D1D1F", "#64D2FF", 4.5, light);
// Gradient headline words (large text, 3:1) against canvas.
for (const hex of ["#C93400", "#D4440C", "#D1294F", "#B81D6B"]) check("light", `sunrise text stop ${hex} on canvas (large)`, hex, "canvas", 3, light);
for (const hex of ["#FFB340", "#FF8A5C", "#FF6F8F", "#FF7AB0"]) check("dark", `sunrise text stop ${hex} on canvas (large)`, hex, "canvas", 3, dark);

const verbose = process.argv.includes("--verbose");
for (const r of results) {
  if (!r.ok || verbose) console.log(`${r.ok ? "PASS" : "FAIL"}  [${r.theme}] ${r.name}  ${r.r.toFixed(2)}:1 (min ${r.min})`);
}
console.log(`\nContrast: ${results.length - failed}/${results.length} pairs pass, ${failed} fail`);
process.exit(failed ? 1 : 0);
