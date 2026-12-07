"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { exportMyDataAction } from "@/lib/profile/actions";

export function ExportData() {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const download = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await exportMyDataAction();
      if ("error" in result) return setError(result.error);
      const url = URL.createObjectURL(new Blob([result.json], { type: "application/json" }));
      const link = Object.assign(document.createElement("a"), { href: url, download: result.filename });
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Could not prepare your data.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-xl border border-hairline bg-surface p-4 text-sm text-ink">
      <h2 className="font-semibold">Your data</h2>
      <p className="mt-1 text-xs text-ink-2">Download your records as JSON. Uploaded files are listed but not included.</p>
      <Button size="sm" variant="secondary" className="mt-3" disabled={busy} onClick={download}>
        {busy ? "Preparing…" : "Download my data"}
      </Button>
      {error && <p role="alert" className="mt-2 text-xs">{error}</p>}
    </section>
  );
}
