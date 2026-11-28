"use client";

import * as React from "react";

const noop = () => () => {};

/** False during server render and hydration, true afterwards. */
export function useMounted() {
  return React.useSyncExternalStore(noop, () => true, () => false);
}

/** Runs a page loader after commit, so its state updates never cascade inside the effect itself. */
export function useLoad(load: () => unknown) {
  React.useEffect(() => {
    queueMicrotask(load);
  }, [load]);
}
