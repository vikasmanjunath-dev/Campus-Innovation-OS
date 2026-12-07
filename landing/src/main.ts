import './style.css';
import { AUDIENCES, GATES, LEVEL_NAMES, STACKS, STAGES, CLASS_SIZE, clamp01, makeBuilders, shared, type Audience } from './score';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const root = document.documentElement;
const live = (t: string) => ($('#live').textContent = t);
const safe = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } } };

// ---------- audience copy -----------------------------------------------------------------
const COPY: Record<Audience, { h1: string; sub: string; cta1: [string, string]; cta2: [string, string] }> = {
  student: { h1: 'Show what you built, not just what you studied.', sub: 'Add your project, link the repo, and let a mentor sign off each milestone. Employers see evidence, not claims.', cta1: ['Add my project', '/signup'], cta2: ['Try the project builder', '#gate-idea'] },
  teacher: { h1: "See every project's progress before the viva.", sub: 'Track milestones for your own class. See who is blocked and who is done, before the review day.', cta1: ['Track my class', '/signup'], cta2: ['Open the sample class', '#gate-review'] },
  recruiter: { h1: 'Hire developers whose work you can verify.', sub: 'Filter by stack and evidence level. Each claim shows what was checked. Contact only after the student opts in.', cta1: ['Join the recruiter waitlist', '#waitlist'], cta2: ['Filter the sample builders', '#gate-hired'] },
};
const setAud = (a: Audience, persist = true) => {
  shared.audience = a; root.dataset.audience = a;
  $$('[data-aud].seg button, .seg button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.aud === a)));
  const c = COPY[a]; $('#h1').textContent = c.h1; $('#sub').textContent = c.sub;
  const [b1, b2] = [$<HTMLAnchorElement>('#cta1'), $<HTMLAnchorElement>('#cta2')]; b1.textContent = c.cta1[0]; b1.href = c.cta1[1]; b2.textContent = c.cta2[0]; b2.href = c.cta2[1];
  $<HTMLSelectElement>('#w-role').value = a;
  if (persist) { safe.set('aud', a); const u = new URL(location.href); u.searchParams.set('for', a); history.replaceState(null, '', u); }
  live(`Showing the ${a} view.`);
};
$$('.seg button').forEach((b) => b.addEventListener('click', () => setAud(b.dataset.aud as Audience)));
$$('[data-go]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.aud) setAud(b.dataset.aud as Audience); $('#' + b.dataset.go!).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
const qs = new URLSearchParams(location.search).get('for') as Audience | null;
setAud(AUDIENCES.includes(qs as Audience) ? qs! : ((safe.get('aud') as Audience) || 'student'), false);

// theme: follows the system until the visitor uses the toggle; the dive canvas follows too (#FBFBFD light / #000 dark)
const th = $('#theme'), mq = matchMedia('(prefers-color-scheme: dark)');
const applyTheme = (t: 'light' | 'dark', persist = false) => { root.dataset.theme = t; shared.light = t === 'light'; th.setAttribute('aria-pressed', String(t === 'light')); $('meta[name=theme-color]').setAttribute('content', t === 'light' ? '#FBFBFD' : '#000000'); if (persist) safe.set('cios-theme', t); };
const savedTheme = safe.get('cios-theme'); // same key and values ('light' | 'dark' | 'system') as the app's theme provider
applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : mq.matches ? 'dark' : 'light');
mq.addEventListener('change', () => { if (!['light', 'dark'].includes(safe.get('cios-theme') ?? '')) applyTheme(mq.matches ? 'dark' : 'light'); });
th.addEventListener('click', () => applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true));

