/** Scene "score": every constant that drives the dive. NO three.js import, so the main bundle never pulls the 3D chunk. */
export const AUDIENCES = ['student', 'teacher', 'recruiter'] as const;
export type Audience = (typeof AUDIENCES)[number];
/** Brand roles from the project tokens: Student = Build blue, Teacher = Mentor green, Recruiter = Analytics purple. */
export const ACCENT: Record<Audience, [number, number, number]> = { student: [0.16, 0.59, 1], teacher: [0.19, 0.82, 0.35], recruiter: [0.75, 0.35, 0.95] }; // dark canvas
export const ACCENT_LIGHT: Record<Audience, [number, number, number]> = { student: [0, 0.44, 0.89], teacher: [0.08, 0.55, 0.2], recruiter: [0.56, 0.24, 0.71] }; // light canvas (ink)
export const ACCENT_HEX: Record<Audience, string> = { student: '#2997ff', teacher: '#30d158', recruiter: '#bf5af2' };

/** Total dive height in vh. Section min-heights in index.html = (range width) * DIVE_VH. */
export const DIVE_VH = 1400;
export const GATES = [
  { id: 'idea', name: 'IDEA', z: -40, p: [0.12, 0.3] },
  { id: 'build', name: 'PROTOTYPE', z: -85, p: [0.3, 0.5] },
  { id: 'review', name: 'VALIDATION', z: -130, p: [0.5, 0.68] },
  { id: 'ship', name: 'PILOT', z: -175, p: [0.68, 0.86] },
  { id: 'hired', name: 'LAUNCHED', z: -220, p: [0.86, 1] },
] as const;
/** The project's real lifecycle (PRD PROJ-03). A stage change is a mentor-decided request, never an edit. */
export const STAGES = ['Idea', 'Prototype', 'Validation', 'Pilot', 'Launched'] as const;
export const STAGE_SHARE = [0.38, 0.26, 0.18, 0.12, 0.06]; // sample funnel: most projects are early
export const GATE_RADIUS = 8;

/** Camera anchors: progress p -> position and look target. Segments ease with easeInOutCubic so the camera dwells at each gate. */
export const CAM: { p: number; pos: [number, number, number]; look: [number, number, number] }[] = [
  { p: 0, pos: [0, 2.4, 10], look: [0, 3, -30] },
  { p: 0.12, pos: [0, 2, -18], look: [0, 3.5, -50] },
  { p: 0.21, pos: [-0.5, 1.7, -29], look: [-0.3, 2.6, -50] },
  { p: 0.4, pos: [0.5, 1.7, -74], look: [0, 2.8, -95] },
  { p: 0.59, pos: [-0.5, 1.7, -119], look: [0, 2.8, -140] },
  { p: 0.77, pos: [0.3, 1.7, -164], look: [0, 2.8, -185] },
  { p: 0.93, pos: [0, 1.9, -209], look: [0, 3.5, -235] },
  { p: 1, pos: [-34, 30, -118], look: [0, 7, -215] }, // crane up: the whole campus, the launch, the sunrise
];
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Node status colours: self-reported, mentor-reviewed, verified. */
export const STATUS_RGB: [number, number, number][] = [[0.63, 0.63, 0.65], [0.54, 0.71, 1], [0.19, 0.82, 0.35]];
export const STATUS_RGB_LIGHT: [number, number, number][] = [[0.43, 0.43, 0.45], [0, 0.4, 0.8], [0.08, 0.44, 0.18]];
export const LEVEL_NAMES = ['Self-reported', 'Mentor-reviewed', 'Verified'] as const;
export const NODE_COUNT = 240; // 239 sample builders + 1 "yours"
export const YOURS = 239;
export const CLASS_SIZE = 12;

export const QUALITY = { frameBudgetMs: 24, window: 60, dprMobileCap: 1.5, dustCount: 3200, parallaxRad: 0.035 };

/** State shared between DOM demos and the scene (plain data, no three.js). */
export const shared = {
  audience: 'student' as Audience,
  progress: 0,
  yours: 0, // 0|1 ignite the student's node
  flash: 0, // set to 1 to pulse the new node
  evidence: [0, 0, 0, 0],
  mask: new Uint8Array(NODE_COUNT).fill(1), // recruiter filter match
  classOn: new Uint8Array(CLASS_SIZE).fill(1),
  focus: -1, // teacher-selected class project
  milestone: -1, // 0..1 when a class project is focused
  light: false, // page theme: light canvas #FBFBFD or dark #000
  pick: -1, // node clicked in the 3D view
  onPick: undefined as undefined | ((i: number) => void),
};

export function rng(seed: number) { return () => ((seed = (seed + 0x6d2b79f5) | 0), (((t) => ((t = Math.imul(t ^ (t >>> 15), t | 1)), (t ^= t + Math.imul(t ^ (t >>> 7), t | 61)), ((t ^ (t >>> 14)) >>> 0) / 4294967296)))(seed)); }
export const STACKS = ['React', 'Node', 'Python', 'Flutter', 'Embedded C', 'ML', 'Java', 'Jest', 'Pytest'];
export interface Builder { i: number; id: string; year: number; stacks: string[]; level: 0 | 1 | 2; stage: number; pos: [number, number, number] }

/** Deterministic SAMPLE builders. No real people, colleges or companies. */
export function makeBuilders(): Builder[] {
  const r = rng(20261124);
  const out: Builder[] = [];
  for (let i = 0; i < NODE_COUNT - 1; i++) {
    const n = 1 + Math.floor(r() * 3), st = new Set<string>();
    while (st.size < n) st.add(STACKS[Math.floor(r() * STACKS.length)]);
    const lv = r(), level = (lv < 0.6 ? 0 : lv < 0.88 ? 1 : 2) as 0 | 1 | 2;
    const a = r() * Math.PI * 2, sr = r();
    // each project lives at its approved stage: nodes cluster around that stage's gate
    let stage = 0, acc = 0; for (let k = 0; k < 5; k++) { acc += STAGE_SHARE[k]; if (sr < acc) { stage = k; break; } stage = 4; }
    if (i < CLASS_SIZE) stage = 2; // the sample class sits at Validation
    // project lanterns float above the road, around the set of the stage they have reached
    const pos: [number, number, number] = i < CLASS_SIZE
      ? [(a < Math.PI ? 1 : -1) * (9 + r() * 6), 3 + r() * 6, GATES[2].z + (r() - 0.5) * 20]
      : [(r() - 0.5) * 46, 3.4 + r() * 10, GATES[stage].z + (r() - 0.5) * 34];
    out.push({ i, id: String(i + 1).padStart(3, '0'), year: 1 + Math.floor(r() * 4), stacks: [...st], level, stage, pos });
  }
  return out;
}
export const YOURS_POS: [number, number, number] = [-1.7, 4.6, -36]; // above the student at the Idea set
