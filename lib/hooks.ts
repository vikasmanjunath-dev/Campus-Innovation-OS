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

/**
 * A short-lived status message. Showing a new one restarts the clock, so an earlier timer can never
 * clear a newer message. `sticky` keeps it until the next call (for errors).
 */
export function useFlash(ms: number) {
  const [message, setMessage] = React.useState<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const show = React.useCallback(
    (text: string, { sticky = false }: { sticky?: boolean } = {}) => {
      clearTimeout(timer.current);
      setMessage(text);
      if (!sticky) timer.current = setTimeout(() => setMessage(null), ms);
    },
    [ms]
  );
  return [message, show] as const;
}
