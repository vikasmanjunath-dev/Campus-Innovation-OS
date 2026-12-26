/**
 * SCENE SCORE: the single source of truth for the landing dive.
 * Plain constants and pure functions. NO three.js import, so the main bundle never pulls the 3D chunk.
 * The scene (components/landing/scene/scene.ts), the scroll driver and the DOM all read from here.
 *
 * Progress p runs 0..1 down the dive. Each row below owns a p-range, a world z, and a camera key.
 *
 * | Stage   | p range     | Gate z | Camera dwell (p, z)  | What lights up in the scene          | DOM panel                |
 * |---------|-------------|--------|----------------------|--------------------------------------|--------------------------|
 * | INTRO   | 0.00-0.12   |  none  | start (0.00, z=16)   | dust field, camera drifts forward    | hero + audience cards    |
 * | IDEA    | 0.12-0.30   |  -18   | (0.21, z=-6)         | gate 1 pulses, spark ignites on type | student demo             |
 * | BUILD   | 0.30-0.50   |  -46   | (0.40, z=-34)        | commit branch grows with local p     | repo + CI panel          |
 * | REVIEW  | 0.50-0.68   |  -74   | (0.59, z=-62)        | milestone ring fills with local p    | teacher demo             |
 * | SHIP    | 0.68-0.86   | -102   | (0.77, z=-90)        | three evidence tags light up         | ship panel               |
 * | HIRED   | 0.86-1.00   | -130   | (0.91, z=-118)       | camera pulls back, constellation     | recruiter demo + CTA     |
 *
 * To retune the flight, edit GATES and CAMERA_KEYS only. `tests/unit/score.test.ts` checks the ranges are
 * contiguous, the keys are sorted, and this file imports nothing.
 */

export type Audience = "student" | "teacher" | "recruiter";
export const AUDIENCES: readonly Audience[] = ["student", "teacher", "recruiter"] as const;
export const DEFAULT_AUDIENCE: Audience = "student";

export function isAudience(v: unknown): v is Audience {
  return v === "student" || v === "teacher" || v === "recruiter";
}

/** Shader colours are 0..1 floats; `hex` is for CSS and the OG image. */
export const AUDIENCE_META: Record<
  Audience,
  {
    label: string;
    hex: string;
    rgb: readonly [number, number, number];
    h1: string;
    sub: string;
    cta: { label: string; href: string };
    demoGate: 1 | 3 | 5;
    demoLabel: string;
  }
> = {
  student: {
    label: "Student",
    hex: "#22D3EE",
    rgb: [0.133, 0.827, 0.933],
    h1: "Show what you built, not just what you studied.",
    sub: "Add your project, link the repo, and let a mentor sign off each milestone. Employers see evidence, not claims.",
    cta: { label: "Add my project", href: "/signup" },
    demoGate: 1,
    demoLabel: "Try the project builder",
  },
  teacher: {
    label: "Teacher",
    hex: "#FBBF24",
    rgb: [0.984, 0.749, 0.141],
    h1: "See every project's progress before the viva.",
    sub: "Track milestones, last commits and blockers for your whole class. Nudge teams who stall, before marks are due.",
    cta: { label: "Track my class", href: "/signup" },
    demoGate: 3,
    demoLabel: "Try the class tracker",
  },
  recruiter: {
    label: "Recruiter",
    hex: "#A78BFA",
    rgb: [0.655, 0.545, 0.98],
    h1: "Hire developers whose work you can verify.",
    sub: "Filter by stack, year and evidence level. Every claim shows what was checked, and who checked it.",
    cta: { label: "Browse verified builders", href: "#waitlist" },
    demoGate: 5,
    demoLabel: "Try the builder search",
  },
};

/** Gates in flight order. `z` is world depth (camera flies toward -z). */
export const GATES = [
  { n: 1, id: "idea", label: "Idea", z: -18, p: [0.12, 0.3] },
  { n: 2, id: "build", label: "Build", z: -46, p: [0.3, 0.5] },
  { n: 3, id: "review", label: "Review", z: -74, p: [0.5, 0.68] },
  { n: 4, id: "ship", label: "Ship", z: -102, p: [0.68, 0.86] },
  { n: 5, id: "hired", label: "Hired", z: -130, p: [0.86, 1.0] },
] as const;

export type GateDef = (typeof GATES)[number];
export const INTRO_RANGE = [0, 0.12] as const;
export const GATE_RADIUS = 3;
/** Horizontal camera shift on wide screens, so the gate sits left of the DOM panel. */
export const SIDE_OFFSET = 3.6;
/** Below this viewport width the camera stays centred; panels sit over the scene. */
export const WIDE_MIN_PX = 1024;

export type CameraKey = {
  p: number;
  pos: readonly [number, number, number];
  look: readonly [number, number, number];
  /** 1 applies SIDE_OFFSET on wide screens, 0 stays on the axis (used to pass through a gate). */
  side: number;
};

