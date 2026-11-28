/**
 * Decides whether the 3D scene may start. Runs in the main bundle, so it stays tiny and imports no three.js.
 * Calm mode is the default whenever any signal says the device or the person would rather not.
 */
import { STORAGE } from "./score";
import type { ModeReason, SceneMode } from "./store";

export type Decision = { mode: SceneMode; reason: ModeReason };

/** Software or very old mobile GPUs. Matching is deliberately conservative: unknown GPUs get the scene. */
export const LOW_END_GPU = /swiftshader|llvmpipe|softpipe|software|basic render|mali-4|mali-t[1-7]\d\d|adreno \(?tm\)? ?[2-3]\d\d|powervr sgx|videocore/i;

export function isLowEndGpu(renderer: string): boolean {
  return LOW_END_GPU.test(renderer);
}

type NavExtra = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

export function detect(win: Window = window): Decision {
  const nav = win.navigator as NavExtra;
  try {
    const saved = win.localStorage.getItem(STORAGE.mode);
    const q = new URLSearchParams(win.location.search).get("scene");
    if (q === "full" || q === "calm") return { mode: q, reason: "user" };
    if (saved === "full" || saved === "calm") return { mode: saved, reason: "user" };
  } catch {
    /* storage blocked: fall through to device signals */
  }
  if (win.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return { mode: "calm", reason: "reduced-motion" };
  if (nav.connection?.saveData) return { mode: "calm", reason: "save-data" };
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) return { mode: "calm", reason: "low-memory" };

  const canvas = win.document.createElement("canvas");
  const gl = canvas.getContext("webgl2") as WebGL2RenderingContext | null;
  if (!gl) return { mode: "calm", reason: "no-webgl2" };
  let renderer = "";
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  if (ext) renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "");
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (renderer && isLowEndGpu(renderer)) return { mode: "calm", reason: "low-end-gpu" };
  return { mode: "full", reason: "user" };
}

export const REASON_TEXT: Record<ModeReason, string> = {
  user: "You chose this.",
  "reduced-motion": "Your device asks for reduced motion.",
  "save-data": "Data Saver is on.",
  "low-memory": "This device has limited memory.",
  "no-webgl2": "This browser has no WebGL 2.",
  "low-end-gpu": "This graphics chip is too slow for the 3D view.",
  "frame-guard": "The 3D view was slowing down, so it paused itself.",
  error: "The 3D view could not start.",
  loading: "",
};
