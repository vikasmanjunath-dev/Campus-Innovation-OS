"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/download";
import { toCsv } from "@/lib/department/metrics";
import { isoDay } from "@/lib/format";

/** Saves the rows on screen (after search and filters) as a spreadsheet file. */
export function ExportCsv({ name, header, rows }: { name: string; header: string[]; rows: (string | number)[][] }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={rows.length === 0}
      // The byte order mark makes Excel read the file as UTF-8.
      onClick={() => downloadText(`${name}-${isoDay(Date.now())}.csv`, "﻿" + toCsv(header, rows), "text/csv;charset=utf-8")}
      className="gap-1.5"
    >
      <Download aria-hidden className="h-3.5 w-3.5" />
      Export CSV
    </Button>
  );
}