// ---------- demo A: student project builder ------------------------------------------------
const stack = new Set<string>();
const REPO = /^https?:\/\/(www\.)?(github\.com|gitlab\.com|bitbucket\.org)\/[\w.-]+\/[\w.-]+/i, URLRE = /^https?:\/\/[^\s/]+\.[^\s/]{2,}/i, TESTS = /\b(tests?|jest|pytest|unit|e2e|coverage)\b/i;
const MISS = ['Add a GitHub, GitLab or Bitbucket link.', 'Write one sentence, at least 20 characters.', 'Mention tests in your sentence, or pick a test tool.', 'Add a link where someone can try it.'];
const aTitle = $<HTMLInputElement>('#a-title'), aProb = $<HTMLTextAreaElement>('#a-prob'), aRepo = $<HTMLInputElement>('#a-repo'), aDemo = $<HTMLInputElement>('#a-demo');
$('#a-stack').append(...STACKS.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { stack.has(s) ? stack.delete(s) : stack.add(s); b.setAttribute('aria-pressed', String(stack.has(s))); updA(); }; return b; }));
let lastCount = -1;
function updA() {
  const t = aTitle.value.trim(), p = aProb.value.trim();
  const ev = [REPO.test(aRepo.value.trim()), p.length >= 20, TESTS.test(p) || stack.has('Jest') || stack.has('Pytest'), URLRE.test(aDemo.value.trim())];
  $('#pc-title').textContent = t || 'Your project title'; $('#pc-title').classList.toggle('muted', !t);
  $('#pc-prob').textContent = p || 'One sentence on the problem you solve.'; $('#pc-prob').classList.toggle('muted', !p);
  const names = ['Repo linked', 'Problem stated', 'Tests mentioned', 'Demo available'];
  $$('#pc-chk li').forEach((li, i) => { li.dataset.on = String(ev[i]); li.querySelector('em')!.textContent = ev[i] ? 'present.' : 'missing.'; const sp = li.querySelector('span')!; sp.lastChild!.textContent = ev[i] ? ' Self-reported, not checked.' : ' ' + MISS[i]; void names; });
  $$('[data-ev]').forEach((b) => { const on = ev[+b.dataset.ev!]; b.textContent = on ? 'present' : 'missing'; b.dataset.on = String(on); });
  ev.forEach((v, i) => (shared.evidence[i] = v ? 1 : 0));
  if (t && !shared.yours) shared.flash = 1; shared.yours = t ? 1 : 0;
  const n = ev.filter(Boolean).length; if (n !== lastCount) { lastCount = n; live(`${n} of 4 evidence items present.`); }
  const bad = (el: HTMLInputElement, e: string, ok: boolean, msg: string) => { const v = el.value.trim(); el.setAttribute('aria-invalid', String(!!v && !ok)); $(e).textContent = v && !ok ? msg : ''; };
  bad(aRepo, '#a-repo-e', ev[0], 'Use a GitHub, GitLab or Bitbucket link, like https://github.com/you/project.'); bad(aDemo, '#a-demo-e', ev[3], 'Use a full link starting with https://.');
  $('#a-cnt').textContent = `${aProb.value.length}/160. Mention your tests here if you have them.`;
}
[aTitle, aProb, aRepo, aDemo].forEach((e) => e.addEventListener('input', updA));
$('#a-clear').onclick = () => { $<HTMLFormElement>('#demo-a').reset(); stack.clear(); $$('#a-stack button').forEach((b) => b.setAttribute('aria-pressed', 'false')); updA(); };
$('#demo-a').addEventListener('submit', (e) => e.preventDefault());
updA();

