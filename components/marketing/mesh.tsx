"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useScroll, useTransform, useReducedMotion } from "framer-motion";

/**
 * Sunrise mesh: four radial blobs + 3% noise, CSS only (no images).
 *  - drifts ±6% over 40–60s (CSS keyframes, paused when the tab is hidden)
 *  - leans toward the pointer by up to 12px (spring)
 *  - parallax at 0.3× scroll speed
 *  - fades to canvas over the last 160px
 * With reduced motion: static, no lean, no parallax.
 */
export function SunriseMesh({ pointerTarget }: { pointerTarget: React.RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 80, damping: 20 });
  const y = useSpring(py, { stiffness: 80, damping: 20 });
  const { scrollY } = useScroll();
  const parallax = useTransform(scrollY, (v) => v * 0.3);

  React.useEffect(() => {
    if (reduce) return;
    const el = pointerTarget.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      px.set(Math.max(-1, Math.min(1, nx)) * 12);
      py.set(Math.max(-1, Math.min(1, ny)) * 12);
    };
    const onLeave = () => {
      px.set(0);
      py.set(0);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce, pointerTarget, px, py]);

  return (
    <motion.div aria-hidden className="absolute inset-0" style={reduce ? undefined : { y: parallax }}>
      <motion.div className="mesh" style={reduce ? undefined : { x, y }}>
        <div className="mesh-blob mesh-blob-1" />
        <div className="mesh-blob mesh-blob-2" />
        <div className="mesh-blob mesh-blob-3" />
        <div className="mesh-blob mesh-blob-4" />
        <div className="mesh-noise" />
      </motion.div>
    </motion.div>
  );
}

/** Static variant for CTA bands. */
export function StaticMesh() {
  return (
    <div aria-hidden className="mesh">
      <div className="mesh-blob mesh-blob-1" />
      <div className="mesh-blob mesh-blob-2" />
      <div className="mesh-blob mesh-blob-3" />
      <div className="mesh-blob mesh-blob-4" />
      <div className="mesh-noise" />
    </div>
  );
}
