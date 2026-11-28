"use client";

import { downloadText } from "@/lib/download";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { exportAuditCsvAction } from "@/lib/admin/actions";

export function ExportAudit() {
  const [busy, setBusy] = React.useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const { filename, csv } = await exportAuditCsvAction();
      downloadText(filename, csv, "text/csv;charset=utf-8");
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
