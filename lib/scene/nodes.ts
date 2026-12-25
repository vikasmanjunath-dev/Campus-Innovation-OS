/**
 * Deterministic SAMPLE constellation. Every node is invented sample data: no real students,
 * colleges, companies or hires. Plain TS (no three import) so DOM demos and the scene share it.
 */
import { CONSTELLATION, EVIDENCE_ORDER, type Audience, type EvidenceLevel } from "./score";

export const STACKS = ["React", "Node", "Python", "Flutter", "Embedded C", "ML", "Java"] as const;
export type Stack = (typeof STACKS)[number];
export const YEARS = [2, 3, 4] as const;
export type CollegeYear = (typeof YEARS)[number];

export type SampleNode = {
  i: number;
  /** World position. */
  x: number;
  y: number;
  z: number;
  evidence: EvidenceLevel;
  stacks: Stack[];
  year: CollegeYear;
  /** Anonymous label, e.g. "A07". Never a real name. */
  tag: string;
};

/** Small, fast, seedable PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(): SampleNode[] {
  const r = rng(20261124);
  const [cx, cy, cz] = CONSTELLATION.center;
  const [sx, sy, sz] = CONSTELLATION.spread;
  const out: SampleNode[] = [];
  for (let i = 0; i < CONSTELLATION.count; i++) {
    // Uniform-ish point in an ellipsoid.
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const rad = Math.cbrt(r());
    const s = Math.sqrt(1 - u * u);
    const roll = r();
    const evidence: EvidenceLevel = roll < 0.55 ? "self" : roll < 0.85 ? "mentor" : "verified";
    const n = 1 + Math.floor(r() * 2);
    const stacks: Stack[] = [];
    while (stacks.length < n) {
      const s2 = STACKS[Math.floor(r() * STACKS.length)];
      if (!stacks.includes(s2!)) stacks.push(s2!);
    }
    out.push({
      i,
      x: cx + sx * rad * s * Math.cos(th),
      y: cy + sy * rad * u,
      z: cz + sz * rad * s * Math.sin(th),
      evidence,
      stacks,
      year: YEARS[Math.floor(r() * YEARS.length)]!,
      tag: `${String.fromCharCode(65 + (i % 26))}${String(Math.floor(i / 26) + 1).padStart(2, "0")}`,
    });
  }
  return out;
}

export const NODES: readonly SampleNode[] = build();

/** The first `classSize` nodes stand in for the teacher's sample class. */
export const CLASS_NODE_IDS = Array.from({ length: CONSTELLATION.classSize }, (_, i) => i);

export type RecruiterFilter = { stack: Stack | "any"; year: CollegeYear | "any"; minEvidence: EvidenceLevel };

export const DEFAULT_FILTER: RecruiterFilter = { stack: "any", year: "any", minEvidence: "self" };

export function matches(n: SampleNode, f: RecruiterFilter): boolean {
  if (f.stack !== "any" && !n.stacks.includes(f.stack)) return false;
  if (f.year !== "any" && n.year !== f.year) return false;
  return EVIDENCE_ORDER.indexOf(n.evidence) >= EVIDENCE_ORDER.indexOf(f.minEvidence);
}

/** Verified first, then mentor-reviewed, then self-reported. Stable within a level. */
export function shortlist(f: RecruiterFilter, limit = 5): SampleNode[] {
  return NODES.filter((n) => n.i !== CONSTELLATION.igniteIndex && matches(n, f))
    .sort((a, b) => EVIDENCE_ORDER.indexOf(b.evidence) - EVIDENCE_ORDER.indexOf(a.evidence) || a.i - b.i)
    .slice(0, limit);
}

/** Which nodes glow for an audience when no demo is driving the mask. */
export function audienceMask(a: Audience): Float32Array {
  const m = new Float32Array(CONSTELLATION.count);
  for (const n of NODES) {
    if (a === "student") m[n.i] = n.evidence === "self" ? 0.7 : 0.15;
    else if (a === "teacher") m[n.i] = n.i < CONSTELLATION.classSize ? 1 : 0.1;
    else m[n.i] = n.evidence === "verified" ? 1 : n.evidence === "mentor" ? 0.35 : 0.08;
  }
  return m;
}
