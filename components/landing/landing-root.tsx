"use client";

import * as React from "react";
import { STORAGE, clamp, gateAt, isAudience, GATES, INTRO_RANGE, type Audience } from "@/lib/scene/score";
import { audienceMask } from "@/lib/scene/nodes";
import { detect } from "@/lib/scene/capability";
import { setAudience, setMode, setProgress, state, subscribe } from "@/lib/scene/store";

const AudienceCtx = React.createContext<Audience>("student");
export const useAudience = () => React.useContext(AudienceCtx);

let seeded = false;
/** Client only, once per page load: make the store agree with the server-rendered audience before hydration. */
function seed(initial: Audience) {
  if (typeof window === "undefined" || seeded) return;
  seeded = true;
  state.audience = initial;
  state.mask = audienceMask(initial);
}

const SECTION_IDS = ["intro", "gate-1", "gate-2", "gate-3", "gate-4", "gate-5"] as const;

/** Owns audience state, scene-mode detection, and the scroll -> progress mapping. Renders no DOM of its own. */
export function LandingRoot({ initialAudience, children }: { initialAudience: Audience; children: React.ReactNode }) {
  seed(initialAudience);
  const audience = React.useSyncExternalStore(subscribe, () => state.audience, () => initialAudience);

  React.useEffect(() => {
    document.documentElement.dataset.audience = state.audience;
    try {
      const hasParam = new URLSearchParams(location.search).has("for");
      const stored = localStorage.getItem(STORAGE.audience);
      if (!hasParam && isAudience(stored)) setAudience(stored);
    } catch {
      /* storage blocked: the URL and default still work */
    }
    const d = detect();
    setMode(d.mode, d.reason);
  }, []);

  // Scroll -> p. Each section owns its own p-range, so the scene stays aligned however tall the demos grow.
  React.useEffect(() => {
    let secs: { top: number; h: number; p0: number; p1: number }[] = [];
    let raf = 0;
    const measure = () => {
      secs = SECTION_IDS.map((id, k) => {
        const el = document.getElementById(id);
        const r = el?.getBoundingClientRect();
        const [p0, p1] = k === 0 ? INTRO_RANGE : GATES[k - 1]!.p;
        return { top: (r?.top ?? 0) + window.scrollY, h: r?.height ?? 1, p0, p1 };
      });
    };
    const update = () => {
      raf = 0;
      if (!secs.length) return;
      const y = window.scrollY + window.innerHeight * 0.45;
      let p = 0;
      if (y >= secs[secs.length - 1]!.top + secs[secs.length - 1]!.h) p = 1;
      else {
        const s = secs.find((s) => y < s.top + s.h) ?? secs[0];
        p = s!.p0 + (s!.p1 - s!.p0) * clamp((y - s!.top) / s!.h);
      }
      setProgress(p, gateAt(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    const dive = document.getElementById("dive");
    if (dive) ro.observe(dive);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <AudienceCtx.Provider value={audience}>{children}</AudienceCtx.Provider>;
}
