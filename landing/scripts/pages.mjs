// After `vite build`: write /for/<audience>/index.html with its own title, description, canonical and og:image (crawlers do not run JS).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const A = {
  student: ['Show what you built, not just what you studied.', 'Add your project, link the repo, and let a mentor sign off each milestone.'],
  teacher: ["See every project's progress before the viva.", 'Track milestones for your own class and see who is blocked before review day.'],
  recruiter: ['Hire developers whose work you can verify.', 'Filter sample builders by stack and evidence level. Contact only after opt-in.'],
};
const base = 'https://campus-innovation-os.example', html = readFileSync('dist/index.html', 'utf8');
for (const [k, [h, d]] of Object.entries(A)) {
  const out = html.replace(/<title>.*?<\/title>/, `<title>Campus Innovation OS · ${h}</title>`).replace(/(name="description" content=")[^"]*/, `$1${d} Demo build with sample data.`)
    .replace(/(rel="canonical" href=")[^"]*/, `$1${base}/for/${k}/`).replace(/og-student\.png/, `og-${k}.png`).replace('<html lang="en" data-audience="student">', `<html lang="en" data-audience="${k}">`)
    .replace(/(og:title" content=")[^"]*/, `$1Campus Innovation OS · ${h}`);
  mkdirSync(`dist/for/${k}`, { recursive: true }); writeFileSync(`dist/for/${k}/index.html`, out);
}
console.log('audience pages written');