// ---------- demo B: teacher class tracker --------------------------------------------------
const NAMES = ['Library queue app', 'Lab asset tracker', 'Bus pass scanner', 'Canteen token system', 'Notes search engine', 'Plant disease detector', 'Hostel complaint portal', 'Smart attendance', 'Timetable planner', 'Sensor data logger', 'Exam seat allocator', 'Alumni directory'];
const STATUS = ['done', 'ok', 'ok', 'risk', 'ok', 'done', 'ok', 'risk', 'ok', 'done', 'risk', 'risk'] as const; // 5 on track, 4 at risk, 3 done... mapped below
const kind = (i: number): 'ok' | 'risk' | 'done' => ({ 0: 'done', 5: 'done', 9: 'done', 3: 'risk', 7: 'risk', 10: 'risk', 4: 'risk' } as Record<number, 'risk' | 'done'>)[i] ?? 'ok';
void STATUS;
const MS = [...STAGES];
const BLOCK = ['None reported.', 'Waiting for hardware from the lab.', 'Team lost a member. Scope unclear.', 'Test data not collected yet.'];
const proj = Array.from({ length: CLASS_SIZE }, (_, i) => { const k = kind(i), signed = k === 'done' ? 5 : k === 'risk' ? 1 + (i % 2) : 2 + (i % 2); return { i, name: NAMES[i], k, signed, days: k === 'risk' ? 9 + i : 1 + (i % 4), block: k === 'risk' ? BLOCK[1 + (i % 3)] : BLOCK[0] }; });
let bf: 'all' | 'ok' | 'risk' | 'done' = 'all', bSel = 1;
const kLabel = { ok: 'On track', risk: 'At risk', done: 'Done' } as const, icon = { ok: '⊙', risk: '⚠', done: '✓' } as const;
const count = (k: string) => proj.filter((p) => p.k === k).length;
const pills = (host: HTMLElement, items: [string, string][], get: () => string, set: (v: string) => void) => { host.replaceChildren(...items.map(([v, l]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.dataset.v = v; b.onclick = () => { set(v); sync(); }; return b; })); const sync = () => $$('button', host).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === get()))); sync(); return sync; };
function renderB() {
  const shown = proj.filter((p) => bf === 'all' || p.k === bf);
  $('#b-cnt').textContent = `${shown.length} of 12 projects shown.`;
  shared.classOn.fill(0); shown.forEach((p) => (shared.classOn[p.i] = 1));
  if (!shown.some((p) => p.i === bSel) && shown.length) bSel = shown[0].i;
  $('#b-grid').replaceChildren(...shown.map((p) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(p.i === bSel)); b.setAttribute('aria-label', `Team ${p.i + 1 < 10 ? '0' : ''}${p.i + 1}, ${kLabel[p.k]}`); b.innerHTML = `<span class="s-${p.k}">${icon[p.k]}</span>${String(p.i + 1).padStart(2, '0')}`; b.onclick = () => { bSel = p.i; renderB(); }; return b; }));
  const p = proj[bSel], d = $('#b-detail');
  if (!shown.length) { d.innerHTML = '<p class="muted">No projects match this filter. Choose All to see the whole class.</p>'; shared.focus = -1; shared.milestone = -1; return; }
  shared.focus = bSel; shared.milestone = p.signed / 5;
  const r = 22, c = 2 * Math.PI * r;
  d.innerHTML = `<div class="d-top"><div class="ring"><svg width="54" height="54"><circle cx="27" cy="27" r="${r}" fill="none" stroke="var(--fill3)" stroke-width="5"/><circle cx="27" cy="27" r="${r}" fill="none" stroke="var(--acc-ink)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c * p.signed) / 5} ${c}"/></svg><b>${p.signed}/5</b></div>
  <div><h3>${p.name}</h3><span class="muted sm">Team ${String(p.i + 1).padStart(2, '0')} · <b class="s-${p.k}" style="color:${p.k === 'risk' ? 'var(--warn)' : p.k === 'done' ? 'var(--mr)' : 'var(--ok)'}">${kLabel[p.k]}</b> · last commit ${p.days} day${p.days > 1 ? 's' : ''} ago</span></div></div>
  <div class="ms">${MS.map((m, j) => `<span class="${j === p.signed ? 'next' : ''}">${m}<em>${j < p.signed ? 'approved' : j === p.signed ? 'next request' : 'not started'}</em></span>`).join('')}</div>
  <p class="sm"><b>Blocker:</b> ${p.block}</p>${p.signed < 5 ? `<p class="sm"><b>Stage request:</b> ${MS[p.signed - 1]} to ${MS[p.signed]}, with evidence.</p><div class="dec" role="group" aria-label="Mentor decision preview"><button type="button" class="btn btn-acc" data-dec="Approve">Approve</button><button type="button" class="btn" data-dec="Request changes">Request changes</button><button type="button" class="btn" data-dec="Reject">Reject</button></div>` : '<p class="sm">Launched. History stays for audit.</p>'}<button type="button" class="btn" id="b-nudge">Preview nudge</button> <small style="display:inline">Previews only. Nothing is sent or saved.</small><div id="b-msg" class="nudge" hidden></div>`;
  $$('[data-dec]', d).forEach((b) => (b.onclick = () => { const m = $('#b-msg'); m.hidden = false; m.textContent = `Preview: decision "${b.dataset.dec}"${b.dataset.dec === 'Approve' ? '' : ' needs a reason'}. It would record the mentor, time, ${MS[p.signed - 1]} to ${MS[p.signed]}, the evidence and the decision. Nothing was saved.`; live('Decision preview shown. Nothing was saved.'); }));
  $('#b-nudge').onclick = () => { const m = $('#b-msg'); m.hidden = false; m.textContent = `To Team ${String(p.i + 1).padStart(2, '0')}: ${MS[Math.min(p.signed, 4)]} is next and your last commit was ${p.days} days ago. ${p.k === 'risk' ? 'Reply with what is blocking you by Friday.' : 'Please book a slot with your mentor.'} (Preview. Nothing was sent.)`; live('Nudge preview shown. Nothing was sent.'); };
}
pills($('#b-filter'), [['all', 'All 12'], ['ok', `On track ${count('ok')}`], ['risk', `At risk ${count('risk')}`], ['done', `Done ${count('done')}`]], () => bf, (v) => { bf = v as typeof bf; renderB(); });
renderB();

