"use client";

import * as React from "react";

const noop = () => () => {};

/** False during server render and hydration, true afterwards. */
export function useMounted() {
  return React.useSyncExternalStore(noop, () => true, () => false);
}

/**
 * Runs a page loader after commit, so its state updates never cascade inside the effect itself.
 * A loader that rejects is rethrown during render, so the error screen replaces an endless spinner.
 */
export function useLoad(load: () => unknown) {
  const [failure, setFailure] = React.useState<{ error: unknown } | null>(null);
  React.useEffect(() => {
    queueMicrotask(async () => {
      try {
        await load();
      } catch (error) {
        setFailure({ error });
      }
    });
  }, [load]);
  if (failure) throw failure.error;
}
