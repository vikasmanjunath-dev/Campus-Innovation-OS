/** Procedural campus world: sets, scenery and characters, baked into a few merged geometries with vertex colours (no textures). */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, Euler, Float32BufferAttribute, Matrix4, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GATES, rng } from './score';

type V = [number, number, number];
export class Baker {
  private g: BufferGeometry[] = [];
  constructor(private meta = false) {}
  add(geo: BufferGeometry, c: V, p: V = [0, 0, 0], r: V = [0, 0, 0], s: V = [1, 1, 1], m: [number, number] = [0, 0]) {
    const x = geo.clone().applyMatrix4(new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new Euler(...r)), new Vector3(...s)));
    x.deleteAttribute('uv'); const n = x.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3);
    x.setAttribute('color', new Float32BufferAttribute(a, 3));
    if (this.meta) { const mm = new Float32Array(n * 2); for (let i = 0; i < n; i++) mm.set(m, i * 2); x.setAttribute('aMeta', new Float32BufferAttribute(mm, 2)); }
    this.g.push(x); return this;
  }
  bake() { return mergeGeometries(this.g, false)!; }
}
const bx = (w: number, h: number, d: number) => new BoxGeometry(w, h, d), cy = (a: number, b: number, h: number, s = 12) => new CylinderGeometry(a, b, h, s),
  sp = (r: number, w = 14, h = 10) => new SphereGeometry(r, w, h), cp = (r: number, l: number) => new CapsuleGeometry(r, l, 4, 8), co = (r: number, h: number, s = 8) => new ConeGeometry(r, h, s), to = (r: number, t: number, s = 24) => new TorusGeometry(r, t, 6, s);
const WHITE: V = [0.9, 0.92, 0.96], WARM: V = [1, 0.82, 0.45], GREEN: V = [0.19, 0.82, 0.35], GREY: V = [0.35, 0.37, 0.42], PI = Math.PI;