// ---------- demo C: recruiter filters --------------------------------------------------------
const builders = makeBuilders();
const cs = $<HTMLSelectElement>('#c-stack'), cy = $<HTMLSelectElement>('#c-year'); let lv = 0;
cs.append(...STACKS.map((s) => new Option(s, s)));
const heat = $('#c-heat'); heat.append(...builders.map((b) => { const i = document.createElement('i'); if (b.level) i.className = 'l' + b.level; return i; }));
const syncLv = pills($('#c-lv'), [['0', 'Any evidence'], ['1', 'Mentor-reviewed or better'], ['2', 'Verified only']], () => String(lv), (v) => { lv = +v; renderC(); });
const EV = ['Self-reported. Nothing checked yet.', 'Mentor signed off the milestones', 'Repo and CI result checked'];
function renderC() {
  const m = builders.filter((b) => (!cs.value || b.stacks.includes(cs.value)) && (!cy.value || b.year === +cy.value) && b.level >= lv);
  const on = new Set(m.map((b) => b.i)); shared.mask.fill(0); on.forEach((i) => (shared.mask[i] = 1)); shared.mask[239] = 1;
  $$('i', heat).forEach((e, i) => e.classList.toggle('off', !on.has(i)));
  const per = STAGES.map((_, k) => m.filter((b) => b.stage === k).length), mx = Math.max(1, ...per);
  $('#c-pulse').innerHTML = STAGES.map((s, k) => `<span><b>${per[k]}</b><i style="height:${Math.round((per[k] / mx) * 52)}px"></i>${s.slice(0, 5)}</span>`).join('');
  $('#c-pulse').setAttribute('aria-label', 'Sample projects by stage: ' + STAGES.map((s, k) => `${s} ${per[k]}`).join(', '));
  $('#c-cnt').textContent = `${m.length} of ${builders.length} sample builders match.`;
  const top = [...m].sort((a, b) => b.level - a.level || a.i - b.i).slice(0, 3), list = $('#c-list');
  list.innerHTML = top.length ? top.map((b) => `<div class="bcard"><header><span>Builder ${b.id} · Year ${b.year} · ${b.stacks.join(', ')}</span><span class="tg ${['sf', 'mr', 'ok'][b.level]}">${LEVEL_NAMES[b.level]}</span></header><p>${b.level === 2 ? 'Repo and CI result checked<br>Mentor signed off the milestones' : EV[b.level]}</p><button type="button" class="btn" data-ask="${b.id}">Ask to connect</button><p class="sm" hidden></p></div>`).join('') : '<p class="muted">No sample builders match. Widen the stack, year or evidence level.</p>';
  $$('[data-ask]', list).forEach((b) => (b.onclick = () => { const p = b.nextElementSibling as HTMLElement; p.hidden = false; p.textContent = 'Preview only. The student must opt in before any contact. Nothing was sent.'; live('Connection preview shown. Nothing was sent.'); }));
}
cs.onchange = cy.onchange = renderC;
$('#c-reset').onclick = () => { cs.value = cy.value = ''; lv = 0; syncLv(); renderC(); };
renderC();
$('#hc-v').textContent = String(builders.filter((b) => b.level === 2).length); $('#hc-m').textContent = String(builders.filter((b) => b.level === 1).length); $('#hc-s').textContent = String(builders.filter((b) => b.level === 0).length);

