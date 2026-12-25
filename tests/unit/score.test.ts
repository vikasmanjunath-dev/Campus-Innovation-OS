import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  AUDIENCE_META, AUDIENCES, CAMERA_KEYS, CONSTELLATION, GATES, INTRO_RANGE, PERF, easeInOutCubic, gateAt, keyPosition, localProgress, parseAudience,
} from "@/lib/scene/score";
import { NODES, DEFAULT_FILTER, matches, shortlist, audienceMask } from "@/lib/scene/nodes";
import { isLowEndGpu } from "@/lib/scene/capability";

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

describe("scene score", () => {
  it("imports nothing, so the main bundle never pulls three.js", () => {
    const src = readFileSync("lib/scene/score.ts", "utf8");
    expect(src).not.toMatch(/^\s*import\s/m);
    for (const f of ["lib/scene/nodes.ts", "lib/scene/capability.ts"]) expect(readFileSync(f, "utf8")).not.toMatch(/from "three/);
  });

  it("p-ranges are contiguous from 0 to 1", () => {
    expect(INTRO_RANGE[0]).toBe(0);
    expect(GATES[0].p[0]).toBe(INTRO_RANGE[1]);
    GATES.forEach((g, i) => {
      expect(g.p[1]).toBeGreaterThan(g.p[0]);
      if (i) expect(g.p[0]).toBe(GATES[i - 1]!.p[1]);
    });
    expect(GATES[GATES.length - 1]!.p[1]).toBe(1);
  });

  it("camera keys are sorted, start at 0, end at 1, and gates sit in front of the camera dwell", () => {
    expect(CAMERA_KEYS[0]!.p).toBe(0);
    expect(CAMERA_KEYS[CAMERA_KEYS.length - 1]!.p).toBe(1);
    CAMERA_KEYS.forEach((k, i) => i && expect(k.p).toBeGreaterThan(CAMERA_KEYS[i - 1]!.p));
    GATES.forEach((g) => {
      const dwell = CAMERA_KEYS.find((k) => Math.abs(k.p - (g.p[0] + g.p[1]) / 2) < 0.03 && k.side === 1)!;
      expect(dwell, `dwell key for gate ${g.n}`).toBeTruthy();
      expect(dwell.pos[2]).toBeGreaterThan(g.z);
    });
  });

  it("gateAt and localProgress follow the table", () => {
    expect(gateAt(0)).toBe(0);
    expect(gateAt(0.2)).toBe(1);
    expect(gateAt(0.45)).toBe(2);
    expect(gateAt(0.6)).toBe(3);
    expect(gateAt(0.7)).toBe(4);
    expect(gateAt(0.99)).toBe(5);
    expect(gateAt(1)).toBe(5);
    expect(localProgress(0.21, 1)).toBeCloseTo(0.5, 2);
    expect(localProgress(0, 3)).toBe(0);
    expect(localProgress(1, 3)).toBe(1);
  });

  it("easing is monotonic and the camera map never jumps", () => {
    let prev = -1;
    for (let t = 0; t <= 1.0001; t += 0.01) {
      const e = easeInOutCubic(Math.min(1, t));
      expect(e).toBeGreaterThanOrEqual(prev);
      prev = e;
    }
    let last = 0;
    for (let p = 0; p <= 1.0001; p += 0.002) {
      const { i, f } = keyPosition(p);
      const u = i + f;
      expect(u).toBeGreaterThanOrEqual(last - 1e-9);
      expect(u - last).toBeLessThan(0.1);
      last = u;
    }
  });

  it("perf constants stay inside the brief", () => {
    expect(PERF.budgetMs).toBeLessThanOrEqual(24);
    expect(PERF.windowFrames).toBe(60);
    expect(PERF.dprCapMobile).toBeLessThanOrEqual(1.5);
    expect(PERF.parallaxDeg).toBeLessThanOrEqual(2);
    expect(CONSTELLATION.count).toBeLessThanOrEqual(PERF.maxNodes);
  });

  it("audience accents meet 4.5:1 as text and as button fill with dark ink on the depth background", () => {
    for (const a of AUDIENCES) {
      expect(ratio(AUDIENCE_META[a].hex, "#04060b"), a).toBeGreaterThanOrEqual(4.5);
      expect(ratio("#04060b", AUDIENCE_META[a].hex), a).toBeGreaterThanOrEqual(4.5);
      expect(ratio(AUDIENCE_META[a].hex, "#0c101a"), `${a} on panel`).toBeGreaterThanOrEqual(4.5);
    }
    expect(ratio("#a9b3c6", "#0c101a")).toBeGreaterThanOrEqual(4.5);
    expect(ratio("#8791a5", "#04060b")).toBeGreaterThanOrEqual(4.5);
  });

  it("audience copy matches the brief and sentences stay short", () => {
    expect(AUDIENCE_META.student.h1).toBe("Show what you built, not just what you studied.");
    expect(AUDIENCE_META.teacher.h1).toBe("See every project's progress before the viva.");
    expect(AUDIENCE_META.recruiter.h1).toBe("Hire developers whose work you can verify.");
    for (const a of AUDIENCES) for (const s of AUDIENCE_META[a].sub.split(/(?<=\.)\s/)) expect(s.split(/\s+/).length).toBeLessThanOrEqual(18);
    expect(parseAudience("teacher")).toBe("teacher");
    expect(parseAudience("admin")).toBeNull();
    expect(parseAudience(["recruiter", "x"])).toBe("recruiter");
  });
});

describe("sample constellation", () => {
  it("is deterministic, within the node budget, and uses no real names", () => {
    expect(NODES).toHaveLength(CONSTELLATION.count);
    expect(NODES[5]!.tag).toMatch(/^[A-Z]\d{2}$/);
    expect(new Set(NODES.map((n) => n.tag)).size).toBe(NODES.length);
    expect(NODES.some((n) => n.evidence === "verified")).toBe(true);
  });
  it("filters and ranks verified first", () => {
    const l = shortlist({ ...DEFAULT_FILTER, minEvidence: "mentor" }, 8);
    expect(l.length).toBeGreaterThan(0);
    expect(l.every((n) => n.evidence !== "self")).toBe(true);
    const order = l.map((n) => n.evidence);
    expect(order).toEqual([...order].sort((a, b) => (a === "verified" ? 0 : 1) - (b === "verified" ? 0 : 1)));
    expect(NODES.filter((n) => matches(n, { stack: "any", year: "any", minEvidence: "verified" })).every((n) => n.evidence === "verified")).toBe(true);
  });
  it("audience masks light different nodes", () => {
    const s = audienceMask("student"), t = audienceMask("teacher"), r = audienceMask("recruiter");
    expect(t[0]).toBe(1);
    expect(t[CONSTELLATION.classSize + 5]).toBeLessThan(0.2);
    expect(Array.from(s)).not.toEqual(Array.from(r));
  });
});

describe("capability heuristics", () => {
  it("flags software and old mobile GPUs, not common ones", () => {
    for (const r of ["Google SwiftShader", "llvmpipe (LLVM 15)", "Mali-400 MP", "Adreno (TM) 306", "Microsoft Basic Render Driver"]) expect(isLowEndGpu(r), r).toBe(true);
    for (const r of ["ANGLE (Apple, Apple M2, OpenGL 4.1)", "ANGLE (NVIDIA, GeForce RTX 3060)", "Mali-G78", "Adreno (TM) 650"]) expect(isLowEndGpu(r), r).toBe(false);
  });
});
