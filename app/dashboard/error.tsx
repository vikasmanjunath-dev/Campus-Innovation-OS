"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

/** Shown when a page or its data fails to load. */
export default function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-24 text-center">
      <h1 className="text-xl font-bold text-ink">Something went wrong</h1>
      <p className="text-sm text-ink-2">This page could not load. Your work has not been changed.</p>
      <Button onClick={reset}>Try again</Button>
      {error.digest && <p className="text-xs text-ink-2">Reference: {error.digest}</p>}
    </div>
  );
}