// ---------- waitlist (mock until FORM_ENDPOINT is set) ---------------------------------------------
// Endpoint: build-time VITE_FORM_ENDPOINT, or a localStorage 'form-endpoint' override (used by the e2e test).
const FORM_ENDPOINT = safe.get('form-endpoint') || (import.meta.env.VITE_FORM_ENDPOINT as string | undefined) || '';
const NEXT: Record<Audience, string> = { student: 'We will email you once, when a student pilot opens.', teacher: 'We will email you once, when a teacher pilot opens.', recruiter: 'We will email you once, when verified builders are available to browse.' };
$('#wl').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $<HTMLInputElement>('#w-email'), role = $<HTMLSelectElement>('#w-role').value as Audience, err = $('#w-email-e'), ok = $('#w-ok'), bad = $('#w-err');
  bad.textContent = ''; ok.hidden = true;
  if ($<HTMLInputElement>('#w-hp').value) return; // honeypot
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { email.setAttribute('aria-invalid', 'true'); err.textContent = 'Enter an email like name@college.edu.'; email.focus(); return; }
  email.removeAttribute('aria-invalid'); err.textContent = '';
  const body = { email: email.value.trim(), role, college: $<HTMLInputElement>('#w-col').value.trim(), website: '' };
  const btn = $<HTMLButtonElement>('#w-go'); btn.disabled = true;
  try {
    if (FORM_ENDPOINT) { const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(String(r.status)); }
    else safe.set('waitlist-demo', JSON.stringify(body));
    ok.hidden = false; ok.textContent = FORM_ENDPOINT ? `You are on the list. ${NEXT[role]}` : `Demo build: nothing was sent or stored on a server. In the live build: ${NEXT[role].toLowerCase()}`;
  } catch { bad.textContent = 'We could not save your email. Check your connection and try again.'; }
  btn.disabled = false;
});

// ---------- progress, gates, dots --------------------------------------------------------------------
const sections = [{ el: $('#hero'), p: [0, 0.12] }, ...GATES.map((g) => ({ el: $('#gate-' + g.id), p: g.p as readonly number[] }))];
const SLATES = ['Scene 1 / 5 · Idea · A student starts with a problem', 'Scene 2 / 5 · Prototype · The first working version', 'Scene 3 / 5 · Validation · A mentor reviews the evidence', 'Scene 4 / 5 · Pilot · Real users try it', 'Scene 5 / 5 · Launched · The department sees the journey'], slate = $('#slate');
const mesh = $('#mesh'), dive = $('#dive'), dots = $$('.dots button');
let tick = false;
function onScroll() {
  tick = false; const y = scrollY + innerHeight * 0.5; let p = 1, gi = 4;
  if (y < dive.offsetTop + dive.offsetHeight) for (let i = 0; i < sections.length; i++) { const s = sections[i].el, t = s.offsetTop; if (y < t + s.offsetHeight) { p = sections[i].p[0] + clamp01((y - t) / s.offsetHeight) * (sections[i].p[1] - sections[i].p[0]); gi = i - 1; break; } }
  shared.progress = p; root.style.setProperty('--p', p.toFixed(3)); mesh.dataset.on = String(p < 0.1); document.body.dataset.gate = String(Math.max(0, gi));
  dots.forEach((d, i) => d.setAttribute('aria-current', String(i === gi)));
  const sl = p >= 1 && y >= dive.offsetTop + dive.offsetHeight ? 'End credits · The journey continues' : gi < 0 ? 'Opening · Before sunrise' : SLATES[gi];
  if (slate.textContent !== sl) { slate.textContent = sl; slate.style.animation = 'none'; void slate.offsetWidth; slate.style.animation = ''; }
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); addEventListener('resize', onScroll); onScroll();
dots.forEach((d) => d.addEventListener('click', () => $('#' + d.dataset.go!).scrollIntoView({ behavior: 'smooth' })));

