import { describe, it, expect, vi, afterEach } from "vitest";
import { reveal, haptic, ease } from "@/lib/motion";

afterEach(() => vi.unstubAllGlobals());

describe("reveal", () => {
  it("staggers children by 80 ms", () => {
    expect(reveal.show(2).transition.delay).toBeCloseTo(0.16);
  });

  it("caps the stagger at six steps", () => {
    expect(reveal.show(50).transition.delay).toBeCloseTo(0.48);
  });

  it("only animates opacity and translateY", () => {
    expect(Object.keys(reveal.hidden).sort()).toEqual(["opacity", "y"]);
    expect(Object.keys(reveal.show()).filter((k) => k !== "transition").sort()).toEqual(["opacity", "y"]);
  });

  it("uses the ease-out-expo curve", () => {
    expect(reveal.show().transition.ease).toBe(ease.outExpo);
  });
});

describe("haptic", () => {
  it("vibrates where supported", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    haptic(25);
    expect(vibrate).toHaveBeenCalledWith(25);
  });

  it("does nothing where unsupported", () => {
    vi.stubGlobal("navigator", {});
    expect(() => haptic()).not.toThrow();
  });

  it("swallows a throwing vibrate", () => {
    vi.stubGlobal("navigator", { vibrate: () => { throw new Error("blocked"); } });
    expect(() => haptic()).not.toThrow();
  });
});
