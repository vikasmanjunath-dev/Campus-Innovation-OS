"use client";

import * as React from "react";

/** Runs a loader on change and rethrows its failure during render, so the error screen shows. */
export function useThrowAsync() {
  const [, setState] = React.useState();
  return React.useCallback((error: unknown) => {
    setState(() => {
      throw error;
    });
  }, []);
}
