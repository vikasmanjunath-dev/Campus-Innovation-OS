/** Motion tokens from the design spec. Only transform + opacity are animated. */
export const ease = {
  standard: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
  outExpo: [0.16, 1, 0.3, 1] as [number, number, number, number],
};

export const spring = {
  sheet: { type: "spring", stiffness: 300, damping: 30 } as const,
  snappy: { type: "spring", stiffness: 500, damping: 35 } as const,
};

/** On-scroll reveal: opacity 0→1, translateY 24→0, 700ms ease-out-expo, children staggered 80ms (max 6). */
export const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: ease.outExpo, delay: Math.min(i, 6) * 0.08 },
  }),
};

/** Haptic tick for completion moments (no-op where unsupported). */
export function haptic(ms = 10) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
  } catch {
    /* ignore */
  }
}