/** Dwell keys sit 12 units before a gate; pass keys sit on the gate plane, centred, to fly through it. */
export const CAMERA_KEYS: readonly CameraKey[] = [
  { p: 0.0, pos: [0, 0.8, 16], look: [0, 0, -30], side: 0 },
  { p: 0.12, pos: [0, 0.5, 4], look: [0, 0, -30], side: 0.5 },
  { p: 0.21, pos: [0, 0.3, -6], look: [0, 0, -37], side: 1 },
  { p: 0.3, pos: [0, 0, -18], look: [0, 0, -50], side: 0 },
  { p: 0.4, pos: [0, -0.2, -34], look: [0, 0, -65], side: 1 },
  { p: 0.5, pos: [0, 0, -46], look: [0, 0, -78], side: 0 },
  { p: 0.59, pos: [0, 0.2, -62], look: [0, 0, -93], side: 1 },
  { p: 0.68, pos: [0, 0, -74], look: [0, 0, -106], side: 0 },
  { p: 0.77, pos: [0, 0, -90], look: [0, 0, -121], side: 1 },
  { p: 0.86, pos: [0, 0, -102], look: [0, 0, -134], side: 0 },
  { p: 0.91, pos: [0, 0.4, -118], look: [0, 0, -150], side: 1 },
  { p: 0.95, pos: [0, 1.5, -134], look: [0, 0, -172], side: 0 },
  { p: 1.0, pos: [0, 24, -92], look: [0, -4, -172], side: 0 },
] as const;

export const CONSTELLATION = {
  center: [0, 0, -172] as const,
  /** Half-extents of the ellipsoid the nodes fill. */
  spread: [46, 20, 28] as const,
  /** Node count. Hard limit from the brief is 300. */
  count: 240,
  /** Reserved instance that the student demo ignites. */
  igniteIndex: 239,
  classSize: 12,
} as const;

/** Node colour = evidence status. Accent is added on top, never used for status. */
export const STATUS = {
  self: { label: "Self-reported", hex: "#6B7385", rgb: [0.42, 0.45, 0.52] },
  mentor: { label: "Mentor-reviewed", hex: "#8AB4FF", rgb: [0.54, 0.71, 1.0] },
  verified: { label: "Verified", hex: "#7CF2C0", rgb: [0.49, 0.95, 0.75] },
} as const;
export type EvidenceLevel = keyof typeof STATUS;
export const EVIDENCE_ORDER: readonly EvidenceLevel[] = ["self", "mentor", "verified"] as const;

export const PERF = {
  /** Rolling average over this many frames. */
  windowFrames: 60,
  /** Average frame time above this triggers the next degradation step. */
  budgetMs: 24,
  dprCap: 2,
  dprCapMobile: 1.5,
  dprFloor: 1,
  dustCount: 1800,
  maxNodes: 300,
  parallaxDeg: 2,
  /** Larger = snappier camera. Never 0, never infinite: the camera must not snap. */
  cameraDamping: 4.5,
  /** Seconds for accent and glow changes. Audience switch must feel instant (<300ms). */
  accentTau: 0.09,
} as const;

/** Step order of the frame guard. Auto-restore never happens. */
export const DEGRADE_STEPS = ["dpr", "particles", "calm"] as const;
export type DegradeStep = (typeof DEGRADE_STEPS)[number];

export const STORAGE = { audience: "campus_audience_v1", mode: "campus_scene_mode_v1" } as const;

/* ───────── pure helpers ───────── */

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Which gate (1..5) owns p; 0 while in the intro. */
export function gateAt(p: number): 0 | 1 | 2 | 3 | 4 | 5 {
  for (const g of GATES) if (p < g.p[1]) return p < g.p[0] ? 0 : (g.n as 1 | 2 | 3 | 4 | 5);
  return 5;
}

/** 0..1 progress inside gate n's own range. */
export function localProgress(p: number, n: number): number {
  const g = GATES[n - 1];
  return clamp((p - g!.p[0]) / (g!.p[1] - g!.p[0]));
}

/**
 * Map p to a fractional camera-key index. Within a segment the move is eased: 55% easeInOutCubic, 45% linear,
 * so the camera lingers at dwell keys but never stops dead while passing a gate.
 */
export function keyPosition(p: number, keys: readonly CameraKey[] = CAMERA_KEYS): { i: number; f: number } {
  const pp = clamp(p);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]!.p;
    const b = keys[i + 1]!.p;
    if (pp <= b) {
      const raw = b === a ? 0 : (pp - a) / (b - a);
      return { i, f: lerp(raw, easeInOutCubic(raw), 0.55) };
    }
  }
  return { i: keys.length - 2, f: 1 };
}

export function parseAudience(raw: string | string[] | null | undefined): Audience | null {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return isAudience(v) ? v : null;
}
