"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

/** Pages load data in effects, outside error boundaries; surface any failure there in one place. */
export function LoadFailure() {
  const pathname = usePathname();
  const [failed, setFailed] = React.useState(false);

  const [shownOn, setShownOn] = React.useState(pathname);
  if (shownOn !== pathname) {
    setShownOn(pathname);
    setFailed(false);
  }
  React.useEffect(() => {
    const show = () => setFailed(true);
    window.addEventListener("unhandledrejection", show);
    return () => window.removeEventListener("unhandledrejection", show);
  }, []);

  if (!failed) return null;
  return (
    <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-fill p-3 text-sm text-ink">
      <span>Some information could not be loaded, so this page may look incomplete.</span>
      <Button size="sm" variant="secondary" onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
