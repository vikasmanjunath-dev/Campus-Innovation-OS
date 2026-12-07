import { readdirSync, readFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib';
let main = 0, three = 0, scene = 0, css = 0;
for (const f of readdirSync('dist/assets')) { if (!/\.(js|css)$/.test(f)) continue; const g = gzipSync(readFileSync('dist/assets/' + f)).length; if (f.startsWith('three')) three = g; else if (f.startsWith('scene')) scene = g; else if (f.endsWith('.css')) css = g; else main += g; }
const html = gzipSync(readFileSync('dist/index.html')).length, kb = (n) => (n / 1024).toFixed(1) + ' kB';
console.log(`first-load JS (gz): ${kb(main)} | HTML ${kb(html)} | CSS ${kb(css)} | 3D chunks: scene ${kb(scene)} + three ${kb(three)} = ${kb(scene + three)}`);
