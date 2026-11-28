/**
 * Tiny external store shared by the DOM and the (lazy) scene. No three import.
 * The scene reads `state` every frame; React reads slices through useSyncExternalStore.
 */
import * as React from "react";
import { CONSTELLATION, DEFAULT_AUDIENCE, STORAGE, type Audience, type DegradeStep } from "./score";
import { audienceMask } from "./nodes";

export type SceneMode = "calm" | "full";
export type ModeReason = "user" | "reduced-motion" | "save-data" | "low-memory" | "no-webgl2" | "low-end-gpu" | "frame-guard" | "error" | "loading";

export type SceneState = {
  audience: Audience;
  /** Raw scroll-derived progress 0..1. The scene damps it. */
  p: number;
  /** Gate under the reading line, 0 = intro. */
  gate: 0 | 1 | 2 | 3 | 4 | 5;
  mode: SceneMode;
  reason: ModeReason;
  /** True once the 3D chunk is mounted and rendering. */
  live: boolean;
  /** Wide layout shifts the camera sideways. */
  wide: boolean;
  /** Target glow 0..1 per node. The scene eases toward it. */
  mask: Float32Array;
  /** Student demo: a new node ignites. `seq` bumps on every change so the scene can pulse. */
  ignite: { on: boolean; seq: number };
  /** Teacher demo: node to pulse once. */
  focus: { id: number; seq: number };
  degrade: DegradeStep | null;
};

export const state: SceneState = {
  audience: DEFAULT_AUDIENCE,
  p: 0,
  gate: 0,
  mode: "calm",
  reason: "loading",
  live: false,
  wide: true,
  mask: audienceMask(DEFAULT_AUDIENCE),
  ignite: { on: false, seq: 0 },
  focus: { id: -1, seq: 0 },
  degrade: null,
};

const subs = new Set<() => void>();
export function emit() {
  subs.forEach((f) => f());
}
export function subscribe(f: () => void) {
  subs.add(f);
  return () => subs.delete(f);
}

export function setAudience(a: Audience) {
  if (state.audience === a) return;
  state.audience = a;
  state.mask = audienceMask(a);
  if (typeof document !== "undefined") document.documentElement.dataset.audience = a;
  try {
    localStorage.setItem(STORAGE.audience, a);
  } catch {
    /* private mode: the switch still works for this visit */
  }
  emit();
}

export function setMask(m: Float32Array) {
  if (m.length !== CONSTELLATION.count) return;
  state.mask = m;
}

export function setMode(mode: SceneMode, reason: ModeReason, persist = false) {
  state.mode = mode;
  state.reason = reason;
  if (mode === "calm") state.live = false;
  else state.degrade = null;
  if (persist) {
    try {
      localStorage.setItem(STORAGE.mode, mode);
    } catch {
      /* ignore */
    }
  }
  emit();
}

export function setProgress(p: number, gate: SceneState["gate"]) {
  state.p = p;
  if (state.gate !== gate) {
    state.gate = gate;
    emit();
  }
}

export function setLive(v: boolean) {
  if (state.live !== v) {
    state.live = v;
    emit();
  }
}

export function setDegrade(s: DegradeStep | null) {
  state.degrade = s;
  emit();
}

export function setIgnite(on: boolean) {
  if (state.ignite.on === on) return;
  state.ignite = { on, seq: state.ignite.seq + 1 };
  emit();
}

export function focusNode(id: number) {
  state.focus = { id, seq: state.focus.seq + 1 };
}

/** Subscribe to one derived PRIMITIVE (string, number, boolean). Objects would re-render every emit. */
export function useScene<T extends string | number | boolean | null>(select: (s: SceneState) => T): T {
  return React.useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(state)
  );
}
