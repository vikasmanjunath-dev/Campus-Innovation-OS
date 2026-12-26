import { describe, it, expect } from "vitest";
import { detect, REASON_TEXT } from "@/lib/scene/capability";
import { STORAGE } from "@/lib/scene/score";

type Opts = {
  saved?: string | null;
  query?: string;
  reduced?: boolean;
  saveData?: boolean;
  memory?: number;
  webgl2?: boolean;
  renderer?: string;
  storageThrows?: boolean;
};

function fakeWindow(o: Opts = {}) {
  const gl = {
    getExtension: (name: string) => (name === "WEBGL_debug_renderer_info" && o.renderer !== undefined ? { UNMASKED_RENDERER_WEBGL: 1 } : name === "WEBGL_lose_context" ? { loseContext() {} } : null),
    getParameter: () => o.renderer,
  };
  return {
    navigator: { connection: { saveData: o.saveData }, deviceMemory: o.memory },
    localStorage: {
      getItem: (k: string) => {
        if (o.storageThrows) throw new Error("blocked");
        return k === STORAGE.mode ? (o.saved ?? null) : null;
      },
    },
    location: { search: o.query ?? "" },
    matchMedia: () => ({ matches: !!o.reduced }),
    document: { createElement: () => ({ getContext: () => (o.webgl2 === false ? null : gl) }) },
  } as unknown as Window;
}

describe("detect", () => {
  it("lets the URL override everything, even reduced motion", () => {
    expect(detect(fakeWindow({ query: "?scene=full", reduced: true }))).toEqual({ mode: "full", reason: "user" });
    expect(detect(fakeWindow({ query: "?scene=calm" }))).toEqual({ mode: "calm", reason: "user" });
  });

  it("uses a saved choice when the URL says nothing", () => {
    expect(detect(fakeWindow({ saved: "calm" }))).toEqual({ mode: "calm", reason: "user" });
  });

  it("ignores an invalid scene value and a corrupt saved value", () => {
    expect(detect(fakeWindow({ query: "?scene=loud", saved: "weird", reduced: true })).reason).toBe("reduced-motion");
  });

  it("goes calm for reduced motion, Data Saver and low memory, in that order", () => {
    expect(detect(fakeWindow({ reduced: true, saveData: true, memory: 2 })).reason).toBe("reduced-motion");
    expect(detect(fakeWindow({ saveData: true, memory: 2 })).reason).toBe("save-data");
    expect(detect(fakeWindow({ memory: 4 })).reason).toBe("low-memory");
  });

  it("treats more than 4 GB, or unknown memory, as fine", () => {
    expect(detect(fakeWindow({ memory: 8, renderer: "Apple M2" })).mode).toBe("full");
    expect(detect(fakeWindow({ renderer: "Apple M2" })).mode).toBe("full");
  });

  it("goes calm without WebGL 2", () => {
    expect(detect(fakeWindow({ webgl2: false }))).toEqual({ mode: "calm", reason: "no-webgl2" });
  });

  it("goes calm on a software renderer and runs on an unknown one", () => {
    expect(detect(fakeWindow({ renderer: "Google SwiftShader" })).reason).toBe("low-end-gpu");
    expect(detect(fakeWindow({ renderer: "Brand New GPU 9000" })).mode).toBe("full");
  });

  it("falls through to device signals when storage is blocked", () => {
    expect(detect(fakeWindow({ storageThrows: true, reduced: true })).reason).toBe("reduced-motion");
  });
});

describe("REASON_TEXT", () => {
  it("has a sentence for every reason except loading", () => {
    for (const [reason, text] of Object.entries(REASON_TEXT)) {
      if (reason === "loading") expect(text).toBe("");
      else expect(text.length).toBeGreaterThan(10);
    }
  });
});
