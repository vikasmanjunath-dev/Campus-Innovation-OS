"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ToastProvider } from "@/components/ui/toast";
import { CommandPaletteHost } from "@/components/command/command-palette-host";

/** `reducedMotion="user"`: transform animations are dropped when the OS asks for less motion. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          {children}
          <CommandPaletteHost />
        </ToastProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
