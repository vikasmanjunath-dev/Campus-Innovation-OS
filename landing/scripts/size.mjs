import { readdirSync, readFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib';
let main = 0, three = 0, scene = 0, css = 0;
for (const f of readdirSync('dist/assets')) { if (!/\.(js|css)$/.test(f)) continue; const g = gzipSync(readFileSync('dist/assets/' + f)).length; if (f.startsWith('three')) three = g; else if (f.startsWith('scene')) scene = g; else if (f.endsWith('.css')) css = g; else main += g; }
const html = gzipSync(readFileSync('dist/index.html')).length, kb = (n) => (n / 1024).toFixed(1) + ' kB';
console.log(`first-load JS (gz): ${kb(main)} | HTML ${kb(html)} | CSS ${kb(css)} | 3D chunks: scene ${kb(scene)} + three ${kb(three)} = ${kb(scene + three)}`);
// Budgets from docs/LANDING.md: first-load JS 170 kB, 3D chunks 600 kB (gzip).
const over = [['first-load JS', main, 170], ['3D chunks', scene + three, 600]].filter(([, n, max]) => n / 1024 > max);
for (const [name, n, max] of over) console.error(`OVER BUDGET: ${name} ${kb(n)} > ${max} kB`);
if (over.length) process.exit(1);