// ---------- 3D loader, calm/full ------------------------------------------------------------------------
let forceFull = false; // once the visitor picks Full, the guard may lower quality but never switches to Calm on its own
let cv = $<HTMLCanvasElement>('#gl'); let handle: { dispose(): void; pause(on: boolean): void } | null = null, io: IntersectionObserver | null = null, loading = false;
const setMode = (calm: boolean, persist = true) => {
  document.body.classList.toggle('calm', calm); $('#m-calm').setAttribute('aria-pressed', String(calm)); $('#m-full').setAttribute('aria-pressed', String(!calm));
  if (persist) safe.set('mode', calm ? 'calm' : 'full');
  if (calm) { if (handle) { handle.dispose(); handle = null; const n = cv.cloneNode() as HTMLCanvasElement; cv.replaceWith(n); cv = n; } io?.disconnect(); } else boot(); // a lost WebGL context cannot be reused, so swap the canvas
};
async function boot() {
  if (loading || handle) return; loading = true;
  try {
    const mod = await import('./scene');
    if (document.body.classList.contains('calm')) return;
    handle = mod.start(cv, (l) => { if (l === 'calm') { setMode(true, false); live('Switched to Calm mode to keep the page smooth.'); } }, forceFull);
    io = new IntersectionObserver(([en]) => handle?.pause(!en.isIntersecting), { threshold: 0 }); io.observe(dive);
  } catch { setMode(true, false); } finally { loading = false; }
}
function lowEnd() {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || n.connection?.saveData || (n.deviceMemory && n.deviceMemory <= 4)) return true;
  try { const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return true; const x = gl.getExtension('WEBGL_debug_renderer_info'); const r = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; return /SwiftShader|llvmpipe|Software|Mali-4|Adreno \(TM\) [23]\d\d/i.test(r) && !/#forcefull/.test(location.hash); } catch { return true; }
}
$('#m-calm').onclick = () => setMode(true); $('#m-full').onclick = () => { forceFull = true; setMode(false); };
$('#skip3d').addEventListener('click', () => setMode(true));
const saved = safe.get('mode');
const startCalm = saved ? saved === 'calm' : lowEnd();
if (startCalm) setMode(true, false);
else { const go = () => ('requestIdleCallback' in window ? requestIdleCallback(() => boot(), { timeout: 1500 }) : setTimeout(boot, 200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); }
addEventListener('pagehide', () => handle?.dispose());

// ---------- clickable 3D nodes (sample builders) ------------------------------------------------------
const card = $('#node-card');
const closeCard = () => { card.hidden = true; shared.pick = -1; };
shared.onPick = (i) => {
  if (i < 0 || !builders[i]) return closeCard();
  const b = builders[i]; card.hidden = false;
  card.innerHTML = `<div class="card-top"><span class="chip dashed">Sample data</span><button type="button" class="lnk" id="nc-x" aria-label="Close builder card">Close</button></div><h3>Builder ${b.id}</h3><p>Stage ${STAGES[b.stage]} · Year ${b.year} · ${b.stacks.join(', ')}</p><p><span class="tg ${['sf', 'mr', 'ok'][b.level]}">${LEVEL_NAMES[b.level]}</span></p><p>${b.level === 2 ? 'Repo and CI result checked. Mentor signed off.' : b.level === 1 ? 'Mentor signed off the milestones.' : 'Self-reported. Nothing checked yet.'}</p><p class="sm">Contact only after the student opts in.</p>`;
  $('#nc-x').onclick = closeCard; live(`Builder ${b.id}, year ${b.year}, ${LEVEL_NAMES[b.level]}. Sample data.`);
};
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !card.hidden) closeCard(); });
