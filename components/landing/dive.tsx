"use client";

import * as React from "react";
import { GATES, type Audience } from "@/lib/scene/score";
import { REASON_TEXT } from "@/lib/scene/capability";
import { setLive, setMode, useScene } from "@/lib/scene/store";
import { cn } from "@/lib/utils";
import { useAudience } from "./landing-root";

/** Wrapper for hero + gates. Always dark: the depth field is the point. */
export function DiveShell({ children }: { children: React.ReactNode }) {
  const audience: Audience = useAudience();
  return (
    <div id="dive" className="lp dark relative isolate" data-audience={audience}>
      <SceneLayer />
      <DiveControls />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function CalmBackdrop() {
  const gate = useScene((s) => s.gate);
  return (
    <div className="absolute inset-0">
      <div className="calm-glow" />
      <div className="calm-rings">
        {GATES.map((g, i) => (
          <div key={g.n} className="calm-ring" data-active={gate === g.n || (gate === 0 && g.n === 1)} style={{ ["--s" as string]: String(1 - i * 0.17) }} />
        ))}
      </div>
    </div>
  );
}

/** Sticky full-viewport layer: CSS rings by default, the WebGL canvas fades in over them when ready. */
function SceneLayer() {
  const mode = useScene((s) => s.mode);
  const live = useScene((s) => s.live);
  const host = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (mode !== "full") return;
    let cancelled = false;
    let handle: { dispose(): void } | null = null;
    let idle = 0;
    let timer = 0;
    const run = () => {
      import("./scene/scene")
        .then((m) => {
          if (cancelled || !host.current) return;
          handle = m.mountScene(host.current, {
            onReady: () => setLive(true),
            onCalm: (reason) => setMode("calm", reason),
          });
        })
        .catch(() => {
          if (!cancelled) setMode("calm", "error");
        });
    };
    // After window load, then idle: hero text and CTA never wait for the 3D chunk.
    const afterLoad = () => {
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) idle = ric(run, { timeout: 2500 });
      else timer = window.setTimeout(run, 1200);
    };
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", afterLoad);
      if (idle) (window as unknown as { cancelIdleCallback?: (n: number) => void }).cancelIdleCallback?.(idle);
      clearTimeout(timer);
      handle?.dispose();
      setLive(false);
    };
  }, [mode]);

  return (
    <div aria-hidden="true" className="pointer-events-none sticky top-0 z-0 -mb-[100svh] h-svh overflow-hidden">
      <div className={cn("absolute inset-0 transition-opacity duration-500", live ? "opacity-0" : "opacity-100")}>
        <CalmBackdrop />
      </div>
      <div ref={host} data-scene-host className={cn("absolute inset-0 transition-opacity duration-500", live ? "opacity-100" : "opacity-0")} />
    </div>
  );
}

function DiveControls() {
  const gate = useScene((s) => s.gate);
  const mode = useScene((s) => s.mode);
  const reason = useScene((s) => s.reason);
  const railRef = React.useRef<HTMLElement>(null);

  const onRailKey = (e: React.KeyboardEvent) => {
    const links = Array.from(railRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: links.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    links[Math.max(0, Math.min(links.length - 1, to))]?.focus();
  };

  const note = mode === "calm" && reason !== "loading" && reason !== "user" ? REASON_TEXT[reason] : "";

  return (
    <div className="pointer-events-none sticky top-0 z-20 -mb-[100svh] h-svh">
      <nav ref={railRef} aria-label="Gates" onKeyDown={onRailKey} className="pointer-events-auto absolute right-2 top-1/2 hidden -translate-y-1/2 flex-col lg:flex">
        {GATES.map((g) => (
          <a
            key={g.n}
            href={`#gate-${g.n}`}
            aria-label={`Gate ${g.n}, ${g.label}`}
            aria-current={gate === g.n ? "step" : undefined}
            className="group flex min-h-11 min-w-11 items-center justify-end gap-2 rounded-full pr-2.5"
          >
            <span className="lp-tag rounded-full bg-black/60 px-2 py-1 text-[var(--lp-text-2)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{g.label}</span>
            <span className={cn("block rounded-full transition-all duration-200", gate === g.n ? "aud-bg h-3 w-3" : "h-2 w-2 bg-white/40 group-hover:bg-white/70")} />
          </a>
        ))}
      </nav>
      <div className="pointer-events-auto absolute bottom-3 left-3 flex flex-col items-start gap-1.5 sm:bottom-4 sm:left-4">
        <div role="group" aria-label="3D view" className="flex rounded-full border border-[var(--lp-line)] bg-black/60 p-0.5 backdrop-blur-md">
          {(["calm", "full"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m, "user", true)}
              className={cn(
                "lp-tag min-h-11 min-w-[72px] rounded-full px-4 transition-colors duration-150",
                mode === m ? "aud-bg font-semibold" : "text-[var(--lp-text-2)] hover:text-white"
              )}
            >
              {m === "calm" ? "Calm" : "Full"}
            </button>
          ))}
        </div>
        <p role="status" aria-live="polite" className="max-w-[220px] rounded-md bg-black/60 px-2 py-1 text-xs text-[var(--lp-text-2)] empty:hidden">
          {note}
        </p>
      </div>
    </div>
  );
}
