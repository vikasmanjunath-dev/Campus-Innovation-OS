"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { exportAuditCsvAction } from "@/lib/admin/actions";

export function ExportAudit() {
  const [busy, setBusy] = React.useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const { filename, csv } = await exportAuditCsvAction();
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      Object.assign(document.createElement("a"), { href: url, download: filename }).click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button size="sm" variant="secondary" disabled={busy} onClick={download}>
      Export CSV
    </Button>
  );
}
