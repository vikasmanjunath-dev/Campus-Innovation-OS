import { ImageResponse } from "next/og";
import { AUDIENCE_META, type Audience } from "@/lib/scene/score";
import { HERO_NOTE } from "@/lib/landing-content";
import { SITE } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** 1200x630 share image built from the page's own copy (audience H1 + accent). No stock art, no invented logos. */
export function renderOg(a: Audience) {
  const m = AUDIENCE_META[a];
  const ring = (size: number, o: number, left: number) => (
    <div style={{ position: "absolute", top: 315 - size / 2, left: left - size / 2, width: size, height: size, borderRadius: 9999, border: `6px solid ${m.hex}`, opacity: o, display: "flex" }} />
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#04060b", color: "#F2F5FA", fontFamily: "serif" }}>
        {ring(520, 0.18, 960)}
        {ring(400, 0.32, 960)}
        {ring(280, 0.55, 960)}
        {ring(160, 0.9, 960)}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, width: 820, height: "100%" }}>
          <div style={{ display: "flex", fontSize: 28, fontFamily: "monospace", color: m.hex, letterSpacing: 2, textTransform: "uppercase" }}>
            {SITE.name} · {m.label} view
          </div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{m.h1}</div>
          <div style={{ display: "flex", fontSize: 26, fontFamily: "monospace", color: "#A9B3C6" }}>{HERO_NOTE}</div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
