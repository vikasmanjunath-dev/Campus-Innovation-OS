"use client";

import * as React from "react";
import dynamic from "next/dynamic";

/* The palette (and its fuzzy search) is code-split: it only downloads after the
   first ⌘K / Ctrl+K or a click on a search button, keeping initial JS small. */
const CommandPalette = dynamic(() => import("./command-palette"), { ssr: false });

const EVENT = "cios:toggle-palette";

export function openCommandPalette() {
  window.dispatchEvent(new Event(EVENT));
}

export function CommandPaletteHost() {
  const [loaded, setLoaded] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const toggle = () => {
      setLoaded(true);
      setOpen((o) => !o);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(EVENT, toggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(EVENT, toggle);
    };
  }, []);

  if (!loaded) return null;
  return <CommandPalette open={open} onClose={() => setOpen(false)} />;
}