/** Sets for the five stages (arch + set piece), scenery, lamps and backdrop. Returns lit, emissive and accent-coloured geometry. */
export function buildWorld() {
  const S = new Baker(), G = new Baker(), A = new Baker(), r = rng(7);
  GATES.forEach((g, i) => {
    const z = g.z;
    for (const sx of [-1, 1]) { S.add(bx(0.7, 6.4, 0.7), WHITE, [sx * 5.7, 3.2, z]); A.add(bx(0.12, 6, 0.12), [1, 1, 1], [sx * 5.3, 3.1, z + 0.4]); }
    S.add(bx(12.6, 0.7, 1.1), WHITE, [0, 6.6, z]); A.add(bx(12.2, 0.16, 0.2), [1, 1, 1], [0, 6.2, z + 0.6]);
    for (let k = 0; k <= i; k++) G.add(bx(0.35, 0.35, 0.1), WARM, [(k - i / 2) * 0.8, 6.6, z + 0.58]); // stage number lights on the beam
    S.add(cy(8, 8.4, 0.3, 40), [0.55, 0.57, 0.63], [0, 0.15, z + 3]); // plinth the cast stands on
    S.add(bx(17, 0.2, 12), [0.7, 0.72, 0.78], [0, 0.1, z - 7]);
    if (i === 0) { // IDEA: studio, whiteboard of sticky notes, big lightbulb
      S.add(bx(17, 8, 0.4), [0.92, 0.93, 0.97], [0, 4, z - 13]); for (const sx of [-1, 1]) S.add(bx(0.4, 8, 12), [0.88, 0.89, 0.94], [sx * 8.5, 4, z - 7]);
      S.add(bx(8, 3.4, 0.12), [1, 1, 1], [0, 4.4, z - 12.7]);
      const cols: V[] = [[1, 0.86, 0.3], [1, 0.55, 0.7], [0.4, 0.9, 1]];
      for (let k = 0; k < 9; k++) G.add(bx(0.9, 0.9, 0.05), cols[k % 3], [-2.8 + (k % 5) * 1.4, 3.4 + Math.floor(k / 5) * 1.5, z - 12.6]);
      S.add(cy(0.35, 0.45, 0.6), [0.4, 0.4, 0.45], [0, 7.5, z - 4]); G.add(sp(0.8), [1, 0.88, 0.45], [0, 8.3, z - 4]);
    } else if (i === 1) { // PROTOTYPE: workshop with 3D printer, pegboard, gears, robot
      S.add(bx(17, 0.35, 12), [0.3, 0.32, 0.38], [0, 8, z - 7]); for (const sx of [-1, 1]) for (const dz of [-1, -13]) S.add(bx(0.5, 8, 0.5), [0.45, 0.47, 0.53], [sx * 8, 4, z + dz]);
      S.add(bx(9, 1, 1.6), [0.6, 0.45, 0.3], [0, 0.5, z - 12]); S.add(bx(8, 3, 0.1), [0.45, 0.4, 0.35], [0, 4, z - 12.8]);
      for (let k = 0; k < 8; k++) S.add(bx(0.5, 1, 0.2), [[0.9, 0.3, 0.3], [0.3, 0.7, 0.9], [0.95, 0.8, 0.2], [0.4, 0.8, 0.5]][k % 4] as V, [-3.2 + k * 0.9, 4, z - 12.6]);
      S.add(cy(0.9, 0.9, 0.2, 10), [0.9, 0.6, 0.2], [-5, 6, z - 12.6], [PI / 2, 0, 0]); S.add(cy(0.6, 0.6, 0.2, 10), [0.3, 0.8, 0.9], [-3.6, 6.7, z - 12.6], [PI / 2, 0, 0]);
      S.add(bx(2.4, 0.2, 2), [0.8, 0.82, 0.88], [-5.5, 0.9, z - 7]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.add(bx(0.1, 2, 0.1), [0.3, 0.3, 0.35], [-5.5 + sx * 1.1, 2, z - 7 + sz * 0.9]);
      G.add(bx(2.2, 0.06, 0.06), [0.3, 0.9, 1], [-5.5, 3, z - 7]);
      S.add(bx(0.8, 0.9, 0.6), [0.85, 0.88, 0.95], [3, 1.55, z - 12]); S.add(bx(0.5, 0.4, 0.4), [0.85, 0.88, 0.95], [3, 2.25, z - 12]); G.add(bx(0.3, 0.06, 0.05), [0.3, 1, 0.8], [3, 2.28, z - 11.78]);
    } else if (i === 2) { // VALIDATION: tiered hall, stage-progress board, approval seal
      [[15, -4], [12, -6.5], [9, -9]].forEach(([w, dz], k) => S.add(bx(w, 0.3 + k * 0.3, 3), [0.78, 0.8, 0.86], [0, (0.3 + k * 0.3) / 2, z + dz]));
      S.add(bx(16, 9, 0.4), [0.1, 0.12, 0.18], [0, 4.5, z - 12]); G.add(bx(8.6, 0.1, 0.06), GREY, [0, 6.2, z - 11.75]);
      for (let k = 0; k < 5; k++) G.add(bx(0.9, 0.9, 0.1), k < 3 ? GREEN : k === 3 ? [1, 0.7, 0.2] : GREY, [-4 + k * 2, 6.2, z - 11.7]);
      G.add(bx(6, 0.5, 0.06), [0.9, 0.92, 1], [0, 8, z - 11.75]);
    } else if (i === 3) { // PILOT: field kiosk with striped awning and string lights
      S.add(bx(6, 1.1, 1.8), [0.9, 0.5, 0.3], [0, 0.55, z - 6]); S.add(bx(6.3, 0.12, 2.1), [0.95, 0.95, 0.97], [0, 1.15, z - 6]); S.add(bx(6, 4.5, 0.2), [0.95, 0.95, 0.97], [0, 3.3, z - 7.2]);
      for (let k = 0; k < 6; k++) S.add(bx(1.1, 0.16, 3.2), k % 2 ? [1, 1, 1] : [1, 0.45, 0.35], [-3.2 + k * 1.28, 5.2, z - 5.8], [0.25, 0, 0]);
      for (const sx of [-1, 1]) S.add(bx(0.25, 5.2, 0.25), [0.8, 0.8, 0.85], [sx * 3.3, 2.6, z - 4.4]);
      G.add(bx(4.4, 0.9, 0.08), [1, 0.9, 0.55], [0, 3.8, z - 7.05]);
      for (let k = 0; k < 18; k++) { const t = k / 17; G.add(sp(0.14), WARM, [-5.7 + t * 11.4, 5.9 - 0.7 * Math.sin(t * PI), z + 0.9]); }
    } else { // LAUNCHED: launch pad, gantry, banner
      S.add(cy(7.5, 8, 0.5, 40), [0.25, 0.27, 0.33], [0, 0.25, z - 9]); A.add(to(6.6, 0.1, 40), [1, 1, 1], [0, 0.55, z - 9], [PI / 2, 0, 0]);
      S.add(bx(0.7, 15, 0.7), [0.8, 0.82, 0.88], [6.5, 7.5, z - 9]); for (let k = 0; k < 6; k++) S.add(bx(2.6, 0.2, 0.2), [0.8, 0.82, 0.88], [5.2, 2 + k * 2.5, z - 9]);
      G.add(bx(8, 1.1, 0.1), [1, 0.6, 0.3], [0, 8.2, z + 0.5]); S.add(bx(10, 0.3, 2.5), [0.8, 0.82, 0.88], [0, 0.15, z + 4.5]);
    }
  });
  // trees
  for (let t = 0; t < 70; t++) {
    const x = (r() < 0.5 ? -1 : 1) * (11 + r() * 22), z = -6 - r() * 255, h = 0.8 + r() * 0.8;
    S.add(cy(0.25, 0.3, 1.6 * h), [0.35, 0.24, 0.16], [x, 0.8 * h, z]); S.add(co(1.6 * h, 3.4 * h), [0.12, 0.4, 0.28], [x, 3.2 * h, z]); S.add(co(1.2 * h, 2.6 * h), [0.18, 0.5, 0.32], [x, 4.8 * h, z]);
  }
  // backdrop campus blocks with lit windows
  for (let b = 0; b < 18; b++) {
    const sd = b % 2 ? 1 : -1, w = 10 + r() * 8, h = 14 + r() * 20, d = 10 + r() * 6, cx = sd * (42 + r() * 22), cz = -r() * 270 + 10;
    S.add(bx(w, h, d), [0.26 + r() * 0.1, 0.29 + r() * 0.08, 0.38], [cx, h / 2, cz]);
    for (let y = 3; y < h - 2; y += 4) for (let k = 0; k < d - 3; k += 3) if (r() < 0.7) G.add(bx(0.1, 1.6, 1.2), [WARM[0] * (0.4 + r() * 0.6), WARM[1] * (0.4 + r() * 0.6), 0.35], [cx - sd * (w / 2 + 0.05), y, cz - d / 2 + 2 + k]);
  }
  // lamp posts along the road
  for (let z = -8; z > -250; z -= 14) for (const sx of [-1, 1]) { S.add(cy(0.07, 0.09, 5), [0.2, 0.21, 0.25], [sx * 4.6, 2.5, z]); S.add(bx(0.9, 0.08, 0.08), [0.2, 0.21, 0.25], [sx * 4.2, 5, z]); G.add(sp(0.2), WARM, [sx * 3.8, 4.92, z]); }
  return { solid: S.bake(), glow: G.bake(), accent: A.bake() };
}

export function buildRocket() {
  const R = new Baker(), W: V = [0.95, 0.96, 0.98], P: V = [1, 0.37, 0.49];
  R.add(cy(1.1, 1.1, 7, 20), W, [0, 4.1, 0]).add(co(1.1, 2.2, 20), P, [0, 8.7, 0]).add(cy(1.12, 1.12, 0.5, 20), [1, 0.6, 0.3], [0, 3, 0]).add(sp(0.45), [0.15, 0.2, 0.3], [0, 6.3, 1.0], [0, 0, 0], [1, 1, 0.5]).add(cy(0.6, 0.9, 0.8), [0.2, 0.2, 0.25], [0, 0.3, 0]);
  for (let k = 0; k < 3; k++) { const a = (k * 2 * PI) / 3; R.add(bx(0.2, 2.2, 1.6), P, [Math.cos(a) * 1.3, 1.6, Math.sin(a) * 1.3], [0, -a, 0]); }
  return R.bake();
}

/** Characters: stylised people (~1.8 u) built from a lit body and two arms with shoulder pivots, so they can be animated. */
export type Anim = 'type' | 'hammer' | 'clip' | 'phone' | 'tablet' | 'brief';
type Prop = 'clip' | 'phone' | 'tablet' | 'hammer' | 'brief' | null;
interface Look { top: V; bottom: V; skin: V; hair: V; shoe?: V; kit?: 'student' | 'builder' | 'mentor' | 'dean' | 'recruiter' | 'plain'; long?: boolean }
const SK: V[] = [[0.93, 0.76, 0.62], [0.78, 0.56, 0.42], [0.55, 0.38, 0.28], [0.38, 0.25, 0.18]];
function body(l: Look): BufferGeometry {
  const B = new Baker(), shoe = l.shoe ?? [0.12, 0.12, 0.15];
  for (const sx of [-1, 1]) {
    B.add(new BoxGeometry(0.13, 0.09, 0.3), shoe, [sx * 0.1, 0.045, 0.05]).add(sp(0.065, 8, 6), shoe, [sx * 0.1, 0.07, 0.17], [0, 0, 0], [1, 0.7, 1]).add(bx(0.135, 0.02, 0.31), [0.9, 0.9, 0.92], [sx * 0.1, 0.01, 0.05]);
    B.add(cy(0.058, 0.048, 0.44, 10), l.bottom, [sx * 0.1, 0.3, 0]).add(cy(0.085, 0.062, 0.46, 10), l.bottom, [sx * 0.1, 0.72, 0]).add(sp(0.062, 8, 6), l.bottom, [sx * 0.1, 0.5, 0.005]).add(sp(0.095), l.top, [sx * 0.215, 1.5, 0]);
    B.add(sp(0.02, 6, 6), l.skin, [sx * 0.118, 1.72, 0], [0, 0, 0], [0.6, 1.2, 0.9]);
  }
  if (l.kit === 'mentor' || l.kit === 'dean' || l.kit === 'recruiter') { B.add(cy(0.19, 0.25, 0.42, 14), l.top, [0, 0.98, 0], [0, 0, 0], [1.05, 1, 0.72]).add(bx(0.16, 0.34, 0.012), [0.96, 0.96, 0.98], [0, 1.36, 0.118]).add(bx(0.05, 0.3, 0.012), l.top, [-0.065, 1.36, 0.124], [0, 0, 0.18]).add(bx(0.05, 0.3, 0.012), l.top, [0.065, 1.36, 0.124], [0, 0, -0.18]); }
  B.add(bx(0.34, 0.2, 0.2), l.bottom, [0, 1, 0]).add(cy(0.15, 0.135, 0.26, 12), l.top, [0, 1.13, 0], [0, 0, 0], [1.1, 1, 0.75]).add(cp(0.17, 0.2), l.top, [0, 1.4, 0], [0, 0, 0], [1.2, 1, 0.72]).add(cy(0.045, 0.05, 0.1), l.skin, [0, 1.57, 0])
    .add(sp(0.115), l.skin, [0, 1.72, 0], [0, 0, 0], [0.95, 1.12, 1]).add(new SphereGeometry(0.122, 12, 8, 0, PI * 2, 0, 1.4), l.hair, [0, 1.74, -0.012]);
  for (const sx of [-1, 1]) {
    B.add(sp(0.02, 8, 6), [0.96, 0.96, 0.98], [sx * 0.042, 1.733, 0.103], [0, 0, 0], [1.2, 0.8, 0.5]).add(sp(0.011, 6, 6), [0.1, 0.07, 0.05], [sx * 0.042, 1.733, 0.113]);
    B.add(bx(0.045, 0.009, 0.01), l.hair, [sx * 0.042, 1.768, 0.108], [0, 0, -sx * 0.12]);
  }
  B.add(sp(0.017, 8, 6), l.skin, [0, 1.703, 0.118], [0, 0, 0], [0.9, 1.1, 1.1]).add(bx(0.04, 0.007, 0.006), [0.55, 0.22, 0.22], [0, 1.668, 0.112]);
  B.add(bx(0.2, 0.05, 0.03), l.hair, [0, 1.795, 0.085], [0.25, 0, 0]);
  for (const sx of [-1, 1]) B.add(bx(0.025, 0.07, 0.06), l.hair, [sx * 0.108, 1.74, 0.02]);
  if (l.long) B.add(bx(0.24, 0.34, 0.1), l.hair, [0, 1.6, -0.1]).add(sp(0.06, 8, 6), l.hair, [0, 1.84, -0.07]);
  switch (l.kit) {
    case 'student': B.add(bx(0.3, 0.38, 0.14), [0.95, 0.6, 0.18], [0, 1.3, -0.2]).add(bx(1.2, 0.05, 0.62), [0.85, 0.86, 0.9], [0, 0.95, 0.42]).add(bx(0.3, 0.02, 0.2), [0.8, 0.82, 0.88], [0, 1.0, 0.4]).add(bx(0.32, 0.22, 0.015), [0.62, 0.86, 1], [0, 1.12, 0.3], [-0.25, 0, 0]); for (const sx of [-1, 1]) B.add(bx(0.05, 0.95, 0.05), [0.5, 0.5, 0.55], [sx * 0.58, 0.47, 0.42]); break;
    case 'builder': B.add(bx(0.24, 0.05, 0.05), [0.5, 0.85, 1], [0, 1.8, 0.115]).add(bx(0.2, 0.06, 0.12), l.top, [0, 1.3, 0.1]).add(bx(1.6, 0.6, 0.5), [0.6, 0.45, 0.3], [0, 0.3, 0.55]).add(bx(0.4, 0.25, 0.3), [0.85, 0.88, 0.95], [0.4, 0.72, 0.55]); break;
    case 'mentor': B.add(bx(0.06, 0.2, 0.012), [0.9, 0.3, 0.3], [0, 1.36, 0.125]).add(bx(0.6, 0.7, 0.35), [0.6, 0.45, 0.3], [0, 0.35, 0.5]); for (const sx of [-1, 1]) B.add(to(0.03, 0.006), [0.1, 0.1, 0.12], [sx * 0.045, 1.73, 0.116]); break;
    case 'dean': B.add(bx(0.045, 0.3, 0.02), [0.85, 0.2, 0.25], [0, 1.32, 0.125]); break;
    case 'recruiter': B.add(bx(0.03, 0.24, 0.01), [0.2, 0.2, 0.25], [0, 1.38, 0.125]).add(bx(0.08, 0.1, 0.012), [1, 1, 1], [0, 1.25, 0.127]); break;
  }
  return B.bake();
}
function arm(l: Look, prop: Prop): BufferGeometry {
  const B = new Baker(), e: V = [0, -0.31, 0];
  B.add(cp(0.045, 0.22), l.top, [0, -0.17, 0]).add(cp(0.04, 0.2), l.top, [0, e[1] - 0.1, 0.068], [-0.6, 0, 0]).add(bx(0.06, 0.08, 0.03), l.skin, [0, -0.55, 0.15], [-0.6, 0, 0]).add(cp(0.011, 0.03), l.skin, [0.035, -0.53, 0.16], [-0.6, 0, -0.5]).add(bx(0.055, 0.04, 0.022), l.skin, [0, -0.6, 0.18], [-0.9, 0, 0]);
  if (prop === 'clip') B.add(bx(0.26, 0.34, 0.025), [0.95, 0.95, 0.97], [0.02, -0.5, 0.21], [-0.3, 0, 0]).add(bx(0.08, 0.03, 0.03), [0.2, 0.2, 0.25], [0.02, -0.34, 0.25]);
  if (prop === 'phone') B.add(bx(0.07, 0.13, 0.012), [0.1, 0.1, 0.12], [0, -0.52, 0.17]).add(bx(0.06, 0.11, 0.004), [0.5, 0.8, 1], [0, -0.52, 0.178]);
  if (prop === 'tablet') B.add(bx(0.24, 0.17, 0.015), [0.12, 0.13, 0.16], [0, -0.5, 0.2], [-0.7, 0, 0]).add(bx(0.21, 0.14, 0.004), [0.9, 0.55, 0.3], [0, -0.5, 0.208], [-0.7, 0, 0]);
  if (prop === 'hammer') B.add(cy(0.015, 0.015, 0.3, 6), [0.5, 0.35, 0.2], [0, -0.55, 0.2], [-1.2, 0, 0]).add(bx(0.1, 0.06, 0.06), [0.4, 0.4, 0.45], [0, -0.68, 0.34]);
  if (prop === 'brief') B.add(bx(0.34, 0.24, 0.1), [0.4, 0.27, 0.2], [0, -0.68, 0.14]);
  return B.bake();
}
export interface CastSpec { stage: number; x: number; z: number; ry: number; anim: Anim; body: BufferGeometry; armR: BufferGeometry; armL: BufferGeometry }
export function buildCast(): CastSpec[] {
  const mk = (stage: number, x: number, z: number, ry: number, anim: Anim, l: Look, pr: Prop, pl: Prop = null): CastSpec => ({ stage, x, z, ry, anim, body: body(l), armR: arm(l, pr), armL: arm(l, pl) });
  return [
    mk(0, -1.7, 4, 0.5, 'type', { top: [0.16, 0.5, 0.95], bottom: [0.2, 0.25, 0.4], skin: SK[1], hair: [0.1, 0.08, 0.08], shoe: [0.95, 0.95, 1], kit: 'student' }, null),
    mk(1, 3.4, 4, -0.5, 'hammer', { top: [0.95, 0.5, 0.15], bottom: [0.9, 0.45, 0.12], skin: SK[0], hair: [0.35, 0.2, 0.1], long: true, kit: 'builder' }, 'hammer'),
    mk(2, 3.2, 4.5, -0.5, 'clip', { top: [0.19, 0.62, 0.4], bottom: [0.15, 0.17, 0.22], skin: SK[2], hair: [0.82, 0.82, 0.85], long: true, kit: 'mentor' }, 'clip'),
    mk(3, -4.2, 3, 0.5, 'phone', { top: [0.9, 0.5, 0.3], bottom: [0.2, 0.25, 0.4], skin: SK[3], hair: [0.06, 0.05, 0.05] }, 'phone'),
    mk(3, 0.6, 2, -0.1, 'tablet', { top: [0.5, 0.45, 0.85], bottom: [0.15, 0.17, 0.22], skin: SK[1], hair: [0.1, 0.08, 0.08], long: true }, 'tablet', 'tablet'),
    mk(3, 4.6, 3, -0.5, 'phone', { top: [0.95, 0.8, 0.25], bottom: [0.3, 0.3, 0.35], skin: SK[0], hair: [0.3, 0.2, 0.12] }, 'phone'),
    mk(4, -3.4, 4.5, 0.5, 'tablet', { top: [0.18, 0.2, 0.28], bottom: [0.14, 0.15, 0.2], skin: SK[1], hair: [0.75, 0.76, 0.8], kit: 'dean' }, 'tablet', 'tablet'),
    mk(4, 3.4, 4.5, -0.5, 'brief', { top: [0.72, 0.35, 0.92], bottom: [0.15, 0.15, 0.2], skin: SK[2], hair: [0.06, 0.05, 0.05], long: true, kit: 'recruiter' }, null, 'brief'),
  ];
}

/** Background extra: one merged walker (~1.75 u) tagged per part (aMeta = [part id, side]) so a vertex shader can swing legs and arms. */
export function buildWalker(): BufferGeometry {
  const W = new Baker(true), c: V = [1, 1, 1];
  W.add(cp(0.16, 0.38), c, [0, 1.25, 0], [0, 0, 0], [1.15, 1, 0.7], [0, 0]).add(sp(0.11), c, [0, 1.68, 0], [0, 0, 0], [0.95, 1.12, 1], [1, 0]).add(new SphereGeometry(0.118, 10, 8, 0, PI * 2, 0, 1.4), c, [0, 1.7, -0.01], [0, 0, 0], [1, 1, 1], [2, 0]);
  for (const sx of [-1, 1]) {
    W.add(cy(0.075, 0.062, 0.86, 8), c, [sx * 0.09, 0.5, 0], [0, 0, 0], [1, 1, 1], [3, sx]).add(bx(0.12, 0.07, 0.27), c, [sx * 0.09, 0.035, 0.04], [0, 0, 0], [1, 1, 1], [5, sx]);
    W.add(cp(0.04, 0.5), c, [sx * 0.23, 1.2, 0], [0, 0, 0], [1, 1, 1], [4, sx]).add(sp(0.04, 6, 6), c, [sx * 0.23, 0.9, 0], [0, 0, 0], [1, 1, 1], [6, sx]);
  }
  return W.bake();
}
